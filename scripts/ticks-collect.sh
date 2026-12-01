#!/usr/bin/env bash
# Daily apollo ticks collect (user cron, America/Boise).
# Hay/cattle FIRST, then every official paid door from live well-known
# (or PUBLIC_BAZAAR_SKUS that well-known is generated from). Do not freeze
# a 33/36/40/44 list. Two passes: 7:45am and 7:45pm America/Boise. Delta only:
# CHECK every door including fat and source-capped; skip only the recrawl
# when official asOf is unchanged. Refresh when asOf moved (year-2825) or
# fetchedAt > 36h.
# Imagine-safe: skip 02:00-04:00 Boise and skip if Imagine/rmbg is active.
# flock so two collects cannot overlap. No secrets in this file or its log.
# No new SKUs. Code path only — CoS applies on apollo after Imagine.
set -euo pipefail
export TZ="${TZ:-America/Boise}"

LOG="${TICKS_COLLECT_LOG:-$HOME/logs/ticks-collect.log}"
LOCK="${TICKS_COLLECT_LOCK:-$HOME/logs/ticks-collect.lock}"
MCP="${MCP_PROXY_DIR:-$HOME/projects/mcp-proxy}"
FARM="${FARM_PLAN_DIR:-$HOME/projects/farm-plan}"
STALE_HOURS="${TICKS_COLLECT_STALE_HOURS:-36}"
# Grow while cache n is below this. Cached ids do not consume LIMIT.
GROW_UNTIL="${TICKS_COLLECT_GROW_UNTIL:-20}"
GROW_LIMIT="${TICKS_COLLECT_GROW_LIMIT:-24}"
GROW_FETCH="${TICKS_COLLECT_GROW_FETCH:-36}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PLAN="${TICKS_COLLECT_PLAN:-$SCRIPT_DIR/ticks-collect-plan.py}"
WELL_KNOWN_URL="${TICKS_COLLECT_WELL_KNOWN_URL:-http://127.0.0.1:4020/.well-known/x402}"
WELL_KNOWN_FILE="${TICKS_COLLECT_WELL_KNOWN_FILE:-}"
DOOR_SRC="${TICKS_COLLECT_DOOR_SRC:-$SCRIPT_DIR/../src/ticks-door.ts}"
# 1 = run the official walker on every door (delta inside the collector).
# Skip recrawl only when the walker sees unchanged asOf. Dry-run still plans.
CHECK_ALL="${TICKS_COLLECT_CHECK_ALL:-1}"
NODE_BIN="${NODE_BIN:-$HOME/.nvm/versions/node/v24.13.0/bin/node}"
if [[ ! -x "$NODE_BIN" ]]; then
  NODE_BIN="$(command -v node)"
fi
DRY_RUN="${TICKS_COLLECT_DRY_RUN:-}"

mkdir -p "$(dirname "$LOG")" "$(dirname "$LOCK")"

log() {
  # Line flock so parallel doors cannot tear a status line in the main log.
  local line
  line="$(printf '%s %s\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" "$*")"
  mkdir -p "$(dirname "$LOG")"
  {
    flock -w 60 8
    printf '%s\n' "$line" | tee -a "$LOG"
  } 8>>"${LOG}.lock"
}

