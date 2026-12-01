import { createHash } from "node:crypto";

/**
 * Deterministic paid-body normalize for live official doors.
 * Reads OUR cache only. Does not call official APIs or an LLM.
 * Existing paid keys stay; records[] is added alongside for agent diffs.
 * Shape is always {id, date, firm, url, type} — same as the first-pass /ticks /form-483 /warning-letters product.
 *
 * Extracted-body doors sell the newest N official texts on a plain GET (default 10).
 * Same URL ?before=<id or date> (from the free manifest) is the next older N for
 * another $0.05. Same URL ?since=<ISO timestamp or official catalog id> is the
 * newer-than watermark (the other direction). If the door has fewer than N
 * collected records, the $0.05 page is the whole current set. Free
 * /{door}/manifest.json stays the full catalog.
 * /ticks, /import-alerts, and Mariners weekly editions are not windowed.
 */

export const DEFAULT_PAID_BODY_WINDOW = 10;
export const PAID_BODY_WINDOW_ENV = "PAID_BODY_WINDOW";
/** Same-door GET ?id= one official text. Not a new Bazaar SKU. */
export const SINGLE_DOC_AMOUNT_ATOMIC = "20000";
export const SINGLE_DOC_PRICE_USDC = "0.02";
export const PAGE_AMOUNT_ATOMIC = "50000";
export const PAGE_PRICE_USDC = "0.05";

/** Live extracted-body doors. One GET, newest N official texts. Not /ticks, /import-alerts, or Mariners. */
export const EXTRACTED_BODY_SKUS = [
  "warning-letters",
  "untitled-letters",
  "form-483",
  "gmp",
  "gmp-md",
  "awa",
  "swisspar",
  "pcac",
  "ftc-wl",
  "cfpb-orders",
  "occ-cd",
  "fdic-orders",
  "frb-orders",
  "ncua-orders",
  "fincen-orders",
  "ferc-orders",
  "ofac-orders",
  "bis-orders",
  "cftc-orders",
  "fifra-orders",
  "denovo-orders",
  "ttb-oic",
  "air-letters",
  "superfund-rods",
  "ico-mpn",
  "cma-ca98",
  "ema-referrals",
  "cder-reviews",
  "npdes-permits",
  "ofsted-inspections",
  "ofwat-enforcement",
  "ofgem-enforcement",
  "gain",
  "orr-enforcement",
  "phmsa-orders",
  "aaib-reports",
  "eis-reports",
  "fsis-humane",
  "epa-cafo",
  "fmshrc-orders",
  "bsee-reports",
  "oshrc-orders",
  "epa-alj",
  "epa-eab",
  "faa-civil-penalty",
  "stb-decisions",
  "oalj-decisions",
  "fmc-orders",
  "ftc-orders",
  "nlrb-decisions",
  "flra-decisions",
  "ecab-decisions",
  "fcc-eb-orders",
  "nmb-determinations",
  "eeoc-appellate",
  "ttab-decisions",
  "ibla-decisions",
  "ccb-determinations",
  "uscg-alj-decisions",
  "cbca-decisions",
  "mspb-decisions",
  "ferc-issuances",
  "cftc-reparations",
  "msha-fatals",
  "pma-ssed",
  "cber-reviews",
  "niosh-fffipp",
  "dhs-oig-reports",
  "dot-oig-reports",
  "doj-oig-reports",
  "treasury-oig-reports",
  "ntsb-orders",
  "doi-oig-reports",
  "dol-oig-reports",
  "doe-oha-psh",
  "osc-disclosures",
  "jtsb-reports",
  "usda-oig-reports",
  "nsia-reports",
  "taic-reports",
] as const;

export type ExtractedBodySku = (typeof EXTRACTED_BODY_SKUS)[number];

export type PaidBodyOpts = {
  /** Override the live N. Default is PAID_BODY_WINDOW or 10. */
  window?: number;
  /** Official catalog id, or YYYY-MM-DD. Next older page after that cursor. */
  before?: string;
  /** ISO timestamp or official catalog id. Official texts newer than this watermark. */
  since?: string;
  /** 1-based page. Page 1 is the newest chunk. Ignored when before/since is set. */
  page?: number;
  /** Official catalog id. That one official text ($0.02). Wins over since/before/page. */
  id?: string;
  /** Snapshot fetch time. Not a buyer query. A since= day after this (+ tolerance) is not a watermark. */
  fetchedAt?: string | null;
};

export function isExtractedBodySku(sku: string): sku is ExtractedBodySku {
  return (EXTRACTED_BODY_SKUS as readonly string[]).includes(sku);
}

export function paidBodyWindow(explicit?: number, env: NodeJS.ProcessEnv = process.env): number {
  if (typeof explicit === "number" && Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }
  const raw = env[PAID_BODY_WINDOW_ENV];
  if (raw == null || String(raw).trim() === "") return DEFAULT_PAID_BODY_WINDOW;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return DEFAULT_PAID_BODY_WINDOW;
  return Math.floor(n);
}

export function newestOfficialTextsCopy(n = paidBodyWindow()): string {
  return `newest ${n} official texts`;
}

export function olderChunkCopy(n = paidBodyWindow()): string {
  return `older chunk if they ask (?before=<id or date>, another $0.05)`;
}

export function newerSinceCopy(): string {
  return `newer than a watermark ?since=<ISO timestamp or official catalog id> ($0.05; empty new set is 304 or recordCount 0)`;
}

export function oneOfficialTextCopy(): string {
  return `one official text GET ?id= ($0.02)`;
}

/** Free-manifest note: free index/search, then pay one text or the page. */
export function paidBodyCatalogNote(paidPath: string, catalogLead: string): string {
  const n = paidBodyWindow();
  const lead = catalogLead.trim().replace(/\.?$/, ".");
  return `${lead} Free index/search (?q=, optional before=<catalog id or ISO date>) stays free and includes id, the ?id= URL ($0.02), and the page cursor ($0.05). GET ${paidPath}?id= is ${oneOfficialTextCopy()}. Plain paid GET ${paidPath} is the ${newestOfficialTextsCopy(n)}; ${olderChunkCopy(n)}; ${newerSinceCopy()}.`;
}