# 02:00–03:59 America/Boise is reserved for Imagine.
hour="$(date +%H)"
if [[ "${TICKS_COLLECT_SKIP_IMAGINE:-}" != "1" && "${DRY_RUN}" != "1" ]]; then
  if (( 10#$hour >= 2 && 10#$hour < 4 )); then
    log "skip Imagine window (02:00-04:00 America/Boise)"
    exit 0
  fi
fi

imagine_busy() {
  [[ "${TICKS_COLLECT_SKIP_IMAGINE:-}" == "1" || "${DRY_RUN}" == "1" ]] && return 1
  local hits
  hits="$(ps -eo args --no-headers 2>/dev/null | awk '
    BEGIN { IGNORECASE = 1 }
    /ticks-collect/ { next }
    /crontab/ { next }
    /(^|[[:space:]/])(imagine|rmbg|rembg)([._[:space:]-]|$)/ { print; next }
    /remove[[:space:]-]?bg/ { print }
  ')"
  [[ -n "${hits}" ]]
}

if imagine_busy; then
  log "skip Imagine/rmbg is active"
  exit 0
fi

if [[ "${DRY_RUN}" != "1" ]]; then
  exec 9>"$LOCK"
  if ! flock -n 9; then
    log "skip flock: another collect holds $LOCK"
    exit 0
  fi
fi

# Snapshot dirs only. Do not source idaho-ticks-x402.env (settle key).
export TICKS_DIR="${TICKS_DIR:-$FARM/data/prices}"
export TICKS_AMS_DIR="${TICKS_AMS_DIR:-$MCP/data/ticks-ams}"
export FARM_DATA_DIR="${FARM_DATA_DIR:-$FARM/data}"
export IMPORT_ALERTS_DIR="${IMPORT_ALERTS_DIR:-$MCP/data/import-alerts}"
export MARINERS_DIR="${MARINERS_DIR:-$MCP/data/mariners}"
export MARINERS_D11_DIR="${MARINERS_D11_DIR:-$MCP/data/mariners-d11}"
export MARINERS_D7_DIR="${MARINERS_D7_DIR:-$MCP/data/mariners-d7}"
export MARINERS_D8_DIR="${MARINERS_D8_DIR:-$MCP/data/mariners-d8}"
export MARINERS_D1_DIR="${MARINERS_D1_DIR:-$MCP/data/mariners-d1}"
export MARINERS_D5_DIR="${MARINERS_D5_DIR:-$MCP/data/mariners-d5}"
export MARINERS_D9_DIR="${MARINERS_D9_DIR:-$MCP/data/mariners-d9}"
export MARINERS_D14_DIR="${MARINERS_D14_DIR:-$MCP/data/mariners-d14}"
export MARINERS_D17_DIR="${MARINERS_D17_DIR:-$MCP/data/mariners-d17}"
export GMP_MD_DIR="${GMP_MD_DIR:-$MCP/data/gmp-md}"
export SWISSPAR_DIR="${SWISSPAR_DIR:-$MCP/data/swisspar}"
export PCAC_DIR="${PCAC_DIR:-$MCP/data/pcac}"
export FTC_WL_DIR="${FTC_WL_DIR:-$MCP/data/ftc-wl}"
export CFPB_ORDERS_DIR="${CFPB_ORDERS_DIR:-$MCP/data/cfpb-orders}"
export OCC_CD_DIR="${OCC_CD_DIR:-$MCP/data/occ-cd}"
export FDIC_ORDERS_DIR="${FDIC_ORDERS_DIR:-$MCP/data/fdic-orders}"
export FRB_ORDERS_DIR="${FRB_ORDERS_DIR:-$MCP/data/frb-orders}"
export NCUA_ORDERS_DIR="${NCUA_ORDERS_DIR:-$MCP/data/ncua-orders}"
export FINCEN_ORDERS_DIR="${FINCEN_ORDERS_DIR:-$MCP/data/fincen-orders}"
export FERC_ORDERS_DIR="${FERC_ORDERS_DIR:-$MCP/data/ferc-orders}"
export OFAC_ORDERS_DIR="${OFAC_ORDERS_DIR:-$MCP/data/ofac-orders}"
export BIS_ORDERS_DIR="${BIS_ORDERS_DIR:-$MCP/data/bis-orders}"
export CFTC_ORDERS_DIR="${CFTC_ORDERS_DIR:-$MCP/data/cftc-orders}"
export FIFRA_ORDERS_DIR="${FIFRA_ORDERS_DIR:-$MCP/data/fifra-orders}"
export DENOVO_ORDERS_DIR="${DENOVO_ORDERS_DIR:-$MCP/data/denovo-orders}"
export TTB_OIC_DIR="${TTB_OIC_DIR:-$MCP/data/ttb-oic}"
export AIR_LETTERS_DIR="${AIR_LETTERS_DIR:-$MCP/data/air-letters}"
export SUPERFUND_RODS_DIR="${SUPERFUND_RODS_DIR:-$MCP/data/superfund-rods}"
export ICO_MPN_DIR="${ICO_MPN_DIR:-$MCP/data/ico-mpn}"
export CMA_CA98_DIR="${CMA_CA98_DIR:-$MCP/data/cma-ca98}"
export EMA_REFERRALS_DIR="${EMA_REFERRALS_DIR:-$MCP/data/ema-referrals}"
export CDER_REVIEWS_DIR="${CDER_REVIEWS_DIR:-$MCP/data/cder-reviews}"
export NPDES_PERMITS_DIR="${NPDES_PERMITS_DIR:-$MCP/data/npdes-permits}"
export OFSTED_INSPECTIONS_DIR="${OFSTED_INSPECTIONS_DIR:-$MCP/data/ofsted-inspections}"
export OFWAT_ENFORCEMENT_DIR="${OFWAT_ENFORCEMENT_DIR:-$MCP/data/ofwat-enforcement}"
export OFGEM_ENFORCEMENT_DIR="${OFGEM_ENFORCEMENT_DIR:-$MCP/data/ofgem-enforcement}"
export GAIN_DIR="${GAIN_DIR:-$MCP/data/gain}"
export ORR_ENFORCEMENT_DIR="${ORR_ENFORCEMENT_DIR:-$MCP/data/orr-enforcement}"
export PHMSA_ORDERS_DIR="${PHMSA_ORDERS_DIR:-$MCP/data/phmsa-orders}"
export EIS_REPORTS_DIR="${EIS_REPORTS_DIR:-$MCP/data/eis-reports}"
export AAIB_REPORTS_DIR="${AAIB_REPORTS_DIR:-$MCP/data/aaib-reports}"
export CSB_REPORTS_DIR="${CSB_REPORTS_DIR:-$MCP/data/csb-reports}"
export HHS_OIG_REPORTS_DIR="${HHS_OIG_REPORTS_DIR:-$MCP/data/hhs-oig-reports}"
export FSIS_HUMANE_DIR="${FSIS_HUMANE_DIR:-$MCP/data/fsis-humane}"
export EPA_CAFO_DIR="${EPA_CAFO_DIR:-$MCP/data/epa-cafo}"
export FMSHRC_ORDERS_DIR="${FMSHRC_ORDERS_DIR:-$MCP/data/fmshrc-orders}"
export BSEE_REPORTS_DIR="${BSEE_REPORTS_DIR:-$MCP/data/bsee-reports}"
export OSHRC_ORDERS_DIR="${OSHRC_ORDERS_DIR:-$MCP/data/oshrc-orders}"
export EPA_ALJ_DIR="${EPA_ALJ_DIR:-$MCP/data/epa-alj}"
export EPA_EAB_DIR="${EPA_EAB_DIR:-$MCP/data/epa-eab}"
export STB_DECISIONS_DIR="${STB_DECISIONS_DIR:-$MCP/data/stb-decisions}"
export OALJ_DECISIONS_DIR="${OALJ_DECISIONS_DIR:-$MCP/data/oalj-decisions}"
export FMC_ORDERS_DIR="${FMC_ORDERS_DIR:-$MCP/data/fmc-orders}"
export FTC_ORDERS_DIR="${FTC_ORDERS_DIR:-$MCP/data/ftc-orders}"
export NLRB_DECISIONS_DIR="${NLRB_DECISIONS_DIR:-$MCP/data/nlrb-decisions}"
export FLRA_DECISIONS_DIR="${FLRA_DECISIONS_DIR:-$MCP/data/flra-decisions}"
export ECAB_DECISIONS_DIR="${ECAB_DECISIONS_DIR:-$MCP/data/ecab-decisions}"
export FCC_EB_ORDERS_DIR="${FCC_EB_ORDERS_DIR:-$MCP/data/fcc-eb-orders}"
export NMB_DETERMINATIONS_DIR="${NMB_DETERMINATIONS_DIR:-$MCP/data/nmb-determinations}"
export EEOC_APPELLATE_DIR="${EEOC_APPELLATE_DIR:-$MCP/data/eeoc-appellate}"
export TTAB_DECISIONS_DIR="${TTAB_DECISIONS_DIR:-$MCP/data/ttab-decisions}"
export IBLA_DECISIONS_DIR="${IBLA_DECISIONS_DIR:-$MCP/data/ibla-decisions}"
export CCB_DETERMINATIONS_DIR="${CCB_DETERMINATIONS_DIR:-$MCP/data/ccb-determinations}"
export USCG_ALJ_DECISIONS_DIR="${USCG_ALJ_DECISIONS_DIR:-$MCP/data/uscg-alj-decisions}"
export CBCA_DECISIONS_DIR="${CBCA_DECISIONS_DIR:-$MCP/data/cbca-decisions}"
export MSPB_DECISIONS_DIR="${MSPB_DECISIONS_DIR:-$MCP/data/mspb-decisions}"
export FERC_ISSUANCES_DIR="${FERC_ISSUANCES_DIR:-$MCP/data/ferc-issuances}"
export CFTC_REPARATIONS_DIR="${CFTC_REPARATIONS_DIR:-$MCP/data/cftc-reparations}"
export MSHA_FATALS_DIR="${MSHA_FATALS_DIR:-$MCP/data/msha-fatals}"
export PMA_SSED_DIR="${PMA_SSED_DIR:-$MCP/data/pma-ssed}"
export CBER_REVIEWS_DIR="${CBER_REVIEWS_DIR:-$MCP/data/cber-reviews}"
export NIOSH_FFFIPP_DIR="${NIOSH_FFFIPP_DIR:-$MCP/data/niosh-fffipp}"
export DHS_OIG_REPORTS_DIR="${DHS_OIG_REPORTS_DIR:-$MCP/data/dhs-oig-reports}"
export DOT_OIG_REPORTS_DIR="${DOT_OIG_REPORTS_DIR:-$MCP/data/dot-oig-reports}"
export DOJ_OIG_REPORTS_DIR="${DOJ_OIG_REPORTS_DIR:-$MCP/data/doj-oig-reports}"
export TREASURY_OIG_REPORTS_DIR="${TREASURY_OIG_REPORTS_DIR:-$MCP/data/treasury-oig-reports}"
export NTSB_ORDERS_DIR="${NTSB_ORDERS_DIR:-$MCP/data/ntsb-orders}"
export DOI_OIG_REPORTS_DIR="${DOI_OIG_REPORTS_DIR:-$MCP/data/doi-oig-reports}"
export DOL_OIG_REPORTS_DIR="${DOL_OIG_REPORTS_DIR:-$MCP/data/dol-oig-reports}"
export DOE_OHA_PSH_DIR="${DOE_OHA_PSH_DIR:-$MCP/data/doe-oha-psh}"
export OSC_DISCLOSURES_DIR="${OSC_DISCLOSURES_DIR:-$MCP/data/osc-disclosures}"
export JTSB_REPORTS_DIR="${JTSB_REPORTS_DIR:-$MCP/data/jtsb-reports}"
export USDA_OIG_REPORTS_DIR="${USDA_OIG_REPORTS_DIR:-$MCP/data/usda-oig-reports}"
export NSIA_REPORTS_DIR="${NSIA_REPORTS_DIR:-$MCP/data/nsia-reports}"
export TAIC_REPORTS_DIR="${TAIC_REPORTS_DIR:-$MCP/data/taic-reports}"
export FORM_483_DIR="${FORM_483_DIR:-$MCP/data/form-483}"
export GMP_DIR="${GMP_DIR:-$MCP/data/gmp}"
export AWA_DIR="${AWA_DIR:-$MCP/data/awa}"
export UNTITLED_LETTERS_DIR="${UNTITLED_LETTERS_DIR:-$MCP/data/untitled-letters}"
export WARNING_LETTERS_DIR="${WARNING_LETTERS_DIR:-$MCP/data/warning-letters}"

# Additional real bodies per grow. Cached ids do not consume LIMIT.
# First-slice official doors default to dozens, not 5.
set_grow() {
  local prefix="$1"
  local limit_var="${prefix}_LIMIT"
  local fetch_var="${prefix}_MAX_FETCH"
  printf -v "${limit_var}" '%s' "${!limit_var:-$GROW_LIMIT}"
  printf -v "${fetch_var}" '%s' "${!fetch_var:-$GROW_FETCH}"
  export "${limit_var}" "${fetch_var}"
}

for prefix in \
  ICO_MPN CMA_CA98 EMA_REFERRALS SWISSPAR OFAC_ORDERS BIS_ORDERS CFTC_ORDERS GMP_MD AWA \
  PCAC FTC_WL CFPB_ORDERS OCC_CD FIFRA_ORDERS DENOVO_ORDERS TTB_OIC \
  AIR_LETTERS SUPERFUND_RODS FDIC_ORDERS FRB_ORDERS NCUA_ORDERS \
  FINCEN_ORDERS FERC_ORDERS CDER_REVIEWS NPDES_PERMITS OFSTED_INSPECTIONS \
  OFWAT_ENFORCEMENT OFGEM_ENFORCEMENT GAIN ORR_ENFORCEMENT PHMSA_ORDERS \
  AAIB_REPORTS CSB_REPORTS HHS_OIG_REPORTS FSIS_HUMANE EPA_CAFO FMSHRC_ORDERS MSHA_FATALS BSEE_REPORTS OSHRC_ORDERS EPA_ALJ EPA_EAB STB_DECISIONS OALJ_DECISIONS FMC_ORDERS FTC_ORDERS NLRB_DECISIONS FLRA_DECISIONS ECAB_DECISIONS FCC_EB_ORDERS NMB_DETERMINATIONS EEOC_APPELLATE TTAB_DECISIONS IBLA_DECISIONS CCB_DETERMINATIONS USCG_ALJ_DECISIONS CBCA_DECISIONS MSPB_DECISIONS FERC_ISSUANCES CFTC_REPARATIONS PMA_SSED CBER_REVIEWS NIOSH_FFFIPP DHS_OIG_REPORTS DOT_OIG_REPORTS DOJ_OIG_REPORTS TREASURY_OIG_REPORTS NTSB_ORDERS
do
  set_grow "$prefix"
done

# FCC digest is one day per page. Four days stops before October EB orders.
export FCC_EB_ORDERS_PAGES="${FCC_EB_ORDERS_PAGES:-45}"
# FMC: probe recent docket pages, not only the four seed proceedings.
export FMC_ORDERS_PROCEEDINGS="${FMC_ORDERS_PROCEEDINGS:-80}"

export FORM_483_LIMIT="${FORM_483_LIMIT:-25}"
export FORM_483_MAX_FETCH="${FORM_483_MAX_FETCH:-200}"
export WARNING_LETTERS_LIMIT="${WARNING_LETTERS_LIMIT:-50}"
export WARNING_LETTERS_MAX_FETCH="${WARNING_LETTERS_MAX_FETCH:-200}"
export UNTITLED_LETTERS_LIMIT="${UNTITLED_LETTERS_LIMIT:-30}"
export UNTITLED_LETTERS_MAX_FETCH="${UNTITLED_LETTERS_MAX_FETCH:-40}"
export GMP_LIMIT="${GMP_LIMIT:-50}"
export GMP_MAX_FETCH="${GMP_MAX_FETCH:-400}"

# Superfund SEMS PDFs are ~4 min each. GROW_LIMIT 24 was ~2h on this one door.
# Cap new downloads per pass. Morning 7:45 stays at 6; evening (noon onward,
# including the 7:45pm pass) stays at 4. SUPERFUND_MAX_NEW_PER_PASS=24 restores
# the old growth. 0 disables the extra cap. Fetch timeout stays 8 min
# (SUPERFUND_RODS_FETCH_MS) so a healthy ~4 min PDF is not cut off.
# SUPERFUND_PASS_DEADLINE_MS (default 40 min) stops starting another download
# when the pass cannot finish one healthy PDF, then writes prior cards + whatever
# finished. Other doors keep GROW_LIMIT.
if [[ -z "${SUPERFUND_MAX_NEW_PER_PASS:-}" ]]; then
  if (( 10#$hour >= 12 )); then
    SUPERFUND_MAX_NEW_PER_PASS=4
  else
    SUPERFUND_MAX_NEW_PER_PASS=6
  fi
fi
export SUPERFUND_MAX_NEW_PER_PASS
export SUPERFUND_PASS_DEADLINE_MS="${SUPERFUND_PASS_DEADLINE_MS:-2400000}"

log "collect start growUntil=${GROW_UNTIL} limit=${GROW_LIMIT} superfundNew=${SUPERFUND_MAX_NEW_PER_PASS} dryRun=${DRY_RUN:-0}"

ticks_disk_snapshot() {
  local hay_plan="${TICKS_COLLECT_HAY_PLAN:-$HOME/logs/ticks-hay-plan.json}"
  local p
  mkdir -p "$(dirname "$hay_plan")"
  for p in \
    "${TICKS_DIR}/snapshot.json" \
    "${TICKS_DIR}/manifest.json"
  do
    if [[ -f "$p" ]]; then
      printf '%s\n' "$p"
      return 0
    fi
  done
  if python3 "$PLAN" --write-hay "$hay_plan" \
      "${TICKS_DIR}/board.json" \
      "${TICKS_AMS_DIR}/snapshot.json" \
      "${TICKS_AMS_DIR}/manifest.json" \
      "${MCP}/data/ticks-ams/snapshot.json"; then
    printf '%s\n' "$hay_plan"
    return 0
  fi
  printf '%s\n' "${TICKS_DIR}/snapshot.json"
}

ticks_snapshot() {
  local hay_plan="${TICKS_COLLECT_HAY_PLAN:-$HOME/logs/ticks-hay-plan.json}"
  local origin="${TICKS_COLLECT_HAY_ORIGIN:-http://127.0.0.1:4020}"
  local tmp="${hay_plan}.tmp"
  local url
  local -a hay_urls=()
  mkdir -p "$(dirname "$hay_plan")"
  # Prefer the live hay catalog (tickCount + fetchedAt) so skip-fresh does
  # not recrawl a healthy bag from the AMS-only snapshot. /ticks/manifest.json
  # is the same JSON as /manifest.json. A 404 on the door path must not look
  # like /ticks is down — try the next URL that returns tickCount.
  if [[ "${TICKS_COLLECT_SKIP_LIVE_HAY:-}" != "1" ]] && command -v curl >/dev/null 2>&1; then
    if [[ -n "${TICKS_COLLECT_HAY_MANIFEST_URL:-}" ]]; then
      hay_urls+=("${TICKS_COLLECT_HAY_MANIFEST_URL}")
    fi
    hay_urls+=(
      "${origin}/ticks/manifest.json"
      "${origin}/manifest.json"
    )
    for url in "${hay_urls[@]}"; do
      rm -f "$tmp"
      if curl -sf --max-time 2 -H 'User-Agent: ticks-collect' "$url" -o "$tmp" 2>/dev/null && \
         python3 -c "import json,sys; d=json.load(open(sys.argv[1])); assert isinstance(d.get('tickCount'), int) and d['tickCount']>0" "$tmp"; then
        mv "$tmp" "$hay_plan"
        printf '%s\n' "$hay_plan"
        return 0
      fi
    done
    rm -f "$tmp"
  fi
  ticks_disk_snapshot
}

plan_fields() {
  local snap="$1"
  local out
  out="$(python3 "$PLAN" "$snap" "$STALE_HOURS" "$GROW_UNTIL")"
  _action="${out%% *}"
  local rest="${out#* }"
  _n="${rest%% *}"
  _reason="${rest#* }"
  _reason="${_reason%% *}"
}

# Always consider /ticks first. Skip a full AMS recrawl when tickCount is
# healthy and fetchedAt is fresher than 36h so the live hay cache is not wiped.
_ticks_snap="$(ticks_snapshot)"
plan_fields "$_ticks_snap"
_ticks_before="${_n}"
_ticks_action="${_action}"
_ticks_reason="${_reason}"
if [[ "${SKIP_HAY:-}" == "1" ]]; then
  log "skip hay (SKIP_HAY=1)"
  log "/ticks, ${_ticks_before}, ${_ticks_before}, ${_ticks_reason}"
elif [[ "${DRY_RUN}" == "1" ]]; then
  log "dry-run plan nationwide AMS hay/cattle/grain (same /ticks door)"
  log "/ticks, ${_ticks_before}, ${_ticks_before}, ${_ticks_reason}"
elif [[ "${_ticks_action}" == "skip" && "${CHECK_ALL}" != "1" ]]; then
  log "/ticks, ${_ticks_before}, ${_ticks_before}, ${_ticks_reason}"
else
  if [[ "${_ticks_action}" == "skip" ]]; then
    log "hay/cattle check asOf-delta (plan ${_ticks_reason})"
  else
    log "hay/cattle collect"
  fi
  /usr/bin/python3 "$FARM/scripts/collect-prices.py" >>"$LOG" 2>&1 || log "hay/cattle collect failed (exit $?)"
  log "nationwide AMS hay/cattle/grain collect"
  if [[ -f "$MCP/build/ticks-ams.js" ]]; then
    "$NODE_BIN" "$MCP/build/ticks-ams.js" >>"$LOG" 2>&1 || log "nationwide AMS collect failed (exit $?)"
  else
    log "nationwide AMS collect skipped (missing $MCP/build/ticks-ams.js)"
  fi
  # Count the files just written. A live manifest hit here is what used to
  # sync-parse the new bag on the door thread and time out well-known.
  # The door serves the previous manifest until its background reload finishes.
  plan_fields "$(ticks_disk_snapshot)"
  local_done="refreshed"
  if [[ "${_ticks_action}" == "grow" ]]; then
    local_done="grew"
  elif [[ "${_n}" -eq "${_ticks_before}" ]]; then
    local_done="current"
  fi
  log "/ticks, ${_ticks_before}, ${_n}, ${local_done}"
  if command -v curl >/dev/null 2>&1 && [[ "${TICKS_COLLECT_SKIP_LIVE_HAY:-}" != "1" ]]; then
    curl -sf --max-time 2 -H 'User-Agent: ticks-collect' \
      "${TICKS_COLLECT_HAY_ORIGIN:-http://127.0.0.1:4020}/ticks/manifest.json" \
      -o /dev/null || true
  fi
fi

if imagine_busy; then
  log "stop after hay: Imagine/rmbg became active"
  exit 0
fi

# Official doors from live well-known. Hay /ticks already ran. No frozen N.
list_official_doors() {
  local out source line
  out="$(python3 "$PLAN" --list-official \
    ${WELL_KNOWN_FILE:+--file "$WELL_KNOWN_FILE"} \
    --url "$WELL_KNOWN_URL" \
    --door-src "$DOOR_SRC")" || true
  source="${out%%$'\n'*}"
  DOORS=()
  while IFS= read -r line; do
    [[ -z "$line" || "$line" == "$source" ]] && continue
    DOORS+=("$line")
  done <<<"$out"
  _door_source="${source:-empty}"
}

list_official_doors
if [[ "${_door_source}" != well-known && "${_door_source}" != well-known-file ]]; then
  log "official doors fallback ${_door_source}; retry live well-known"
  sleep 3
  list_official_doors
fi
if [[ ${#DOORS[@]} -eq 0 ]]; then
  log "official doors 0 from ${_door_source} (well-known + PUBLIC_BAZAAR_SKUS failed)"
else
  log "official doors ${#DOORS[@]} from ${_door_source} (hay /ticks separate)"
fi

door_snap() {
  local sku="$1"
  printf '%s\n' "$MCP/data/$sku/snapshot.json"
}

door_argv() {
  local sku="$1"
  case "$sku" in
    mariners-d11) printf '%s\n' --district=11 ;;
    mariners-d7) printf '%s\n' --district=7 ;;
    mariners-d8) printf '%s\n' --district=8 ;;
    mariners-d1) printf '%s\n' --district=1 ;;
    mariners-d5) printf '%s\n' --district=5 ;;
    mariners-d9) printf '%s\n' --district=9 ;;
    mariners-d14) printf '%s\n' --district=14 ;;
    mariners-d17) printf '%s\n' --district=17 ;;
  esac
}