export const TICKS_CACHE_SOURCE = "USDA farm market prices cache";
export const FORM_483_TYPE = "form-483";
export const WARNING_LETTER_TYPE = "warning-letter";
export const CMA_CA98_TYPE = "cma-ca98";
export const ICO_MPN_TYPE = "ico-mpn";
export const FTC_WL_TYPE = "ftc-wl";
export const UNTITLED_LETTER_TYPE = "untitled-letter";
export const AIR_LETTER_TYPE = "air-letter";
export const IMPORT_ALERT_TYPE = "import-alert";
export const CFTC_ORDER_TYPE = "cftc-order";
export const FIFRA_ORDER_TYPE = "fifra-order";
export const DENOVO_ORDER_TYPE = "denovo-order";
export const TTB_OIC_TYPE = "ttb-oic";
export const SUPERFUND_ROD_TYPE = "superfund-rod";
export const PCAC_TYPE = "pcac";
export const AWA_TYPE = "awa";
export const SWISSPAR_TYPE = "swisspar";
export const EMA_REFERRALS_TYPE = "ema-referrals";
export const CDER_REVIEWS_TYPE = "cder-reviews";
export const NPDES_PERMITS_TYPE = "npdes-permits";
export const OFSTED_INSPECTIONS_TYPE = "ofsted-inspections";
export const OFWAT_ENFORCEMENT_TYPE = "ofwat-enforcement";
export const OFGEM_ENFORCEMENT_TYPE = "ofgem-enforcement";
export const GAIN_TYPE = "gain";
export const ORR_ENFORCEMENT_TYPE = "orr-enforcement";
export const PHMSA_ORDERS_TYPE = "phmsa-orders";
export const AAIB_REPORTS_TYPE = "aaib-reports";
export const EIS_REPORTS_TYPE = "eis-reports";
export const FSIS_HUMANE_TYPE = "fsis-humane";
export const EPA_CAFO_TYPE = "epa-cafo";
export const FMSHRC_ORDERS_TYPE = "fmshrc-orders";
export const BSEE_REPORTS_TYPE = "bsee-reports";
export const OSHRC_ORDERS_TYPE = "oshrc-orders";
export const EPA_ALJ_TYPE = "epa-alj";
export const EPA_EAB_TYPE = "epa-eab";
export const FAA_CIVIL_PENALTY_TYPE = "faa-civil-penalty";
export const STB_DECISIONS_TYPE = "stb-decisions";
export const OALJ_DECISIONS_TYPE = "oalj-decisions";
export const FMC_ORDERS_TYPE = "fmc-orders";
export const FTC_ORDERS_TYPE = "ftc-orders";
export const NLRB_DECISIONS_TYPE = "nlrb-decisions";
export const FLRA_DECISIONS_TYPE = "flra-decisions";
export const ECAB_DECISIONS_TYPE = "ecab-decisions";
export const FCC_EB_ORDERS_TYPE = "fcc-eb-orders";
export const NMB_DETERMINATIONS_TYPE = "nmb-determinations";
export const EEOC_APPELLATE_TYPE = "eeoc-appellate";
export const TTAB_DECISIONS_TYPE = "ttab-decisions";
export const IBLA_DECISIONS_TYPE = "ibla-decisions";
export const CCB_DETERMINATIONS_TYPE = "ccb-determinations";
export const USCG_ALJ_DECISIONS_TYPE = "uscg-alj-decisions";
export const CBCA_DECISIONS_TYPE = "cbca-decisions";
export const MSPB_DECISIONS_TYPE = "mspb-decisions";
export const FERC_ISSUANCES_TYPE = "ferc-issuances";
export const CFTC_REPARATIONS_TYPE = "cftc-reparations";
export const MSHA_FATALS_TYPE = "msha-fatals";
export const PMA_SSED_TYPE = "pma-ssed";
export const CBER_REVIEWS_TYPE = "cber-reviews";
export const NIOSH_FFFIPP_TYPE = "niosh-fffipp";
export const DHS_OIG_REPORTS_TYPE = "dhs-oig-reports";
export const DOT_OIG_REPORTS_TYPE = "dot-oig-reports";
export const DOJ_OIG_REPORTS_TYPE = "doj-oig-reports";
export const TREASURY_OIG_REPORTS_TYPE = "treasury-oig-reports";
export const NTSB_ORDERS_TYPE = "ntsb-orders";
export const DOI_OIG_REPORTS_TYPE = "doi-oig-reports";
export const DOL_OIG_REPORTS_TYPE = "dol-oig-reports";
export const DOE_OHA_PSH_TYPE = "doe-oha-psh";
export const OSC_DISCLOSURES_TYPE = "osc-disclosures";
export const JTSB_REPORTS_TYPE = "jtsb-reports";
export const USDA_OIG_REPORTS_TYPE = "usda-oig-reports";
export const NSIA_REPORTS_TYPE = "nsia-reports";
export const TAIC_REPORTS_TYPE = "taic-reports";
export const CFPB_ORDER_TYPE = "cfpb-order";
export const OFAC_ORDER_TYPE = "ofac-order";
export const FRB_ORDER_TYPE = "frb-order";
export const FINCEN_ORDER_TYPE = "fincen-order";
export const FERC_ORDER_TYPE = "ferc-order";
export const BIS_ORDER_TYPE = "bis-order";
export const OCC_CD_TYPE = "occ-cd";
export const FDIC_ORDER_TYPE = "fdic-order";
export const NCUA_ORDER_TYPE = "ncua-order";
export const GMP_TYPE = "gmp";
export const GMP_MD_TYPE = "gmp-md";
export const MARINERS_TYPE = "mariners";
export const MARINERS_D11_TYPE = "mariners-d11";
export const MARINERS_D7_TYPE = "mariners-d7";
export const MARINERS_D8_TYPE = "mariners-d8";
export const MARINERS_D1_TYPE = "mariners-d1";
export const MARINERS_D5_TYPE = "mariners-d5";
export const MARINERS_D9_TYPE = "mariners-d9";
export const MARINERS_D14_TYPE = "mariners-d14";
export const MARINERS_D17_TYPE = "mariners-d17";

export const CMA_CA98_SOURCE =
  "https://www.gov.uk/cma-cases/financial-services-sector-suspected-anti-competitive-practices";
export const ICO_MPN_SOURCE = "https://ico.org.uk/action-weve-taken/enforcement/?type=monetary-penalties";
export const FTC_WL_SOURCE = "https://www.ftc.gov/legal-library/browse/warning-letters";
export const UNTITLED_LETTER_SOURCE =
  "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/issuance-untitled-letters";
export const AIR_LETTER_SOURCE = "https://www.aphis.usda.gov/confirmation-letters";
export const IMPORT_ALERT_SOURCE = "https://www.accessdata.fda.gov/cms_ia/ialist.html";
export const CFTC_ORDER_SOURCE = "https://www.cftc.gov/LawRegulation/EnforcementActions/index.htm";
export const FIFRA_ORDER_SOURCE = "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf";
export const DENOVO_ORDER_SOURCE = "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm";
export const TTB_OIC_SOURCE = "https://www.ttb.gov/business-central/fo/administrative-cases";
export const SUPERFUND_ROD_SOURCE =
  "https://cumulis.epa.gov/supercpad/SiteProfiles/index.cfm?fuseaction=second.Cleanup&id=0501275";
export const PCAC_SOURCE =
  "https://www.fda.gov/advisory-committees/advisory-committee-calendar/july-23-24-2026-meeting-pharmacy-compounding-advisory-committee-07232026";
export const AWA_SOURCE = "https://www.aphis.usda.gov/awa/public-search";
export const SWISSPAR_SOURCE =
  "https://www.swissmedic.ch/swissmedic/en/home/humanarzneimittel/authorisations/swisspar.html";
export const EMA_REFERRALS_SOURCE =
  "https://www.ema.europa.eu/en/documents/report/referrals-output-json-report_en.json";
export const CDER_REVIEWS_SOURCE = "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm";
export const NPDES_PERMITS_SOURCE = "https://www.epa.gov/npdes-permits";
export const OFSTED_INSPECTIONS_SOURCE = "https://reports.ofsted.gov.uk/";
export const OFWAT_ENFORCEMENT_SOURCE = "https://www.ofwat.gov.uk/regulated-companies/investigations/";
export const OFGEM_ENFORCEMENT_SOURCE =
  "https://www.ofgem.gov.uk/energy-regulation/how-we-regulate/compliance-and-enforcement";
export const GAIN_SOURCE = "https://gain.fas.usda.gov/";
export const ORR_ENFORCEMENT_SOURCE = "https://www.orr.gov.uk/monitoring-regulation/rail/investigations";
export const PHMSA_ORDERS_SOURCE = "https://primis.phmsa.dot.gov/enforcement-documents/";
export const AAIB_REPORTS_SOURCE = "https://www.gov.uk/aaib-reports";
export const EIS_REPORTS_SOURCE = "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/search";
export const FSIS_HUMANE_SOURCE =
  "https://www.fsis.usda.gov/inspection/regulatory-enforcement/humane-handling-enforcement";
export const EPA_CAFO_SOURCE = "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf";
export const FMSHRC_ORDERS_SOURCE = "https://www.fmshrc.gov/decisions/alj";
export const BSEE_REPORTS_SOURCE =
  "https://www.bsee.gov/what-we-do/incident-investigations/offshore-incident-investigations/district-investigation-reports";
export const OSHRC_ORDERS_SOURCE = "https://www.oshrc.gov/decision-search/";
export const EPA_ALJ_SOURCE = "https://yosemite.epa.gov/oarm/alj/alj_web_docket.nsf/Decisions+and+Orders?OpenView";
export const EPA_EAB_SOURCE = "https://yosemite.epa.gov/oa/EAB_Web_Docket.nsf/Unpublished~Final~Orders?OpenView";
export const FAA_CIVIL_PENALTY_SOURCE = "https://drs.faa.gov/browse/CIVIL_PENALTY_APPEALS/doctypeDetails";
export const STB_DECISIONS_SOURCE = "https://www.stb.gov/proceedings-actions/decisions/";
export const OALJ_DECISIONS_SOURCE = "https://www.dol.gov/agencies/oalj/topics/information/DECISIONS";
export const FMC_ORDERS_SOURCE = "https://www2.fmc.gov/ReadingRoom/";
export const FTC_ORDERS_SOURCE = "https://www.ftc.gov/legal-library/browse/cases-proceedings";
export const NLRB_DECISIONS_SOURCE = "https://www.nlrb.gov/cases-decisions/decisions/board-decisions";
export const FLRA_DECISIONS_SOURCE = "https://www.flra.gov/decisions/authority-decisions";
export const ECAB_DECISIONS_SOURCE = "https://www.dol.gov/agencies/ecab/decisions";
export const FCC_EB_ORDERS_SOURCE = "https://www.fcc.gov/edocs/daily-digest";
export const NMB_DETERMINATIONS_SOURCE = "https://nmb.gov/NMB_Application/index.php/agency-determinations/";
export const EEOC_APPELLATE_SOURCE = "https://www.eeoc.gov/federal-sector/appellate-decisions";
export const TTAB_DECISIONS_SOURCE = "https://ttab-reading-room.uspto.gov/efoia/efoia-ui/#/search/decisions";
export const IBLA_DECISIONS_SOURCE = "https://www.oha.doi.gov/IBLA/Ibladecisions/";
export const CCB_DETERMINATIONS_SOURCE = "https://dockets.ccb.gov/search/documents";
export const USCG_ALJ_DECISIONS_SOURCE =
  "https://www.uscg.mil/Resources/Administrative-Law-Judges/Decisions/ALJ-Decisions-2026/";
export const CBCA_DECISIONS_SOURCE = "https://www.cbca.gov/decisions/cda-cases.html";
export const MSPB_DECISIONS_SOURCE =
  "https://mspbpublic.azurewebsites.net/decisions/nonprecedential/NonPrecedentialDecisions_Manifest-updmar2025.json";
export const FERC_ISSUANCES_SOURCE = "https://elibrary.ferc.gov/eLibrarywebapi/api/Search/AdvancedSearch";
export const CFTC_REPARATIONS_SOURCE = "https://www.cftc.gov/LawRegulation/Dispositions/index.htm";
export const MSHA_FATALS_SOURCE = "https://www.msha.gov/data-and-reports/fatality-reports/search";
export const PMA_SSED_SOURCE = "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpma/pma.cfm";
export const CBER_REVIEWS_SOURCE =
  "https://www.fda.gov/vaccines-blood-biologics/development-approval-process-cber/2025-biological-license-application-approvals";
export const NIOSH_FFFIPP_SOURCE = "https://www.cdc.gov/niosh/firefighters/fffipp/";
export const DHS_OIG_REPORTS_SOURCE = "https://www.oig.dhs.gov/reports/audits-inspections-and-evaluations";
export const DOT_OIG_REPORTS_SOURCE = "https://www.oig.dot.gov/audits";
export const DOJ_OIG_REPORTS_SOURCE = "https://oig.justice.gov/reports";
export const TREASURY_OIG_REPORTS_SOURCE = "https://oig.treasury.gov/reports/audit-and-evaluation/";
export const NTSB_ORDERS_SOURCE =
  "https://www.ntsb.gov/legal/alj/_api/web/lists/getbyTitle('OnO%20Documents')/items";
export const DOI_OIG_REPORTS_SOURCE = "https://www.doioig.gov/reports";
export const DOL_OIG_REPORTS_SOURCE = "https://www.oig.dol.gov/audit-reports-results.htm?s=&y=2026&a=all";
export const DOE_OHA_PSH_SOURCE = "https://www.energy.gov/oha/listings/security-cases";
export const OSC_DISCLOSURES_SOURCE = "https://osc.gov/cases";
export const JTSB_REPORTS_SOURCE = "https://jtsb.mlit.go.jp/airrep.html";
export const USDA_OIG_REPORTS_SOURCE = "https://www.oig.usda.gov/reports/list/audit";
export const NSIA_REPORTS_SOURCE = "https://www.nsia.no/Aviation/Published-reports";
export const TAIC_REPORTS_SOURCE = "https://taic.org.nz/inquiries-recommendations?type=investigation&field_status%5B260%5D=260";
export const CFPB_ORDER_SOURCE = "https://www.consumerfinance.gov/enforcement/actions/";
export const OFAC_ORDER_SOURCE = "https://ofac.treasury.gov/civil-penalties-and-enforcement-information";
export const FRB_ORDER_SOURCE = "https://www.federalreserve.gov/supervisionreg/enforcementactions.htm";
export const FINCEN_ORDER_SOURCE = "https://www.fincen.gov/news/enforcement-actions";
export const FERC_ORDER_SOURCE = "https://www.ferc.gov/civil-penalties/all-civil-penalty-actions-2026";
export const BIS_ORDER_SOURCE = "https://www.bis.gov/enforcement/charging-letters";
export const OCC_CD_SOURCE = "https://apps.occ.gov/EASearch";
export const FDIC_ORDER_SOURCE = "https://orders.fdic.gov/s/";
export const NCUA_ORDER_SOURCE = "https://ncua.gov/news/enforcement-actions/administrative-orders";
export const GMP_SOURCE = "https://www.drug-inspections.canada.ca/gmp/index-en.html";
export const GMP_MD_SOURCE = "https://www.drug-inspections.canada.ca/md/index-en.html";
export const MARINERS_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=13+0&subdistrict=n";
export const MARINERS_D11_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=11+0&subdistrict=n";
export const MARINERS_D7_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=7+0&subdistrict=n";
export const MARINERS_D8_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=8+0&subdistrict=g";
export const MARINERS_D1_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=1+0&subdistrict=n";
export const MARINERS_D5_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=5+0&subdistrict=n";
export const MARINERS_D9_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=9+0&subdistrict=n";
export const MARINERS_D14_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=14+0&subdistrict=n";
export const MARINERS_D17_SOURCE =
  "https://www.navcen.uscg.gov/local-notices-to-mariners?district=17+0&subdistrict=n";

export type PaidRecord = {
  id: string;
  date: string | null;
  firm: string;
  url: string;
  type: string;
};

export type PaidEnvelope = {
  records: PaidRecord[];
  recordCount: number;
  asOf: string | null;
  fetchedAt: string | null;
  source: string;
};

export type PaidBodyWindowEnvelope = PaidEnvelope & {
  paidWindow: number;
  catalogCount: number;
  ids: string[];
  id: string | null;
  before: string | null;
  since: string | null;
  nextBefore: string | null;
  prevBefore: string | null;
  page: number;
  pageCount: number;
};

/** Reject OCR / ASP.NET-style year-2825 and empty dates. */
export function isPlausibleDate(raw: string | null | undefined): raw is string {
  if (!raw) return false;
  const day = raw.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const y = Number(day.slice(0, 4));
  return Number.isFinite(y) && y >= 1990 && y <= 2100;
}

export function honestFetchedAt(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  const y = Number(raw.slice(0, 4));
  if (!Number.isFinite(y) || y < 1990 || y > 2100) return null;
  return raw;
}

function asObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asList(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> => Boolean(asObject(item)));
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();
}

function firstPlausibleDate(...values: unknown[]): string | null {
  for (const value of values) {
    const day = str(value).slice(0, 10);
    if (isPlausibleDate(day)) return day;
  }
  return null;
}

/** Date-only fields may land a day or two after a UTC fetch (timezone / same-day post). */
export const FUTURE_DATE_TOLERANCE_MS = 2 * 24 * 60 * 60 * 1000;

/**
 * A since= day this far past the fetch is a poisoned asOf (year-2028), not a
 * caught-up cursor. Same-year dates after the bag (since=2026-12-31) stay an empty 304.
 */
const POISONED_SINCE_GAP_MS = 366 * 24 * 60 * 60 * 1000;

const RECORD_DATE_KEYS = ["date", "issuedOn", "publishedOn", "inspectedOn", "recordDate"] as const;

/** YYYY-MM-DD ceiling. A missing fetch time uses now, so a year-2028 typo is still not trusted. */
export function recordDateCeilingDay(fetchedAt: unknown, now = Date.now()): string {
  const parsed = typeof fetchedAt === "string" ? Date.parse(fetchedAt) : Number.NaN;
  const base = Number.isFinite(parsed) ? parsed : now;
  return new Date(base + FUTURE_DATE_TOLERANCE_MS).toISOString().slice(0, 10);
}

/**
 * First plausible YYYY-MM-DD that is not after the fetch time (+ tolerance).
 * Later values are skipped so the next sane field can win. Never invents a date.
 */
export function firstTrustedDate(fetchedAt: unknown, ...values: unknown[]): string | null {
  const ceiling = recordDateCeilingDay(fetchedAt);
  for (const value of values) {
    const day = str(value).slice(0, 10);
    if (!isPlausibleDate(day) || day > ceiling) continue;
    return day;
  }
  return null;
}

export function trustedRowDate(row: Record<string, unknown>, fetchedAt: unknown): string | null {
  return firstTrustedDate(fetchedAt, ...RECORD_DATE_KEYS.map((key) => row[key]));
}

/** Newest trusted day across the usual date fields. Ignores a future raw value. */
export function newestTrustedDate(rows: Record<string, unknown>[], fetchedAt: unknown): string | null {
  let best: string | null = null;
  for (const row of rows) {
    for (const key of [...RECORD_DATE_KEYS, "publishedAt"] as const) {
      const day = firstTrustedDate(fetchedAt, row[key]);
      if (day && (!best || day > best)) best = day;
    }
  }
  return best;
}