door_js() {
  local sku="$1"
  case "$sku" in
    mariners-d11|mariners-d7|mariners-d8|mariners-d1|mariners-d5|mariners-d9|mariners-d14|mariners-d17)
      printf '%s\n' "$MCP/build/mariners.js" ;;
    *) printf '%s\n' "$MCP/build/${sku}.js" ;;
  esac
}

# superfund-rods, phmsa-orders, and eis-reports keep separate data dirs.
# Only eis-reports launches Chrome (its own download dir). Snapshot writes
# are temp-file renames. The parent keeps the collect flock on fd 9.
# Imagine is checked before this group starts and again before later doors.
# A door already started is allowed to finish, same as a serial door.
parallel_skus=(superfund-rods phmsa-orders eis-reports)

is_parallel_sku() {
  local sku="$1" one
  for one in "${parallel_skus[@]}"; do
    [[ "$one" == "$sku" ]] && return 0
  done
  return 1
}

door_log_path() {
  local sku="$1"
  local dir="${TICKS_COLLECT_DOOR_LOG_DIR:-$(dirname "$LOG")}"
  printf '%s\n' "${dir}/ticks-collect-${sku}.log"
}

emit() {
  log "$@"
  if [[ -n "${door_log:-}" ]]; then
    printf '%s %s\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" "$*" >>"$door_log"
  fi
}