/** cms_ia datePublished is MM/DD/YYYY. Map that; do not invent a date. */
export function isoFromOfficialDate(raw: unknown): string | null {
  const iso = firstPlausibleDate(raw);
  if (iso) return iso;
  const mdy = str(raw).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!mdy) return null;
  const day = `${mdy[3]}-${mdy[1].padStart(2, "0")}-${mdy[2].padStart(2, "0")}`;
  return isPlausibleDate(day) ? day : null;
}

export function sortRecords(rows: PaidRecord[]): PaidRecord[] {
  return [...rows].sort((a, b) => {
    const dateCmp = (b.date ?? "").localeCompare(a.date ?? "");
    if (dateCmp !== 0) return dateCmp;
    return a.id.localeCompare(b.id);
  });
}

function dedupeById(rows: PaidRecord[]): PaidRecord[] {
  const seen = new Set<string>();
  const out: PaidRecord[] = [];
  for (const row of rows) {
    if (!row.id || seen.has(row.id)) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

export function latestRecordDate(records: PaidRecord[]): string | null {
  return sortRecords(records).find((row) => row.date)?.date ?? null;
}

export type PaidCatalogSlice = {
  records: PaidRecord[];
  id: string | null;
  before: string | null;
  since: string | null;
  nextBefore: string | null;
  prevBefore: string | null;
  page: number;
  pageCount: number;
};

function isDateCursor(raw: string): boolean {
  return raw.length === 10 && isPlausibleDate(raw);
}

/** YYYY-MM-DD or ISO-8601 timestamp. Same watermark shape as ?before= plus a full ISO asOf/fetchedAt. */
export function isTimeCursor(raw: string): boolean {
  if (isDateCursor(raw)) return true;
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) return false;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed);
}

/** Date-only rows are newer when their day is after the watermark day. */
export function recordNewerThanWatermark(row: PaidRecord, since: string): boolean {
  const rowDay = row.date ?? "";
  if (!rowDay) return false;
  const sinceDay = since.slice(0, 10);
  return rowDay > sinceDay;
}

function emptySlice(pageCount: number, extras: Partial<PaidCatalogSlice> = {}): PaidCatalogSlice {
  return {
    records: [],
    id: null,
    before: null,
    since: null,
    nextBefore: null,
    prevBefore: null,
    page: 1,
    pageCount,
    ...extras,
  };
}

/** Newest-first catalog. id= is that one text; since= is newer-than; before=<id> starts after that id; before=<YYYY-MM-DD> starts at the first older date. */
export function slicePaidCatalog(
  catalog: PaidRecord[],
  limit: number,
  opts?: PaidBodyOpts,
): PaidCatalogSlice {
  const pageCount = Math.max(1, Math.ceil(catalog.length / limit) || 1);
  const rawId = str(opts?.id);
  if (rawId) {
    const idx = catalog.findIndex((row) => row.id === rawId);
    const records = idx >= 0 ? [catalog[idx]] : [];
    const page = idx >= 0 ? Math.floor(idx / limit) + 1 : 1;
    return {
      records,
      id: rawId,
      before: null,
      since: null,
      nextBefore: null,
      prevBefore: null,
      page,
      pageCount,
    };
  }
  const rawSince = str(opts?.since);
  const sinceDay = rawSince.slice(0, 10);
  // A watermark a year past the fetch was copied from an untrusted record date.
  // Ignore it so that buyer still sees the current page. A nearer future day
  // (since=2026-12-31 against a September bag) stays an empty delta.
  const ceilingMs = Date.parse(`${recordDateCeilingDay(opts?.fetchedAt)}T00:00:00.000Z`);
  const sinceMs = Date.parse(`${sinceDay}T00:00:00.000Z`);
  const poisonedWatermark =
    Boolean(rawSince) &&
    isPlausibleDate(sinceDay) &&
    Number.isFinite(ceilingMs) &&
    Number.isFinite(sinceMs) &&
    sinceMs - ceilingMs > POISONED_SINCE_GAP_MS;
  if (rawSince && !poisonedWatermark) {
    const newer = isTimeCursor(rawSince)
      ? catalog.filter((row) => recordNewerThanWatermark(row, rawSince))
      : (() => {
          const idx = catalog.findIndex((row) => row.id === rawSince);
          return idx >= 0 ? catalog.slice(0, idx) : [];
        })();
    return emptySlice(pageCount, {
      records: newer,
      since: rawSince,
      nextBefore: newer.length ? (newer[newer.length - 1]?.id ?? null) : null,
      page: 1,
    });
  }
  let start = 0;
  let before: string | null = null;
  const rawBefore = str(opts?.before);
  if (rawBefore) {
    before = rawBefore;
    if (isTimeCursor(rawBefore) || isDateCursor(rawBefore)) {
      const day = rawBefore.slice(0, 10);
      const idx = catalog.findIndex((row) => (row.date ?? "") < day);
      start = idx >= 0 ? idx : catalog.length;
    } else {
      const idx = catalog.findIndex((row) => row.id === rawBefore);
      start = idx >= 0 ? idx + 1 : catalog.length;
    }
  } else if (typeof opts?.page === "number" && Number.isFinite(opts.page) && opts.page >= 1) {
    start = (Math.floor(opts.page) - 1) * limit;
    before = start <= 0 ? null : (catalog[start - 1]?.id ?? null);
  }
  if (start < 0) start = 0;
  const records = catalog.slice(start, start + limit);
  const page = catalog.length === 0 ? 1 : Math.floor(start / limit) + 1;
  const nextBefore =
    start + records.length < catalog.length ? (records[records.length - 1]?.id ?? null) : null;
  const prevStart = Math.max(0, start - limit);
  const prevBefore = start <= 0 ? null : prevStart <= 0 ? null : (catalog[prevStart - 1]?.id ?? null);
  return { records, id: null, before, since: null, nextBefore, prevBefore, page, pageCount };
}

export function attachPaidPageCursors(
  rows: Record<string, unknown>[],
  window = paidBodyWindow(),
  fetchedAt?: unknown,
): Record<string, unknown>[] {
  const dated = rows.map((row) => ({
    row,
    id: officialItemId(row),
    date: trustedRowDate(row, fetchedAt),
  }));
  const sorted = [...dated].sort((a, b) => {
    const dateCmp = (b.date ?? "").localeCompare(a.date ?? "");
    if (dateCmp !== 0) return dateCmp;
    return a.id.localeCompare(b.id);
  });
  const ids = sorted.map((item) => item.id);
  const byId = new Map<string, { page: number; before: string | null }>();
  sorted.forEach((item, index) => {
    const page = Math.floor(index / window) + 1;
    const before = page <= 1 ? null : (ids[(page - 1) * window - 1] ?? null);
    if (item.id && !byId.has(item.id)) byId.set(item.id, { page, before });
  });
  return rows.map((row) => {
    const id = officialItemId(row);
    const cursor = byId.get(id) ?? { page: 1, before: null };
    const date = trustedRowDate(row, fetchedAt);
    const publishedRaw = str(row.publishedAt);
    const publishedAt = firstTrustedDate(fetchedAt, publishedRaw) ? publishedRaw : (date ?? "");
    return { ...row, date, ...(publishedAt ? { publishedAt } : {}), page: cursor.page, before: cursor.before };
  });
}

export type CatalogSearchQuery = {
  q?: string | null;
  before?: string | null;
  date?: string | null;
  paidPath?: string | null;
};

function catalogRowDate(row: Record<string, unknown>, fetchedAt?: unknown): string {
  return trustedRowDate(row, fetchedAt) ?? "";
}

export function searchCatalogRows(rows: Record<string, unknown>[], q: string): Record<string, unknown>[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((row) => {
    // kind, citation, caseNo, and documentId match firm-check. Letter/order bodies stay off this haystack.
    // status (in_force | terminated), orderKind, and endsDocket are searchable. sourceUrl and
    // terminationSourceUrl are not: free ?q= must not start matching those official document URLs.
    const hay = [row.id, row.accession, row.docket, row.dockets, row.citation, row.caseNo, row.documentId, row.kind, row.orderKind, row.endsDocket, row.library, row.firm, row.institution, row.bank, row.creditUnion, row.subject, row.title, row.name, row.device, row.applicant, row.pmaNumber, row.productCode, row.application, row.sponsor, row.substance, row.urn, row.provider, row.permit, row.country, row.post, row.reportNumber, row.aircraft, row.registration, row.lease, row.areaBlock, row.accidentType, row.mine, row.operator, row.state, row.sector, row.classification, row.accidentDate, row.reportDate, row.date, row.issuedOn, row.publishedOn, row.inspectedOn, row.recordDate, row.status]
      .map((value) => str(value).toLowerCase())
      .join(" ");
    return hay.includes(needle);
  });
}

/** Unknown free-manifest ?before=<id>. HTTP 200, empty list, and this hint. The oldest real id stays empty with no hint. */
export const UNKNOWN_CATALOG_ID_BEFORE_HINT =
  "Unknown catalog id. before= takes a catalog id (rows after that id, newest first) or an ISO date (YYYY-MM-DD or a full timestamp).";

function sortCatalogRowsNewestFirst(
  rows: Record<string, unknown>[],
  fetchedAt?: unknown,
): Record<string, unknown>[] {
  return [...rows].sort((a, b) => {
    const dateCmp = catalogRowDate(b, fetchedAt).localeCompare(catalogRowDate(a, fetchedAt));
    if (dateCmp !== 0) return dateCmp;
    return officialItemId(a).localeCompare(officialItemId(b));
  });
}

/**
 * Free ?before=. An ISO date (YYYY-MM-DD or timestamp) keeps earlier dates in input order.
 * A catalog id returns rows after that id in newest-first order (date desc, id asc).
 * Unknown id is an empty list plus UNKNOWN_CATALOG_ID_BEFORE_HINT.
 */
export function applyCatalogBefore(
  rows: Record<string, unknown>[],
  before: string,
  fetchedAt?: unknown,
): { rows: Record<string, unknown>[]; beforeHint: string | null } {
  if (isTimeCursor(before)) {
    const day = before.slice(0, 10);
    return {
      rows: rows.filter((row) => (catalogRowDate(row, fetchedAt) || "") < day),
      beforeHint: null,
    };
  }
  const sorted = sortCatalogRowsNewestFirst(rows, fetchedAt);
  const idx = sorted.findIndex((row) => officialItemId(row) === before);
  if (idx < 0) return { rows: [], beforeHint: UNKNOWN_CATALOG_ID_BEFORE_HINT };
  return { rows: sorted.slice(idx + 1), beforeHint: null };
}

/** Free index filters. date= is a prefix. before= is an ISO date or a catalog id. */
export function filterCatalogRows(
  rows: Record<string, unknown>[],
  query: CatalogSearchQuery = {},
  fetchedAt?: unknown,
): { rows: Record<string, unknown>[]; beforeHint: string | null } {
  let out = rows;
  const q = str(query.q);
  if (q) out = searchCatalogRows(out, q);
  const date = str(query.date);
  if (date) {
    out = out.filter((row) => catalogRowDate(row, fetchedAt).startsWith(date));
  }
  const before = str(query.before);
  if (!before) return { rows: out, beforeHint: null };
  return applyCatalogBefore(out, before, fetchedAt);
}

export function catalogSearchQueryString(query: CatalogSearchQuery = {}): string {
  const q = new URLSearchParams();
  const text = str(query.q);
  const before = str(query.before);
  const date = str(query.date);
  if (text) q.set("q", text);
  if (before) q.set("before", before);
  if (date) q.set("date", date);
  const qs = q.toString();
  return qs ? `?${qs}` : "";
}

export function paidBodyOptsFromSearch(search: string | URLSearchParams): PaidBodyOpts {
  const params =
    typeof search === "string"
      ? new URLSearchParams(search.startsWith("?") || search.includes("=") ? search.replace(/^\?/, "") : "")
      : search;
  const id = str(params.get("id"));
  const before = str(params.get("before"));
  const since = str(params.get("since"));
  const pageRaw = str(params.get("page"));
  const page = Number(pageRaw);
  const out: PaidBodyOpts = {};
  if (id) out.id = id;
  if (before) out.before = before;
  if (since) out.since = since;
  if (Number.isFinite(page) && page >= 1) out.page = Math.floor(page);
  return out;
}

export function paidBodyQueryPath(path: string, opts?: PaidBodyOpts): string {
  const q = new URLSearchParams();
  if (opts?.id) q.set("id", opts.id);
  else if (opts?.since) q.set("since", opts.since);
  else if (opts?.before) q.set("before", opts.before);
  else if (opts?.page && opts.page > 1) q.set("page", String(opts.page));
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}

export function paidOneUrl(paidPath: string, id: string): string {
  return `${paidPath}?id=${encodeURIComponent(id)}`;
}

/** Official deep links that let an agent skip ?id= / the page on a free catalog card. */
export const FREE_OFFICIAL_DEEP_LINK_KEYS = [
  "sourceUrl",
  "officialUrl",
  "pdfUrl",
  "htmlUrl",
  "pageUrl",
] as const;

/** Paid letter/order narrative. Free index JSON omits these even if a cache row still carries them. */
export const FREE_PAID_NARRATIVE_KEYS = [
  "body",
  "text",
  "letter",
  "narrative",
  "observations",
  "fullText",
  "orderText",
  "decisionText",
] as const;

export function isOfficialDeepLinkKey(key: string): boolean {
  return (FREE_OFFICIAL_DEEP_LINK_KEYS as readonly string[]).includes(key);
}

export function isPaidNarrativeKey(key: string): boolean {
  return (FREE_PAID_NARRATIVE_KEYS as readonly string[]).includes(key);
}

export function stripOfficialDeepLinksFromFreeCard(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (isOfficialDeepLinkKey(key) || isPaidNarrativeKey(key)) continue;
    out[key] = value;
  }
  return out;
}

function stripOfficialDeepLinkSchema(schema: unknown): unknown {
  const obj = asObject(schema);
  if (!obj || !Array.isArray(obj.fields)) return schema;
  return {
    ...obj,
    fields: obj.fields.filter((field) => typeof field !== "string" || !isOfficialDeepLinkKey(field)),
  };
}

/** Free discovery only. Paid ?id= / page keep sourceUrl attribution. */
export function stripOfficialDeepLinksFromFreeManifest(manifest: Record<string, unknown>): Record<string, unknown> {
  const listKey = Array.isArray(manifest.cards) ? "cards" : Array.isArray(manifest.letters) ? "letters" : null;
  const next: Record<string, unknown> = { ...manifest };
  if (listKey) {
    next[listKey] = asList(manifest[listKey]).map(stripOfficialDeepLinksFromFreeCard);
  }
  if (manifest.schema) next.schema = stripOfficialDeepLinkSchema(manifest.schema);
  return next;
}

export function decorateExtractedBodyManifest(
  manifest: Record<string, unknown>,
  query: CatalogSearchQuery = {},
): Record<string, unknown> {
  const listKey = Array.isArray(manifest.cards) ? "cards" : Array.isArray(manifest.letters) ? "letters" : null;
  if (!listKey) return stripOfficialDeepLinksFromFreeManifest(manifest);
  const paidPath = str(query.paidPath);
  const fetchedAt = manifest.fetchedAt;
  const attached = attachPaidPageCursors(asList(manifest[listKey]), paidBodyWindow(), fetchedAt);
  const selected = filterCatalogRows(attached, query, fetchedAt);
  const rawAsOf = str(manifest.asOf);
  const asOf = rawAsOf && !firstTrustedDate(fetchedAt, rawAsOf) ? newestTrustedDate(attached, fetchedAt) : manifest.asOf;
  const rows = selected.rows.map((row) => {
    const id = officialItemId(row);
    return paidPath && id ? { ...row, paidUrl: paidOneUrl(paidPath, id) } : row;
  });
  const q = str(query.q);
  const before = str(query.before);
  const date = str(query.date);
  const searching = Boolean(q || before || date);
  return stripOfficialDeepLinksFromFreeManifest({
    ...manifest,
    asOf,
    [listKey]: rows,
    search: q || null,
    before: before || null,
    date: date || null,
    ...(selected.beforeHint ? { beforeHint: selected.beforeHint } : {}),
    ...(searching ? { matchCount: rows.length } : {}),
  });
}

function officialItemId(row: Record<string, unknown>): string {
  return str(row.id) || str(row.docket) || str(row.mediaId) || str(row.inspectionNumber);
}

/** Keep only the windowed official bodies, newest-first to match records[]. */
function withPublishedAt(row: Record<string, unknown>, fetchedAt?: unknown): Record<string, unknown> {
  const publishedRaw = str(row.publishedAt);
  if (publishedRaw && firstTrustedDate(fetchedAt, publishedRaw)) return row;
  const date = trustedRowDate(row, fetchedAt);
  if (!date) {
    if (!publishedRaw) return row;
    const rest = { ...row };
    delete rest.publishedAt;
    return rest;
  }
  return { ...row, publishedAt: date };
}