snapshot_reason() {
  python3 -c '
import json, sys
path = sys.argv[1]
try:
    data = json.load(open(path))
except Exception:
    print("")
    raise SystemExit
reason = data.get("reason") if isinstance(data, dict) else ""
print(str(reason or "").replace("\n", " ")[:300])
' "$1" 2>/dev/null || true
}

run_door() {
  local sku="$1"
  local door_log="${2:-}"
  local js snap node_log="$LOG"
  if [[ -n "$door_log" ]]; then
    mkdir -p "$(dirname "$door_log")"
    node_log="$door_log"
  fi
  js="$(door_js "$sku")"
  snap="$(door_snap "$sku")"
  if [[ ! -f "$js" && "${DRY_RUN}" != "1" ]]; then
    emit "$sku missing $js"
    return 0
  fi
  plan_fields "$snap"
  local before="${_n}"
  local action="${_action}"
  local reason="${_reason}"
  if [[ "$action" == "skip" && ( "${DRY_RUN}" == "1" || "${CHECK_ALL}" != "1" ) ]]; then
    emit "/${sku}, ${before}, ${before}, ${reason}"
    return 0
  fi
  if imagine_busy; then
    emit "stop doors: Imagine/rmbg became active"
    return 1
  fi
  if [[ "$action" == "skip" ]]; then
    emit "$sku check n=${before} asOf-delta (plan ${reason})"
  else
    emit "$sku $action n=${before} growUntil=${GROW_UNTIL} limit=${GROW_LIMIT}"
  fi
  if [[ "${DRY_RUN}" == "1" ]]; then
    emit "/${sku}, ${before}, ${before}, ${reason}"
    return 0
  fi
  local extra rc=0
  extra="$(door_argv "$sku")"
  # `if ! cmd; then rc=$?` records 0 (the if succeeded). Capture the walker status directly.
  "$NODE_BIN" "$js" ${extra:+$extra} >>"$node_log" 2>&1 || rc=$?
  plan_fields "$snap"
  local after="${_n}"
  local done="$reason"
  local note=""
  note="$(snapshot_reason "$snap")"
  if [[ "$rc" -ne 0 ]]; then
    done="failed"
    note="collect failed (exit ${rc})"
  elif [[ "$note" == *"Not a complete walk"* ]]; then
    done="source-down"
  elif [[ "$action" == "skip" && "$after" -eq "$before" ]]; then
    done="current"
  elif [[ "$action" == "skip" ]]; then
    done="asof-moved"
  elif [[ "$action" == "grow" && "$after" -gt "$before" ]]; then
    done="grew"
  elif [[ "$action" == "grow" && "$note" == *"no new "* ]]; then
    done="current"
  elif [[ "$action" == "grow" && "$after" -le 5 ]]; then
    done="teaser-blocked"
  elif [[ "$action" == "grow" ]]; then
    done="grew"
  elif [[ "$action" == "refresh" ]]; then
    done="refreshed"
  fi
  if [[ "$done" == "failed" || "$done" == "source-down" || "$note" == *"no new "* || "$note" == *"unchanged"* || "$note" == *"no newer"* ]]; then
    emit "/${sku}, ${before}, ${after}, ${done} (${note})"
  else
    emit "/${sku}, ${before}, ${after}, ${done}"
  fi
  return 0
}