function windowOfficialItems(
  items: Record<string, unknown>[],
  records: PaidRecord[],
  fetchedAt?: unknown,
): Record<string, unknown>[] {
  const order = new Map(records.map((row, i) => [row.id, i]));
  return items
    .filter((row) => order.has(officialItemId(row)))
    .sort((a, b) => (order.get(officialItemId(a)) ?? 0) - (order.get(officialItemId(b)) ?? 0))
    .map((row) => withPublishedAt(row, fetchedAt));
}

export function normalizeTicksRecords(payload: { ticks?: unknown[] }): PaidRecord[] {
  const out: PaidRecord[] = [];
  for (const row of asList(payload.ticks)) {
    const id = str(row.id);
    if (!id) continue;
    out.push({
      id,
      date: firstPlausibleDate(row.asOf, row.reportDate),
      firm: str(row.market) || str(row.source) || id,
      url: str(row.sourceUrl),
      type: str(row.group) || "tick",
    });
  }
  return sortRecords(dedupeById(out));
}

export function normalizeForm483Records(payload: { letters?: unknown[]; fetchedAt?: unknown }): PaidRecord[] {
  const out: PaidRecord[] = [];
  for (const row of asList(payload.letters)) {
    const body = str(row.body);
    if (!body) continue;
    const id = str(row.id) || str(row.mediaId);
    if (!id) continue;
    out.push({
      id,
      date: firstTrustedDate(payload.fetchedAt, row.publishedOn, row.recordDate, row.issuedOn),
      firm: str(row.firm) || id,
      url: str(row.sourceUrl),
      type: FORM_483_TYPE,
    });
  }
  return sortRecords(dedupeById(out));
}

export function normalizeWarningLetterRecords(payload: { letters?: unknown[]; fetchedAt?: unknown }): PaidRecord[] {
  const out: PaidRecord[] = [];
  for (const row of asList(payload.letters)) {
    if (!str(row.body)) continue;
    const id = str(row.id);
    if (!id) continue;
    out.push({
      id,
      date: firstTrustedDate(payload.fetchedAt, row.issuedOn, row.publishedOn, row.recordDate),
      firm: str(row.firm) || id,
      url: str(row.sourceUrl),
      type: WARNING_LETTER_TYPE,
    });
  }
  return sortRecords(dedupeById(out));
}

function listingSource(payload: { sources?: unknown }, fallback: string): string {
  const sources = asObject(payload.sources);
  const listing =
    str(sources?.listing) ||
    str(sources?.hub) ||
    str(sources?.cder) ||
    str(sources?.catalog) ||
    str(sources?.index) ||
    str(sources?.meeting);
  return listing || fallback;
}

/**
 * First-slice card doors share id / date / institution|firm|bank|creditUnion / sourceUrl / body.
 * Occupied subject keys (bank, creditUnion, holder, substance) map onto firm.
 * Health Canada report cards use inspectedOn instead of date.
 * Empty-body cards stay in the official cache and are not sold as records[].
 */
export function normalizeCardRecords(
  payload: { cards?: unknown[]; fetchedAt?: unknown },
  type: string,
): PaidRecord[] {
  const out: PaidRecord[] = [];
  for (const row of asList(payload.cards)) {
    if (!str(row.body)) continue;
    const id = str(row.id) || str(row.docket) || str(row.mediaId) || str(row.inspectionNumber);
    if (!id) continue;
    out.push({
      id,
      date: firstTrustedDate(payload.fetchedAt, row.date, row.issuedOn, row.publishedOn, row.inspectedOn, row.recordDate),
      firm:
        str(row.firm) ||
        str(row.institution) ||
        str(row.operator) ||
        str(row.bank) ||
        str(row.creditUnion) ||
        str(row.holder) ||
        str(row.substance) ||
        str(row.name) ||
        str(row.provider) ||
        str(row.country) ||
        [str(row.aircraft), str(row.registration)].filter(Boolean).join(" ") ||
        str(row.agency) ||
        str(row.title) ||
        id,
      url: str(row.sourceUrl),
      type,
    });
  }
  return sortRecords(dedupeById(out));
}

export function normalizeImportAlertRecords(payload: { ticks?: unknown[] }): PaidRecord[] {
  const out: PaidRecord[] = [];
  for (const row of asList(payload.ticks)) {
    const alertNumber = str(row.alertNumber);
    const firm = str(row.firm);
    if (!alertNumber || !firm) continue;
    const list = str(row.list);
    const product = str(row.product);
    const id = [alertNumber, list, firm, product].filter(Boolean).join(":");
    out.push({
      id,
      date: isoFromOfficialDate(row.datePublished) ?? firstPlausibleDate(row.asOf),
      firm,
      url: str(row.sourceUrl),
      type: IMPORT_ALERT_TYPE,
    });
  }
  return sortRecords(dedupeById(out));
}

function windowEnvelope(
  catalog: PaidRecord[],
  sliced: PaidCatalogSlice,
  limit: number,
  fetchedAt: unknown,
): Omit<PaidBodyWindowEnvelope, "records" | "source"> {
  const records = sliced.records;
  const one = Boolean(sliced.id);
  const catalogTip = latestRecordDate(catalog);
  return {
    asOf: sliced.since != null ? catalogTip : latestRecordDate(records),
    fetchedAt: honestFetchedAt(fetchedAt),
    recordCount: records.length,
    ids: records.map((row) => row.id),
    paidWindow: one ? 1 : limit,
    catalogCount: catalog.length,
    id: sliced.id,
    before: sliced.before,
    since: sliced.since,
    nextBefore: sliced.nextBefore,
    prevBefore: sliced.prevBefore,
    page: sliced.page,
    pageCount: sliced.pageCount,
  };
}

function paidCardBody<T extends { cards?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown }>(
  payload: T,
  type: string,
  fallbackSource: string,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  const catalog = normalizeCardRecords(payload, type);
  const limit = paidBodyWindow(opts?.window);
  const fetchedAt = typeof payload.fetchedAt === "string" ? payload.fetchedAt : null;
  const sliced = slicePaidCatalog(catalog, limit, { ...opts, fetchedAt });
  const records = sliced.records;
  return {
    ...payload,
    cards: windowOfficialItems(asList(payload.cards), records, fetchedAt),
    source: listingSource(payload, fallbackSource),
    records,
    ...windowEnvelope(catalog, sliced, limit, payload.fetchedAt),
  };
}

export function paidTicksBody<T extends { ticks?: unknown[]; fetchedAt?: unknown; sources?: unknown }>(
  payload: T,
): T & PaidEnvelope {
  const records = normalizeTicksRecords(payload);
  return {
    ...payload,
    asOf: latestRecordDate(records),
    fetchedAt: honestFetchedAt(payload.fetchedAt),
    source: TICKS_CACHE_SOURCE,
    records,
    recordCount: records.length,
  };
}

export function paidForm483Body<T extends { letters?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown }>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  const catalog = normalizeForm483Records(payload);
  const limit = paidBodyWindow(opts?.window);
  const fetchedAt = typeof payload.fetchedAt === "string" ? payload.fetchedAt : null;
  const sliced = slicePaidCatalog(catalog, limit, { ...opts, fetchedAt });
  const records = sliced.records;
  return {
    ...payload,
    letters: windowOfficialItems(asList(payload.letters), records, fetchedAt),
    source: listingSource(
      payload,
      "https://www.fda.gov/about-fda/office-inspections-and-investigations/oii-foia-electronic-reading-room",
    ),
    records,
    ...windowEnvelope(catalog, sliced, limit, payload.fetchedAt),
  };
}

export function paidWarningLettersBody<
  T extends { letters?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  const catalog = normalizeWarningLetterRecords(payload);
  const limit = paidBodyWindow(opts?.window);
  const fetchedAt = typeof payload.fetchedAt === "string" ? payload.fetchedAt : null;
  const sliced = slicePaidCatalog(catalog, limit, { ...opts, fetchedAt });
  const records = sliced.records;
  return {
    ...payload,
    letters: windowOfficialItems(asList(payload.letters), records, fetchedAt),
    source: listingSource(
      payload,
      "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters",
    ),
    records,
    ...windowEnvelope(catalog, sliced, limit, payload.fetchedAt),
  };
}

type CardPayload = { cards?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown };

export function paidCmaCa98Body<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CMA_CA98_TYPE, CMA_CA98_SOURCE, opts);
}

export function paidEmaReferralsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EMA_REFERRALS_TYPE, EMA_REFERRALS_SOURCE, opts);
}

export function paidCderReviewsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CDER_REVIEWS_TYPE, CDER_REVIEWS_SOURCE, opts);
}

export function paidNpdesPermitsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NPDES_PERMITS_TYPE, NPDES_PERMITS_SOURCE, opts);
}

export function paidOfstedInspectionsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OFSTED_INSPECTIONS_TYPE, OFSTED_INSPECTIONS_SOURCE, opts);
}

export function paidOfwatEnforcementBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OFWAT_ENFORCEMENT_TYPE, OFWAT_ENFORCEMENT_SOURCE, opts);
}

export function paidOfgemEnforcementBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OFGEM_ENFORCEMENT_TYPE, OFGEM_ENFORCEMENT_SOURCE, opts);
}

export function paidGainBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, GAIN_TYPE, GAIN_SOURCE, opts);
}

export function paidOrrEnforcementBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, ORR_ENFORCEMENT_TYPE, ORR_ENFORCEMENT_SOURCE, opts);
}

export function paidPhmsaOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, PHMSA_ORDERS_TYPE, PHMSA_ORDERS_SOURCE, opts);
}

export function paidAaibReportsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, AAIB_REPORTS_TYPE, AAIB_REPORTS_SOURCE, opts);
}

export function paidEisReportsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EIS_REPORTS_TYPE, EIS_REPORTS_SOURCE, opts);
}

export function paidFsisHumaneBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FSIS_HUMANE_TYPE, FSIS_HUMANE_SOURCE, opts);
}

export function paidEpaCafoBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EPA_CAFO_TYPE, EPA_CAFO_SOURCE, opts);
}

export function paidFmshrcOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FMSHRC_ORDERS_TYPE, FMSHRC_ORDERS_SOURCE, opts);
}

export function paidBseeReportsBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, BSEE_REPORTS_TYPE, BSEE_REPORTS_SOURCE, opts);
}

export function paidOshrcOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OSHRC_ORDERS_TYPE, OSHRC_ORDERS_SOURCE, opts);
}

export function paidEpaAljBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EPA_ALJ_TYPE, EPA_ALJ_SOURCE, opts);
}

export function paidEpaEabBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EPA_EAB_TYPE, EPA_EAB_SOURCE, opts);
}

export function paidFaaCivilPenaltyBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FAA_CIVIL_PENALTY_TYPE, FAA_CIVIL_PENALTY_SOURCE, opts);
}

export function paidStbDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, STB_DECISIONS_TYPE, STB_DECISIONS_SOURCE, opts);
}

export function paidOaljDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OALJ_DECISIONS_TYPE, OALJ_DECISIONS_SOURCE, opts);
}

export function paidFmcOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FMC_ORDERS_TYPE, FMC_ORDERS_SOURCE, opts);
}

export function paidFtcOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FTC_ORDERS_TYPE, FTC_ORDERS_SOURCE, opts);
}

export function paidNlrbDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NLRB_DECISIONS_TYPE, NLRB_DECISIONS_SOURCE, opts);
}

export function paidFlraDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FLRA_DECISIONS_TYPE, FLRA_DECISIONS_SOURCE, opts);
}

export function paidEcabDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, ECAB_DECISIONS_TYPE, ECAB_DECISIONS_SOURCE, opts);
}

export function paidFccEbOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FCC_EB_ORDERS_TYPE, FCC_EB_ORDERS_SOURCE, opts);
}

export function paidNmbDeterminationsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NMB_DETERMINATIONS_TYPE, NMB_DETERMINATIONS_SOURCE, opts);
}

export function paidEeocAppellateBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, EEOC_APPELLATE_TYPE, EEOC_APPELLATE_SOURCE, opts);
}

export function paidTtabDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, TTAB_DECISIONS_TYPE, TTAB_DECISIONS_SOURCE, opts);
}

export function paidIblaDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, IBLA_DECISIONS_TYPE, IBLA_DECISIONS_SOURCE, opts);
}

export function paidCcbDeterminationsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CCB_DETERMINATIONS_TYPE, CCB_DETERMINATIONS_SOURCE, opts);
}

export function paidUscgAljDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, USCG_ALJ_DECISIONS_TYPE, USCG_ALJ_DECISIONS_SOURCE, opts);
}

export function paidCbcaDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CBCA_DECISIONS_TYPE, CBCA_DECISIONS_SOURCE, opts);
}

export function paidMspbDecisionsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, MSPB_DECISIONS_TYPE, MSPB_DECISIONS_SOURCE, opts);
}

export function paidFercIssuancesBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FERC_ISSUANCES_TYPE, FERC_ISSUANCES_SOURCE, opts);
}

export function paidCftcReparationsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CFTC_REPARATIONS_TYPE, CFTC_REPARATIONS_SOURCE, opts);
}

export function paidMshaFatalsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, MSHA_FATALS_TYPE, MSHA_FATALS_SOURCE, opts);
}

export function paidPmaSsedBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, PMA_SSED_TYPE, PMA_SSED_SOURCE, opts);
}

export function paidCberReviewsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CBER_REVIEWS_TYPE, CBER_REVIEWS_SOURCE, opts);
}

export function paidNioshFffippBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NIOSH_FFFIPP_TYPE, NIOSH_FFFIPP_SOURCE, opts);
}

export function paidDhsOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DHS_OIG_REPORTS_TYPE, DHS_OIG_REPORTS_SOURCE, opts);
}

export function paidDotOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DOT_OIG_REPORTS_TYPE, DOT_OIG_REPORTS_SOURCE, opts);
}

export function paidDojOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DOJ_OIG_REPORTS_TYPE, DOJ_OIG_REPORTS_SOURCE, opts);
}

export function paidTreasuryOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, TREASURY_OIG_REPORTS_TYPE, TREASURY_OIG_REPORTS_SOURCE, opts);
}

export function paidNtsbOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NTSB_ORDERS_TYPE, NTSB_ORDERS_SOURCE, opts);
}

export function paidDoiOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DOI_OIG_REPORTS_TYPE, DOI_OIG_REPORTS_SOURCE, opts);
}

export function paidDolOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DOL_OIG_REPORTS_TYPE, DOL_OIG_REPORTS_SOURCE, opts);
}

export function paidDoeOhaPshBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DOE_OHA_PSH_TYPE, DOE_OHA_PSH_SOURCE, opts);
}

export function paidOscDisclosuresBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OSC_DISCLOSURES_TYPE, OSC_DISCLOSURES_SOURCE, opts);
}

export function paidJtsbReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, JTSB_REPORTS_TYPE, JTSB_REPORTS_SOURCE, opts);
}

export function paidUsdaOigReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, USDA_OIG_REPORTS_TYPE, USDA_OIG_REPORTS_SOURCE, opts);
}

export function paidNsiaReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NSIA_REPORTS_TYPE, NSIA_REPORTS_SOURCE, opts);
}

export function paidTaicReportsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, TAIC_REPORTS_TYPE, TAIC_REPORTS_SOURCE, opts);
}

export function paidIcoMpnBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, ICO_MPN_TYPE, ICO_MPN_SOURCE, opts);
}

export function paidFtcWlBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FTC_WL_TYPE, FTC_WL_SOURCE, opts);
}

export function paidUntitledLettersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, UNTITLED_LETTER_TYPE, UNTITLED_LETTER_SOURCE, opts);
}

export function paidAirLettersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, AIR_LETTER_TYPE, AIR_LETTER_SOURCE, opts);
}

export function paidCftcOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CFTC_ORDER_TYPE, CFTC_ORDER_SOURCE, opts);
}

export function paidFifraOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FIFRA_ORDER_TYPE, FIFRA_ORDER_SOURCE, opts);
}

export function paidDenovoOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, DENOVO_ORDER_TYPE, DENOVO_ORDER_SOURCE, opts);
}

export function paidTtbOicBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, TTB_OIC_TYPE, TTB_OIC_SOURCE, opts);
}

export function paidSuperfundRodsBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, SUPERFUND_ROD_TYPE, SUPERFUND_ROD_SOURCE, opts);
}

export function paidPcacBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, PCAC_TYPE, PCAC_SOURCE, opts);
}

export function paidAwaBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, AWA_TYPE, AWA_SOURCE, opts);
}

export function paidSwissparBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, SWISSPAR_TYPE, SWISSPAR_SOURCE, opts);
}

export function paidCfpbOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, CFPB_ORDER_TYPE, CFPB_ORDER_SOURCE, opts);
}

export function paidOfacOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OFAC_ORDER_TYPE, OFAC_ORDER_SOURCE, opts);
}