run_parallel_collect_doors() {
  local sku skus=()
  for sku in "${DOORS[@]}"; do
    is_parallel_sku "$sku" && skus+=("$sku")
  done
  if [[ ${#skus[@]} -lt 2 ]]; then
    for sku in "${skus[@]}"; do
      run_door "$sku" || return 1
    done
    return 0
  fi
  if imagine_busy; then
    log "stop doors: Imagine/rmbg became active"
    return 1
  fi
  log "parallel doors ${skus[*]} (separate bags; eis-reports is the only Chrome; per-door logs)"
  local pids=() pid dl fail=0
  for sku in "${skus[@]}"; do
    dl="$(door_log_path "$sku")"
    mkdir -p "$(dirname "$dl")"
    printf '%s parallel door %s\n' "$(date '+%Y-%m-%dT%H:%M:%S%z')" "$sku" >>"$dl"
    (
      run_door "$sku" "$dl"
    ) &
    pids+=("$!")
  done
  for pid in "${pids[@]}"; do
    wait "$pid" || fail=1
  done
  # A door returns 1 only when Imagine is active. Any other child error
  # is already logged on that door; later doors still run.
  if imagine_busy; then
    log "stop doors: Imagine/rmbg became active"
    return 1
  fi
  if [[ "$fail" -ne 0 ]]; then
    log "parallel doors: one door exited early; continuing the rest of the collect"
  fi
  return 0
}

cd "$MCP"
parallel_launched=0
for sku in "${DOORS[@]}"; do
  # Dry-run stays serial so the plan log order matches the well-known list.
  if [[ "${DRY_RUN}" != "1" ]] && is_parallel_sku "$sku"; then
    if [[ "$parallel_launched" == 1 ]]; then
      continue
    fi
    parallel_launched=1
    run_parallel_collect_doors || break
    continue
  fi
  run_door "$sku" || break
done

log "collect done"

# Existing settle journal only. Do not invent settles. One-line Chief ping:
#   cat "$MCP/data/stranger-settle-alert.txt"
#   → `/ticks $0.05 stranger`  or  `none`
if [[ -f "$MCP/build/stranger-settle-alert.js" ]]; then
  if "$NODE_BIN" "$MCP/build/stranger-settle-alert.js" >>"$LOG" 2>&1; then
    log "stranger-settle-alert ok"
  else
    log "stranger-settle-alert skipped"
  fi
fi

# Draft-only empty/stale LIVE door list. No outbound sends.
if [[ "${DRY_RUN}" != "1" && -f "$MCP/build/live-door-loop-closer.js" ]]; then
  if "$NODE_BIN" "$MCP/build/live-door-loop-closer.js" --draft-only >>"$LOG" 2>&1; then
    log "live-door-loop-closer draft ok"
  else
    log "live-door-loop-closer skipped"
  fi
fi