export function paidFrbOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FRB_ORDER_TYPE, FRB_ORDER_SOURCE, opts);
}

export function paidFincenOrdersBody<T extends CardPayload>(
  payload: T,
  opts?: PaidBodyOpts,
): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FINCEN_ORDER_TYPE, FINCEN_ORDER_SOURCE, opts);
}

export function paidFercOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FERC_ORDER_TYPE, FERC_ORDER_SOURCE, opts);
}

export function paidBisOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, BIS_ORDER_TYPE, BIS_ORDER_SOURCE, opts);
}

export function paidOccCdBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, OCC_CD_TYPE, OCC_CD_SOURCE, opts);
}

export function paidFdicOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, FDIC_ORDER_TYPE, FDIC_ORDER_SOURCE, opts);
}

export function paidNcuaOrdersBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, NCUA_ORDER_TYPE, NCUA_ORDER_SOURCE, opts);
}

export function paidGmpBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, GMP_TYPE, GMP_SOURCE, opts);
}

export function paidGmpMdBody<T extends CardPayload>(payload: T, opts?: PaidBodyOpts): T & PaidBodyWindowEnvelope {
  return paidCardBody(payload, GMP_MD_TYPE, GMP_MD_SOURCE, opts);
}

/** Official Light List Number already copied into notice text by the LNM walker. */
export function officialLlnr(text: string): string {
  return text.match(/\bLLNR\s+(\d{4,5}(?:\.\d+)?)\b/)?.[1] ?? "";
}

/** Aid name before LLNR, or the MSI title lead. Official text only. */
export function officialNoticeTitle(text: string): string {
  const aid = text.split(/\s+LLNR\s+/)[0]?.trim() ?? "";
  if (aid && aid !== text.trim()) return aid;
  const lead = text.split(/\s{2,}|\s+-\s+/)[0]?.trim() ?? "";
  return lead.slice(0, 80);
}

/**
 * LNM notices[] is week / section / waterway / text / sourceUrl — not cards[].
 * id is composed from official columns (week + section + LLNR or waterway),
 * same idea as import-alerts. firm is the official waterway/chart/title, never a company.
 * Empty-text notices stay in notices[] and are not sold as records[].
 */
export function normalizeMarinersRecords(
  payload: { notices?: unknown[]; asOf?: unknown },
  type: string,
): PaidRecord[] {
  const editionDate = firstPlausibleDate(payload.asOf);
  const out: PaidRecord[] = [];
  for (const row of asList(payload.notices)) {
    const text = str(row.text);
    if (!text) continue;
    const week = str(row.week);
    const section = str(row.section);
    const waterway = str(row.waterway);
    const llnr = officialLlnr(text);
    const title = officialNoticeTitle(text);
    const id = [week, section, llnr || waterway || title].filter(Boolean).join(":");
    if (!id) continue;
    const dateInText = text.match(/\b(?:19|20)\d{2}-\d{2}-\d{2}\b/)?.[0];
    out.push({
      id,
      date: firstPlausibleDate(dateInText, editionDate),
      firm: waterway || title || section || id,
      url: str(row.sourceUrl),
      type,
    });
  }
  return sortRecords(dedupeById(out));
}

function paidNoticeBody<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T, type: string, fallbackSource: string): T & PaidEnvelope {
  const records = normalizeMarinersRecords(payload, type);
  return {
    ...payload,
    asOf: firstPlausibleDate(payload.asOf) ?? latestRecordDate(records),
    fetchedAt: honestFetchedAt(payload.fetchedAt),
    source: listingSource(payload, fallbackSource),
    records,
    recordCount: records.length,
  };
}

export function paidMarinersBody<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_TYPE, MARINERS_SOURCE);
}

export function paidMarinersD11Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D11_TYPE, MARINERS_D11_SOURCE);
}

export function paidMarinersD7Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D7_TYPE, MARINERS_D7_SOURCE);
}

export function paidMarinersD8Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D8_TYPE, MARINERS_D8_SOURCE);
}

export function paidMarinersD1Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D1_TYPE, MARINERS_D1_SOURCE);
}

export function paidMarinersD5Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D5_TYPE, MARINERS_D5_SOURCE);
}

export function paidMarinersD9Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D9_TYPE, MARINERS_D9_SOURCE);
}

export function paidMarinersD14Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D14_TYPE, MARINERS_D14_SOURCE);
}

export function paidMarinersD17Body<
  T extends { notices?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  return paidNoticeBody(payload, MARINERS_D17_TYPE, MARINERS_D17_SOURCE);
}

export function paidImportAlertsBody<
  T extends { ticks?: unknown[]; fetchedAt?: unknown; asOf?: unknown; sources?: unknown },
>(payload: T): T & PaidEnvelope {
  const records = normalizeImportAlertRecords(payload);
  return {
    ...payload,
    asOf: firstPlausibleDate(payload.asOf) ?? latestRecordDate(records),
    fetchedAt: honestFetchedAt(payload.fetchedAt),
    source: listingSource(payload, IMPORT_ALERT_SOURCE),
    records,
    recordCount: records.length,
  };
}

export const RECORD_FIELDS = ["id", "date", "firm", "url", "type"] as const;

/** Buyer-facing refresh line. Shared by GET /, /llms.txt, /.well-known/x402, and /openapi.json. */
export const COLLECT_CADENCE =
  "Refreshed twice daily, about 07:45 and 19:45 America/Boise. An unchanged official asOf means there is no new data.";

/** Buyer-facing 429 line. Upstream collect throttling stays off this copy. */
export const HTTP_429_COPY =
  "HTTP 429 is not a SKU and is not a subscription. If this host returns 429, honor Retry-After and poll with ?since= or If-None-Match.";

/**
 * Paid ?id= window whose id is not in the sold catalog.
 * Fail open unless this body is the id-scoped window for that exact id.
 */
export function extractedIdMissing(body: unknown, id: string): boolean {
  if (!id || !body || typeof body !== "object") return false;
  const row = body as { id?: unknown; ids?: unknown; records?: unknown };
  if (row.id !== id) return false;
  const ids = Array.isArray(row.ids) ? row.ids : [];
  if (ids.some((value) => String(value) === id)) return false;
  const records = Array.isArray(row.records) ? row.records : [];
  return !records.some((item) => {
    if (!item || typeof item !== "object") return false;
    return String((item as { id?: unknown }).id ?? "") === id;
  });
}

export function snapshotEtag(parts: {
  sku: string;
  fetchedAt?: string | null;
  asOf?: string | null;
  ids: string[];
}): string {
  const material = [parts.sku, parts.fetchedAt ?? "", parts.asOf ?? "", String(parts.ids.length), parts.ids.join("\n")].join(
    "\0",
  );
  return `"${createHash("sha1").update(material).digest("hex")}"`;
}

export function ifNoneMatchHits(header: string | string[] | undefined, etag: string): boolean {
  const raw = Array.isArray(header) ? header.join(",") : header;
  if (!raw || !etag) return false;
  const want = etag.replace(/^W\//, "").trim();
  return raw.split(",").some((part) => {
    const token = part.trim();
    if (token === "*") return true;
    return token.replace(/^W\//, "").trim() === want;
  });
}

export function tableUnchangedSince(
  snapshot: { fetchedAt?: string | null; asOf?: string | null },
  since: string | null | undefined,
): boolean {
  const watermark = str(since);
  if (!watermark) return false;
  const fetchedAt = str(snapshot.fetchedAt);
  const asOf = str(snapshot.asOf);
  if (isTimeCursor(watermark)) {
    if (watermark.includes("T") && fetchedAt && fetchedAt <= watermark) return true;
    const day = watermark.slice(0, 10);
    if (asOf && asOf <= day && (!fetchedAt || fetchedAt.slice(0, 10) <= day)) return true;
  }
  return false;
}

export function etagFromPaidEnvelope(
  sku: string,
  body: { fetchedAt?: unknown; asOf?: unknown; records?: unknown; ids?: unknown },
): string {
  const records = Array.isArray(body.records) ? body.records : [];
  const idsFromBody = Array.isArray(body.ids) ? body.ids.map((id) => str(id)).filter(Boolean) : [];
  const ids =
    idsFromBody.length > 0
      ? idsFromBody
      : records
          .map((row) => (row && typeof row === "object" ? str((row as { id?: unknown }).id) : ""))
          .filter(Boolean);
  return snapshotEtag({
    sku,
    fetchedAt: typeof body.fetchedAt === "string" ? body.fetchedAt : null,
    asOf: typeof body.asOf === "string" ? body.asOf : null,
    ids,
  });
}
