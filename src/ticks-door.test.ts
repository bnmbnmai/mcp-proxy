import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AddressInfo } from "node:net";
import assert from "node:assert/strict";
import { handleRequest, PAY_TO, TICKS_PATH, USDC_BASE, DEFAULT_TICKS_DIR, loadTicks, MANIFEST_PATH, CATALOG_PATH, WELL_KNOWN_PATH, OPENAPI_PATH, LLMS_PATH, MCP_PATH, SAMPLE_PATH, X402LIST_PATH, PRODUCT_PUBLIC_ID, PRODUCT_NAME, TICKS_COMMODITY_SET, X402SCAN_SERVER_URL, NETWORK_V1, NETWORK_V2, bazaarExtension, paidOutputJsonSchema, settlementReceiptHeaders, settlementFailureHeaders, cdpEnvStatus, facilitatorPaymentRequirements, facilitatorBody, facilitatorExtra, facilitatorFailureDetail, cdpFacilitatorBodyProblems, inspectPaymentHeader, paymentHeaderShapeLine, PUBLIC_BAZAAR_SKUS, isPublicBazaarSku, publicBazaarSkus, paymentRequiredBody, paymentRequiredV2, paymentExtra, sku402Description, isOrganicHay, isWaterTick, buildTicksManifest, countWord } from "./ticks-door.js";
import { EXTRACTED_BODY_SKUS, PAGE_AMOUNT_ATOMIC, SINGLE_DOC_AMOUNT_ATOMIC } from "./paid-records.js";
import {
  IMPORT_ALERTS_AMOUNT_ATOMIC,
  IMPORT_ALERTS_MANIFEST_PATH,
  IMPORT_ALERTS_PATH,
  TICKS_AMOUNT_ATOMIC,
} from "./import-alerts.js";
import {
  MARINERS_AMOUNT_ATOMIC,
  MARINERS_D7_MANIFEST_PATH,
  MARINERS_D7_PATH,
  MARINERS_D1_MANIFEST_PATH,
  MARINERS_D1_PATH,
  MARINERS_D5_PATH,
  MARINERS_D8_MANIFEST_PATH,
  MARINERS_D8_PATH,
  MARINERS_D9_PATH,
  MARINERS_D11_MANIFEST_PATH,
  MARINERS_D11_PATH,
  MARINERS_D14_PATH,
  MARINERS_D17_PATH,
  MARINERS_MANIFEST_PATH,
  MARINERS_PATH,
} from "./mariners.js";
import {
  WARNING_LETTERS_AMOUNT_ATOMIC,
  WARNING_LETTERS_MANIFEST_PATH,
  WARNING_LETTERS_PATH,
} from "./warning-letters.js";
import {
  UNTITLED_LETTERS_AMOUNT_ATOMIC,
  UNTITLED_LETTERS_MANIFEST_PATH,
  UNTITLED_LETTERS_PATH,
} from "./untitled-letters.js";
import {
  AWA_AMOUNT_ATOMIC,
  AWA_MANIFEST_PATH,
  AWA_PATH,
} from "./awa.js";
import {
  SWISSPAR_AMOUNT_ATOMIC,
  SWISSPAR_MANIFEST_PATH,
  SWISSPAR_PATH,
} from "./swisspar.js";
import {
  PCAC_AMOUNT_ATOMIC,
  PCAC_MANIFEST_PATH,
  PCAC_PATH,
} from "./pcac.js";
import {
  FTC_WL_AMOUNT_ATOMIC,
  FTC_WL_MANIFEST_PATH,
  FTC_WL_PATH,
} from "./ftc-wl.js";
import {
  CFPB_ORDERS_AMOUNT_ATOMIC,
  CFPB_ORDERS_MANIFEST_PATH,
  CFPB_ORDERS_PATH,
} from "./cfpb-orders.js";
import {
  OCC_CD_AMOUNT_ATOMIC,
  OCC_CD_MANIFEST_PATH,
  OCC_CD_PATH,
} from "./occ-cd.js";
import {
  FDIC_ORDERS_AMOUNT_ATOMIC,
  FDIC_ORDERS_MANIFEST_PATH,
  FDIC_ORDERS_PATH,
} from "./fdic-orders.js";
import {
  FRB_ORDERS_AMOUNT_ATOMIC,
  FRB_ORDERS_MANIFEST_PATH,
  FRB_ORDERS_PATH,
} from "./frb-orders.js";
import {
  NCUA_ORDERS_AMOUNT_ATOMIC,
  NCUA_ORDERS_MANIFEST_PATH,
  NCUA_ORDERS_PATH,
} from "./ncua-orders.js";
import {
  FINCEN_ORDERS_AMOUNT_ATOMIC,
  FINCEN_ORDERS_MANIFEST_PATH,
  FINCEN_ORDERS_PATH,
} from "./fincen-orders.js";
import {
  FERC_ORDERS_AMOUNT_ATOMIC,
  FERC_ORDERS_MANIFEST_PATH,
  FERC_ORDERS_PATH,
} from "./ferc-orders.js";
import {
  OFAC_ORDERS_AMOUNT_ATOMIC,
  OFAC_ORDERS_MANIFEST_PATH,
  OFAC_ORDERS_PATH,
} from "./ofac-orders.js";
import {
  BIS_ORDERS_AMOUNT_ATOMIC,
  BIS_ORDERS_MANIFEST_PATH,
  BIS_ORDERS_PATH,
} from "./bis-orders.js";
import {
  CFTC_ORDERS_AMOUNT_ATOMIC,
  CFTC_ORDERS_MANIFEST_PATH,
  CFTC_ORDERS_PATH,
} from "./cftc-orders.js";
import {
  FIFRA_ORDERS_AMOUNT_ATOMIC,
  FIFRA_ORDERS_MANIFEST_PATH,
  FIFRA_ORDERS_PATH,
} from "./fifra-orders.js";
import {
  DENOVO_ORDERS_AMOUNT_ATOMIC,
  DENOVO_ORDERS_MANIFEST_PATH,
  DENOVO_ORDERS_PATH,
} from "./denovo-orders.js";
import {
  TTB_OIC_AMOUNT_ATOMIC,
  TTB_OIC_MANIFEST_PATH,
  TTB_OIC_PATH,
} from "./ttb-oic.js";
import {
  AIR_LETTERS_AMOUNT_ATOMIC,
  AIR_LETTERS_MANIFEST_PATH,
  AIR_LETTERS_PATH,
} from "./air-letters.js";
import {
  SUPERFUND_RODS_AMOUNT_ATOMIC,
  SUPERFUND_RODS_MANIFEST_PATH,
  SUPERFUND_RODS_PATH,
} from "./superfund-rods.js";
import {
  ICO_MPN_AMOUNT_ATOMIC,
  ICO_MPN_MANIFEST_PATH,
  ICO_MPN_PATH,
} from "./ico-mpn.js";
import {
  CMA_CA98_AMOUNT_ATOMIC,
  CMA_CA98_MANIFEST_PATH,
  CMA_CA98_PATH,
} from "./cma-ca98.js";
import {
  EMA_REFERRALS_AMOUNT_ATOMIC,
  EMA_REFERRALS_MANIFEST_PATH,
  EMA_REFERRALS_PATH,
} from "./ema-referrals.js";
import {
  CDER_REVIEWS_AMOUNT_ATOMIC,
  CDER_REVIEWS_MANIFEST_PATH,
  CDER_REVIEWS_PATH,
} from "./cder-reviews.js";
import {
  NPDES_PERMITS_AMOUNT_ATOMIC,
  NPDES_PERMITS_MANIFEST_PATH,
  NPDES_PERMITS_PATH,
} from "./npdes-permits.js";
import {
  OFSTED_INSPECTIONS_AMOUNT_ATOMIC,
  OFSTED_INSPECTIONS_MANIFEST_PATH,
  OFSTED_INSPECTIONS_PATH,
} from "./ofsted-inspections.js";
import {
  OFWAT_ENFORCEMENT_AMOUNT_ATOMIC,
  OFWAT_ENFORCEMENT_MANIFEST_PATH,
  OFWAT_ENFORCEMENT_PATH,
} from "./ofwat-enforcement.js";
import {
  OFGEM_ENFORCEMENT_AMOUNT_ATOMIC,
  OFGEM_ENFORCEMENT_MANIFEST_PATH,
  OFGEM_ENFORCEMENT_PATH,
} from "./ofgem-enforcement.js";
import {
  GAIN_AMOUNT_ATOMIC,
  GAIN_MANIFEST_PATH,
  GAIN_PATH,
} from "./gain.js";
import {
  ORR_ENFORCEMENT_AMOUNT_ATOMIC,
  ORR_ENFORCEMENT_MANIFEST_PATH,
  ORR_ENFORCEMENT_PATH,
} from "./orr-enforcement.js";
import {
  PHMSA_ORDERS_AMOUNT_ATOMIC,
  PHMSA_ORDERS_MANIFEST_PATH,
  PHMSA_ORDERS_PATH,
} from "./phmsa-orders.js";
import {
  AAIB_REPORTS_AMOUNT_ATOMIC,
  AAIB_REPORTS_MANIFEST_PATH,
  AAIB_REPORTS_PATH,
} from "./aaib-reports.js";
import {
  CSB_REPORTS_AMOUNT_ATOMIC,
  CSB_REPORTS_MANIFEST_PATH,
  CSB_REPORTS_PATH,
} from "./csb-reports.js";
import {
  HHS_OIG_REPORTS_AMOUNT_ATOMIC,
  HHS_OIG_REPORTS_MANIFEST_PATH,
  HHS_OIG_REPORTS_PATH,
} from "./hhs-oig-reports.js";
import {
  EIS_REPORTS_AMOUNT_ATOMIC,
  EIS_REPORTS_MANIFEST_PATH,
  EIS_REPORTS_PATH,
} from "./eis-reports.js";
import {
  FSIS_HUMANE_AMOUNT_ATOMIC,
  FSIS_HUMANE_MANIFEST_PATH,
  FSIS_HUMANE_PATH,
} from "./fsis-humane.js";
import {
  EPA_CAFO_AMOUNT_ATOMIC,
  EPA_CAFO_MANIFEST_PATH,
  EPA_CAFO_PATH,
} from "./epa-cafo.js";
import {
  FMSHRC_ORDERS_AMOUNT_ATOMIC,
  FMSHRC_ORDERS_MANIFEST_PATH,
  FMSHRC_ORDERS_PATH,
} from "./fmshrc-orders.js";
import {
  BSEE_REPORTS_AMOUNT_ATOMIC,
  BSEE_REPORTS_MANIFEST_PATH,
  BSEE_REPORTS_PATH,
} from "./bsee-reports.js";
import {
  OSHRC_ORDERS_AMOUNT_ATOMIC,
  OSHRC_ORDERS_MANIFEST_PATH,
  OSHRC_ORDERS_PATH,
} from "./oshrc-orders.js";
import {
  EPA_ALJ_AMOUNT_ATOMIC,
  EPA_ALJ_MANIFEST_PATH,
  EPA_ALJ_PATH,
} from "./epa-alj.js";
import {
  EPA_EAB_AMOUNT_ATOMIC,
  EPA_EAB_MANIFEST_PATH,
  EPA_EAB_PATH,
} from "./epa-eab.js";
import {
  FAA_CIVIL_PENALTY_AMOUNT_ATOMIC,
  FAA_CIVIL_PENALTY_MANIFEST_PATH,
  FAA_CIVIL_PENALTY_PATH,
} from "./faa-civil-penalty.js";
import {
  STB_DECISIONS_AMOUNT_ATOMIC,
  STB_DECISIONS_MANIFEST_PATH,
  STB_DECISIONS_PATH,
} from "./stb-decisions.js";
import {
  OALJ_DECISIONS_AMOUNT_ATOMIC,
  OALJ_DECISIONS_MANIFEST_PATH,
  OALJ_DECISIONS_PATH,
} from "./oalj-decisions.js";
import {
  FMC_ORDERS_AMOUNT_ATOMIC,
  FMC_ORDERS_MANIFEST_PATH,
  FMC_ORDERS_PATH,
} from "./fmc-orders.js";
import {
  FTC_ORDERS_AMOUNT_ATOMIC,
  FTC_ORDERS_MANIFEST_PATH,
  FTC_ORDERS_PATH,
} from "./ftc-orders.js";
import {
  NLRB_DECISIONS_AMOUNT_ATOMIC,
  NLRB_DECISIONS_MANIFEST_PATH,
  NLRB_DECISIONS_PATH,
} from "./nlrb-decisions.js";
import {
  BODY_NEEDLE_USMC,
  FLRA_DECISIONS_AMOUNT_ATOMIC,
  FLRA_DECISIONS_MANIFEST_PATH,
  FLRA_DECISIONS_PATH,
} from "./flra-decisions.js";
import {
  BODY_NEEDLE_CP,
  ECAB_DECISIONS_AMOUNT_ATOMIC,
  ECAB_DECISIONS_MANIFEST_PATH,
  ECAB_DECISIONS_PATH,
} from "./ecab-decisions.js";
import {
  BODY_NEEDLE_VZ,
  FCC_EB_ORDERS_AMOUNT_ATOMIC,
  FCC_EB_ORDERS_MANIFEST_PATH,
  FCC_EB_ORDERS_PATH,
} from "./fcc-eb-orders.js";
import {
  BODY_NEEDLE_R7687,
  NMB_DETERMINATIONS_AMOUNT_ATOMIC,
  NMB_DETERMINATIONS_MANIFEST_PATH,
  NMB_DETERMINATIONS_PATH,
} from "./nmb-determinations.js";
import {
  BODY_NEEDLE_2858,
  EEOC_APPELLATE_AMOUNT_ATOMIC,
  EEOC_APPELLATE_MANIFEST_PATH,
  EEOC_APPELLATE_PATH,
} from "./eeoc-appellate.js";
import {
  BODY_NEEDLE_DERMALIZE,
  TTAB_DECISIONS_AMOUNT_ATOMIC,
  TTAB_DECISIONS_MANIFEST_PATH,
  TTAB_DECISIONS_PATH,
} from "./ttab-decisions.js";
import {
  BODY_NEEDLE_MAVERICK,
  IBLA_DECISIONS_AMOUNT_ATOMIC,
  IBLA_DECISIONS_MANIFEST_PATH,
  IBLA_DECISIONS_PATH,
} from "./ibla-decisions.js";
import {
  BODY_NEEDLE_LAU,
  BODY_NEEDLE_LAU_OPINION,
  CCB_DETERMINATIONS_AMOUNT_ATOMIC,
  CCB_DETERMINATIONS_MANIFEST_PATH,
  CCB_DETERMINATIONS_PATH,
} from "./ccb-determinations.js";
import {
  BODY_NEEDLE_SINGLETON,
  BODY_NEEDLE_TREVINO,
  BODY_NEEDLE_TREVINO_EA,
  BODY_NEEDLE_WOOTEN,
  USCG_ALJ_DECISIONS_AMOUNT_ATOMIC,
  USCG_ALJ_DECISIONS_MANIFEST_PATH,
  USCG_ALJ_DECISIONS_PATH,
} from "./uscg-alj-decisions.js";
import {
  BAY_ID,
  BAY_URL,
  BODY_NEEDLE_BAY,
  BODY_NEEDLE_CARE,
  BODY_NEEDLE_ECG,
  BODY_NEEDLE_GILCHRIST,
  CARE_ID,
  CARE_URL,
  CBCA_DECISIONS_AMOUNT_ATOMIC,
  CBCA_DECISIONS_MANIFEST_PATH,
  CBCA_DECISIONS_PATH,
  ECG_ID,
  ECG_URL,
  GILCHRIST_ID,
  GILCHRIST_URL,
} from "./cbca-decisions.js";
import {
  BODY_NEEDLE_ISLER,
  BODY_NEEDLE_PHELPS,
  BODY_NEEDLE_RIVERA,
  BODY_NEEDLE_WAIS,
  ISLER_ID,
  ISLER_URL,
  MSPB_DECISIONS_AMOUNT_ATOMIC,
  MSPB_DECISIONS_MANIFEST_PATH,
  MSPB_DECISIONS_PATH,
  PHELPS_ID,
  PHELPS_URL,
  RIVERA_ID,
  RIVERA_URL,
  WAIS_ID,
  WAIS_URL,
} from "./mspb-decisions.js";
import {
  BODY_NEEDLE_CPUC,
  BODY_NEEDLE_EXXON,
  BODY_NEEDLE_SAGUARO,
  BODY_NEEDLE_VIRIDON,
  CPUC_ID,
  CPUC_URL,
  EXXON_ID,
  EXXON_URL,
  FERC_ISSUANCES_AMOUNT_ATOMIC,
  FERC_ISSUANCES_MANIFEST_PATH,
  FERC_ISSUANCES_PATH,
  SAGUARO_ID,
  SAGUARO_URL,
  VIRIDON_ID,
  VIRIDON_URL,
} from "./ferc-issuances.js";
import {
  ASMAD_ID,
  BODY_NEEDLE_ASMAD,
  BODY_NEEDLE_SHAH,
  CFTC_REPARATIONS_AMOUNT_ATOMIC,
  CFTC_REPARATIONS_MANIFEST_PATH,
  CFTC_REPARATIONS_PATH,
  SHAH_ID,
} from "./cftc-reparations.js";
import {
  BODY_NEEDLE_DEER_RUN,
  BODY_NEEDLE_OHIO,
  BODY_NEEDLE_PANTHER,
  DEER_RUN_ID,
  DEER_RUN_PAGE,
  MSHA_FATALS_AMOUNT_ATOMIC,
  MSHA_FATALS_MANIFEST_PATH,
  MSHA_FATALS_PATH,
  OHIO_COUNTY_ID,
  OHIO_COUNTY_PAGE,
  PANTHER_EAGLE_ID,
  PANTHER_EAGLE_PAGE,
} from "./msha-fatals.js";
import {
  BODY_NEEDLE_P250015B,
  PMA_SSED_AMOUNT_ATOMIC,
  PMA_SSED_MANIFEST_PATH,
  PMA_SSED_PATH,
  collectPmaSsed,
} from "./pma-ssed.js";
import {
  BODY_NEEDLE_WASKYRA,
  CBER_REVIEWS_AMOUNT_ATOMIC,
  CBER_REVIEWS_MANIFEST_PATH,
  CBER_REVIEWS_PATH,
  collectCberReviews,
} from "./cber-reviews.js";
import {
  BODY_NEEDLE_F2024_04,
  NIOSH_FFFIPP_AMOUNT_ATOMIC,
  NIOSH_FFFIPP_MANIFEST_PATH,
  NIOSH_FFFIPP_PATH,
  collectNioshFffipp,
} from "./niosh-fffipp.js";
import {
  DHS_OIG_REPORTS_AMOUNT_ATOMIC,
  DHS_OIG_REPORTS_MANIFEST_PATH,
  DHS_OIG_REPORTS_PATH,
  PRODUCT_ID as DHS_OIG_PRODUCT_ID,
} from "./dhs-oig-reports.js";
import {
  DOT_OIG_REPORTS_AMOUNT_ATOMIC,
  DOT_OIG_REPORTS_MANIFEST_PATH,
  DOT_OIG_REPORTS_PATH,
  PRODUCT_ID as DOT_OIG_PRODUCT_ID,
} from "./dot-oig-reports.js";
import {
  DOJ_OIG_REPORTS_AMOUNT_ATOMIC,
  DOJ_OIG_REPORTS_MANIFEST_PATH,
  DOJ_OIG_REPORTS_PATH,
  PRODUCT_ID as DOJ_OIG_PRODUCT_ID,
} from "./doj-oig-reports.js";
import {
  TREASURY_OIG_REPORTS_AMOUNT_ATOMIC,
  TREASURY_OIG_REPORTS_MANIFEST_PATH,
  TREASURY_OIG_REPORTS_PATH,
  PRODUCT_ID as TREASURY_OIG_PRODUCT_ID,
} from "./treasury-oig-reports.js";
import {
  NTSB_ORDERS_AMOUNT_ATOMIC,
  NTSB_ORDERS_MANIFEST_PATH,
  NTSB_ORDERS_PATH,
  PRODUCT_ID as NTSB_ORDERS_PRODUCT_ID,
} from "./ntsb-orders.js";
import {
  DOI_OIG_REPORTS_AMOUNT_ATOMIC,
  DOI_OIG_REPORTS_MANIFEST_PATH,
  DOI_OIG_REPORTS_PATH,
  PRODUCT_ID as DOI_OIG_REPORTS_PRODUCT_ID,
} from "./doi-oig-reports.js";
import {
  DOL_OIG_REPORTS_AMOUNT_ATOMIC,
  DOL_OIG_REPORTS_MANIFEST_PATH,
  DOL_OIG_REPORTS_PATH,
  PRODUCT_ID as DOL_OIG_REPORTS_PRODUCT_ID,
} from "./dol-oig-reports.js";
import {
  DOE_OHA_PSH_AMOUNT_ATOMIC,
  DOE_OHA_PSH_MANIFEST_PATH,
  DOE_OHA_PSH_PATH,
  PRODUCT_ID as DOE_OHA_PSH_PRODUCT_ID,
} from "./doe-oha-psh.js";
import {
  OSC_DISCLOSURES_AMOUNT_ATOMIC,
  OSC_DISCLOSURES_MANIFEST_PATH,
  OSC_DISCLOSURES_PATH,
  PRODUCT_ID as OSC_DISCLOSURES_PRODUCT_ID,
} from "./osc-disclosures.js";
import {
  JTSB_REPORTS_AMOUNT_ATOMIC,
  JTSB_REPORTS_MANIFEST_PATH,
  JTSB_REPORTS_PATH,
  PRODUCT_ID as JTSB_REPORTS_PRODUCT_ID,
} from "./jtsb-reports.js";
import {
  USDA_OIG_REPORTS_AMOUNT_ATOMIC,
  USDA_OIG_REPORTS_MANIFEST_PATH,
  USDA_OIG_REPORTS_PATH,
  PRODUCT_ID as USDA_OIG_REPORTS_PRODUCT_ID,
} from "./usda-oig-reports.js";
import {
  NSIA_REPORTS_AMOUNT_ATOMIC,
  NSIA_REPORTS_MANIFEST_PATH,
  NSIA_REPORTS_PATH,
  PRODUCT_ID as NSIA_REPORTS_PRODUCT_ID,
} from "./nsia-reports.js";
import {
  TAIC_REPORTS_AMOUNT_ATOMIC,
  TAIC_REPORTS_MANIFEST_PATH,
  TAIC_REPORTS_PATH,
  PRODUCT_ID as TAIC_REPORTS_PRODUCT_ID,
} from "./taic-reports.js";
import {
  FORM_483_AMOUNT_ATOMIC,
  FORM_483_MANIFEST_PATH,
  FORM_483_PATH,
} from "./form-483.js";
import {
  GMP_AMOUNT_ATOMIC,
  GMP_MANIFEST_PATH,
  GMP_PATH,
} from "./gmp.js";
import {
  GMP_MD_AMOUNT_ATOMIC,
  GMP_MD_MANIFEST_PATH,
  GMP_MD_PATH,
} from "./gmp-md.js";

async function withServer(
  envPatch: Record<string, string | undefined>,
  fn: (base: string) => Promise<void>,
): Promise<void> {
  const prev: Record<string, string | undefined> = {};
  if (!Object.prototype.hasOwnProperty.call(envPatch, "GMP_DIR")) {
    envPatch = { ...envPatch, GMP_DIR: join(tmpdir(), "gmp-absent-withserver-") };
  }
  if (!Object.prototype.hasOwnProperty.call(envPatch, "GMP_MD_DIR")) {
    envPatch = { ...envPatch, GMP_MD_DIR: join(tmpdir(), "gmp-md-absent-withserver-") };
  }
  if (!Object.prototype.hasOwnProperty.call(envPatch, "TICKS_AMS_DIR")) {
    envPatch = { ...envPatch, TICKS_AMS_DIR: join(tmpdir(), "ticks-ams-absent-withserver-") };
  }
  if (!Object.prototype.hasOwnProperty.call(envPatch, "SHOP_REQUEST_LOG")) {
    envPatch = { ...envPatch, SHOP_REQUEST_LOG: "0" };
  }
  if (!Object.prototype.hasOwnProperty.call(envPatch, "SETTLE_LOG")) {
    envPatch = { ...envPatch, SETTLE_LOG: "0" };
  }
  // MCP search fetches discoveryOrigin(). A host X402_RESOURCE_URL would send that
  // fetch at the live shop instead of this listener.
  if (!Object.prototype.hasOwnProperty.call(envPatch, "X402_RESOURCE_URL")) {
    envPatch = { ...envPatch, X402_RESOURCE_URL: undefined };
  }
  for (const [k, v] of Object.entries(envPatch)) {
    prev[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  const server = createServer((req, res) => {
    void handleRequest(req, res, 0);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

const FRESH_FETCHED_AT = new Date(Date.now() - 60_000).toISOString();

async function main(): Promise<void> {
  assert.equal(isOrganicHay({ id: "hay-id-organic-alfalfa", kind: "organic" }), true);
  assert.equal(isOrganicHay({ id: "hay-idaho-organic" }), true);
  assert.equal(isOrganicHay({ id: "hay.ams_2904.north_inter_mountains.organic.alfalfa.supreme.large_square" }), false);
  assert.equal(isOrganicHay({ id: "dairy.ams_2997.organic_ads.milk_half_gal" }), false);
  assert.equal(isOrganicHay({ id: "grain.ams_3802.national.organic.yellow_corn" }), false);
  assert.deepEqual(settlementReceiptHeaders(null, { network: "base" }), {});
  assert.deepEqual(settlementReceiptHeaders(null, { network: "base" }, ""), {});
  assert.deepEqual(facilitatorExtra(paymentExtra("ticks")), { name: "USD Coin", version: "2" });
  assert.equal(facilitatorExtra(paymentExtra("ticks")).tableWhole, undefined);
  assert.equal(facilitatorExtra(paymentExtra("ticks")).pagePriceAtomic, undefined);
  const failHdr = settlementFailureHeaders(null, { network: "base" });
  assert.ok(failHdr["PAYMENT-RESPONSE"]);
  const failReceipt = JSON.parse(Buffer.from(failHdr["PAYMENT-RESPONSE"] ?? "", "base64").toString("utf8")) as {
    success?: boolean;
    errorReason?: string;
    transaction?: string;
    network?: string;
  };
  assert.equal(failReceipt.success, false);
  assert.equal(failReceipt.errorReason, "settlement_failed");
  assert.equal(failReceipt.transaction, "");
  assert.equal(failReceipt.network, NETWORK_V2);

  await withServer({
    TICKS_PATH: "",
    TICKS_DIR: "",
    FARM_DATA_DIR: "",
    X402_USDC_ATOMIC: "",
    FORM_483_DIR: join(tmpdir(), "form-483-absent-"),
    CDP_API_KEY_ID: undefined,
    CDP_API_KEY_SECRET: undefined,
  }, async (base) => {
    const res = await fetch(`${base}${TICKS_PATH}`);
    assert.equal(res.status, 402, "unpaid GET /ticks must be 402");
    const gold402Post = await fetch(`${base}${TICKS_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(gold402Post.status, 402, "unpaid POST /ticks {} must be the same 402 as GET");
    const gold402Body = (await gold402Post.json()) as {
      accepts: { maxAmountRequired?: string; extra?: Record<string, unknown> }[];
    };
    assert.equal(gold402Body.accepts[0]?.maxAmountRequired, TICKS_AMOUNT_ATOMIC, "POST {} does not change /ticks price");
    assert.equal(gold402Body.accepts[0]?.extra?.tableWhole, true);
    assert.equal(gold402Body.accepts[0]?.extra?.name, "USD Coin");
    const putTicks = await fetch(`${base}${TICKS_PATH}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.equal(putTicks.status, 405, "PUT /ticks stays method_not_allowed");
    const postSample = await fetch(`${base}${SAMPLE_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(postSample.status, 405, "POST /sample stays free-GET-only");
    const optTicks = await fetch(`${base}${TICKS_PATH}`, { method: "OPTIONS" });
    assert.equal(optTicks.status, 204);
    assert.match(optTicks.headers.get("access-control-allow-methods") ?? "", /POST/);
    assert.match(optTicks.headers.get("access-control-allow-methods") ?? "", /HEAD/);
    const ticksUnknownId = await fetch(`${base}${TICKS_PATH}?id=__nope__`);
    assert.equal(ticksUnknownId.status, 402, "table doors do not treat ?id= as a catalog lookup");
    const headTicks = await fetch(`${base}${TICKS_PATH}`, { method: "HEAD" });
    assert.equal(headTicks.status, 402, "HEAD /ticks is the same unpaid wall as GET (uptime probes)");
    assert.ok(headTicks.headers.get("payment-required"), "HEAD 402 carries PAYMENT-REQUIRED");
    assert.equal(headTicks.headers.get("payment-response"), null);
    assert.equal(headTicks.headers.get("x-payment-response"), null);
    assert.equal(await headTicks.text(), "");
    const headPaid = await fetch(`${base}${TICKS_PATH}`, { method: "HEAD", headers: { "X-PAYMENT": "test" } });
    assert.equal(headPaid.status, 402, "HEAD never settles even with a payment header");
    assert.equal(headPaid.headers.get("payment-response"), null);
    const postWl = await fetch(`${base}${WARNING_LETTERS_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    });
    assert.equal(postWl.status, 402, "unpaid POST on a paid body door is 402");
    const postWlBody = (await postWl.json()) as { accepts: { maxAmountRequired?: string }[] };
    assert.equal(postWlBody.accepts[0]?.maxAmountRequired, WARNING_LETTERS_AMOUNT_ATOMIC);
    const body = (await res.json()) as {
      payTo: string;
      asset: string;
      accepts: { payTo: string; asset: string; network: string }[];
    };
    assert.equal(body.payTo, PAY_TO);
    assert.equal(body.asset, USDC_BASE);
    assert.equal(body.accepts[0]?.payTo, PAY_TO);
    assert.equal(body.accepts[0]?.network, "base");
    assert.ok(res.headers.get("payment-required"), "v2 PAYMENT-REQUIRED header");
    assert.equal(res.headers.get("payment-response"), null, "unpaid 402 has no settlement receipt");
    assert.equal(res.headers.get("x-payment-response"), null);
    assert.equal(
      (body.accepts[0] as { maxAmountRequired?: string }).maxAmountRequired,
      TICKS_AMOUNT_ATOMIC,
      "Idaho /ticks list price is $0.05 (50000 atomic)",
    );
    const ticksExtra = (body.accepts[0] as { extra?: Record<string, unknown> }).extra;
    assert.equal(ticksExtra?.name, "USD Coin", "CDP v1 extra.name must be the on-chain USDC name");
    assert.equal(ticksExtra?.version, "2");
    assert.equal(ticksExtra?.searchUrl, null, "pure table extra.searchUrl is null");
    assert.equal(ticksExtra?.tableWhole, true);
    assert.equal(ticksExtra?.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
    assert.equal(ticksExtra?.firmCheckUrl, "https://ticks.bnm.farm/firm-check");
    assert.equal(ticksExtra?.sampleUrl, "https://ticks.bnm.farm/sample");
    const rootManifest = await fetch(`${base}${MANIFEST_PATH}`);
    const doorManifest = await fetch(`${base}/ticks/manifest.json`);
    assert.equal(rootManifest.status, 200, "GET /manifest.json stays the free hay catalog");
    assert.equal(doorManifest.status, 200, "GET /ticks/manifest.json is the same free hay catalog");
    const rootManifestBody = await rootManifest.text();
    const doorManifestBody = await doorManifest.text();
    assert.equal(doorManifestBody, rootManifestBody, "/ticks/manifest.json matches /manifest.json");
    assert.equal(typeof (JSON.parse(rootManifestBody) as { tickCount?: unknown }).tickCount, "number");
    assert.equal(Object.prototype.hasOwnProperty.call(ticksExtra ?? {}, "oneDocPath"), false);
    assert.equal(
      Object.prototype.hasOwnProperty.call(body.accepts[0] as object, "outputSchema"),
      false,
      "outputSchema: null 400s CDP v1 verify",
    );
    assert.equal(
      (body as { extensions?: { bazaar?: { info?: { input?: { method?: string } } } } }).extensions
        ?.bazaar?.info?.input?.method,
      "GET",
      "402 JSON body also carries extensions.bazaar for body-only crawlers",
    );
    const pr = res.headers.get("payment-required");
    assert.ok(pr, "v2 PAYMENT-REQUIRED header");
    const v2 = JSON.parse(Buffer.from(pr, "base64").toString("utf8")) as {
      extensions?: { bazaar?: { info?: { input?: { type?: string; method?: string } } } };
      resource?: { description?: string };
      accepts?: { amount?: string }[];
    };
    assert.equal(
      String(v2.accepts?.[0]?.amount),
      String((body.accepts[0] as { maxAmountRequired?: string }).maxAmountRequired),
      "v2 header amount matches v1 body maxAmountRequired",
    );
    assert.equal(String(v2.accepts?.[0]?.amount), TICKS_AMOUNT_ATOMIC);
    assert.equal(v2.extensions?.bazaar?.info?.input?.type, "http");
    assert.equal(v2.extensions?.bazaar?.info?.input?.method, "GET");
    assert.ok((v2.resource?.description ?? "").includes("Call GET /ticks"));
    assert.ok((v2.resource?.description ?? "").length <= 500);
    const v2Accepts = (
      JSON.parse(Buffer.from(pr, "base64").toString("utf8")) as {
        accepts?: { description?: string }[];
      }
    ).accepts;
    assert.ok((v2Accepts?.[0]?.description ?? "").includes("Call GET /ticks"));
    assert.ok((v2Accepts?.[0]?.description ?? "").length <= 500);
    const frb402 = paymentRequiredBody("http://127.0.0.1/frb-orders", "frb-orders");
    const frbDesc = String((frb402.accepts as { description?: string }[])[0]?.description ?? "");
    assert.ok(frbDesc.includes("$0.02"));
    assert.ok(frbDesc.includes("$0.05"));
    assert.ok(frbDesc.includes("/frb-orders/manifest.json?q="));
    assert.ok(frbDesc.length <= 500, `frb-orders 402 description is ${frbDesc.length}`);
    const wl402Desc = sku402Description("warning-letters");
    assert.ok(wl402Desc.includes("https://ticks.bnm.farm/warning-letters/manifest.json?q="));
    assert.ok(wl402Desc.includes("GET ?id= one official text ($0.02)"));
    assert.ok(!/not the import-alerts/i.test(wl402Desc), "402 copy lock: no leak-test");
    const ia402Desc = sku402Description("import-alerts");
    assert.ok(ia402Desc.includes("$0.05 = entire current table."));
    assert.ok(ia402Desc.includes("https://ticks.bnm.farm/firm-check?q="));
    const ticks402Desc = sku402Description("ticks");
    assert.ok(ticks402Desc.includes("$0.05 = entire current table."));
    assert.ok(ticks402Desc.includes(TICKS_COMMODITY_SET));
    assert.ok(ticks402Desc.includes("eggs"));
    assert.ok(ticks402Desc.includes("Nationwide USDA AMS"));
    assert.ok(ticks402Desc.includes("Idaho/PNW barns are example rows"));
    assert.ok(ticks402Desc.includes("https://ticks.bnm.farm/sample"));
    assert.ok(ticks402Desc.includes("If-None-Match"));
    assert.ok(ticks402Desc.length <= 500, `ticks 402 description is ${ticks402Desc.length}`);
    assert.ok(!/forecast|private barn|\bwater\b/i.test(ticks402Desc), ticks402Desc);
    assert.ok(!ticks402Desc.includes("Texas"));
    assert.ok(!ticks402Desc.includes("/firm-check"));
    const csb402Desc = sku402Description("csb-reports");
    assert.ok(csb402Desc.includes("https://ticks.bnm.farm/csb-reports/manifest.json?q="));
    assert.ok(csb402Desc.includes("$0.05 one official PDF"));
    assert.ok(!csb402Desc.includes("$0.02"));
    assert.ok(csb402Desc.length <= 500, `csb-reports 402 description is ${csb402Desc.length}`);
    assert.ok(!/^Not /m.test(csb402Desc) && !csb402Desc.includes("Not the"), "csb-reports 402 has no leak-test");
    const csbExtra = paymentExtra("csb-reports");
    assert.equal(csbExtra.name, "USD Coin");
    assert.equal(csbExtra.pdf, true);
    assert.equal(csbExtra.priceAtomic, Number(CSB_REPORTS_AMOUNT_ATOMIC));
    assert.equal(csbExtra.oneDocPath, "/csb-reports?id=");
    const hhs402Desc = sku402Description("hhs-oig-reports");
    assert.ok(hhs402Desc.includes("https://ticks.bnm.farm/hhs-oig-reports/manifest.json?q="));
    assert.ok(hhs402Desc.includes("$0.05 one official PDF"));
    assert.ok(!hhs402Desc.includes("$0.02"));
    assert.ok(hhs402Desc.length <= 500, `hhs-oig-reports 402 description is ${hhs402Desc.length}`);
    assert.ok(!/^Not /m.test(hhs402Desc) && !hhs402Desc.includes("Not the"), "hhs-oig-reports 402 has no leak-test");
    assert.ok(!hhs402Desc.toLowerCase().includes("leie"), "402 copy lock: no LEIE");
    const hhsExtra = paymentExtra("hhs-oig-reports");
    assert.equal(hhsExtra.name, "USD Coin");
    assert.equal(hhsExtra.pdf, true);
    assert.equal(hhsExtra.priceAtomic, Number(HHS_OIG_REPORTS_AMOUNT_ATOMIC));
    assert.equal(hhsExtra.oneDocPath, "/hhs-oig-reports?id=");
    const eis402Desc = sku402Description("eis-reports");
    assert.ok(eis402Desc.includes("https://ticks.bnm.farm/eis-reports/manifest.json?q="));
    assert.ok(eis402Desc.includes("$0.02"));
    assert.ok(eis402Desc.length <= 500, `eis-reports 402 description is ${eis402Desc.length}`);
    assert.ok(!/^Not /m.test(eis402Desc) && !eis402Desc.includes("Not the"), "eis-reports 402 has no leak-test");
    const eisExtra = paymentExtra("eis-reports");
    assert.equal(eisExtra.name, "USD Coin");
    assert.equal(eisExtra.pdf, undefined);
    assert.equal(eisExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(eisExtra.oneDocPath, "/eis-reports?id=");
    const fsis402Desc = sku402Description("fsis-humane");
    assert.ok(fsis402Desc.includes("https://ticks.bnm.farm/fsis-humane/manifest.json?q="));
    assert.ok(fsis402Desc.includes("$0.02"));
    assert.ok(fsis402Desc.length <= 500, `fsis-humane 402 description is ${fsis402Desc.length}`);
    assert.ok(!/^Not /m.test(fsis402Desc) && !fsis402Desc.includes("Not the"), "fsis-humane 402 has no leak-test");
    const fsisExtra = paymentExtra("fsis-humane");
    assert.equal(fsisExtra.name, "USD Coin");
    assert.equal(fsisExtra.pdf, undefined);
    assert.equal(fsisExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(fsisExtra.oneDocPath, "/fsis-humane?id=");
    const epaCafo402Desc = sku402Description("epa-cafo");
    assert.ok(epaCafo402Desc.includes("https://ticks.bnm.farm/epa-cafo/manifest.json?q="));
    assert.ok(epaCafo402Desc.includes("$0.02"));
    assert.ok(epaCafo402Desc.length <= 500, `epa-cafo 402 description is ${epaCafo402Desc.length}`);
    assert.ok(!/^Not /m.test(epaCafo402Desc) && !epaCafo402Desc.includes("Not the"), "epa-cafo 402 has no leak-test");
    const epaCafoExtra = paymentExtra("epa-cafo");
    assert.equal(epaCafoExtra.name, "USD Coin");
    assert.equal(epaCafoExtra.pdf, undefined);
    assert.equal(epaCafoExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(epaCafoExtra.oneDocPath, "/epa-cafo?id=");
    const fmshrc402Desc = sku402Description("fmshrc-orders");
    assert.ok(fmshrc402Desc.includes("https://ticks.bnm.farm/fmshrc-orders/manifest.json?q="));
    assert.ok(fmshrc402Desc.includes("$0.02"));
    assert.ok(fmshrc402Desc.length <= 500, `fmshrc-orders 402 description is ${fmshrc402Desc.length}`);
    assert.ok(!/^Not /m.test(fmshrc402Desc) && !fmshrc402Desc.includes("Not the"), "fmshrc-orders 402 has no leak-test");
    const fmshrcExtra = paymentExtra("fmshrc-orders");
    assert.equal(fmshrcExtra.name, "USD Coin");
    assert.equal(fmshrcExtra.pdf, undefined);
    assert.equal(fmshrcExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(fmshrcExtra.oneDocPath, "/fmshrc-orders?id=");
    const bsee402Desc = sku402Description("bsee-reports");
    assert.ok(bsee402Desc.includes("https://ticks.bnm.farm/bsee-reports/manifest.json?q="));
    assert.ok(bsee402Desc.includes("$0.02"));
    assert.ok(bsee402Desc.length <= 500, `bsee-reports 402 description is ${bsee402Desc.length}`);
    assert.ok(!/^Not /m.test(bsee402Desc) && !bsee402Desc.includes("Not the"), "bsee-reports 402 has no leak-test");
    const bseeExtra = paymentExtra("bsee-reports");
    assert.equal(bseeExtra.name, "USD Coin");
    assert.equal(bseeExtra.pdf, undefined);
    assert.equal(bseeExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(bseeExtra.oneDocPath, "/bsee-reports?id=");
    const oshrc402Desc = sku402Description("oshrc-orders");
    assert.ok(oshrc402Desc.includes("https://ticks.bnm.farm/oshrc-orders/manifest.json?q="));
    assert.ok(oshrc402Desc.includes("$0.02"));
    assert.ok(oshrc402Desc.length <= 500, `oshrc-orders 402 description is ${oshrc402Desc.length}`);
    assert.ok(!/^Not /m.test(oshrc402Desc) && !oshrc402Desc.includes("Not the"), "oshrc-orders 402 has no leak-test");
    const oshrcExtra = paymentExtra("oshrc-orders");
    assert.equal(oshrcExtra.name, "USD Coin");
    assert.equal(oshrcExtra.pdf, undefined);
    assert.equal(oshrcExtra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(oshrcExtra.oneDocPath, "/oshrc-orders?id=");
    for (const sku of EXTRACTED_BODY_SKUS) {
      const desc = sku402Description(sku);
      assert.ok(desc.includes(`https://ticks.bnm.farm/${sku}/manifest.json?q=`), `${sku} 402 names free search`);
      assert.ok(desc.length <= 500, `${sku} 402 description is ${desc.length}`);
      assert.ok(!desc.includes("older page Free search"), `${sku} 402 does not glue older page into Free search`);
      assert.ok(/[.!?] Free search:/.test(desc), `${sku} 402 punctuates before Free search`);
      assert.ok(!/^Not /m.test(desc) && !desc.includes("Not the"), `${sku} 402 has no leak-test`);
      const extra = paymentExtra(sku);
      assert.equal(extra.name, "USD Coin", `${sku} extra.name stays USDC`);
      assert.equal(extra.version, "2");
      assert.equal(extra.searchUrl, `https://ticks.bnm.farm/${sku}/manifest.json?q=`);
      assert.equal(extra.oneDocPath, `/${sku}?id=`);
      assert.equal(extra.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      assert.equal(extra.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
      assert.equal(extra.pageDefault, 10);
      assert.equal(extra.wholeSetIfFewer, true);
      assert.equal(extra.firmCheckUrl, "https://ticks.bnm.farm/firm-check");
      assert.equal(extra.sampleUrl, "https://ticks.bnm.farm/sample");
      assert.equal(Object.prototype.hasOwnProperty.call(extra, "tableWhole"), false);
    }
    const ftcOrders402 = sku402Description("ftc-orders");
    assert.ok(ftcOrders402.includes("GET ?id= one official text ($0.02)"));
    assert.ok(ftcOrders402.includes("$0.05"));
    assert.ok(ftcOrders402.includes("https://ticks.bnm.farm/ftc-orders/manifest.json?q="));
    assert.ok(!ftcOrders402.includes("older page Free search"));
    assert.ok(/[.!?] Free search:/.test(ftcOrders402));
    const tableExtra = paymentExtra("ticks");
    assert.equal(tableExtra.searchUrl, null);
    assert.equal(tableExtra.tableWhole, true);
    assert.equal(tableExtra.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
    assert.equal(Object.prototype.hasOwnProperty.call(tableExtra, "oneDocPath"), false);
    const iaExtra = paymentExtra("import-alerts");
    assert.equal(iaExtra.searchUrl, null);
    assert.equal(iaExtra.tableWhole, true);
    const marinersExtra = paymentExtra("mariners");
    assert.equal(marinersExtra.searchUrl, null);
    assert.equal(marinersExtra.wholeSetIfFewer, true);
    assert.equal(Object.prototype.hasOwnProperty.call(marinersExtra, "tableWhole"), false);
    assert.deepEqual(
      (paymentRequiredBody("https://ticks.bnm.farm/ticks", "ticks").accepts as { extra?: unknown }[])[0]?.extra,
      paymentExtra("ticks"),
    );
    assert.deepEqual(
      (paymentRequiredV2("https://ticks.bnm.farm/warning-letters", "warning-letters").accepts as { extra?: unknown }[])[0]?.extra,
      paymentExtra("warning-letters"),
    );
    const oneV2 = paymentRequiredV2("http://127.0.0.1/gmp?id=gmp-0001", "gmp", SINGLE_DOC_AMOUNT_ATOMIC);
    assert.equal((oneV2.accepts as { amount?: string }[])[0]?.amount, SINGLE_DOC_AMOUNT_ATOMIC);
    const declared = bazaarExtension("ticks");
    assert.deepEqual(
      (declared.info as { input?: { queryParams?: unknown; headers?: unknown } }).input?.queryParams,
      { since: "" },
    );
    assert.deepEqual(
      (declared.info as { input?: { headers?: unknown } }).input?.headers,
      { "If-None-Match": "" },
      "402 bazaar must advertise If-None-Match for /ticks rebuy polls",
    );
    assert.deepEqual(
      v2.extensions?.bazaar?.info?.input,
      (declared.info as { input: unknown }).input,
    );
    const ticksPaidSchema = paidOutputJsonSchema("ticks") as {
      required?: string[];
    };
    const ticksExample = (declared.info as { output?: { example?: Record<string, unknown>; schema?: { required?: string[] }; type?: string } }).output;
    assert.equal(ticksExample?.type, "json");
    assert.deepEqual(ticksPaidSchema.required, Object.keys(ticksExample?.example ?? {}));
    assert.deepEqual(ticksExample?.schema?.required, ticksPaidSchema.required);
    const wrapperOutputRequired = (
      declared.schema as { properties?: { output?: { required?: string[] } } }
    ).properties?.output?.required;
    assert.equal(
      wrapperOutputRequired,
      undefined,
      "do not advertise schema.properties.output.required: [type] as the paid-body schema",
    );
    for (const key of ticksPaidSchema.required ?? []) {
      assert.ok(
        Object.prototype.hasOwnProperty.call(ticksExample?.example ?? {}, key),
        `ticks required ${key} must be on the paid example`,
      );
    }

    const wellKnown = await fetch(`${base}${WELL_KNOWN_PATH}`);
    assert.equal(wellKnown.status, 200);
    const wk = (await wellKnown.json()) as {
      version: number;
      resources: string[];
      openapi?: string;
      llmsTxt?: string;
      sample?: string;
      instructions?: string;
      ownershipProofs?: string[];
    };
    assert.equal(wk.version, 1);
    assert.deepEqual(wk.ownershipProofs, [PAY_TO]);
    assert.ok((wk.instructions ?? "").includes(X402SCAN_SERVER_URL));
    assert.equal(wk.resources.length, PUBLIC_BAZAAR_SKUS.length, "well-known lists the always-public doors");
    assert.ok(wk.resources.some((r) => r.endsWith(TICKS_PATH) && r.startsWith("http")));
    assert.ok(wk.resources.some((r) => r.endsWith(IMPORT_ALERTS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D11_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D7_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D8_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(WARNING_LETTERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(UNTITLED_LETTERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(AWA_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(SWISSPAR_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(PCAC_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FTC_WL_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(CFPB_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(OCC_CD_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FDIC_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FRB_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(NCUA_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FINCEN_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FERC_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(OFAC_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(BIS_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(CFTC_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(FIFRA_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(DENOVO_ORDERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(TTB_OIC_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(AIR_LETTERS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(SUPERFUND_RODS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(ICO_MPN_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(CMA_CA98_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(EMA_REFERRALS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(CDER_REVIEWS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(NPDES_PERMITS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(OFSTED_INSPECTIONS_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(OFWAT_ENFORCEMENT_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(OFGEM_ENFORCEMENT_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(GAIN_PATH)));
    assert.ok(wk.resources.some((r) => r.endsWith(ORR_ENFORCEMENT_PATH)));
    assert.ok(!wk.resources.some((r) => r.includes(FORM_483_PATH)), "do not list /form-483 without a cached body");
    assert.ok(!wk.resources.some((r) => r.includes(GMP_PATH)), "do not list /gmp without a cached observation body");
    assert.ok(!wk.resources.some((r) => r.includes(GMP_MD_PATH)), "do not list /gmp-md without a cached observation body");
    assert.ok(wk.resources.every((r) => r.startsWith("http")), "well-known resources must be absolute URLs");
    assert.ok(wk.openapi?.endsWith(OPENAPI_PATH));
    assert.ok(wk.llmsTxt?.endsWith(LLMS_PATH));
    assert.ok(wk.sample?.endsWith(SAMPLE_PATH));
    assert.ok(!wk.resources.some((r) => r.includes(SAMPLE_PATH)), "/sample is free discovery, not a paid resource");
    assert.ok(!wk.resources.some((r) => r.includes("/firm-check")), "/firm-check is free, not a paid resource");
    assert.ok(!wk.resources.some((r) => r.includes(X402LIST_PATH)), "ownership proof file is free, not a paid resource");
    assert.ok((wk.instructions ?? "").includes("/sample"));
    assert.ok(!(wk.instructions ?? "").includes("idaho-hay-feeder-ticks"));
    assert.ok(!(wk.instructions ?? "").includes("Idaho-only"));
    assert.ok((wk.instructions ?? "").includes(`${countWord(PUBLIC_BAZAAR_SKUS.length)} paid`));
    assert.ok((wk.instructions ?? "").includes("whole current table"));
    assert.ok((wk.instructions ?? "").includes("newest 10 official texts"));
    assert.ok((wk.instructions ?? "").includes("whole current set"));
    assert.ok((wk.instructions ?? "").includes("?q="));
    assert.ok((wk.instructions ?? "").includes("$0.02"));
    assert.ok((wk.instructions ?? "").includes("$0.05"));
    const llmsBag = await (await fetch(`${base}${LLMS_PATH}`)).text();
    assert.ok(llmsBag.includes("accepts[].extra"));
    assert.ok(llmsBag.includes("searchUrl"));
    assert.ok(llmsBag.includes("pagePriceAtomic"));
    assert.ok(!(wk.instructions ?? "").includes("entire current cache"));
    assert.ok(!(wk.instructions ?? "").includes("newest 100"));
    assert.ok(!(wk.instructions ?? "").includes("page of 100"));
    assert.ok(!(wk.instructions ?? "").includes("3,550"));
    assert.ok(!(wk.instructions ?? "").includes("3550 SKU"));
    assert.ok(wk.resources.some((r) => r.includes("/gain")), "well-known lists /gain");
    assert.ok(wk.resources.some((r) => r.includes("/orr-enforcement")), "well-known lists /orr-enforcement");
    assert.ok(wk.resources.some((r) => r.includes("/phmsa-orders")), "well-known lists /phmsa-orders");
    assert.ok(wk.resources.some((r) => r.includes("/aaib-reports")), "well-known lists /aaib-reports");
    assert.ok(wk.resources.some((r) => r.includes("/csb-reports")), "well-known lists /csb-reports");
    assert.ok(wk.resources.some((r) => r.includes("/hhs-oig-reports")), "well-known lists /hhs-oig-reports");
    assert.ok(wk.resources.some((r) => r.includes("/eis-reports")), "well-known lists /eis-reports");
    assert.ok(wk.resources.some((r) => r.includes("/fsis-humane")), "well-known lists /fsis-humane");
    assert.ok(wk.resources.some((r) => r.includes("/epa-cafo")), "well-known lists /epa-cafo");
    assert.ok(wk.resources.some((r) => r.includes("/fmshrc-orders")), "well-known lists /fmshrc-orders");
    assert.ok(wk.resources.some((r) => r.includes("/bsee-reports")), "well-known lists /bsee-reports");
    assert.ok(wk.resources.some((r) => r.includes("/oshrc-orders")), "well-known lists /oshrc-orders");
    assert.ok(wk.resources.some((r) => r.includes("/epa-alj")), "well-known lists /epa-alj");
    assert.ok(wk.resources.some((r) => r.includes("/epa-eab")), "well-known lists /epa-eab");
    assert.ok(wk.resources.some((r) => r.includes("/faa-civil-penalty")), "well-known lists /faa-civil-penalty");
    assert.ok(wk.resources.some((r) => r.includes("/stb-decisions")), "well-known lists /stb-decisions");
    assert.ok(wk.resources.some((r) => r.includes("/oalj-decisions")), "well-known lists /oalj-decisions");
    assert.ok(wk.resources.some((r) => r.includes("/fmc-orders")), "well-known lists /fmc-orders");
    assert.ok(wk.resources.some((r) => r.includes("/ftc-orders")), "well-known lists /ftc-orders");
    assert.ok(wk.resources.some((r) => r.includes("/nlrb-decisions")), "well-known lists /nlrb-decisions");
    assert.ok(wk.resources.some((r) => r.includes("/flra-decisions")), "well-known lists /flra-decisions");
    assert.ok(wk.resources.some((r) => r.includes("/ecab-decisions")), "well-known lists /ecab-decisions");
    assert.ok(wk.resources.some((r) => r.includes("/fcc-eb-orders")), "well-known lists /fcc-eb-orders");
    assert.ok(wk.resources.some((r) => r.includes("/nmb-determinations")), "well-known lists /nmb-determinations");
    assert.ok(wk.resources.some((r) => r.includes("/eeoc-appellate")), "well-known lists /eeoc-appellate");
    assert.equal(cdpEnvStatus(), "CDP env not set");

    const specRes = await fetch(`${base}${OPENAPI_PATH}`);
    assert.equal(specRes.status, 200);
    const spec = (await specRes.json()) as {
      openapi: string;
      info: { title: string; version: string; contact?: { name?: string; url?: string } };
      "x-discovery"?: { ownershipProofs?: string[] };
      "x-agentcash-provenance"?: { ownershipProofs?: string[] };
      "x-agentcash-guidance"?: {
        llmsTxtUrl?: string;
        sampleUrl?: string;
        firmCheckUrl?: string;
        oneDocPriceAtomic?: number;
        pagePriceAtomic?: number;
        pageDefault?: number;
      };
      paths: Record<string, {
        get?: {
          "x-auth"?: { mode?: string };
          security?: unknown;
          "x-payment-info"?: {
            protocols?: { x402?: { payTo?: string; network?: string; asset?: string; amount?: string } }[];
            price?: { amount?: string };
            payTo?: string;
          };
          responses?: Record<string, unknown>;
        };
      }>;
    };
    assert.equal(spec.openapi, "3.1.0");
    assert.ok(spec.info.title);
    assert.ok(spec.info.version);
    assert.equal(spec.info.contact?.url, "https://bnm.farm/");
    assert.deepEqual(spec["x-discovery"]?.ownershipProofs, [PAY_TO]);
    assert.deepEqual(spec["x-agentcash-provenance"]?.ownershipProofs, [PAY_TO]);
    assert.ok(spec["x-agentcash-guidance"]?.llmsTxtUrl?.endsWith(LLMS_PATH));
    assert.ok(spec["x-agentcash-guidance"]?.sampleUrl?.endsWith(SAMPLE_PATH));
    assert.ok(spec["x-agentcash-guidance"]?.firmCheckUrl?.endsWith("/firm-check"));
    assert.equal(spec["x-agentcash-guidance"]?.oneDocPriceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
    assert.equal(spec["x-agentcash-guidance"]?.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
    assert.equal(spec["x-agentcash-guidance"]?.pageDefault, 10);
    for (const paid of [TICKS_PATH, IMPORT_ALERTS_PATH, MARINERS_PATH, MARINERS_D11_PATH, MARINERS_D7_PATH, MARINERS_D8_PATH, MARINERS_D1_PATH, MARINERS_D5_PATH, MARINERS_D9_PATH, MARINERS_D14_PATH, MARINERS_D17_PATH, WARNING_LETTERS_PATH, UNTITLED_LETTERS_PATH, AWA_PATH, SWISSPAR_PATH, PCAC_PATH, FTC_WL_PATH, CFPB_ORDERS_PATH, OCC_CD_PATH, FDIC_ORDERS_PATH, FRB_ORDERS_PATH, NCUA_ORDERS_PATH, FINCEN_ORDERS_PATH, FERC_ORDERS_PATH, OFAC_ORDERS_PATH, BIS_ORDERS_PATH, CFTC_ORDERS_PATH, FIFRA_ORDERS_PATH, DENOVO_ORDERS_PATH, TTB_OIC_PATH, AIR_LETTERS_PATH, SUPERFUND_RODS_PATH, ICO_MPN_PATH, CMA_CA98_PATH, EMA_REFERRALS_PATH]) {
      const op = spec.paths[paid]?.get;
      assert.ok(op?.["x-payment-info"], `${paid} must declare x-payment-info`);
      assert.equal(op?.["x-auth"]?.mode, "x402");
      assert.ok(op?.responses?.["402"], `${paid} must declare 402`);
      assert.equal(op?.["x-payment-info"]?.payTo, PAY_TO);
      assert.equal(op?.["x-payment-info"]?.protocols?.[0]?.x402?.network, NETWORK_V2);
      assert.equal(op?.["x-payment-info"]?.protocols?.[0]?.x402?.asset, USDC_BASE);
    }
    assert.equal(spec.paths[TICKS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[IMPORT_ALERTS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[MARINERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[MARINERS_D11_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[MARINERS_D7_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[MARINERS_D8_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[WARNING_LETTERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[UNTITLED_LETTERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[AWA_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[SWISSPAR_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[PCAC_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FTC_WL_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[CFPB_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[OCC_CD_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FDIC_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FRB_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[NCUA_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FINCEN_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FERC_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[OFAC_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[BIS_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[CFTC_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[FIFRA_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[DENOVO_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[TTB_OIC_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[AIR_LETTERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[SUPERFUND_RODS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[ICO_MPN_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[CMA_CA98_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[EMA_REFERRALS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[CDER_REVIEWS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[NPDES_PERMITS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[OFSTED_INSPECTIONS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[OFGEM_ENFORCEMENT_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[GAIN_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[ORR_ENFORCEMENT_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[PHMSA_ORDERS_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
    assert.equal(spec.paths[CATALOG_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.deepEqual(spec.paths[CATALOG_PATH]?.get?.security, []);
    assert.ok(spec.paths["/"]?.get);
    assert.ok(spec.paths[LLMS_PATH]?.get);
    assert.ok(spec.paths[WARNING_LETTERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[WARNING_LETTERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[UNTITLED_LETTERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[UNTITLED_LETTERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[AWA_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[AWA_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[SWISSPAR_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[SWISSPAR_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[PCAC_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[PCAC_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FTC_WL_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FTC_WL_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[CFPB_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[CFPB_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[OCC_CD_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[OCC_CD_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FDIC_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FDIC_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FRB_ORDERS_PATH]?.get);
    assert.ok(spec.paths[FRB_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FRB_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[NCUA_ORDERS_PATH]?.get);
    assert.ok(spec.paths[NCUA_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[NCUA_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FINCEN_ORDERS_PATH]?.get);
    assert.ok(spec.paths[FINCEN_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FINCEN_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FERC_ORDERS_PATH]?.get);
    assert.ok(spec.paths[FERC_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FERC_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[OFAC_ORDERS_PATH]?.get);
    assert.ok(spec.paths[OFAC_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[OFAC_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[BIS_ORDERS_PATH]?.get);
    assert.ok(spec.paths[BIS_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[BIS_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[CFTC_ORDERS_PATH]?.get);
    assert.ok(spec.paths[CFTC_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[CFTC_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[FIFRA_ORDERS_PATH]?.get);
    assert.ok(spec.paths[FIFRA_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[FIFRA_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[DENOVO_ORDERS_PATH]?.get);
    assert.ok(spec.paths[DENOVO_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[DENOVO_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[TTB_OIC_PATH]?.get);
    assert.ok(spec.paths[TTB_OIC_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[TTB_OIC_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[AIR_LETTERS_PATH]?.get);
    assert.ok(spec.paths[AIR_LETTERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[AIR_LETTERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[SUPERFUND_RODS_PATH]?.get);
    assert.ok(spec.paths[SUPERFUND_RODS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[SUPERFUND_RODS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[ICO_MPN_PATH]?.get);
    assert.ok(spec.paths[ICO_MPN_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[ICO_MPN_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[CMA_CA98_PATH]?.get);
    assert.ok(spec.paths[CMA_CA98_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[CMA_CA98_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[EMA_REFERRALS_PATH]?.get);
    assert.ok(spec.paths[EMA_REFERRALS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[EMA_REFERRALS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[CDER_REVIEWS_PATH]?.get);
    assert.ok(spec.paths[CDER_REVIEWS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[CDER_REVIEWS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[NPDES_PERMITS_PATH]?.get);
    assert.ok(spec.paths[NPDES_PERMITS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[NPDES_PERMITS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[OFSTED_INSPECTIONS_PATH]?.get);
    assert.ok(spec.paths[OFSTED_INSPECTIONS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[OFSTED_INSPECTIONS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[OFWAT_ENFORCEMENT_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[OFWAT_ENFORCEMENT_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[OFWAT_ENFORCEMENT_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[OFGEM_ENFORCEMENT_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[OFGEM_ENFORCEMENT_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[OFGEM_ENFORCEMENT_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[GAIN_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[GAIN_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[GAIN_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[ORR_ENFORCEMENT_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[ORR_ENFORCEMENT_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[ORR_ENFORCEMENT_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[PHMSA_ORDERS_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[PHMSA_ORDERS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[PHMSA_ORDERS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[AAIB_REPORTS_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[AAIB_REPORTS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[AAIB_REPORTS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[CSB_REPORTS_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[CSB_REPORTS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[CSB_REPORTS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.ok(spec.paths[EIS_REPORTS_PATH]?.get?.["x-payment-info"]);
    assert.ok(spec.paths[EIS_REPORTS_MANIFEST_PATH]?.get);
    assert.equal(spec.paths[EIS_REPORTS_MANIFEST_PATH]?.get?.["x-auth"]?.mode, "none");
    assert.equal(spec.paths[FORM_483_PATH], undefined, "no stub /form-483 in OpenAPI without a cached body");
    assert.equal(spec.paths[FORM_483_MANIFEST_PATH], undefined);
    assert.equal(spec.paths[GMP_PATH], undefined, "no stub /gmp in OpenAPI without a cached body");
    assert.equal(spec.paths[GMP_MANIFEST_PATH], undefined);
    assert.equal(spec.paths[GMP_MD_PATH], undefined, "no stub /gmp-md in OpenAPI without a cached body");
    assert.equal(spec.paths[GMP_MD_MANIFEST_PATH], undefined);
    assert.ok(spec.paths["/gain"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/orr-enforcement"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/phmsa-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/aaib-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/csb-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/hhs-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/eis-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/fsis-humane"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/epa-cafo"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/fmshrc-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/msha-fatals"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/bsee-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/oshrc-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/epa-alj"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/epa-eab"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/faa-civil-penalty"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/stb-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/oalj-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/fmc-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ftc-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/nlrb-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/flra-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ecab-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/fcc-eb-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/nmb-determinations"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/eeoc-appellate"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ttab-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ibla-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ccb-determinations"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/uscg-alj-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/cbca-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/mspb-decisions"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ferc-issuances"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/cftc-reparations"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/pma-ssed"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/cber-reviews"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/niosh-fffipp"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/dhs-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/dot-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/doj-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/treasury-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/ntsb-orders"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/doi-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/dol-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/doe-oha-psh"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/osc-disclosures"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/jtsb-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/usda-oig-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/nsia-reports"]?.get?.["x-payment-info"]);
    assert.ok(spec.paths["/taic-reports"]?.get?.["x-payment-info"]);
    assert.equal(
      Object.keys(spec.paths).filter((p) => spec.paths[p].get?.["x-payment-info"]).length,
      PUBLIC_BAZAAR_SKUS.length,
      "OpenAPI lists the always-public paid paths",
    );
    assert.equal(spec.paths["/warning-letters/index"]?.get?.["x-auth"]?.mode, "none");
    assert.equal(spec.paths["/warning-letters/index"]?.get?.["x-payment-info"], undefined);
    assert.ok(String((spec.paths["/warning-letters/index"]?.get as { description?: string } | undefined)?.description || "").includes("/warning-letters/manifest.json"));
    assert.equal(spec.paths["/ticks/index"], undefined);
    assert.equal(spec.paths["/import-alerts/index"], undefined);
    assert.equal(spec.paths["/mariners/index"], undefined);
    assert.equal(spec.paths["/csb-reports/index"], undefined);
    assert.equal(spec.paths["/hhs-oig-reports/index"], undefined);
    for (const sku of EXTRACTED_BODY_SKUS) {
      const man = `/${sku}/manifest.json`;
      const idx = `/${sku}/index`;
      if (spec.paths[man]) {
        assert.equal(spec.paths[idx]?.get?.["x-auth"]?.mode, "none", `${idx} is the free catalog`);
        assert.equal(spec.paths[idx]?.get?.["x-payment-info"], undefined, `${idx} is not a paid SKU`);
      } else {
        assert.equal(spec.paths[idx], undefined, `${idx} stays off when ${man} is unlisted`);
      }
    }

    const llms = await fetch(`${base}${LLMS_PATH}`);
    assert.equal(llms.status, 200);
    const llmsBody = await llms.text();
    assert.ok(llmsBody.includes("GET /ticks"));
    assert.ok(llmsBody.includes("Unpaid POST on the same paid path"));
    assert.ok(llmsBody.includes("GET /import-alerts"));
    assert.ok(llmsBody.includes("GET /mariners"));
    assert.ok(llmsBody.includes("GET /mariners-d11"));
    assert.ok(llmsBody.includes("GET /mariners-d7"));
    assert.ok(llmsBody.includes("GET /mariners-d8"));
    assert.ok(llmsBody.includes("GET /mariners-d1"));
    assert.ok(llmsBody.includes("GET /mariners-d5"));
    assert.ok(llmsBody.includes("GET /mariners-d9"));
    assert.ok(llmsBody.includes("GET /mariners-d14"));
    assert.ok(llmsBody.includes("GET /mariners-d17"));
    assert.ok(llmsBody.includes("GET /warning-letters"));
    assert.ok(llmsBody.includes("GET /untitled-letters"));
    assert.ok(llmsBody.includes("GET /awa"));
    assert.ok(llmsBody.includes("GET /swisspar"));
    assert.ok(llmsBody.includes("GET /pcac"));
    assert.ok(llmsBody.includes("GET /ftc-wl"));
    assert.ok(llmsBody.includes("GET /cfpb-orders"));
    assert.ok(llmsBody.includes("GET /occ-cd"));
    assert.ok(llmsBody.includes("GET /fdic-orders"));
    assert.ok(llmsBody.includes("GET /frb-orders"));
    assert.ok(llmsBody.includes("GET /ncua-orders"));
    assert.ok(llmsBody.includes("GET /fincen-orders"));
    assert.ok(llmsBody.includes("GET /ferc-orders"));
    assert.ok(llmsBody.includes("GET /ofac-orders"));
    assert.ok(llmsBody.includes("GET /bis-orders"));
    assert.ok(llmsBody.includes("GET /cftc-orders"));
    assert.ok(llmsBody.includes("GET /fifra-orders"));
    assert.ok(llmsBody.includes("GET /denovo-orders"));
    assert.ok(llmsBody.includes("GET /ttb-oic"));
    assert.ok(llmsBody.includes("GET /air-letters"));
    assert.ok(llmsBody.includes("GET /superfund-rods"));
    assert.ok(llmsBody.includes("GET /ico-mpn"));
    assert.ok(llmsBody.includes("GET /cma-ca98"));
    assert.ok(llmsBody.includes("GET /ema-referrals"));
    assert.ok(llmsBody.includes("GET /cder-reviews"));
    assert.ok(llmsBody.includes("GET /npdes-permits"));
    assert.ok(llmsBody.includes("GET /ofsted-inspections"));
    assert.ok(llmsBody.includes("GET /ofwat-enforcement"));
    assert.ok(llmsBody.includes("GET /ofgem-enforcement"));
    assert.ok(llmsBody.includes("GET /gain"));
    assert.ok(llmsBody.includes("GET /orr-enforcement"));
    assert.ok(llmsBody.includes("GET /phmsa-orders"));
    assert.ok(llmsBody.includes("GET /aaib-reports"));
    assert.ok(llmsBody.includes("GET /csb-reports"));
    assert.ok(llmsBody.includes("GET /hhs-oig-reports"));
    assert.ok(llmsBody.includes("GET /eis-reports"));
    assert.ok(llmsBody.includes("GET /fsis-humane"));
    assert.ok(llmsBody.includes("GET /epa-cafo"));
    assert.ok(llmsBody.includes("GET /fmshrc-orders"));
    assert.ok(llmsBody.includes("GET /bsee-reports"));
    assert.ok(llmsBody.includes("GET /oshrc-orders"));
    assert.ok(llmsBody.includes("GET /epa-alj"));
    assert.ok(llmsBody.includes("GET /epa-eab"));
    assert.ok(llmsBody.includes("GET /faa-civil-penalty"));
    assert.ok(llmsBody.includes("GET /stb-decisions"));
    assert.ok(llmsBody.includes("GET /oalj-decisions"));
    assert.ok(llmsBody.includes("GET /fmc-orders"));
    assert.ok(llmsBody.includes("GET /ftc-orders"));
    assert.ok(llmsBody.includes("GET /nlrb-decisions"));
    assert.ok(llmsBody.includes("GET /flra-decisions"));
    assert.ok(llmsBody.includes("GET /ecab-decisions"));
    assert.ok(llmsBody.includes("GET /fcc-eb-orders"));
    assert.ok(llmsBody.includes("GET /nmb-determinations"));
    assert.ok(llmsBody.includes("GET /eeoc-appellate"));
    assert.ok(!llmsBody.includes("GET /form-483"));
    assert.ok(!llmsBody.includes("GET /gmp"));
    assert.ok(!llmsBody.includes("GET /gmp-md"));
    assert.ok(!llmsBody.includes("WASDE"));
    assert.ok(llmsBody.includes(X402SCAN_SERVER_URL));
    assert.ok(!llmsBody.includes("TCPA"));
    assert.ok(llmsBody.includes("GET /ticks — $0.05"));
    assert.ok(!llmsBody.includes("GET /ticks — $0.02"));
    assert.ok(llmsBody.includes("USDA farm market prices"));
    assert.ok(llmsBody.includes(TICKS_COMMODITY_SET));
    assert.ok(llmsBody.includes("eggs"));
    assert.ok(llmsBody.includes("one SKU"));
    assert.ok(llmsBody.includes("example rows"));
    assert.ok(!llmsBody.includes("Texas Direct"));
    const ticksLlms = llmsBody.split("\n").find((line) => line.startsWith("- GET /ticks "));
    assert.ok(ticksLlms, "llms.txt has a /ticks bullet");
    assert.ok(!/forecast|private barn|\bwater\b/i.test(ticksLlms ?? ""), ticksLlms);
    assert.ok(!llmsBody.toLowerCase().includes("wd1"));
    assert.ok(!llmsBody.includes("Idaho ticks"));
    assert.ok(!llmsBody.includes("idaho-hay-feeder-ticks"));
    assert.ok(!llmsBody.includes("Idaho-only"));
    assert.ok(llmsBody.includes("GET /sample"));
    assert.ok(llmsBody.includes("https://ticks.bnm.farm/sample"));
    assert.ok(llmsBody.includes("Newest 10 official texts"));
    assert.ok(!llmsBody.includes("Newest 100 official texts"));
    assert.ok(llmsBody.includes("older pages on the same URL"));
    assert.ok(llmsBody.toLowerCase().includes("free index/search"));
    assert.ok(llmsBody.includes("$0.02"));
    assert.ok(llmsBody.includes("$0.05"));
    assert.ok(!llmsBody.toLowerCase().includes("entire current cache"));
    assert.ok((wk.instructions ?? "").includes("newest 10 official texts"));
    assert.ok(!(wk.instructions ?? "").includes("newest 100 official texts"));
    assert.ok((wk.instructions ?? "").includes("older pages on the same URL"));
    assert.ok((wk.instructions ?? "").toLowerCase().includes("free index/search"));
    assert.ok((wk.instructions ?? "").includes("$0.02"));
    assert.ok((wk.instructions ?? "").includes("$0.05"));
    assert.ok((wk.resources ?? []).every((url) => !url.includes("?id=")));
    assert.ok(!(wk.instructions ?? "").toLowerCase().includes("entire current cache"));
    const specGuidance = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
      info?: { "x-guidance"?: string };
      paths?: Record<string, { get?: { description?: string; summary?: string } }>;
    };
    assert.ok((specGuidance.info?.["x-guidance"] ?? "").includes("newest 10 official texts"));
    assert.ok(!(specGuidance.info?.["x-guidance"] ?? "").includes("newest 100 official texts"));
    assert.ok((specGuidance.info?.["x-guidance"] ?? "").includes("whole current table"));
    assert.ok((specGuidance.info?.["x-guidance"] ?? "").toLowerCase().includes("free index/search"));
    assert.ok((specGuidance.info?.["x-guidance"] ?? "").includes("$0.02"));
    assert.ok((specGuidance.info?.["x-guidance"] ?? "").includes("$0.05"));
    assert.ok(!(specGuidance.info?.["x-guidance"] ?? "").toLowerCase().includes("entire current cache"));
    assert.ok((specGuidance.paths?.[WARNING_LETTERS_PATH]?.get?.description ?? "").includes("GET ?id= one official text"));
    assert.ok((specGuidance.paths?.[WARNING_LETTERS_PATH]?.get?.description ?? "").includes("Newest chunk on a plain GET"));
    assert.ok(!(specGuidance.paths?.[WARNING_LETTERS_PATH]?.get?.description ?? "").toLowerCase().includes("entire current cache"));
    assert.ok((specGuidance.paths?.[TICKS_PATH]?.get?.description ?? "").includes("current official USDA farm market prices"));
    assert.ok((specGuidance.paths?.[TICKS_PATH]?.get?.description ?? "").includes(TICKS_COMMODITY_SET));
    assert.ok((specGuidance.paths?.[TICKS_PATH]?.get?.description ?? "").includes("eggs"));
    assert.ok((specGuidance.paths?.[TICKS_PATH]?.get?.summary ?? "").includes("USDA farm market prices"));
    const mcpInit = (await (
      await fetch(`${base}${MCP_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      })
    ).json()) as { result?: { instructions?: string } };
    assert.ok((mcpInit.result?.instructions ?? "").includes("newest 10 official texts"));
    assert.ok(!(mcpInit.result?.instructions ?? "").includes("newest 100 official texts"));
    assert.ok((mcpInit.result?.instructions ?? "").includes("$0.02"));
    assert.ok((mcpInit.result?.instructions ?? "").includes("$0.05"));
    assert.ok(!(mcpInit.result?.instructions ?? "").toLowerCase().includes("entire current cache"));

    const shopRes = await fetch(`${base}/`);
    const shop = (await shopRes.json()) as {
      products: { path: string; priceUsdc?: string; product?: string }[];
      openapi?: string;
      wellKnown?: string;
      llmsTxt?: string;
      sample?: string;
      note?: string;
    };
    assert.ok((shop.note ?? "").includes("newest 10 official texts"));
    assert.ok(!(shop.note ?? "").includes("newest 100 official texts"));
    assert.ok((shop.note ?? "").toLowerCase().includes("free index/search"));
    assert.ok((shop.note ?? "").includes("$0.02"));
    assert.ok((shop.note ?? "").includes("$0.05"));
    assert.ok(!(shop.note ?? "").toLowerCase().includes("entire current cache"));
    assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length, "shop lists doors, not one SKU per catalog record");
    assert.deepEqual(shop.products.map((p) => p.path), [
      TICKS_PATH,
      IMPORT_ALERTS_PATH,
      MARINERS_PATH,
      MARINERS_D11_PATH,
      MARINERS_D7_PATH,
      MARINERS_D8_PATH,
      MARINERS_D1_PATH,
      MARINERS_D5_PATH,
      MARINERS_D9_PATH,
      MARINERS_D14_PATH,
      MARINERS_D17_PATH,
      WARNING_LETTERS_PATH,
      UNTITLED_LETTERS_PATH,
      AWA_PATH,
      SWISSPAR_PATH,
      PCAC_PATH,
      FTC_WL_PATH,
      CFPB_ORDERS_PATH,
      OCC_CD_PATH,
      FDIC_ORDERS_PATH,
      FRB_ORDERS_PATH,
      NCUA_ORDERS_PATH,
      FINCEN_ORDERS_PATH,
      FERC_ORDERS_PATH,
      OFAC_ORDERS_PATH,
      BIS_ORDERS_PATH,
      CFTC_ORDERS_PATH,
      FIFRA_ORDERS_PATH,
      DENOVO_ORDERS_PATH,
      TTB_OIC_PATH,
      AIR_LETTERS_PATH,
      SUPERFUND_RODS_PATH,
      ICO_MPN_PATH,
      CMA_CA98_PATH,
      EMA_REFERRALS_PATH,
      CDER_REVIEWS_PATH,
      NPDES_PERMITS_PATH,
      OFSTED_INSPECTIONS_PATH,
      OFWAT_ENFORCEMENT_PATH,
      OFGEM_ENFORCEMENT_PATH,
      GAIN_PATH,
      ORR_ENFORCEMENT_PATH,
      PHMSA_ORDERS_PATH,
      AAIB_REPORTS_PATH,
      CSB_REPORTS_PATH,
      HHS_OIG_REPORTS_PATH,
      EIS_REPORTS_PATH,
      FSIS_HUMANE_PATH,
      EPA_CAFO_PATH,
      FMSHRC_ORDERS_PATH,
      MSHA_FATALS_PATH,
      BSEE_REPORTS_PATH,
      OSHRC_ORDERS_PATH,
      EPA_ALJ_PATH,
      EPA_EAB_PATH,
      FAA_CIVIL_PENALTY_PATH,
      STB_DECISIONS_PATH,
      OALJ_DECISIONS_PATH,
      FMC_ORDERS_PATH,
      FTC_ORDERS_PATH,
      NLRB_DECISIONS_PATH,
      FLRA_DECISIONS_PATH,
      ECAB_DECISIONS_PATH,
      FCC_EB_ORDERS_PATH,
      NMB_DETERMINATIONS_PATH,
      EEOC_APPELLATE_PATH,
      TTAB_DECISIONS_PATH,
      IBLA_DECISIONS_PATH,
      CCB_DETERMINATIONS_PATH,
      USCG_ALJ_DECISIONS_PATH,
      CBCA_DECISIONS_PATH,
      MSPB_DECISIONS_PATH,
      FERC_ISSUANCES_PATH,
      CFTC_REPARATIONS_PATH,
      PMA_SSED_PATH,
      CBER_REVIEWS_PATH,
      NIOSH_FFFIPP_PATH,
      DHS_OIG_REPORTS_PATH,
      DOT_OIG_REPORTS_PATH,
      DOJ_OIG_REPORTS_PATH,
      TREASURY_OIG_REPORTS_PATH,
      NTSB_ORDERS_PATH,
      DOI_OIG_REPORTS_PATH,
      DOL_OIG_REPORTS_PATH,
      DOE_OHA_PSH_PATH,
      OSC_DISCLOSURES_PATH,
      JTSB_REPORTS_PATH,
      USDA_OIG_REPORTS_PATH,
      NSIA_REPORTS_PATH,
      TAIC_REPORTS_PATH,
    ]);
    assert.equal(shop.products.find((p) => p.path === TICKS_PATH)?.priceUsdc, "0.05");
    assert.ok(!shop.products.some((p) => p.path === FORM_483_PATH));
    assert.ok(!shop.products.some((p) => p.path === GMP_PATH));
    assert.ok(!shop.products.some((p) => p.path === GMP_MD_PATH));
    assert.equal(shop.openapi, OPENAPI_PATH);
    assert.equal(shop.wellKnown, WELL_KNOWN_PATH);
    assert.equal(shop.llmsTxt, LLMS_PATH);
    assert.equal(
      (shop as { resourceCount?: number }).resourceCount,
      PUBLIC_BAZAAR_SKUS.length,
      "shop resourceCount matches live well-known, not a stale 36",
    );
    const robots = await fetch(`${base}/robots.txt`);
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /llms\.txt/);
    const wkLlms = await fetch(`${base}/.well-known/llms.txt`);
    assert.equal(wkLlms.status, 200);
    assert.match(wkLlms.headers.get("content-type") ?? "", /text\/plain/);
    assert.match((shopRes.headers.get("link") ?? "").toLowerCase(), /llms\.txt/);
    for (const path of [LLMS_PATH, "/.well-known/llms.txt", "/robots.txt", WELL_KNOWN_PATH, OPENAPI_PATH, "/"]) {
      const head = await fetch(`${base}${path}`, { method: "HEAD" });
      assert.equal(head.status, 200, `HEAD ${path} is the same 200 as GET (crawlers)`);
      assert.equal(await head.text(), "", `HEAD ${path} has no body`);
    }
    assert.equal(shop.sample, SAMPLE_PATH);
    assert.equal(shop.products.find((p) => p.path === TICKS_PATH)?.product, PRODUCT_PUBLIC_ID);
    assert.ok(!shop.products.some((p) => p.product === "idaho-hay-feeder-ticks"));

    const sampleRes = await fetch(`${base}${SAMPLE_PATH}`);
    assert.equal(sampleRes.status, 200);
    const sample = (await sampleRes.json()) as {
      example?: boolean;
      table?: { ticks?: unknown[]; asOf?: string; fetchedAt?: string; source?: string; product?: string };
      body?: { id?: string; asOf?: string; letters?: { body?: string; sourceUrl?: string }[] };
    };
    assert.equal(sample.example, true);
    assert.ok(Array.isArray(sample.table?.ticks) && sample.table.ticks.length === 3);
    assert.equal(sample.table?.asOf, "2026-09-28");
    assert.equal(sample.table?.fetchedAt, "2026-09-29T15:52:59.369Z");
    assert.ok(sample.table?.fetchedAt && sample.table.source);
    assert.equal(sample.table?.product, PRODUCT_PUBLIC_ID);
    assert.ok(JSON.stringify(sample).includes(TICKS_COMMODITY_SET), "/sample note names eggs in the /ticks commodity set");
    assert.ok(JSON.stringify(sample).includes("cattle.ams_1281.okc_west_el_reno.feeder-steer.ml1.826lb"));
    assert.ok(JSON.stringify(sample).includes("cattle.ams_1245.joplin_feeder.feeder-steer.ml1.967lb"));
    assert.ok(!JSON.stringify(sample).includes("feeder-steer.ml1.1060lb"));
    assert.ok(JSON.stringify(sample).includes("markets"));
    assert.ok(!JSON.stringify(sample).includes("Texas Direct"));
    assert.ok(!/forecast|private barn|\bwater\b/i.test(JSON.stringify(sample.table ?? {})), "sample table has no what-it-isnt copy");
    assert.ok(sample.body?.id);
    assert.ok(sample.body?.asOf);
    assert.ok(sample.body?.letters?.[0]?.sourceUrl);
    assert.ok(sample.body?.letters?.[0]?.body);
    assert.ok(!JSON.stringify(sample).includes("idaho-hay-feeder-ticks"));
    assert.ok(!JSON.stringify(sample).includes("400.2"));
    assert.ok(!JSON.stringify(sample).includes("citra100mg"));

    const ticks402 = paymentRequiredBody("http://127.0.0.1/ticks", "ticks");
    const ticksBazaarExample = (ticks402 as {
      extensions?: {
        bazaar?: { info?: { output?: { example?: { product?: string; source?: string; fetchedAt?: string; asOf?: string } } } };
      };
    }).extensions?.bazaar?.info?.output?.example;
    assert.equal(ticksBazaarExample?.product, PRODUCT_PUBLIC_ID);
    assert.equal(ticksBazaarExample?.fetchedAt, "2026-09-29T15:52:59.369Z");
    assert.equal(ticksBazaarExample?.asOf, "2026-09-28");
    assert.ok(!JSON.stringify(ticksBazaarExample).includes("idaho-hay-feeder-ticks"));
    assert.ok(!JSON.stringify(ticksBazaarExample).includes("Texas Direct"));
    assert.ok(JSON.stringify(ticksBazaarExample).includes("cattle.ams_1281.okc_west_el_reno.feeder-steer.ml1.826lb"));
    assert.ok(JSON.stringify(ticksBazaarExample).includes("cattle.ams_1245.joplin_feeder.feeder-steer.ml1.967lb"));
    assert.ok(!JSON.stringify(ticksBazaarExample).includes("feeder-steer.ml1.1060lb"));
    assert.ok(!/forecast|private barn|\bwater\b/i.test(JSON.stringify(ticksBazaarExample)));

    const specSample = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
      paths: Record<string, { get?: { tags?: string[]; "x-payment-info"?: unknown } }>;
    };
    assert.ok(specSample.paths[SAMPLE_PATH]?.get);
    assert.ok(specSample.paths[SAMPLE_PATH]?.get?.tags?.includes("free"));
    assert.ok(!specSample.paths[SAMPLE_PATH]?.get?.["x-payment-info"]);
    assert.equal(specSample.paths[X402LIST_PATH], undefined);

    const x402listExpected = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures/x402list.txt"),
      "utf8",
    );
    const x402listToken = x402listExpected.trimEnd();
    const x402listRes = await fetch(`${base}${X402LIST_PATH}`);
    assert.equal(x402listRes.status, 200);
    assert.match(x402listRes.headers.get("content-type") ?? "", /text\/plain/);
    const x402listBody = await x402listRes.text();
    assert.equal(x402listBody, x402listExpected);
    assert.ok(x402listBody.endsWith("\n"));
    assert.equal(x402listBody.replace(/\n$/, "").includes("\n"), false);
    const x402listPaid = await fetch(`${base}${X402LIST_PATH}`, { headers: { "X-PAYMENT": "test" } });
    assert.equal(x402listPaid.status, 200);
    assert.equal(await x402listPaid.text(), x402listExpected);
    assert.ok(!shop.products.some((p) => p.path === X402LIST_PATH));
    const llmsTxt = await (await fetch(`${base}${LLMS_PATH}`)).text();
    assert.ok(!llmsTxt.includes(x402listToken));
    assert.ok(!JSON.stringify(specSample).includes(x402listToken));
    assert.ok(!JSON.stringify(shop).includes(x402listToken));
    assert.ok(!JSON.stringify(wk).includes(x402listToken));
  });

  const dir = mkdtempSync(join(tmpdir(), "idaho-ticks-"));
  writeFileSync(
    join(dir, "board.json"),
    JSON.stringify({
      fetchedAt: "2026-08-12T00:00:00Z",
      rows: [],
      failed: [],
      history: { points: [], emptyReports: [], series: [] },
    }),
  );

  await withServer(
    { TICKS_DIR: dir, X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "", FORM_483_DIR: join(tmpdir(), "form-483-absent-ticks-") },
    async (base) => {
      const unpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(unpaid.status, 402);
      const unpaidPost = await fetch(`${base}${TICKS_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      assert.equal(unpaidPost.status, 402, "unpaid POST {} must not return 200 with data");
      const paid = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.equal(
        paid.headers.get("payment-response"),
        null,
        "skip-settle 200 has no fake txHash receipt",
      );
      assert.equal(paid.headers.get("x-payment-response"), null);
      const paidPost = await fetch(`${base}${TICKS_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-PAYMENT": "test" },
        body: "{}",
      });
      assert.equal(paidPost.status, 200, "paid POST {} serves the same bag as GET");
      const body = (await paid.json()) as ReturnType<typeof loadTicks> & Record<string, unknown>;
      assert.equal(body.product, "idaho-hay-feeder-ticks");
      assert.equal(body.status, "stale");
      assert.ok(body.reason);
      assert.deepEqual(body.ticks, []);
      assert.deepEqual((body as { records?: unknown[] }).records, []);
      assert.equal((body as { recordCount?: number }).recordCount, 0);
      for (const key of paidOutputJsonSchema("ticks")?.required as string[]) {
        assert.ok(
          Object.prototype.hasOwnProperty.call(body, key),
          `paid /ticks JSON must include declared required key ${key}`,
        );
      }
    },
  );

  const histOnly = mkdtempSync(join(tmpdir(), "ticks-hist-"));
  writeFileSync(
    join(histOnly, "history.json"),
    JSON.stringify({
      points: [
        {
          series: "cattle-bf-feeder-steer",
          reportDate: "2026-08-07",
          price: 419.59,
          source: "Blackfoot Livestock Auction representative sales",
          sourceUrl: "https://blackfootlivestockauction.com/representative-sales/",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Feeder steers",
        },
        {
          series: "cattle-bf-feeder-steer",
          reportDate: "2026-08-14",
          collectedAt: "2026-08-17T19:28:42Z",
          price: 376.57,
          source: "Blackfoot Livestock Auction representative sales",
          sourceUrl: "https://blackfootlivestockauction.com/representative-sales/",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Feeder steers",
        },
        {
          series: "cattle-bf-feeder-heifer",
          reportDate: "2026-08-14",
          price: 347.4,
          source: "Blackfoot Livestock Auction representative sales",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Feeder heifers",
        },
        {
          series: "cattle-bf-yearling-heifer",
          reportDate: "2026-08-14",
          price: 300.0,
          source: "Blackfoot Livestock Auction representative sales",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Yearling heifers",
        },
        {
          series: "cattle-bf-cull-cow",
          reportDate: "2026-08-14",
          price: 167.36,
          source: "Blackfoot Livestock Auction representative sales",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Cull cows",
        },
        {
          series: "cattle-bf-bull",
          reportDate: "2026-08-14",
          price: 203.5,
          source: "Blackfoot Livestock Auction representative sales",
          unit: "$/cwt",
          group: "cattle",
          commodity: "Bulls",
        },
        {
          series: "hay-id-organic-alfalfa",
          reportDate: "2026-08-06",
          price: 200,
          source: "USDA AMS Idaho Direct Hay Report (AMS_3056)",
          group: "hay",
          commodity: "Alfalfa",
          kind: "organic",
        },
      ],
      emptyReports: [],
      series: [],
    }),
  );

  await withServer(
    { TICKS_DIR: histOnly, X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "", FORM_483_DIR: join(tmpdir(), "form-483-absent-hist-") },
    async (base) => {
      const unpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(unpaid.status, 402);
      const paid = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const body = (await paid.json()) as ReturnType<typeof loadTicks>;
      const byId = Object.fromEntries(
        (body.ticks as { id?: string; price?: number; asOf?: string }[]).map((row) => [row.id, row]),
      );
      assert.equal(byId["cattle-bf-feeder-steer"]?.price, 376.57);
      assert.equal(byId["cattle-bf-feeder-steer"]?.asOf, "2026-08-14");
      assert.equal(byId["cattle-bf-feeder-heifer"]?.price, 347.4);
      assert.equal(byId["cattle-bf-yearling-heifer"]?.price, 300);
      assert.equal(byId["cattle-bf-cull-cow"]?.price, 167.36);
      assert.equal(byId["cattle-bf-bull"]?.price, 203.5);
      assert.ok(!body.ticks.some((row) => /organic/i.test(JSON.stringify(row))));
      const histPaid = body as typeof body & {
        asOf?: string | null;
        records?: { id: string; date: string | null; type: string }[];
        recordCount?: number;
      };
      assert.equal(histPaid.asOf, "2026-08-14");
      assert.equal(histPaid.recordCount, 5);
      assert.equal(histPaid.records?.[0]?.id, "cattle-bf-bull");
      assert.equal(histPaid.records?.[0]?.type, "cattle");
      assert.ok(!histPaid.records?.some((row) => /organic/i.test(row.id)));
    },
  );

  const memoDir = mkdtempSync(join(tmpdir(), "ticks-memo-"));
  writeFileSync(
    join(memoDir, "board.json"),
    JSON.stringify({
      fetchedAt: "2026-08-17T00:00:00Z",
      rows: [
        {
          id: "cattle-tf-feeder-steer",
          group: "cattle",
          commodity: "Feeder steers",
          market: "Twin Falls",
          unit: "$/cwt",
          price: 400.2,
          asOf: "2026-08-12",
          source: "Twin Falls Livestock Commission market report",
        },
      ],
      failed: [
        {
          id: "hay-idaho-organic",
          reason:
            "No report. This report has no organic row. USDA printed no organic hay trade. We are not inventing a number and not reusing an older organic price as current.",
        },
      ],
      history: {
        points: [],
        series: [
          { id: "cattle-tf-feeder-steer", label: "Twin Falls feeder steers", group: "cattle" },
          { id: "hay-id-organic-alfalfa", label: "USDA organic (Idaho)", group: "hay" },
        ],
        emptyReports: [
          {
            series: "hay-id-organic-alfalfa",
            reason:
              "No report. This report has no organic row. USDA printed no organic hay trade. We are not inventing a number and not reusing an older organic price as current.",
          },
          {
            id: "ams_3056-current",
            reason: "No report. HTTP Error 403: Forbidden",
          },
        ],
      },
    }),
  );

  await withServer(
    { TICKS_DIR: memoDir, X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "20000", FORM_483_DIR: join(tmpdir(), "form-483-absent-memo-") },
    async (base) => {
      const paid = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as ReturnType<typeof loadTicks>;
      assert.ok(!paidBody.ticks.some((row) => /organic/i.test(JSON.stringify(row))));
      assert.ok(!paidBody.failed.some((row) => /organic/i.test(JSON.stringify(row))));
      assert.ok(!paidBody.history.series.some((row) => /organic/i.test(JSON.stringify(row))));
      assert.deepEqual(paidBody.history.emptyReports, [{ id: "ams_3056-current", status: "empty" }]);
      const manifest = await (await fetch(`${base}${MANIFEST_PATH}`)).json() as {
        empty?: { id?: string; status?: string; reason?: string; name?: string }[];
      };
      const catalog = await (await fetch(`${base}${CATALOG_PATH}`)).json();
      const blob = `${JSON.stringify(paidBody)}${JSON.stringify(manifest)}${JSON.stringify(catalog)}`;
      assert.equal(/we are not inventing|this report has no organic row|usda organic/i.test(blob), false);
      assert.ok((manifest.empty ?? []).every((e) => e.status === "empty" && e.id && !("reason" in e)));
      assert.ok(!(manifest.empty ?? []).some((e) => /organic/i.test(`${e.id ?? ""} ${e.name ?? ""}`)));
    },
  );

  const compositeDir = mkdtempSync(join(tmpdir(), "ticks-composites-"));
  writeFileSync(
    join(compositeDir, "board.json"),
    JSON.stringify({
      fetchedAt: "2026-08-27T00:00:00Z",
      rows: [
        {
          id: "hay.ams_3056.idaho.alfalfa.premium.large_square",
          group: "hay",
          commodity: "Alfalfa",
          unit: "$/ton",
          price: 200,
          asOf: "2026-08-21",
          source: "AMS_3056 hay",
          sourceUrl: "https://www.ams.usda.gov/mnreports/ams_3056.pdf",
        },
        {
          id: "hay.ams_3058.columbia_basin.alfalfa.supreme",
          group: "hay",
          commodity: "Alfalfa",
          unit: "$/ton",
          price: 240,
          asOf: "2026-08-20",
          source: "AMS_3058 Columbia Basin hay",
        },
        {
          id: "hay.ams_2707.texas.alfalfa.premium.small_square",
          group: "hay",
          commodity: "Alfalfa",
          unit: "$/ton",
          price: 15,
          asOf: "2026-08-21",
          source: "AMS_2707 Texas hay",
        },
        {
          id: "cattle-tf-feeder-steer",
          group: "cattle",
          commodity: "Feeder steers",
          unit: "$/cwt",
          price: 400.2,
          asOf: "2026-08-12",
          source: "Twin Falls Livestock Commission market report",
        },
        {
          id: "dairy.ams_2998.national.class_i.base",
          group: "dairy",
          commodity: "Class I milk",
          unit: "$/cwt",
          price: 17.04,
          asOf: "2026-08-21",
          source: "AMS_2998 Dairy Market News weekly",
        },
        {
          id: "hogs.ams_2872.national.negotiated.carcass",
          group: "hogs",
          commodity: "Hogs",
          unit: "$/cwt",
          price: 90.75,
          asOf: "2026-08-26",
          source: "AMS_2872 National hog/pork summary",
        },
      ],
      failed: [],
      history: { points: [], emptyReports: [], series: [] },
    }),
  );
  await withServer(
    { TICKS_DIR: compositeDir, TICKS_AMS_DIR: join(compositeDir, "no-ams"), X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "20000", FORM_483_DIR: join(tmpdir(), "form-483-absent-comp-") },
    async (base) => {
      const unpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(unpaid.status, 402, "composites do not open a new paid path or skip the 402");
      const dairyDoor = await fetch(`${base}/dairy`);
      assert.equal(dairyDoor.status, 404, "no /dairy door");
      const man = (await (await fetch(`${base}${MANIFEST_PATH}`)).json()) as {
        composites?: { id: string; price: number; sourceCount: number; asOf: string; method?: string }[];
      };
      assert.ok(Array.isArray(man.composites) && man.composites.length >= 3);
      const manById = Object.fromEntries((man.composites ?? []).map((row) => [row.id, row]));
      assert.equal(manById["composite.pnw.alfalfa.ton"]?.price, 220);
      assert.equal(manById["composite.pnw.alfalfa.ton"]?.sourceCount, 2);
      assert.equal(manById["composite.pnw.alfalfa.ton"]?.asOf, "2026-08-21");
      assert.equal(manById["composite.us.feeder_steer.cwt"]?.price, 400.2);
      assert.equal(manById["composite.us.dairy.class_i.cwt"]?.price, 17.04);
      assert.equal(manById["composite.us.hogs.negotiated_carcass.cwt"]?.price, 90.75);
      assert.ok(!man.composites?.some((row) => row.price === 15), "Texas alfalfa is not the PNW rollup");
      const paid = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as ReturnType<typeof loadTicks> & {
        composites?: { id: string; price: number }[];
      };
      assert.deepEqual(
        (paidBody.composites ?? []).map((row) => row.id).sort(),
        (man.composites ?? []).map((row) => row.id).sort(),
      );
      assert.ok(!JSON.stringify(man).includes("craigslist"));
      assert.ok(!JSON.stringify(paidBody).includes("facebook"));
    },
  );

  const waterDir = mkdtempSync(join(tmpdir(), "ticks-no-water-"));
  writeFileSync(
    join(waterDir, "board.json"),
    JSON.stringify({
      fetchedAt: "2026-08-27T00:00:00Z",
      rows: [
        {
          id: "cattle-tf-feeder-steer",
          group: "cattle",
          commodity: "Feeder steers",
          unit: "$/cwt",
          price: 400.2,
          asOf: "2026-08-12",
          source: "Twin Falls Livestock Commission market report",
        },
        {
          id: "wd1.rental.common.above_milner",
          group: "water",
          commodity: "Rental pool",
          unit: "$/AF",
          price: 26,
          asOf: "2026-01-01",
          source: "Water District 1 — Rental Pool Procedures (Committee of Nine)",
          sourceUrl: "https://www.waterdistrict1.com/media/ywolyn3k/2026-final-rental-pool-procedures.pdf",
        },
      ],
      failed: [],
      history: {
        points: [
          {
            id: "wd1.rental.common.above_milner",
            series: "wd1.rental.common.above_milner",
            group: "water",
            price: 26,
            asOf: "2026-01-01",
            source: "Water District 1 — Rental Pool Procedures (Committee of Nine)",
          },
        ],
        emptyReports: [],
        series: [{ id: "wd1.rental.common.above_milner", label: "Common pool", group: "water" }],
      },
    }),
  );
  {
    const prev = {
      TICKS_DIR: process.env.TICKS_DIR,
      TICKS_AMS_DIR: process.env.TICKS_AMS_DIR,
      TICKS_PATH: process.env.TICKS_PATH,
    };
    process.env.TICKS_DIR = waterDir;
    process.env.TICKS_AMS_DIR = join(waterDir, "no-ams");
    delete process.env.TICKS_PATH;
    try {
      assert.equal(PRODUCT_NAME, "USDA farm market prices");
      assert.equal(
        isWaterTick({ id: "wd1.rental.common.above_milner", group: "water", source: "Water District 1" }),
        true,
      );
      const loaded = loadTicks();
      assert.ok(loaded.ticks.some((row) => (row as { id?: string }).id === "cattle-tf-feeder-steer"));
      assert.ok(!loaded.ticks.some((row) => String((row as { id?: string }).id ?? "").startsWith("wd1.")));
      assert.ok(!loaded.history.points.some((row) => String((row as { id?: string }).id ?? "").startsWith("wd1.")));
      const man = buildTicksManifest("https://ticks.bnm.farm/ticks") as {
        product?: { name?: string };
        groups?: { id?: string }[];
        schema?: { tickFields?: { group?: string; unit?: string } };
      };
      assert.equal(man.product?.name, "USDA farm market prices");
      assert.ok(!(man.groups ?? []).some((g) => g.id === "water"), "water group stays out of /ticks manifest");
      assert.ok(!String(man.schema?.tickFields?.group ?? "").includes("water"));
      assert.ok(!String(man.schema?.tickFields?.unit ?? "").includes("$/AF"));
    } finally {
      for (const [k, v] of Object.entries(prev)) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  }

  const liveBoard = join(DEFAULT_TICKS_DIR, "board.json");
  if (existsSync(liveBoard)) {
    await withServer(
      { TICKS_DIR: DEFAULT_TICKS_DIR, X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "", FORM_483_DIR: join(tmpdir(), "form-483-absent-default-") },
      async (base) => {
        const unpaid = await fetch(`${base}${TICKS_PATH}`);
        assert.equal(unpaid.status, 402);
        const paid = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
        assert.equal(paid.status, 200);
        const body = (await paid.json()) as ReturnType<typeof loadTicks>;
        const blob = JSON.stringify(body).toLowerCase();
        for (const marker of ["twin falls", "blackfoot", "ams_3056", "ams_3059", "ibc.id.grain", "hay.ams_3058", "ams.2914"]) {
          assert.ok(blob.includes(marker), `paid JSON must include ${marker} when cache exists`);
        }
        assert.ok(body.ticks.length + body.history.points.length > 0, "real ticks present");
        const ticksManifest = await fetch(`${base}${MANIFEST_PATH}`);
        assert.equal(ticksManifest.status, 200);
        const catalogRes = await fetch(`${base}${CATALOG_PATH}`);
        assert.equal(catalogRes.status, 200);
        const tm = (await ticksManifest.json()) as {
          tickCount: number;
          groups?: { id?: string }[];
          empty?: { id?: string; status?: string; reason?: string; name?: string }[];
        };
        const catalogBody = await catalogRes.json();
        assert.equal(tm.tickCount, body.ticks.length);
        assert.ok(!(tm.groups ?? []).some((g) => g.id === "water"), "live /ticks manifest drops water");
        assert.ok(!blob.includes("wd1."), "paid /ticks drops Water District 1");
        const publicCopy = `${JSON.stringify(tm)}${JSON.stringify(catalogBody)}${JSON.stringify(body)}`.toLowerCase();
        assert.ok(!publicCopy.includes("inventing"), "unpaid catalog/manifest and paid body must not include collect-policy prose");
        assert.ok(!publicCopy.includes("we are not inventing"), "must not include first-person collect notes");
        assert.ok((tm.empty ?? []).every((e) => e.status === "empty" && e.id && !("reason" in e)));
        for (const row of body.history.emptyReports as Record<string, unknown>[]) {
          assert.deepEqual(Object.keys(row).sort(), ["id", "status"]);
          assert.equal(row.status, "empty");
        }
      },
    );
  }

  const iaDir = mkdtempSync(join(tmpdir(), "import-alerts-"));
  writeFileSync(
    join(iaDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-import-alerts",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-17",
      sources: {
        catalog: "https://www.accessdata.fda.gov/cms_ia/ialist.html",
        byDate: "https://www.accessdata.fda.gov/cms_ia/iapublishdate.html",
        pattern: "https://www.accessdata.fda.gov/cms_ia/importalert_{id}.html",
      },
      catalog: [
        {
          alertNumber: "16-81",
          type: "DWPE",
          name: "Detention Without Physical Examination of Seafood Products Due to the Presence of Salmonella",
          datePublished: "08/17/2026",
          sourceUrl: "https://www.accessdata.fda.gov/cms_ia/importalert_49.html",
          pageId: "49",
          firstSlice: true,
        },
      ],
      alerts: [],
      ticks: [
        {
          alertNumber: "16-81",
          type: "DWPE",
          name: "Detention Without Physical Examination of Seafood Products Due to the Presence of Salmonella",
          list: "red",
          firm: "Clover Valley Meat Co.",
          country: "AUSTRALIA",
          product: "Alligator & Crocodile, Other Aquatic Species",
          datePublished: "06/08/2012",
          sourceUrl: "https://www.accessdata.fda.gov/cms_ia/importalert_49.html",
          asOf: "2026-08-17",
        },
      ],
    }),
  );

  await withServer(
    {
      IMPORT_ALERTS_DIR: iaDir,
      IMPORT_ALERTS_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ia-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${IMPORT_ALERTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /import-alerts must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; payTo: string; description?: string }[];
      };
      assert.equal(body402.payTo, PAY_TO);
      assert.equal(body402.asset, USDC_BASE);
      assert.equal(body402.resource, IMPORT_ALERTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, IMPORT_ALERTS_AMOUNT_ATOMIC);
      assert.ok((body402.accepts[0]?.description ?? "").includes("$0.05 = entire current table."));
      assert.ok((body402.accepts[0]?.description ?? "").includes("/firm-check?q="));
      const iaPr = unpaid.headers.get("payment-required");
      assert.ok(iaPr, "v2 PAYMENT-REQUIRED header");
      const iaV2 = JSON.parse(Buffer.from(iaPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(iaV2.extensions?.bazaar?.info?.input?.method, "GET");

      const ticksUnpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(ticksUnpaid.status, 402);
      const ticks402 = (await ticksUnpaid.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(ticks402.accepts[0]?.maxAmountRequired, TICKS_AMOUNT_ATOMIC);

      const manifest = await fetch(`${base}${IMPORT_ALERTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        samples: { sample?: boolean; firm?: string }[];
        catalog: unknown[];
        schema: { fields: string[] };
      };
      assert.equal(man.free, true);
      assert.ok(man.catalog.length >= 1);
      assert.ok(man.samples.every((s) => s.sample === true));
      assert.ok(man.samples.length <= 2);
      assert.ok(!JSON.stringify(man).includes("phone"));
      assert.equal((man as { tickCount?: number }).tickCount, 1);

      const paid = await fetch(`${base}${IMPORT_ALERTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        ticks: { firm: string; list: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "fda-import-alerts");
      assert.equal(paidBody.ticks[0]?.firm, "Clover Valley Meat Co.");
      assert.equal(paidBody.ticks[0]?.list, "red");
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-08-17");
      assert.equal(paidBody.records?.[0]?.firm, "Clover Valley Meat Co.");
      assert.equal(paidBody.records?.[0]?.type, "import-alert");
      assert.equal(paidBody.records?.[0]?.date, "2012-06-08");
    },
  );

  const marinersDir = mkdtempSync(join(tmpdir(), "mariners-"));
  writeFileSync(
    join(marinersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-d13-lnm",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-12",
      week: "32-2026",
      year: 2026,
      edition: "32-2026",
      district: "13",
      districtName: "Northwest",
      sources: {
        listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=13+0&subdistrict=n",
        pdfPattern: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13{WW}{YYYY}.pdf",
        pdfUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
      editions: [
        {
          week: 32,
          year: 2026,
          edition: "32-2026",
          href: "/sites/default/files/pdf/lnms/lnm13322026.pdf",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
        },
      ],
      notices: [
        {
          week: "32-2026",
          section: "Federal Discrepancies",
          waterway: "Anacortes Harbor",
          text: "Anacortes Channel Light 4 LLNR 19055 TRLB/STRUCT MISSING/STRUCT DEST FD",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
        },
      ],
    }),
  );

  await withServer(
    {
      MARINERS_DIR: marinersDir,
      MARINERS_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-lnm-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MARINERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mariners must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; payTo: string }[];
      };
      assert.equal(body402.payTo, PAY_TO);
      assert.equal(body402.asset, USDC_BASE);
      assert.equal(body402.resource, MARINERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MARINERS_AMOUNT_ATOMIC);
      const lnmPr = unpaid.headers.get("payment-required");
      assert.ok(lnmPr, "v2 PAYMENT-REQUIRED header");
      const lnmV2 = JSON.parse(Buffer.from(lnmPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string }; output?: { example?: unknown } } } };
      };
      assert.equal(lnmV2.extensions?.bazaar?.info?.input?.method, "GET");
      assert.ok(lnmV2.extensions?.bazaar?.info?.output?.example);

      const ticksUnpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(ticksUnpaid.status, 402);
      const ticks402 = (await ticksUnpaid.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(ticks402.accepts[0]?.maxAmountRequired, TICKS_AMOUNT_ATOMIC);

      const iaUnpaid = await fetch(`${base}${IMPORT_ALERTS_PATH}`);
      assert.equal(iaUnpaid.status, 402);

      const manifest = await fetch(`${base}${MARINERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid mariners manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        noticeCount?: number;
        week?: string;
        sources?: { pdfUrl?: string };
      };
      assert.equal(man.free, true);
      assert.equal(man.noticeCount, 1);
      assert.equal(man.week, "32-2026");
      assert.ok(man.sources?.pdfUrl?.includes("lnm13322026.pdf"));
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("Anacortes Channel Light 4"), "free manifest must not dump notice body");
      assert.ok(!manBlob.includes("organic"));
      assert.ok(!manBlob.includes("inventing"));

      const root = await fetch(`${base}/`);
      const shop = (await root.json()) as {
        products: { path: string; priceUsdc: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.ok(shop.products.some((p) => p.path === MARINERS_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === MARINERS_D11_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === MARINERS_D7_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === MARINERS_D8_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === WARNING_LETTERS_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === UNTITLED_LETTERS_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === AWA_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === SWISSPAR_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === PCAC_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === FTC_WL_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === CFPB_ORDERS_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === OCC_CD_PATH && p.priceUsdc === "0.05"));
      assert.ok(shop.products.some((p) => p.path === FDIC_ORDERS_PATH && p.priceUsdc === "0.05"));
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);
      assert.equal(shop.openapi, OPENAPI_PATH);
      assert.equal(shop.wellKnown, WELL_KNOWN_PATH);

      const iaMan = (await (await fetch(`${base}${IMPORT_ALERTS_MANIFEST_PATH}`)).json()) as {
        openapi?: string;
        wellKnown?: string;
      };
      assert.ok(iaMan.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(iaMan.wellKnown?.endsWith(WELL_KNOWN_PATH));

      const paid = await fetch(`${base}${MARINERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        notices: { text: string; section: string; waterway?: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "uscg-d13-lnm");
      assert.equal(paidBody.notices[0]?.section, "Federal Discrepancies");
      assert.ok(paidBody.notices[0]?.text.includes("Anacortes Channel Light 4"));
      assert.equal(paidBody.notices[0]?.waterway, "Anacortes Harbor", "official notices[] stay");
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "32-2026:Federal Discrepancies:19055");
      assert.equal(paidBody.records?.[0]?.type, "mariners");
      assert.equal(paidBody.records?.[0]?.firm, "Anacortes Harbor");
      assert.equal(paidBody.records?.[0]?.date, "2026-08-12");
    },
  );

  const marinersD11Dir = mkdtempSync(join(tmpdir(), "mariners-d11-"));
  writeFileSync(
    join(marinersD11Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-d11-lnm",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-12",
      week: "32-2026",
      year: 2026,
      edition: "32-2026",
      district: "11",
      districtName: "Southwest",
      sources: {
        listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=11+0&subdistrict=n",
        pdfPattern: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm11{WW}{YYYY}.pdf",
        pdfUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm11322026.pdf",
      },
      editions: [
        {
          week: 32,
          year: 2026,
          edition: "32-2026",
          href: "/sites/default/files/pdf/lnms/lnm11322026.pdf",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm11322026.pdf",
        },
      ],
      notices: [
        {
          week: "32-2026",
          section: "Federal Discrepancies",
          waterway: "Berkeley",
          text: "Berkeley Marina Channel Light 2 LLNR 5430 LT EXT FD",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm11322026.pdf",
        },
      ],
    }),
  );

  await withServer(
    {
      MARINERS_D11_DIR: marinersD11Dir,
      MARINERS_D11_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-lnm-d11-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MARINERS_D11_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mariners-d11 must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string }[];
      };
      assert.equal(body402.resource, MARINERS_D11_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MARINERS_AMOUNT_ATOMIC);

      const d13Unpaid = await fetch(`${base}${MARINERS_PATH}`);
      assert.equal(d13Unpaid.status, 402, "D11 door must not replace GET /mariners");

      const manifest = await fetch(`${base}${MARINERS_D11_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid D11 mariners manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        product?: string;
        noticeCount?: number;
        week?: string;
        asOf?: string;
        district?: string;
      };
      assert.equal(man.free, true);
      assert.equal(man.product, "uscg-d11-lnm");
      assert.equal(man.district, "11");
      assert.equal(man.noticeCount, 1);
      assert.equal(man.week, "32-2026");
      assert.equal(man.asOf, "2026-08-12");
      assert.ok(!JSON.stringify(man).includes("Berkeley Marina Channel Light 2"));

      const paid = await fetch(`${base}${MARINERS_D11_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        district?: string;
        notices: { text: string; section: string; waterway?: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "uscg-d11-lnm");
      assert.equal(paidBody.district, "11");
      assert.equal(paidBody.notices[0]?.section, "Federal Discrepancies");
      assert.ok(paidBody.notices[0]?.text.includes("Berkeley Marina Channel Light 2"));
      assert.equal(paidBody.notices[0]?.waterway, "Berkeley", "official notices[] stay");
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "32-2026:Federal Discrepancies:5430");
      assert.equal(paidBody.records?.[0]?.type, "mariners-d11");
      assert.equal(paidBody.records?.[0]?.firm, "Berkeley");
      assert.equal(paidBody.records?.[0]?.date, "2026-08-12");
    },
  );

  const marinersD7Dir = mkdtempSync(join(tmpdir(), "mariners-d7-"));
  writeFileSync(
    join(marinersD7Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-d7-lnm",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-12",
      week: "32-2026",
      year: 2026,
      edition: "32-2026",
      district: "7",
      districtName: "Southeast",
      sources: {
        listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=7+0&subdistrict=n",
        pdfPattern: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm07{WW}{YYYY}.pdf",
        pdfUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm07322026.pdf",
      },
      editions: [
        {
          week: 32,
          year: 2026,
          edition: "32-2026",
          href: "/sites/default/files/pdf/lnms/lnm07322026.pdf",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm07322026.pdf",
        },
      ],
      notices: [
        {
          week: "32-2026",
          section: "Federal Discrepancies",
          waterway: "Altamaha Sound",
          text: "Altamaha Sound Daybeacon 197 LLNR 36887 STRUCT DEST/TRUB FD",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm07322026.pdf",
        },
      ],
    }),
  );

  await withServer(
    {
      MARINERS_D7_DIR: marinersD7Dir,
      MARINERS_D7_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-lnm-d7-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MARINERS_D7_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mariners-d7 must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, MARINERS_D7_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MARINERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");

      const d13Unpaid = await fetch(`${base}${MARINERS_PATH}`);
      assert.equal(d13Unpaid.status, 402, "D7 door must not replace GET /mariners");
      const d11Unpaid = await fetch(`${base}${MARINERS_D11_PATH}`);
      assert.equal(d11Unpaid.status, 402, "D7 door must not replace GET /mariners-d11");

      const manifest = await fetch(`${base}${MARINERS_D7_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid D7 mariners manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        product?: string;
        noticeCount?: number;
        week?: string;
        asOf?: string;
        district?: string;
      };
      assert.equal(man.free, true);
      assert.equal(man.product, "uscg-d7-lnm");
      assert.equal(man.district, "7");
      assert.equal(man.noticeCount, 1);
      assert.equal(man.week, "32-2026");
      assert.equal(man.asOf, "2026-08-12");
      assert.ok(!JSON.stringify(man).includes("Altamaha Sound Daybeacon 197"));

      const paid = await fetch(`${base}${MARINERS_D7_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        district?: string;
        notices: { text: string; section: string }[];
      };
      assert.equal(paidBody.product, "uscg-d7-lnm");
      assert.equal(paidBody.district, "7");
      assert.equal(paidBody.notices[0]?.section, "Federal Discrepancies");
      assert.ok(paidBody.notices[0]?.text.includes("Altamaha Sound Daybeacon 197"));
    },
  );

  const marinersD8Dir = mkdtempSync(join(tmpdir(), "mariners-d8-"));
  writeFileSync(
    join(marinersD8Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-d8-lnm",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-19",
      week: "33-2026",
      year: 2026,
      edition: "33-2026",
      district: "8",
      districtName: "Gulf",
      sources: {
        listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=8+0&subdistrict=g",
        pdfPattern: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm08{WW}g{YYYY}.pdf",
        pdfUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm0833g2026.pdf",
      },
      editions: [
        {
          week: 33,
          year: 2026,
          edition: "33-2026",
          href: "/sites/default/files/pdf/lnms/lnm0833g2026.pdf",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm0833g2026.pdf",
        },
      ],
      notices: [
        {
          week: "33-2026",
          section: "Federal Discrepancies",
          waterway: "Acadiana Navigation Channel",
          text: "Acadiana Navigation Channel Light 6 LLNR 20305 STRUCT DEST/TRLB FD",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm0833g2026.pdf",
        },
      ],
    }),
  );

  await withServer(
    {
      MARINERS_D8_DIR: marinersD8Dir,
      MARINERS_D8_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-lnm-d8-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MARINERS_D8_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mariners-d8 must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, MARINERS_D8_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MARINERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");

      const d13Unpaid = await fetch(`${base}${MARINERS_PATH}`);
      assert.equal(d13Unpaid.status, 402, "D8 door must not replace GET /mariners");
      const d11Unpaid = await fetch(`${base}${MARINERS_D11_PATH}`);
      assert.equal(d11Unpaid.status, 402, "D8 door must not replace GET /mariners-d11");
      const d7Unpaid = await fetch(`${base}${MARINERS_D7_PATH}`);
      assert.equal(d7Unpaid.status, 402, "D8 door must not replace GET /mariners-d7");

      const manifest = await fetch(`${base}${MARINERS_D8_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid D8 mariners manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        product?: string;
        noticeCount?: number;
        week?: string;
        asOf?: string;
        district?: string;
      };
      assert.equal(man.free, true);
      assert.equal(man.product, "uscg-d8-lnm");
      assert.equal(man.district, "8");
      assert.equal(man.noticeCount, 1);
      assert.equal(man.week, "33-2026");
      assert.equal(man.asOf, "2026-08-19");
      assert.ok(!JSON.stringify(man).includes("Acadiana Navigation Channel Light 6"));

      const paid = await fetch(`${base}${MARINERS_D8_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        district?: string;
        notices: { text: string; section: string }[];
      };
      assert.equal(paidBody.product, "uscg-d8-lnm");
      assert.equal(paidBody.district, "8");
      assert.equal(paidBody.notices[0]?.section, "Federal Discrepancies");
      assert.ok(paidBody.notices[0]?.text.includes("Acadiana Navigation Channel Light 6"));
    },
  );

  const marinersD1Dir = mkdtempSync(join(tmpdir(), "mariners-d1-"));
  writeFileSync(
    join(marinersD1Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-d1-lnm",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-09-02",
      week: "35-2026",
      year: 2026,
      edition: "35-2026",
      district: "1",
      districtName: "Northeast",
      sources: {
        listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=1+0&subdistrict=n",
        pdfPattern: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm01{WW}{YYYY}.pdf",
        pdfUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm01352026.pdf",
      },
      editions: [
        {
          week: 35,
          year: 2026,
          edition: "35-2026",
          href: "/sites/default/files/pdf/lnms/lnm01352026.pdf",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm01352026.pdf",
        },
      ],
      notices: [
        {
          week: "35-2026",
          section: "Federal Discrepancies",
          waterway: "Ambrose Channel",
          text: "Ambrose Channel Lighted Buoy 12 LLNR 34850",
          sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm01352026.pdf",
        },
      ],
    }),
  );

  await withServer(
    {
      MARINERS_D1_DIR: marinersD1Dir,
      MARINERS_D1_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-lnm-d1-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MARINERS_D1_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mariners-d1 must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, MARINERS_D1_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MARINERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");

      const d13Unpaid = await fetch(`${base}${MARINERS_PATH}`);
      assert.equal(d13Unpaid.status, 402, "leftover D1 door must not replace GET /mariners");
      const d8Unpaid = await fetch(`${base}${MARINERS_D8_PATH}`);
      assert.equal(d8Unpaid.status, 402, "leftover D1 door must not replace GET /mariners-d8");

      const manifest = await fetch(`${base}${MARINERS_D1_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "unpaid leftover D1 mariners manifest is free");
      const man = (await manifest.json()) as {
        free: boolean;
        product?: string;
        noticeCount?: number;
        week?: string;
        asOf?: string;
        district?: string;
      };
      assert.equal(man.free, true);
      assert.equal(man.product, "uscg-d1-lnm");
      assert.equal(man.district, "1");
      assert.equal(man.noticeCount, 1);
      assert.equal(man.week, "35-2026");
      assert.equal(man.asOf, "2026-09-02");
      assert.ok(!JSON.stringify(man).includes("Ambrose Channel Lighted Buoy 12"));

      const paid = await fetch(`${base}${MARINERS_D1_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        district?: string;
        notices: { text: string; section: string }[];
      };
      assert.equal(paidBody.product, "uscg-d1-lnm");
      assert.equal(paidBody.district, "1");
      assert.equal(paidBody.notices[0]?.section, "Federal Discrepancies");
      assert.ok(paidBody.notices[0]?.text.includes("Ambrose Channel Lighted Buoy 12"));
    },
  );

  const wlDir = mkdtempSync(join(tmpdir(), "warning-letters-"));
  writeFileSync(
    join(wlDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-warning-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-03-04",
      sources: {
        listing:
          "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters",
        letterBase:
          "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/",
      },
      letters: [
        {
          id: "citra100mg-722606-03042026",
          firm: "Citra100mg",
          cms: "722606",
          issuedOn: "2026-03-04",
          subject: "Unapproved New Drugs/Misbranded",
          issuingOffice: "Center for Drug Evaluation and Research",
          sourceUrl:
            "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
          body: "WARNING LETTER\nMarch 4, 2026\nRE: Notice of Unlawful Sale of Unapproved and Misbranded Drugs to United States Consumers Over the Internet\nThis is to advise you that the United States (U.S.) Food and Drug Administration (FDA) recently reviewed your website.",
        },
      ],
    }),
  );

  await withServer(
    {
      WARNING_LETTERS_DIR: wlDir,
      WARNING_LETTERS_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-wl-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${WARNING_LETTERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /warning-letters must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; description?: string; extra?: Record<string, unknown> }[];
      };
      assert.equal(body402.resource, WARNING_LETTERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, WARNING_LETTERS_AMOUNT_ATOMIC);
      assert.ok((body402.accepts[0]?.description ?? "").includes("/warning-letters/manifest.json?q="));
      const wlExtra = body402.accepts[0]?.extra;
      assert.equal(wlExtra?.name, "USD Coin");
      assert.equal(wlExtra?.searchUrl, "https://ticks.bnm.farm/warning-letters/manifest.json?q=");
      assert.equal(wlExtra?.oneDocPath, "/warning-letters?id=");
      assert.equal(wlExtra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      assert.equal(wlExtra?.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
      assert.equal(wlExtra?.pageDefault, 10);
      assert.equal(wlExtra?.wholeSetIfFewer, true);
      assert.equal(wlExtra?.firmCheckUrl, "https://ticks.bnm.farm/firm-check");
      assert.equal(wlExtra?.sampleUrl, "https://ticks.bnm.farm/sample");
      const wlPr = unpaid.headers.get("payment-required");
      assert.ok(wlPr, "v2 PAYMENT-REQUIRED header");
      const wlV2 = JSON.parse(Buffer.from(wlPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
        accepts?: { extra?: Record<string, unknown> }[];
      };
      assert.equal(wlV2.extensions?.bazaar?.info?.input?.method, "GET");
      assert.equal(wlV2.accepts?.[0]?.extra?.oneDocPath, "/warning-letters?id=");
      assert.equal(wlV2.accepts?.[0]?.extra?.name, "USD Coin");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === WARNING_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === MARINERS_D8_PATH), true);
      assert.equal(shop.products.some((p) => p.path === UNTITLED_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === AWA_PATH), true);
      assert.equal(shop.products.some((p) => p.path === SWISSPAR_PATH), true);
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${WARNING_LETTERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "warning-letters free manifest is free");
      const man = (await manifest.json()) as {
        unlisted?: boolean;
        letterCount?: number;
        letters?: {
          id?: string;
          firm?: string;
          subject?: string;
          issuingOffice?: string;
          paidUrl?: string;
          page?: number;
          before?: string | null;
          body?: string;
          sourceUrl?: string;
        }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.unlisted, undefined);
      assert.equal(man.letterCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.letters?.[0]?.id, "citra100mg-722606-03042026");
      assert.equal(man.letters?.[0]?.firm, "Citra100mg");
      assert.equal(man.letters?.[0]?.subject, "Unapproved New Drugs/Misbranded");
      assert.equal(man.letters?.[0]?.issuingOffice, "Center for Drug Evaluation and Research");
      assert.equal(man.letters?.[0]?.paidUrl, "/warning-letters?id=citra100mg-722606-03042026");
      assert.ok(man.letters?.[0]?.page);
      assert.ok("before" in (man.letters?.[0] ?? {}));
      assert.ok(!JSON.stringify(man).includes("reviewed your website"));
      assert.ok(!("body" in (man.letters?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.letters?.[0] ?? {})), "free WL cards must not leak sourceUrl");
      assert.ok(!("officialUrl" in (man.letters?.[0] ?? {})));
      assert.ok(!JSON.stringify(man.letters).includes("fda.gov"), "free WL cards must not leak FDA.gov");

      const index = await fetch(`${base}/warning-letters/index`);
      assert.equal(index.status, 200, "/warning-letters/index is the free catalog");
      const indexBody = (await index.json()) as { letters?: { sourceUrl?: string; paidUrl?: string }[] };
      assert.ok(!("sourceUrl" in (indexBody.letters?.[0] ?? {})));
      assert.equal(indexBody.letters?.[0]?.paidUrl, "/warning-letters?id=citra100mg-722606-03042026");

      const paid = await fetch(`${base}${WARNING_LETTERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        unlisted?: boolean;
        letters: { firm: string; issuedOn: string; subject: string; body: string; sourceUrl?: string }[];
      };
      assert.equal(paidBody.product, "fda-warning-letter-bodies");
      assert.equal(paidBody.unlisted, undefined);
      assert.equal(paidBody.letters[0]?.firm, "Citra100mg");
      assert.equal(paidBody.letters[0]?.issuedOn, "2026-03-04");
      assert.match(paidBody.letters[0]?.subject ?? "", /Unapproved New Drugs/);
      assert.ok(paidBody.letters[0]?.body.includes("WARNING LETTER"));
      assert.ok(paidBody.letters[0]?.body.includes("reviewed your website"));
      const wlPaid = paidBody as typeof paidBody & {
        asOf?: string;
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
      };
      assert.equal(wlPaid.asOf, "2026-03-04");
      assert.equal(wlPaid.records?.[0]?.id, "citra100mg-722606-03042026");
      assert.equal(wlPaid.records?.[0]?.type, "warning-letter");
      assert.equal(wlPaid.records?.[0]?.firm, "Citra100mg");
      assert.match(
        paidBody.letters[0]?.sourceUrl ?? "",
        /fda\.gov\/inspections-compliance-enforcement-and-criminal-investigations\/warning-letters\/citra100mg-722606-03042026/,
        "paid page may still attribute sourceUrl",
      );
      const knownId = "citra100mg-722606-03042026";
      const knownUnpaid = await fetch(`${base}${WARNING_LETTERS_PATH}?id=${knownId}`);
      assert.equal(knownUnpaid.status, 402, "known ?id= stays unpaid 402");
      assert.ok(knownUnpaid.headers.get("payment-required"));
      const knownBody = (await knownUnpaid.json()) as { accepts?: unknown };
      const knownResource = `${base}${WARNING_LETTERS_PATH}?id=${knownId}`;
      assert.deepEqual(
        knownBody.accepts,
        paymentRequiredBody(knownResource, "warning-letters", SINGLE_DOC_AMOUNT_ATOMIC).accepts,
      );
      assert.equal(
        knownUnpaid.headers.get("payment-required"),
        Buffer.from(
          JSON.stringify(paymentRequiredV2(knownResource, "warning-letters", SINGLE_DOC_AMOUNT_ATOMIC)),
          "utf8",
        ).toString("base64"),
      );

      const unknownId = await fetch(`${base}${WARNING_LETTERS_PATH}?id=__nope__`);
      assert.equal(unknownId.status, 404, "unknown ?id= is a free 404 before 402");
      assert.equal(unknownId.headers.get("payment-required"), null);
      const unknownBody = (await unknownId.json()) as { error?: string; id?: string; manifest?: string; index?: string };
      assert.equal(unknownBody.error, "not_found");
      assert.equal(unknownBody.id, "__nope__");
      assert.equal(unknownBody.manifest, "/warning-letters/manifest.json");
      assert.equal(unknownBody.index, "/warning-letters/index?q=");
      const unknownPaid = await fetch(`${base}${WARNING_LETTERS_PATH}?id=__nope__`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(unknownPaid.status, 404, "a payment header does not buy a missing id");
      assert.equal(unknownPaid.headers.get("payment-required"), null);

      const paidOne = await fetch(`${base}${WARNING_LETTERS_PATH}?id=${knownId}`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(paidOne.status, 200);
      const paidOneBody = (await paidOne.json()) as { letters?: { sourceUrl?: string; id?: string }[] };
      assert.equal(paidOneBody.letters?.[0]?.id, knownId);
      assert.match(paidOneBody.letters?.[0]?.sourceUrl ?? "", /fda\.gov\/.*citra100mg-722606-03042026/);
      assert.ok(paidOne.headers.get("etag"), "paid ?id= still sends ETag");
    },
  );

  const ulDir = mkdtempSync(join(tmpdir(), "untitled-letters-"));
  writeFileSync(
    join(ulDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-untitled-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-04-28",
      license: "17 USC 105",
      sources: {
        cder: "https://www.fda.gov/drugs/warning-letters-and-notice-violation-letters-pharmaceutical-companies/untitled-letters",
        cber: "https://www.fda.gov/vaccines-blood-biologics/enforcement-actions-cber/untitled-letters-regarding-advertising-promotional-labeling-approved-biologics",
        hub: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/issuance-untitled-letters",
        mediaBase: "https://www.fda.gov/media/",
      },
      cards: [
        {
          id: "bayer-healthcare-pharmaceuticals-inc-192241",
          mediaId: "192241",
          firm: "Bayer HealthCare Pharmaceuticals, Inc.",
          date: "2026-04-28",
          product: "NUBEQA® (darolutamide) tablets, for oral use",
          office: "OPDP",
          center: "CDER",
          sourceUrl: "https://www.fda.gov/media/192241/download",
          body: "The Office of Prescription Drug Promotion (OPDP) of the U.S. Food and Drug Administration (FDA) has reviewed the promotional communications, a direct-to-consumer (DTC) YouTube video (PP-NUB-US-4393-1) (video) and a Spanish language broadcast advertisement (PP-NUB-US-4601-1) (TV ad) for NUBEQA (darolutamide) tablets, for oral use (Nubeqa) submitted by Bayer HealthCare Pharmaceuticals, Inc. (Bayer) under cover of Form FDA 2253. FDA has determined that the video and TV ad are false or misleading. Thus, the video and TV ad misbrand Nubeqa and make the distribution of the drug in violation of the Federal Food, Drug, and Cosmetic Act (FD&C Act). The video and TV ad are misleading because they include claims and representations about the benefits of Nubeqa but omit important risk information associated with the drug.",
          cites: ["FD&C Act"],
          said: "FDA has determined that the video and TV ad are false or misleading. Thus, the video and TV ad misbrand Nubeqa and make the distribution of the drug in violation of the Federal Food, Drug, and Cosmetic Act (FD&C Act).",
        },
      ],
    }),
  );

  await withServer(
    {
      UNTITLED_LETTERS_DIR: ulDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ul-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${UNTITLED_LETTERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /untitled-letters must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string }[];
      };
      assert.equal(body402.resource, UNTITLED_LETTERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, UNTITLED_LETTERS_AMOUNT_ATOMIC);
      const ulPr = unpaid.headers.get("payment-required");
      assert.ok(ulPr, "v2 PAYMENT-REQUIRED header");
      const ulV2 = JSON.parse(Buffer.from(ulPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(ulV2.extensions?.bazaar?.info?.input?.method, "GET");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === UNTITLED_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === WARNING_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === AWA_PATH), true);
      assert.equal(shop.products.some((p) => p.path === SWISSPAR_PATH), true);
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${UNTITLED_LETTERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "untitled-letters free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; body?: string; cites?: unknown; said?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "Bayer HealthCare Pharmaceuticals, Inc.");
      assert.ok(!JSON.stringify(man).includes("Office of Prescription Drug Promotion"));
      assert.ok(!JSON.stringify(man).includes("false or misleading"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("cites" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free untitled-letter cards must not leak sourceUrl");
      assert.ok(!JSON.stringify(man.cards).includes("fda.gov/media"));
      assert.ok(!("said" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${UNTITLED_LETTERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; date: string; product: string; body: string; cites: string[]; said: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "fda-untitled-letter-bodies");
      assert.equal(paidBody.cards[0]?.firm, "Bayer HealthCare Pharmaceuticals, Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-04-28");
      assert.match(paidBody.cards[0]?.product ?? "", /NUBEQA/);
      assert.ok(paidBody.cards[0]?.body.includes("Office of Prescription Drug Promotion"));
      assert.ok(paidBody.cards[0]?.said.includes("false or misleading"));
      assert.ok(paidBody.cards[0]?.cites.includes("FD&C Act"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "bayer-healthcare-pharmaceuticals-inc-192241");
      assert.equal(paidBody.records?.[0]?.type, "untitled-letter");
      assert.equal(paidBody.records?.[0]?.firm, "Bayer HealthCare Pharmaceuticals, Inc.");
    },
  );

  const awaDir = mkdtempSync(join(tmpdir(), "awa-"));
  writeFileSync(
    join(awaDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "aphis-awa-inspection-observation-text",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-07",
      license: "17 USC 105",
      sources: {
        index: "https://aphis.my.site.com/PublicSearchTool/s/inspection-reports",
        aura: "https://aphis.my.site.com/PublicSearchTool/s/sfsites/aura",
        pdfHost: "https://aphis.file.force.com/sfc/dist/version/download/",
        hub: "https://www.aphis.usda.gov/awa/public-search",
      },
      cards: [
        {
          id: "utah-state-university-068SJ00001KXrsj",
          contentId: "068SJ00001KXrsj",
          firm: "Utah State University",
          date: "2026-07-07",
          certificate: "87-R-0002",
          customerNumber: "2",
          inspectionId: "INS-0001617878",
          inspectionType: "ROUTINE INSPECTION",
          sourceUrl:
            "https://aphis.file.force.com/sfc/dist/version/download/?oid=00Dt0000000GyZH&ids=068SJ00001KXrsj&asPdf=false",
          body: "United States Department of Agriculture\nAnimal and Plant Health Inspection Service\nINS-0001617878\nInspection Report\nUtah State University\n2.31(c)(7) Critical\nInstitutional Animal Care and Use Committee (IACUC).\n82 naked mole rats were euthanized by a method not on the approved protocol.\nThis inspection and exit interview were conducted with facility representative.",
          observations: [
            {
              cite: "2.31(c)(7)",
              severity: "Critical",
              title: "Institutional Animal Care and Use Committee (IACUC).",
              text: "82 naked mole rats were euthanized by a method not on the approved protocol.",
            },
          ],
        },
      ],
    }),
  );

  await withServer(
    {
      AWA_DIR: awaDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-awa-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${AWA_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /awa must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string }[];
      };
      assert.equal(body402.resource, AWA_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, AWA_AMOUNT_ATOMIC);
      const awaPr = unpaid.headers.get("payment-required");
      assert.ok(awaPr, "v2 PAYMENT-REQUIRED header");
      const awaV2 = JSON.parse(Buffer.from(awaPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(awaV2.extensions?.bazaar?.info?.input?.method, "GET");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === AWA_PATH), true);
      assert.equal(shop.products.some((p) => p.path === UNTITLED_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.some((p) => p.path === SWISSPAR_PATH), true);
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${AWA_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "awa free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; body?: string; observations?: unknown }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "Utah State University");
      assert.ok(!JSON.stringify(man).includes("naked mole rats"));
      assert.ok(!JSON.stringify(man).includes("Institutional Animal Care"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("observations" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${AWA_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; date: string; body: string; observations: { cite: string }[] }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "aphis-awa-inspection-observation-text");
      assert.equal(paidBody.cards[0]?.firm, "Utah State University");
      assert.equal(paidBody.cards[0]?.date, "2026-07-07");
      assert.ok(paidBody.cards[0]?.body.includes("naked mole rats"));
      assert.ok(paidBody.cards[0]?.observations.some((o) => o.cite === "2.31(c)(7)"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "utah-state-university-068SJ00001KXrsj");
      assert.equal(paidBody.records?.[0]?.type, "awa");
      assert.equal(paidBody.records?.[0]?.firm, "Utah State University");
    },
  );

  const swissparDir = mkdtempSync(join(tmpdir(), "swisspar-"));
  writeFileSync(
    join(swissparDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "swisspar-first-auth",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-18",
      license: "CopA Art. 5 para. 1 let. c",
      attribution: "Swissmedic",
      sources: {
        index: "https://www.swissmedic.ch/swissmedic/en/home/humanarzneimittel/authorisations/swisspar.html",
        pdfHost: "https://www.swissmedic.ch/dam/swissmedic/",
        faq: "https://www.swissmedic.ch/swissmedic/en/home/humanarzneimittel/authorisations/swisspar.html",
      },
      cards: [
        {
          id: "rhapsido-70227",
          name: "Rhapsido",
          inn: "remibrutinib",
          ma: "70227",
          date: "2026-08-18",
          holder: "Novartis Pharma Schweiz AG",
          sourceUrl:
            "https://www.swissmedic.ch/dam/swissmedic/en/dokumente/zulassung/swisspar/70227-rhapsido-01-swisspar-20280818.pdf.download.pdf/SwissPAR_inkl.%20FI_Rhapsido.pdf",
          body: "Date: 18 August 2026\nSwissmedic, Swiss Agency for Therapeutic Products\nSwiss Public Assessment Report\nRhapsido\nInternational non-proprietary name: remibrutinib\nMarketing authorisation no.: 70227\n6 Clinical aspects\nTwo identically designed pivotal Phase 3 studies, REMIX-1 (A2301) and REMIX-2 (A2302), were conducted in adult patients with CSU.\n6.5 Final clinical benefit-risk assessment\nOverall, the benefit/risk ratio for remibrutinib was assessed as positive for adult patients with CSU who are inadequately controlled by second-generation H1-antihistamines.\n7 Risk management plan summary\nThe RMP summaries contain information on the medicinal products' safety profiles.",
        },
      ],
    }),
  );

  await withServer(
    {
      SWISSPAR_DIR: swissparDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-swisspar-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${SWISSPAR_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /swisspar must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, SWISSPAR_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, SWISSPAR_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const swissPr = unpaid.headers.get("payment-required");
      assert.ok(swissPr, "v2 PAYMENT-REQUIRED header");
      const swissV2 = JSON.parse(Buffer.from(swissPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(swissV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("benefit/risk ratio for remibrutinib"));
      assert.ok(!leak402.includes("REMIX-1"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === SWISSPAR_PATH), true);
      assert.equal(shop.products.some((p) => p.path === AWA_PATH), true);
      assert.equal(shop.products.some((p) => p.path === UNTITLED_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${SWISSPAR_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "swisspar free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { name?: string; ma?: string; date?: string; body?: string; inn?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.name, "Rhapsido");
      assert.equal(man.cards?.[0]?.ma, "70227");
      assert.equal(man.cards?.[0]?.date, "2026-08-18");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("benefit/risk ratio for remibrutinib"));
      assert.ok(!manBlob.includes("REMIX-1"));
      assert.ok(!manBlob.includes("REMIX-2"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("inn" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${SWISSPAR_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { name: string; date: string; ma: string; body: string; holder?: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "swisspar-first-auth");
      assert.equal(paidBody.cards[0]?.name, "Rhapsido");
      assert.equal(paidBody.cards[0]?.date, "2026-08-18");
      assert.equal(paidBody.cards[0]?.ma, "70227");
      assert.ok(paidBody.cards[0]?.body.includes("benefit/risk ratio for remibrutinib"));
      assert.ok(paidBody.cards[0]?.body.includes("REMIX-1"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "rhapsido-70227");
      assert.equal(paidBody.records?.[0]?.type, "swisspar");
      assert.equal(paidBody.records?.[0]?.firm, "Novartis Pharma Schweiz AG");
    },
  );

  const pcacDir = mkdtempSync(join(tmpdir(), "pcac-"));
  writeFileSync(
    join(pcacDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-pcac-503a-memos",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-24",
      license: "17 USC 105",
      attribution: "FDA",
      sources: {
        meeting:
          "https://www.fda.gov/advisory-committees/advisory-committee-calendar/july-23-24-2026-meeting-pharmacy-compounding-advisory-committee-07232026",
        frNotice: "https://www.govinfo.gov/content/pkg/FR-2026-04-16/html/2026-07361.htm",
        docket: "FDA-2025-N-6895",
        mediaBase: "https://www.fda.gov/media/",
      },
      cards: [
        {
          id: "emideltide-193344",
          substance: "Emideltide",
          date: "2026-05-11",
          meeting: "July 23-24, 2026",
          mediaId: "193344",
          sourceUrl: "https://www.fda.gov/media/193344/download",
          body: "FDA Briefing Document\nPharmacy Compounding Advisory Committee (PCAC) Meeting\nJuly 23 -24, 2026\nFDA Evaluation of Emideltide-Related Bulk Drug Substances\nIII. CONCLUSION AND RECOMMENDATION\nAfter considering the information currently available, a balancing of the criteria weighs against emideltide (free base and emideltide acetate being placed on that list.\nEmideltide (free base) is considered not well-characterized from the physical and chemical characterization perspectives.\nBased on available clinical data, there is insufficient information concerning effectiveness to support the use of emideltide.\nAccordingly, we propose not adding emideltide (free base) or emideltide acetate to the 503A Bulks List.",
        },
      ],
    }),
  );

  await withServer(
    {
      PCAC_DIR: pcacDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-pcac-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${PCAC_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /pcac must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, PCAC_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, PCAC_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const pcacPr = unpaid.headers.get("payment-required");
      assert.ok(pcacPr, "v2 PAYMENT-REQUIRED header");
      const pcacV2 = JSON.parse(Buffer.from(pcacPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(pcacV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("weighs against emideltide"));
      assert.ok(!leak402.includes("we propose not adding"));
      assert.ok(!leak402.includes("insufficient information concerning effectiveness"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === SWISSPAR_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${PCAC_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "pcac free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { substance?: string; mediaId?: string; meeting?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.substance, "Emideltide");
      assert.equal(man.cards?.[0]?.mediaId, "193344");
      assert.equal(man.cards?.[0]?.meeting, "July 23-24, 2026");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("weighs against emideltide"));
      assert.ok(!manBlob.includes("we propose not adding"));
      assert.ok(!manBlob.includes("insufficient information concerning effectiveness"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${PCAC_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { substance: string; date: string; mediaId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "fda-pcac-503a-memos");
      assert.equal(paidBody.cards[0]?.substance, "Emideltide");
      assert.equal(paidBody.cards[0]?.date, "2026-05-11");
      assert.equal(paidBody.cards[0]?.mediaId, "193344");
      assert.ok(paidBody.cards[0]?.body.includes("weighs against emideltide"));
      assert.ok(paidBody.cards[0]?.body.includes("we propose not adding"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "emideltide-193344");
      assert.equal(paidBody.records?.[0]?.type, "pcac");
      assert.equal(paidBody.records?.[0]?.firm, "Emideltide");
    },
  );

  const ftcWlDir = mkdtempSync(join(tmpdir(), "ftc-wl-"));
  writeFileSync(
    join(ftcWlDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ftc-bcp-warning-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-06",
      license: "17 USC 105",
      attribution: "FTC",
      sources: {
        listing: "https://www.ftc.gov/legal-library/browse/warning-letters",
        nodeBase: "https://www.ftc.gov/legal-library/browse/warning-letters/",
        pdfBase: "https://www.ftc.gov/system/files/ftc_gov/pdf/",
      },
      cards: [
        {
          id: "vtron-inc-dba-vtron-lasers",
          nodeId: "334078",
          pdfId: "vtron-lasers-musa-warningletter",
          firm: "Vtron Inc. d/b/a Vtron Lasers",
          date: "2026-07-06",
          subject: "Warning Letter Regarding “Made in the USA” Representations",
          sourceUrl: "https://www.ftc.gov/system/files/ftc_gov/pdf/vtron-lasers-musa-warningletter.pdf",
          nodeUrl: "https://www.ftc.gov/legal-library/browse/warning-letters/vtron-inc-dba-vtron-lasers",
          body: "Bureau of Consumer Protection\nJuly 6, 2026\nVtron Inc. d/b/a Vtron Lasers\nRe: Warning Letter Regarding “Made in the USA” Representations\nThe Federal Trade Commission is the nation’s consumer protection agency.\nAvailable information obtained by Commission staff suggests that Vtron Inc. d/b/a Vtron Lasers promotes certain products, such as laser machines used for engraving, welding, and cutting jewelry and precious metals.\nThe Commission enforces the Made in USA Labeling Rule (“MUSA Labeling Rule”).",
        },
      ],
    }),
  );

  await withServer(
    {
      FTC_WL_DIR: ftcWlDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ftc-wl-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FTC_WL_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ftc-wl must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FTC_WL_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FTC_WL_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const ftcPr = unpaid.headers.get("payment-required");
      assert.ok(ftcPr, "v2 PAYMENT-REQUIRED header");
      const ftcV2 = JSON.parse(Buffer.from(ftcPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(ftcV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("laser machines used for engraving"));
      assert.ok(!leak402.includes("MUSA Labeling Rule"));
      assert.ok(!leak402.includes("nation’s consumer protection"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === PCAC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FTC_WL_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ftc-wl free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; id?: string; subject?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "Vtron Inc. d/b/a Vtron Lasers");
      assert.equal(man.cards?.[0]?.id, "vtron-inc-dba-vtron-lasers");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("laser machines used for engraving"));
      assert.ok(!manBlob.includes("MUSA Labeling Rule"));
      assert.ok(!manBlob.includes("nation’s consumer protection"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FTC_WL_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; date: string; pdfId: string; body: string }[];
      };
      assert.equal(paidBody.product, "ftc-bcp-warning-letter-bodies");
      assert.equal(paidBody.cards[0]?.firm, "Vtron Inc. d/b/a Vtron Lasers");
      assert.equal(paidBody.cards[0]?.date, "2026-07-06");
      assert.equal(paidBody.cards[0]?.pdfId, "vtron-lasers-musa-warningletter");
      assert.ok(paidBody.cards[0]?.body.includes("laser machines used for engraving"));
      assert.ok(paidBody.cards[0]?.body.includes("MUSA Labeling Rule"));
    },
  );

  const cfpbOrdersDir = mkdtempSync(join(tmpdir(), "cfpb-orders-"));
  writeFileSync(
    join(cfpbOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "cfpb-consent-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2025-01-17",
      license: "17 USC 105",
      attribution: "CFPB",
      sources: {
        listing: "https://www.consumerfinance.gov/enforcement/actions/",
        actionBase: "https://www.consumerfinance.gov/enforcement/actions/",
        pdfHost: "https://files.consumerfinance.gov/",
      },
      cards: [
        {
          id: "american-honda-finance-corporation-2025",
          fileNo: "2025-CFPB-0003",
          pdfId: "cfpb_american-honda-finance-corp-consent-order_2025-01",
          firm: "American Honda Finance Corporation",
          date: "2025-01-17",
          title: "Consent Order",
          sourceUrl:
            "https://files.consumerfinance.gov/f/documents/cfpb_american-honda-finance-corp-consent-order_2025-01.pdf",
          actionUrl: "https://www.consumerfinance.gov/enforcement/actions/american-honda-finance-corporation-2025/",
          body: [
            "UNITED STATES OF AMERICA",
            "CONSUMER FINANCIAL PROTECTION BUREAU",
            "ADMINISTRATIVE PROCEEDING File No. 2025-CFPB-0003",
            "CONSENT ORDER",
            "American Honda Finance Corp.",
            "Findings of Fact",
            "20. Respondent failed to promptly correct the account statuses for nearly 35,000 accounts.",
            "Appendix E of the Furnisher Rule",
            "according to the Bureau’s wiring instructions",
            "IT IS ORDERED",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered finding ${i + 21} from the official Honda Finance consent order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      CFPB_ORDERS_DIR: cfpbOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cfpb-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CFPB_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cfpb-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, CFPB_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CFPB_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const cfpbPr = unpaid.headers.get("payment-required");
      assert.ok(cfpbPr, "v2 PAYMENT-REQUIRED header");
      const cfpbV2 = JSON.parse(Buffer.from(cfpbPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(cfpbV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("nearly 35,000"));
      assert.ok(!leak402.includes("Appendix E"));
      assert.ok(!leak402.includes("Furnisher Rule"));
      assert.ok(!leak402.includes("wiring instructions"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${CFPB_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cfpb-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; id?: string; fileNo?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "American Honda Finance Corporation");
      assert.equal(man.cards?.[0]?.id, "american-honda-finance-corporation-2025");
      assert.equal(man.cards?.[0]?.fileNo, "2025-CFPB-0003");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("nearly 35,000"));
      assert.ok(!manBlob.includes("Appendix E"));
      assert.ok(!manBlob.includes("Furnisher Rule"));
      assert.ok(!manBlob.includes("wiring instructions"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${CFPB_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; date: string; pdfId: string; fileNo: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "cfpb-consent-order-bodies");
      assert.equal(paidBody.cards[0]?.firm, "American Honda Finance Corporation");
      assert.equal(paidBody.cards[0]?.date, "2025-01-17");
      assert.equal(paidBody.cards[0]?.pdfId, "cfpb_american-honda-finance-corp-consent-order_2025-01");
      assert.equal(paidBody.cards[0]?.fileNo, "2025-CFPB-0003");
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "american-honda-finance-corporation-2025");
      assert.equal(paidBody.records?.[0]?.type, "cfpb-order");
      assert.equal(paidBody.records?.[0]?.firm, "American Honda Finance Corporation");
      assert.ok(paidBody.cards[0]?.body.includes("nearly 35,000"));
      assert.ok(paidBody.cards[0]?.body.includes("Appendix E"));
      assert.ok(paidBody.cards[0]?.body.includes("Furnisher Rule"));
    },
  );

  const occCdDir = mkdtempSync(join(tmpdir(), "occ-cd-"));
  writeFileSync(
    join(occCdDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "occ-institution-cd-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-06-16",
      license: "17 USC 105",
      attribution: "OCC",
      sources: {
        listing: "https://apps.occ.gov/EASearch",
        export: "https://apps.occ.gov/EASearch/Search/ExportToJSON",
        pdfHost: "https://www.occ.gov/",
      },
      cards: [
        {
          id: "AA-ENF-2026-29",
          docket: "AA-ENF-2026-29",
          pdfId: "AA-ENF-2026-29",
          bank: "United Texas Bank, National Association",
          location: "Dallas, TX",
          date: "2026-06-16",
          title: "Consent Order",
          sourceUrl: "https://www.occ.gov/static/enforcement-actions/eaAA-ENF-2026-29.pdf",
          body: [
            "UNITED STATES OF AMERICA",
            "DEPARTMENT OF THE TREASURY",
            "OFFICE OF THE COMPTROLLER OF THE CURRENCY",
            "AA-ENF-2026-29",
            "CONSENT ORDER",
            "United Texas Bank, N.A.",
            "Dallas, Texas",
            "WHEREAS, the OCC has supervisory authority over United Texas Bank",
            "foreign correspondent banking and virtual currency customers",
            "ARTICLE I",
            "IT IS ORDERED",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official United Texas Bank consent order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      OCC_CD_DIR: occCdDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-occ-cd-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OCC_CD_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /occ-cd must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, OCC_CD_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OCC_CD_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const occPr = unpaid.headers.get("payment-required");
      assert.ok(occPr, "v2 PAYMENT-REQUIRED header");
      const occV2 = JSON.parse(Buffer.from(occPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(occV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("foreign correspondent banking and virtual currency customers"));
      assert.ok(!leak402.includes("IT IS ORDERED"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${OCC_CD_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "occ-cd free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { bank?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.bank, "United Texas Bank, National Association");
      assert.equal(man.cards?.[0]?.docket, "AA-ENF-2026-29");
      assert.equal(man.cards?.[0]?.id, "AA-ENF-2026-29");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("foreign correspondent banking and virtual currency customers"));
      assert.ok(!manBlob.includes("IT IS ORDERED"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${OCC_CD_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { bank: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "occ-institution-cd-bodies");
      assert.equal(paidBody.cards[0]?.bank, "United Texas Bank, National Association");
      assert.equal(paidBody.cards[0]?.date, "2026-06-16");
      assert.equal(paidBody.cards[0]?.docket, "AA-ENF-2026-29");
      assert.equal(paidBody.cards[0]?.pdfId, "AA-ENF-2026-29");
      assert.ok(paidBody.cards[0]?.body.includes("foreign correspondent banking and virtual currency customers"));
      assert.ok(paidBody.cards[0]?.body.includes("IT IS ORDERED"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "AA-ENF-2026-29");
      assert.equal(paidBody.records?.[0]?.type, "occ-cd");
      assert.equal(paidBody.records?.[0]?.firm, "United Texas Bank, National Association");
    },
  );

  const fdicOrdersDir = mkdtempSync(join(tmpdir(), "fdic-orders-"));
  writeFileSync(
    join(fdicOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fdic-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-01-13",
      license: "17 USC 105",
      attribution: "FDIC",
      sources: {
        listing: "https://orders.fdic.gov/s/",
        pdfHost: "https://orders.fdic.gov/",
      },
      cards: [
        {
          id: "FDIC-26-0001b",
          docket: "FDIC-26-0001b",
          pdfId: "069SJ000013gUnXYAU",
          bank: "MutualOne Bank",
          location: "Framingham, Massachusetts",
          date: "2026-01-13",
          title: "Consent Order",
          sourceUrl: "https://orders.fdic.gov/sfc/servlet.shepherd/document/download/069SJ000013gUnXYAU?operationContext=S1",
          body: [
            "FEDERAL DEPOSIT INSURANCE CORPORATION",
            "WASHINGTON, D.C.",
            "In the Matter of",
            "MUTUALONE BANK",
            "Framingham, Massachusetts",
            "(Insured State Nonmember Bank)",
            "CONSENT ORDER FDIC-26-0001b",
            "June 9, 2025 Report of Examination",
            "adversely classified “Substandard”",
            "Having determined that the requirements for issuance of an order",
            "IT IS HEREBY ORDERED",
            "BOARD REQUIREMENTS",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official MutualOne Bank consent order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      FDIC_ORDERS_DIR: fdicOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fdic-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FDIC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fdic-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FDIC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FDIC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const fdicPr = unpaid.headers.get("payment-required");
      assert.ok(fdicPr, "v2 PAYMENT-REQUIRED header");
      const fdicV2 = JSON.parse(Buffer.from(fdicPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(fdicV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("June 9, 2025 Report of Examination"));
      assert.ok(!leak402.includes("adversely classified"));
      assert.ok(!leak402.includes("Substandard"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FDIC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FDIC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fdic-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { bank?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.bank, "MutualOne Bank");
      assert.equal(man.cards?.[0]?.docket, "FDIC-26-0001b");
      assert.equal(man.cards?.[0]?.id, "FDIC-26-0001b");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("June 9, 2025 Report of Examination"));
      assert.ok(!manBlob.includes("adversely classified"));
      assert.ok(!manBlob.includes("Substandard"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FDIC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { bank: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "fdic-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.bank, "MutualOne Bank");
      assert.equal(paidBody.cards[0]?.date, "2026-01-13");
      assert.equal(paidBody.cards[0]?.docket, "FDIC-26-0001b");
      assert.equal(paidBody.cards[0]?.pdfId, "069SJ000013gUnXYAU");
      assert.ok(paidBody.cards[0]?.body.includes("June 9, 2025 Report of Examination"));
      assert.ok(paidBody.cards[0]?.body.includes("adversely classified “Substandard”"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "FDIC-26-0001b");
      assert.equal(paidBody.records?.[0]?.type, "fdic-order");
      assert.equal(paidBody.records?.[0]?.firm, "MutualOne Bank");
    },
  );

  const frbOrdersDir = mkdtempSync(join(tmpdir(), "frb-orders-"));
  writeFileSync(
    join(frbOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "frb-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-04-14",
      license: "17 USC 105",
      attribution: "Federal Reserve Board",
      sources: {
        listing: "https://www.federalreserve.gov/supervisionreg/enforcementactions.htm",
        csv: "https://www.federalreserve.gov/supervisionreg/files/enforcementactions.csv",
        pdfHost: "https://www.federalreserve.gov/",
      },
      cards: [
        {
          id: "26-019-B-HC",
          docket: "26-019-B-HC",
          pdfId: "enf20260416a1",
          institution: "Community Bankshares, Inc.",
          location: "LaGrange, Georgia",
          date: "2026-04-14",
          title: "Cease and Desist Order",
          sourceUrl: "https://www.federalreserve.gov/newsevents/pressreleases/files/enf20260416a1.pdf",
          body: [
            "BOARD OF GOVERNORS OF THE FEDERAL RESERVE SYSTEM",
            "WASHINGTON, D.C.",
            "In the Matter of",
            "COMMUNITY BANKSHARES, INC.",
            "LaGrange, Georgia",
            "Docket No. 26-019-B-HC",
            "Order to Cease and Desist Issued Upon Consent",
            "WHEREAS, Community Bankshares, Inc. is a registered bank holding company",
            "WHEREAS, the most recent inspection identified deficiencies",
            "Capital Plan",
            "significantly undercapitalized",
            "NOW THEREFORE",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Community Bankshares C&D body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      FRB_ORDERS_DIR: frbOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-frb-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FRB_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /frb-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FRB_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FRB_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const frbPr = unpaid.headers.get("payment-required");
      assert.ok(frbPr, "v2 PAYMENT-REQUIRED header");
      const frbV2 = JSON.parse(Buffer.from(frbPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(frbV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("WHEREAS"));
      assert.ok(!leak402.includes("significantly undercapitalized"));
      assert.ok(!leak402.includes("Capital Plan"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === NCUA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FDIC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FRB_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "frb-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Community Bankshares, Inc.");
      assert.equal(man.cards?.[0]?.docket, "26-019-B-HC");
      assert.equal(man.cards?.[0]?.id, "26-019-B-HC");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("WHEREAS"));
      assert.ok(!manBlob.includes("significantly undercapitalized"));
      assert.ok(!manBlob.includes("Capital Plan"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FRB_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "frb-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Community Bankshares, Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-04-14");
      assert.equal(paidBody.cards[0]?.docket, "26-019-B-HC");
      assert.equal(paidBody.cards[0]?.pdfId, "enf20260416a1");
      assert.ok(paidBody.cards[0]?.body.includes("WHEREAS"));
      assert.ok(paidBody.cards[0]?.body.includes("Capital Plan"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "26-019-B-HC");
      assert.equal(paidBody.records?.[0]?.type, "frb-order");
      assert.equal(paidBody.records?.[0]?.firm, "Community Bankshares, Inc.");
    },
  );

  const ncuaOrdersDir = mkdtempSync(join(tmpdir(), "ncua-orders-"));
  writeFileSync(
    join(ncuaOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ncua-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2021-02-22",
      license: "17 USC 105",
      attribution: "NCUA",
      sources: {
        listing: "https://ncua.gov/news/enforcement-actions/administrative-orders",
        csv: "https://ncua.gov/sites/default/files/list_csv/administrative-orders.csv",
        htmlHost: "https://ncua.gov/",
      },
      cards: [
        {
          id: "21-0105-ER",
          docket: "21-0105-ER",
          creditUnion: "Live Life Federal Credit Union",
          location: "Fraser, Michigan",
          date: "2021-02-22",
          title: "Stipulation and Consent to Cease and Desist Order",
          sourceUrl:
            "https://ncua.gov/news/enforcement-actions/administrative-orders/2021/administrative-order-matter-live-life-federal-credit-union",
          body: [
            "NATIONAL CREDIT UNION ADMINISTRATION",
            "Docket No. 21-0105-ER",
            "LIVE LIFE FEDERAL CREDIT UNION",
            "STIPULATION AND CONSENT TO CEASE AND DESIST ORDER",
            "The Credit Union consents to the issuance by the NCUA of this Order.",
            "Marijuana-Related Businesses",
            "Reconciliation of MRB Point of Sale, METRC, or accounting system data",
            "BSA Expectations Regarding Marijuana-Related Businesses",
            "WHEREFORE, in consideration of the foregoing",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Live Life C&D body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
        {
          id: "22-0122-ER",
          docket: "22-0122-ER",
          creditUnion: "Yonkers Postal Employees Credit Union",
          location: "Yonkers, New York",
          date: "2022-11-29",
          title: "Stipulation and Consent to Cease and Desist Order",
          sourceUrl:
            "https://ncua.gov/news/enforcement-actions/administrative-orders/2022/administrative-order-matter-yonkers-postal-employees-credit-union",
          body: [
            "NATIONAL CREDIT UNION ADMINISTRATION",
            "Docket No. 22-0122-ER",
            "YONKERS POSTAL EMPLOYEES CREDIT UNION",
            "STIPULATION AND CONSENT TO CEASE AND DESIST ORDER",
            "The Credit Union is an insured credit union. The Credit Union consents to the issuance by the NCUA of this Order.",
            "WHEREFORE, in consideration of the foregoing",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered Yonkers article ${i + 21} from the official consent C&D body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      NCUA_ORDERS_DIR: ncuaOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ncua-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${NCUA_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ncua-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, NCUA_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, NCUA_ORDERS_AMOUNT_ATOMIC);
      assert.equal(NCUA_ORDERS_AMOUNT_ATOMIC, "50000");
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      assert.equal(body402.payTo, "0xf59621FC406D266e18f314Ae18eF0a33b8401004");

      const idUnpaid = await fetch(`${base}${NCUA_ORDERS_PATH}?id=22-0122-ER`);
      assert.equal(idUnpaid.status, 402, "unpaid GET /ncua-orders?id= must be 402");
      const id402 = (await idUnpaid.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC);
      assert.equal(SINGLE_DOC_AMOUNT_ATOMIC, "20000");
      const termUnpaid = await fetch(`${base}${NCUA_ORDERS_PATH}?id=25-0025-ER`);
      assert.equal(termUnpaid.status, 402, "unpaid termination ?id= must be 402");
      const term402 = (await termUnpaid.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(term402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC);
      const ncuaPr = unpaid.headers.get("payment-required");
      assert.ok(ncuaPr, "v2 PAYMENT-REQUIRED header");
      const ncuaV2 = JSON.parse(Buffer.from(ncuaPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(ncuaV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("Marijuana-Related"));
      assert.ok(!leak402.includes("METRC"));
      assert.ok(!leak402.includes("BSA Expectations"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === NCUA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FDIC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${NCUA_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ncua-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        terminatedCount?: number;
        inForceCount?: number;
        terminationCount?: number;
        cards?: {
          creditUnion?: string;
          docket?: string;
          id?: string;
          body?: string;
          status?: string | null;
          orderKind?: string;
          terminatedDate?: string | null;
          terminationFileNo?: string | null;
          sourceUrl?: string;
        }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 4);
      assert.equal(man.asOf, "2025-05-27");
      assert.ok((man.asOf ?? "") > "2022-11-29");
      assert.equal(man.terminatedCount, 1);
      assert.equal(man.inForceCount, 1);
      assert.equal(man.terminationCount, 2);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      const liveFree = man.cards?.find((c) => c.id === "21-0105-ER");
      const yonkersFree = man.cards?.find((c) => c.id === "22-0122-ER");
      assert.equal(liveFree?.creditUnion, "Live Life Federal Credit Union");
      assert.equal(liveFree?.docket, "21-0105-ER");
      assert.equal(liveFree?.status, "terminated");
      assert.equal(liveFree?.terminatedDate, "2023-03-17");
      assert.equal(liveFree?.terminationFileNo, "23-0107-ER");
      assert.equal(yonkersFree?.status, "in_force");
      assert.equal(yonkersFree?.terminatedDate, null);
      assert.equal(man.cards?.find((c) => c.id === "23-0107-ER")?.orderKind, "termination");
      assert.equal(man.cards?.find((c) => c.id === "25-0025-ER")?.orderKind, "termination");
      assert.ok(man.cards?.every((c) => !c.sourceUrl));
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("Marijuana-Related"));
      assert.ok(!manBlob.includes("METRC"));
      assert.ok(!manBlob.includes("BSA Expectations"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${NCUA_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { creditUnion: string; date: string; docket: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "ncua-institution-order-bodies");
      const livePaid = paidBody.cards.find((c) => c.docket === "21-0105-ER");
      assert.equal(livePaid?.creditUnion, "Live Life Federal Credit Union");
      assert.equal(livePaid?.date, "2021-02-22");
      assert.ok(livePaid?.body.includes("Marijuana-Related"));
      assert.ok(livePaid?.body.includes("METRC"));
      assert.ok(livePaid?.body.includes("BSA Expectations"));
      const termPaid = paidBody.cards.find((c) => c.docket === "25-0025-ER");
      assert.ok(termPaid?.body.includes("TERMINATION OF"));
      assert.ok(termPaid?.body.includes("19-1061-ER"));
      assert.equal(paidBody.asOf, "2025-05-27");
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "25-0025-ER");
      assert.equal(paidBody.records?.[0]?.type, "ncua-order");
      assert.equal(paidBody.records?.find((r) => r.id === "21-0105-ER")?.firm, "Live Life Federal Credit Union");
    },
  );

  const fincenOrdersDir = mkdtempSync(join(tmpdir(), "fincen-orders-"));
  writeFileSync(
    join(fincenOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fincen-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-03",
      license: "17 USC 105",
      attribution: "FinCEN",
      sources: {
        listing: "https://www.fincen.gov/news/enforcement-actions",
        pdfHost: "https://www.fincen.gov/",
      },
      cards: [
        {
          id: "2026-02",
          docket: "2026-02",
          pdfId: "UBS-Consent-Order",
          institution: "UBS Financial Services Inc.",
          date: "2026-08-03",
          title: "Consent Order Imposing Civil Money Penalty",
          sourceUrl: "https://www.fincen.gov/system/files/2026-07/UBS-Consent-Order.pdf",
          body: [
            "UNITED STATES OF AMERICA",
            "FINANCIAL CRIMES ENFORCEMENT NETWORK",
            "DEPARTMENT OF THE TREASURY",
            "IN THE MATTER OF:",
            "UBS Financial Services Inc.",
            "Number 2026-02",
            "CONSENT ORDER IMPOSING CIVIL MONEY PENALTY",
            "STATEMENT OF FACTS",
            "Jaclyn A. Barnao",
            "monitor more than 61,500 foreign currency wires",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official UBS consent-order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      FINCEN_ORDERS_DIR: fincenOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fincen-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FINCEN_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fincen-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FINCEN_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FINCEN_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const fincenPr = unpaid.headers.get("payment-required");
      assert.ok(fincenPr, "v2 PAYMENT-REQUIRED header");
      const fincenV2 = JSON.parse(Buffer.from(fincenPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(fincenV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("Jaclyn A. Barnao"));
      assert.ok(!leak402.includes("61,500"));
      assert.ok(!leak402.includes("STATEMENT OF FACTS"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FINCEN_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === NCUA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FDIC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFPB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FTC_WL_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FINCEN_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fincen-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "UBS Financial Services Inc.");
      assert.equal(man.cards?.[0]?.docket, "2026-02");
      assert.equal(man.cards?.[0]?.id, "2026-02");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("Jaclyn A. Barnao"));
      assert.ok(!manBlob.includes("61,500"));
      assert.ok(!manBlob.includes("STATEMENT OF FACTS"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FINCEN_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "fincen-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "UBS Financial Services Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-08-03");
      assert.equal(paidBody.cards[0]?.docket, "2026-02");
      assert.equal(paidBody.cards[0]?.pdfId, "UBS-Consent-Order");
      assert.ok(paidBody.cards[0]?.body.includes("Jaclyn A. Barnao"));
      assert.ok(paidBody.cards[0]?.body.includes("61,500"));
      assert.ok(paidBody.cards[0]?.body.includes("STATEMENT OF FACTS"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "2026-02");
      assert.equal(paidBody.records?.[0]?.type, "fincen-order");
      assert.equal(paidBody.records?.[0]?.firm, "UBS Financial Services Inc.");
    },
  );

  const fercOrdersDir = mkdtempSync(join(tmpdir(), "ferc-orders-"));
  writeFileSync(
    join(fercOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ferc-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-04-17",
      license: "17 USC 105",
      attribution: "FERC",
      sources: {
        listing: "https://www.ferc.gov/civil-penalties/all-civil-penalty-actions-2026",
        pdfHost: "https://cms.ferc.gov/",
      },
      cards: [
        {
          id: "IN25-6-000",
          docket: "IN25-6-000",
          pdfId: "20260417-195FERC61048-IN25-6-000-Interstate Power and Light Co-Settlement Agreement",
          institution: "Interstate Power and Light Company",
          date: "2026-04-17",
          title: "Order Approving Stipulation and Consent Agreement",
          sourceUrl:
            "https://cms.ferc.gov/sites/default/files/2026-04/20260417-195FERC61048-IN25-6-000-Interstate%20Power%20and%20Light%20Co-Settlement%20Agreement.pdf",
          body: [
            "UNITED STATES OF AMERICA",
            "FEDERAL ENERGY REGULATORY COMMISSION",
            "Before Commissioners: Laura V. Swett, Chairman;",
            "Interstate Power and Light Company",
            "Docket No. IN25-6-000",
            "ORDER APPROVING STIPULATION AND CONSENT AGREEMENT",
            "commenced operations in 1978",
            "Planning Resource Auction",
            "Sutherland Generating Station",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Interstate Power stipulation-and-consent body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      FERC_ORDERS_DIR: fercOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ferc-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FERC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ferc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FERC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FERC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const fercPr = unpaid.headers.get("payment-required");
      assert.ok(fercPr, "v2 PAYMENT-REQUIRED header");
      const fercV2 = JSON.parse(Buffer.from(fercPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(fercV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("commenced operations in 1978"));
      assert.ok(!leak402.includes("Planning Resource Auction"));
      assert.ok(!leak402.includes("Sutherland Generating Station"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FERC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FINCEN_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === NCUA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FDIC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OCC_CD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FERC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ferc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Interstate Power and Light Company");
      assert.equal(man.cards?.[0]?.docket, "IN25-6-000");
      assert.equal(man.cards?.[0]?.id, "IN25-6-000");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("commenced operations in 1978"));
      assert.ok(!manBlob.includes("Planning Resource Auction"));
      assert.ok(!manBlob.includes("Sutherland Generating Station"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FERC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "ferc-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Interstate Power and Light Company");
      assert.equal(paidBody.cards[0]?.date, "2026-04-17");
      assert.equal(paidBody.cards[0]?.docket, "IN25-6-000");
      assert.ok(paidBody.cards[0]?.body.includes("commenced operations in 1978"));
      assert.ok(paidBody.cards[0]?.body.includes("Planning Resource Auction"));
      assert.ok(paidBody.cards[0]?.body.includes("Sutherland Generating Station"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "IN25-6-000");
      assert.equal(paidBody.records?.[0]?.type, "ferc-order");
      assert.equal(paidBody.records?.[0]?.firm, "Interstate Power and Light Company");
    },
  );

  const ofacOrdersDir = mkdtempSync(join(tmpdir(), "ofac-orders-"));
  writeFileSync(
    join(ofacOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ofac-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-12",
      license: "17 USC 105",
      attribution: "OFAC",
      sources: {
        listing: "https://ofac.treasury.gov/civil-penalties-and-enforcement-information",
        pdfHost: "https://ofac.treasury.gov/",
      },
      cards: [
        {
          id: "936706",
          docket: "936706",
          pdfId: "936706",
          institution: "Rice Lake Weighing Systems, Inc.",
          date: "2026-08-12",
          title: "Enforcement Release",
          sourceUrl: "https://ofac.treasury.gov/media/936706/download",
          body: [
            "DEPARTMENT OF THE TREASURY",
            "OFFICE OF FOREIGN ASSETS CONTROL",
            "Enforcement Release: August 12, 2026",
            "Rice Lake Weighing Systems Settles with OFAC for Iran-Related Apparent Violations",
            "Description of the Apparent Violations",
            "Dini Argeo S.r.l.",
            "Pand Weighing Control",
            "Import Export Coordinator",
            "Penalty Calculations and General Factors Analysis",
            "Enforcement Guidelines",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Rice Lake enforcement-release body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      OFAC_ORDERS_DIR: ofacOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ofac-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OFAC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ofac-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, OFAC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OFAC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const ofacPr = unpaid.headers.get("payment-required");
      assert.ok(ofacPr, "v2 PAYMENT-REQUIRED header");
      const ofacV2 = JSON.parse(Buffer.from(ofacPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(ofacV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("Dini Argeo S.r.l."));
      assert.ok(!leak402.includes("Pand Weighing Control"));
      assert.ok(!leak402.includes("Import Export Coordinator"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OFAC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === BIS_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FERC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FINCEN_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === NCUA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FRB_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${OFAC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ofac-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Rice Lake Weighing Systems, Inc.");
      assert.equal(man.cards?.[0]?.docket, "936706");
      assert.equal(man.cards?.[0]?.id, "936706");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("Dini Argeo S.r.l."));
      assert.ok(!manBlob.includes("Pand Weighing Control"));
      assert.ok(!manBlob.includes("Import Export Coordinator"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${OFAC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "ofac-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Rice Lake Weighing Systems, Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-08-12");
      assert.equal(paidBody.cards[0]?.docket, "936706");
      assert.ok(paidBody.cards[0]?.body.includes("Dini Argeo S.r.l."));
      assert.ok(paidBody.cards[0]?.body.includes("Pand Weighing Control"));
      assert.ok(paidBody.cards[0]?.body.includes("Import Export Coordinator"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "936706");
      assert.equal(paidBody.records?.[0]?.type, "ofac-order");
      assert.equal(paidBody.records?.[0]?.firm, "Rice Lake Weighing Systems, Inc.");
    },
  );

  const bisOrdersDir = mkdtempSync(join(tmpdir(), "bis-orders-"));
  writeFileSync(
    join(bisOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "bis-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-04-13",
      license: "17 USC 105",
      attribution: "BIS",
      sources: {
        listing: "https://www.bis.gov/enforcement/charging-letters",
        pdfHost: "https://www.bis.gov/",
      },
      cards: [
        {
          id: "E3050",
          docket: "E3050",
          pdfId: "coastal-pva-technology-inc-4-13-2026-rev",
          institution: "Coastal PVA Technology, Inc.",
          date: "2026-04-13",
          title: "Proposed Charging Letter",
          sourceUrl: "https://www.bis.gov/media/documents/coastal-pva-technology-inc-4-13-2026-rev.pdf",
          body: [
            "UNITED STATES DEPARTMENT OF COMMERCE",
            "Bureau of Industry and Security",
            "PROPOSED CHARGING LETTER",
            "Coastal PVA Technology, Inc.",
            "4031 Alvis Court",
            "STATEMENT OF CHARGES",
            "15 C.F.R. § 764.2(a)",
            "post-etched semiconductor wafers",
            "Malorie Eisenbrei",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Coastal PVA charging-letter body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      BIS_ORDERS_DIR: bisOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-bis-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${BIS_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /bis-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, BIS_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, BIS_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const bisPr = unpaid.headers.get("payment-required");
      assert.ok(bisPr, "v2 PAYMENT-REQUIRED header");
      const bisV2 = JSON.parse(Buffer.from(bisPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(bisV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("4031 Alvis Court"));
      assert.ok(!leak402.includes("post-etched semiconductor wafers"));
      assert.ok(!leak402.includes("Malorie Eisenbrei"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === BIS_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFTC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OFAC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FERC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FINCEN_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${BIS_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "bis-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Coastal PVA Technology, Inc.");
      assert.equal(man.cards?.[0]?.docket, "E3050");
      assert.equal(man.cards?.[0]?.id, "E3050");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("4031 Alvis Court"));
      assert.ok(!manBlob.includes("post-etched semiconductor wafers"));
      assert.ok(!manBlob.includes("Malorie Eisenbrei"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${BIS_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "bis-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Coastal PVA Technology, Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-04-13");
      assert.equal(paidBody.cards[0]?.docket, "E3050");
      assert.ok(paidBody.cards[0]?.body.includes("4031 Alvis Court"));
      assert.ok(paidBody.cards[0]?.body.includes("post-etched semiconductor wafers"));
      assert.ok(paidBody.cards[0]?.body.includes("Malorie Eisenbrei"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "E3050");
      assert.equal(paidBody.records?.[0]?.type, "bis-order");
      assert.equal(paidBody.records?.[0]?.firm, "Coastal PVA Technology, Inc.");
    },
  );

  const cftcOrdersDir = mkdtempSync(join(tmpdir(), "cftc-orders-"));
  writeFileSync(
    join(cftcOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "cftc-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-31",
      license: "17 USC 105",
      attribution: "CFTC",
      sources: {
        listing: "https://www.cftc.gov/LawRegulation/EnforcementActions/index.htm",
        pdfHost: "https://www.cftc.gov/",
      },
      cards: [
        {
          id: "26-04",
          docket: "26-04",
          pdfId: "14456",
          institution: "UBS Financial Services Inc.",
          date: "2026-07-31",
          title: "Order Instituting Proceedings",
          sourceUrl: "https://www.cftc.gov/media/14456/ENF_UBSFinancial%20ServicesOrder073126/download",
          body: [
            "UNITED STATES OF AMERICA",
            "COMMODITY FUTURES TRADING COMMISSION",
            "UBS Financial Services Inc.",
            "CFTC Docket No. 26-04",
            "ORDER INSTITUTING PROCEEDINGS",
            "$8.9 billion",
            "01:44 pm, Jul 31 2026",
            "third-party consultant",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official UBS FSI enforcement-order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      CFTC_ORDERS_DIR: cftcOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cftc-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CFTC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cftc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, CFTC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CFTC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const cftcPr = unpaid.headers.get("payment-required");
      assert.ok(cftcPr, "v2 PAYMENT-REQUIRED header");
      const cftcV2 = JSON.parse(Buffer.from(cftcPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(cftcV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("$8.9 billion"));
      assert.ok(!leak402.includes("01:44 pm, Jul 31 2026"));
      assert.ok(!leak402.includes("third-party consultant"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CFTC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FIFRA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === BIS_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OFAC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FERC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${CFTC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cftc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "UBS Financial Services Inc.");
      assert.equal(man.cards?.[0]?.docket, "26-04");
      assert.equal(man.cards?.[0]?.id, "26-04");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("$8.9 billion"));
      assert.ok(!manBlob.includes("01:44 pm, Jul 31 2026"));
      assert.ok(!manBlob.includes("third-party consultant"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${CFTC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
      };
      assert.equal(paidBody.product, "cftc-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "UBS Financial Services Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-07-31");
      assert.equal(paidBody.cards[0]?.docket, "26-04");
      assert.ok(paidBody.cards[0]?.body.includes("$8.9 billion"));
      assert.ok(paidBody.cards[0]?.body.includes("01:44 pm, Jul 31 2026"));
      assert.ok(paidBody.cards[0]?.body.includes("third-party consultant"));
    },
  );


  const fifraOrdersDir = mkdtempSync(join(tmpdir(), "fifra-orders-"));
  writeFileSync(
    join(fifraOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fifra-institution-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-29",
      license: "17 USC 105",
      attribution: "EPA",
      sources: {
        listing: "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf",
        pdfHost: "https://yosemite.epa.gov/",
      },
      cards: [
        {
          id: "FIFRA-05-2026-0015",
          docket: "FIFRA-05-2026-0015",
          pdfId: "F4CB3764E5AB61EA85258E43006880DC",
          institution: "Travel Caddy, Inc. dba Travelon",
          date: "2026-07-29",
          title: "Consent Agreement and Final Order",
          sourceUrl: "https://yosemite.epa.gov/OA/RHC/EPAAdmin.nsf/Filings/F4CB3764E5AB61EA85258E43006880DC/$File/FIFRA-05-2026-0015_CAFO_TravelCaddyIncdbaTravelon_FranklinParkIllinois_14PGS.pdf",
          body: [
            "UNITED STATES ENVIRONMENTAL PROTECTION AGENCY",
            "Consent Agreement and Final Order",
            "Travel Caddy, Inc. doing business as Travelon",
            "FIFRA-05-2026-0015",
            "11333 Addison Avenue",
            "Style Numbers 23537, 43541",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Travelon FIFRA CAFO body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      FIFRA_ORDERS_DIR: fifraOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fifra-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FIFRA_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fifra-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, FIFRA_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FIFRA_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const fifraPr = unpaid.headers.get("payment-required");
      assert.ok(fifraPr, "v2 PAYMENT-REQUIRED header");
      const fifraV2 = JSON.parse(Buffer.from(fifraPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(fifraV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("11333 Addison Avenue"));
      assert.ok(!leak402.includes("Style Numbers 23537, 43541"));
      assert.ok(!leak402.includes("Travel Caddy, Inc. doing business as Travelon"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FIFRA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === DENOVO_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFTC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === BIS_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${FIFRA_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fifra-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Travel Caddy, Inc. dba Travelon");
      assert.equal(man.cards?.[0]?.docket, "FIFRA-05-2026-0015");
      assert.equal(man.cards?.[0]?.id, "FIFRA-05-2026-0015");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("11333 Addison Avenue"));
      assert.ok(!manBlob.includes("Style Numbers 23537, 43541"));
      assert.ok(!manBlob.includes("Travel Caddy, Inc. doing business as Travelon"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${FIFRA_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; pdfId: string; body: string }[];
      };
      assert.equal(paidBody.product, "fifra-institution-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Travel Caddy, Inc. dba Travelon");
      assert.equal(paidBody.cards[0]?.date, "2026-07-29");
      assert.equal(paidBody.cards[0]?.docket, "FIFRA-05-2026-0015");
      assert.ok(paidBody.cards[0]?.body.includes("11333 Addison Avenue"));
      assert.ok(paidBody.cards[0]?.body.includes("Style Numbers 23537, 43541"));
      assert.ok(paidBody.cards[0]?.body.includes("Travel Caddy, Inc. doing business as Travelon"));
    },
  );


  const denovoOrdersDir = mkdtempSync(join(tmpdir(), "denovo-orders-"));
  writeFileSync(
    join(denovoOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-denovo-classification-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-28",
      license: "17 USC 105",
      attribution: "FDA",
      sources: {
        listing: "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm",
        pdfHost: "https://www.accessdata.fda.gov/",
      },
      cards: [
        {
          id: "DEN250042",
          docket: "DEN250042",
          pdfId: "DEN250042",
          institution: "Caristo Diagnostics Ltd.",
          date: "2026-07-28",
          title: "De Novo classification order",
          sourceUrl: "https://www.accessdata.fda.gov/cdrh_docs/pdf25/DEN250042.pdf",
          body: [
            "Food and Drug Administration",
            "Center for Devices and Radiological Health",
            "Re: DEN250042",
            "Trade/Device Name: CaRi-Heart",
            "This order, therefore, classifies the CaRi-Heart",
            "21 CFR 870.2215",
            "Doc ID# 04017.08.05",
            "adults from 30 to 80 years old",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official CaRi-Heart De Novo classification-order body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      DENOVO_ORDERS_DIR: denovoOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-denovo-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${DENOVO_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /denovo-orders must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, DENOVO_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, DENOVO_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const denovoPr = unpaid.headers.get("payment-required");
      assert.ok(denovoPr, "v2 PAYMENT-REQUIRED header");
      const denovoV2 = JSON.parse(Buffer.from(denovoPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(denovoV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("21 CFR 870.2215"));
      assert.ok(!leak402.includes("Doc ID# 04017.08.05"));
      assert.ok(!leak402.includes("adults from 30 to 80 years old"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === DENOVO_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FIFRA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CFTC_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${DENOVO_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "denovo-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Caristo Diagnostics Ltd.");
      assert.equal(man.cards?.[0]?.docket, "DEN250042");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("21 CFR 870.2215"));
      assert.ok(!manBlob.includes("Doc ID# 04017.08.05"));
      assert.ok(!manBlob.includes("adults from 30 to 80 years old"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${DENOVO_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "fda-denovo-classification-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Caristo Diagnostics Ltd.");
      assert.equal(paidBody.cards[0]?.date, "2026-07-28");
      assert.equal(paidBody.cards[0]?.docket, "DEN250042");
      assert.ok(paidBody.cards[0]?.body.includes("21 CFR 870.2215"));
      assert.ok(paidBody.cards[0]?.body.includes("Doc ID# 04017.08.05"));
      assert.ok(paidBody.cards[0]?.body.includes("adults from 30 to 80 years old"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-07-28");
      assert.equal(paidBody.records?.[0]?.id, "DEN250042");
      assert.equal(paidBody.records?.[0]?.type, "denovo-order");
      assert.equal(paidBody.records?.[0]?.firm, "Caristo Diagnostics Ltd.");
    },
  );


  const ttbOicDir = mkdtempSync(join(tmpdir(), "ttb-oic-"));
  writeFileSync(
    join(ttbOicDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ttb-institution-oic-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-06-30",
      license: "17 USC 105",
      attribution: "TTB",
      sources: {
        listing: "https://www.ttb.gov/business-central/fo/administrative-cases",
        pdfHost: "https://www.ttb.gov/",
      },
      cards: [
        {
          id: "21st-amendment",
          docket: "21st-amendment",
          pdfId: "ABSTMT-21st_Amendment_Brewery_Cafe_Redacted.pdf",
          institution: "The 21st Amendment Brewery Cafe, LLC",
          date: "2026-06-30",
          title: "Offer in Compromise",
          sourceUrl: "https://www.ttb.gov/system/files/2026-07/ABSTMT-21st_Amendment_Brewery_Cafe_Redacted.pdf",
          body: [
            "DEPARTMENT OF THE TREASURY",
            "ALCOHOL AND TOBACCO TAX AND TRADE BUREAU",
            "ABSTRACT AND STATEMENT",
            "The 21st Amendment Brewery Cafe, LLC",
            "Offer-in-Compromise",
            "$423,681.93",
            "$ 1,217,201.38",
            "2010 Williams St.",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official 21st Amendment TTB Offer in Compromise body used only to keep this door fixture above the real-order length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      TTB_OIC_DIR: ttbOicDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ttb-oic-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${TTB_OIC_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ttb-oic must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, TTB_OIC_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, TTB_OIC_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const ttbPr = unpaid.headers.get("payment-required");
      assert.ok(ttbPr, "v2 PAYMENT-REQUIRED header");
      const ttbV2 = JSON.parse(Buffer.from(ttbPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(ttbV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("$423,681.93"));
      assert.ok(!leak402.includes("1,217,201.38"));
      assert.ok(!leak402.includes("2010 Williams St."));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === DENOVO_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FIFRA_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${TTB_OIC_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ttb-oic free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "The 21st Amendment Brewery Cafe, LLC");
      assert.equal(man.cards?.[0]?.docket, "21st-amendment");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("$423,681.93"));
      assert.ok(!manBlob.includes("1,217,201.38"));
      assert.ok(!manBlob.includes("2010 Williams St."));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${TTB_OIC_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "ttb-institution-oic-bodies");
      assert.equal(paidBody.cards[0]?.institution, "The 21st Amendment Brewery Cafe, LLC");
      assert.equal(paidBody.cards[0]?.date, "2026-06-30");
      assert.equal(paidBody.cards[0]?.docket, "21st-amendment");
      assert.ok(paidBody.cards[0]?.body.includes("$423,681.93"));
      assert.ok(paidBody.cards[0]?.body.includes("1,217,201.38"));
      assert.ok(paidBody.cards[0]?.body.includes("2010 Williams St."));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-06-30");
      assert.equal(paidBody.records?.[0]?.id, "21st-amendment");
      assert.equal(paidBody.records?.[0]?.type, "ttb-oic");
      assert.equal(paidBody.records?.[0]?.firm, "The 21st Amendment Brewery Cafe, LLC");
    },
  );


  const airLettersDir = mkdtempSync(join(tmpdir(), "air-letters-"));
  writeFileSync(
    join(airLettersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "aphis-air-confirmation-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-06-22",
      license: "17 USC 105",
      attribution: "USDA APHIS",
      sources: {
        listing: "https://www.aphis.usda.gov/confirmation-letters",
        pdfHost: "https://direct.aphis.usda.gov/",
      },
      cards: [
        {
          id: "26-173-01air",
          docket: "26-173-01air",
          pdfId: "26-173-01air-response.pdf",
          institution: "KAGOME Co., LTD.",
          date: "2026-06-22",
          title: "AIR confirmation letter",
          sourceUrl: "https://direct.aphis.usda.gov/sites/default/files/26-173-01air-response.pdf",
          body: [
            "United States Department of Agriculture",
            "Animal and Plant Health Inspection Service",
            "Biotechnology Regulatory Services",
            "Re: Confirmation of the regulatory status",
            "26-173-01air",
            "7 CFR part 340",
            "enhanced abiotic stress tolerance",
            "2026.08.14 09:05:45",
            "reynolds.alan@epa.gov",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official KAGOME AIR confirmation-letter body used only to keep this door fixture above the real-letter length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      AIR_LETTERS_DIR: airLettersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-air-letters-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${AIR_LETTERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /air-letters must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, AIR_LETTERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, AIR_LETTERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const airPr = unpaid.headers.get("payment-required");
      assert.ok(airPr, "v2 PAYMENT-REQUIRED header");
      const airV2 = JSON.parse(Buffer.from(airPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(airV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("enhanced abiotic stress tolerance"));
      assert.ok(!leak402.includes("2026.08.14 09:05:45"));
      assert.ok(!leak402.includes("reynolds.alan@epa.gov"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === AIR_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === DENOVO_ORDERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${AIR_LETTERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "air-letters free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "KAGOME Co., LTD.");
      assert.equal(man.cards?.[0]?.docket, "26-173-01air");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("enhanced abiotic stress tolerance"));
      assert.ok(!manBlob.includes("2026.08.14 09:05:45"));
      assert.ok(!manBlob.includes("reynolds.alan@epa.gov"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${AIR_LETTERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
      };
      assert.equal(paidBody.product, "aphis-air-confirmation-letter-bodies");
      assert.equal(paidBody.cards[0]?.institution, "KAGOME Co., LTD.");
      assert.equal(paidBody.cards[0]?.date, "2026-06-22");
      assert.equal(paidBody.cards[0]?.docket, "26-173-01air");
      assert.ok(paidBody.cards[0]?.body.includes("enhanced abiotic stress tolerance"));
      assert.ok(paidBody.cards[0]?.body.includes("2026.08.14 09:05:45"));
      assert.ok(paidBody.cards[0]?.body.includes("reynolds.alan@epa.gov"));
    },
  );

  const superfundRodsDir = mkdtempSync(join(tmpdir(), "superfund-rods-"));
  writeFileSync(
    join(superfundRodsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-superfund-rod-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-05",
      license: "17 USC 105",
      attribution: "U.S. EPA",
      sources: {
        listing: "https://cumulis.epa.gov/supercpad/SiteProfiles/index.cfm?fuseaction=second.Cleanup&id=0501275",
        pdfHost: "https://semspub.epa.gov/",
      },
      cards: [
        {
          id: "05-711427",
          docket: "05-711427",
          pdfId: "05-711427.pdf",
          institution: "Federated Metals Corp. Whiting Superfund Site",
          date: "2026-08-05",
          title: "Interim Record of Decision",
          sourceUrl: "https://semspub.epa.gov/work/05/711427.pdf",
          body: [
            "United States Environmental Protection Agency",
            "INTERIM RECORD OF DECISION",
            "Federated Metals Corp. Whiting Superfund Site",
            "Operable Unit 1",
            "DECLARATION",
            "CERCLA",
            "1,200 ppm",
            "lead dross",
            "x-ray florescence",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Federated Metals Superfund ROD body used only to keep this door fixture above the real-ROD length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      SUPERFUND_RODS_DIR: superfundRodsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-superfund-rods-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${SUPERFUND_RODS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /superfund-rods must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, SUPERFUND_RODS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, SUPERFUND_RODS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const rodPr = unpaid.headers.get("payment-required");
      assert.ok(rodPr, "v2 PAYMENT-REQUIRED header");
      const rodV2 = JSON.parse(Buffer.from(rodPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(rodV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("1,200 ppm"));
      assert.ok(!leak402.includes("lead dross"));
      assert.ok(!leak402.includes("x-ray florescence"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === SUPERFUND_RODS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === AIR_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${SUPERFUND_RODS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "superfund-rods free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; title?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Federated Metals Corp. Whiting Superfund Site");
      assert.equal(man.cards?.[0]?.docket, "05-711427");
      assert.equal(man.cards?.[0]?.title, "Interim Record of Decision");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("1,200 ppm"));
      assert.ok(!manBlob.includes("lead dross"));
      assert.ok(!manBlob.includes("x-ray florescence"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${SUPERFUND_RODS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "epa-superfund-rod-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Federated Metals Corp. Whiting Superfund Site");
      assert.equal(paidBody.cards[0]?.date, "2026-08-05");
      assert.equal(paidBody.cards[0]?.docket, "05-711427");
      assert.ok(paidBody.cards[0]?.body.includes("1,200 ppm"));
      assert.ok(paidBody.cards[0]?.body.includes("lead dross"));
      assert.ok(paidBody.cards[0]?.body.includes("x-ray florescence"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-08-05");
      assert.equal(paidBody.records?.[0]?.id, "05-711427");
      assert.equal(paidBody.records?.[0]?.type, "superfund-rod");
      assert.equal(paidBody.records?.[0]?.firm, "Federated Metals Corp. Whiting Superfund Site");
    },
  );

  const icoMpnDir = mkdtempSync(join(tmpdir(), "ico-mpn-"));
  writeFileSync(
    join(icoMpnDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ico-institution-mpn-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-02-23",
      license: "OGL v3.0",
      attribution: "Information Commissioner's Office, licensed under the Open Government Licence v3.0",
      sources: {
        listing: "https://ico.org.uk/action-weve-taken/enforcement/?type=monetary-penalties",
        pdfHost: "https://ico.org.uk/",
      },
      cards: [
        {
          id: "reddit-mpn-20260223",
          docket: "reddit-mpn-20260223",
          pdfId: "reddit-mpn-20260223.pdf",
          institution: "Reddit, Inc.",
          date: "2026-02-23",
          title: "Monetary Penalty Notice",
          sourceUrl: "https://ico.org.uk/media2/hrlmvj14/reddit-mpn-20260223.pdf",
          body: [
            "PENALTY NOTICE",
            "REDDIT, INC.",
            "DATA PROTECTION ACT 2018 (PART 6, SECTION 155)",
            "ENFORCEMENT POWERS OF THE INFORMATION COMMISSIONER",
            "Pursuant to section 155(1) Data Protection Act 2018",
            "548 Market Street",
            "17,573,750",
            "26 September 2025",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Reddit ICO MPN body used only to keep this door fixture above the real-MPN length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      ICO_MPN_DIR: icoMpnDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ico-mpn-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${ICO_MPN_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ico-mpn must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, ICO_MPN_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, ICO_MPN_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const mpnPr = unpaid.headers.get("payment-required");
      assert.ok(mpnPr, "v2 PAYMENT-REQUIRED header");
      const mpnV2 = JSON.parse(Buffer.from(mpnPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(mpnV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("548 Market Street"));
      assert.ok(!leak402.includes("17,573,750"));
      assert.ok(!leak402.includes("26 September 2025"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === ICO_MPN_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CMA_CA98_PATH), true);
      assert.equal(shop.products.some((p) => p.path === SUPERFUND_RODS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === AIR_LETTERS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === TTB_OIC_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const manifest = await fetch(`${base}${ICO_MPN_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ico-mpn free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.institution, "Reddit, Inc.");
      assert.equal(man.cards?.[0]?.docket, "reddit-mpn-20260223");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("548 Market Street"));
      assert.ok(!manBlob.includes("17,573,750"));
      assert.ok(!manBlob.includes("26 September 2025"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${ICO_MPN_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
      };
      assert.equal(paidBody.product, "ico-institution-mpn-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Reddit, Inc.");
      assert.equal(paidBody.cards[0]?.date, "2026-02-23");
      assert.equal(paidBody.cards[0]?.docket, "reddit-mpn-20260223");
      assert.ok(paidBody.cards[0]?.body.includes("548 Market Street"));
      assert.ok(paidBody.cards[0]?.body.includes("17,573,750"));
      assert.ok(paidBody.cards[0]?.body.includes("26 September 2025"));
    },
  );

  const cmaCa98Dir = mkdtempSync(join(tmpdir(), "cma-ca98-"));
  writeFileSync(
    join(cmaCa98Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "cma-ca98-infringement-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2025-02-21",
      license: "Crown copyright / Open Government Licence v3.0",
      attribution:
        "UK Competition and Markets Authority. Contains public sector information licensed under the Open Government Licence v3.0.",
      sources: {
        listing: "https://www.gov.uk/cma-cases/financial-services-sector-suspected-anti-competitive-practices",
        pdfHost: "https://assets.publishing.service.gov.uk/",
      },
      cards: [
        {
          id: "50601-citi-db",
          docket: "50601-citi-db",
          pdfId: "Citi-Deutsche_Bank__Non-confidential_decision.pdf",
          institution: "Citigroup Global Markets Limited / Deutsche Bank Aktiengesellschaft",
          date: "2025-02-21",
          title: "CA98 infringement decision",
          sourceUrl:
            "https://assets.publishing.service.gov.uk/media/6876390d352c290d20dcae7c/Citi-Deutsche_Bank__Non-confidential_decision.pdf",
          body: [
            "Decision of the Competition and Markets Authority",
            "Competition Act 1998",
            "UK government bonds: Citi-Deutsche Bank Infringement",
            "Case Number: 50601",
            "Chapter I prohibition",
            "Crown copyright 2025",
            "Open Government Licence",
            "Citi-DB Relevant Period",
            "gilt auctions",
            "commercially sensitive information",
            ...Array.from({ length: 40 }, (_, i) => `${i + 21}. Numbered article ${i + 21} from the official Citi-DB CA98 decision body used only to keep this door fixture above the real-decision length floor.`),
          ].join("\n"),
        },
      ],
    }),
  );

  await withServer(
    {
      CMA_CA98_DIR: cmaCa98Dir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cma-ca98-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CMA_CA98_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cma-ca98 must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, CMA_CA98_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CMA_CA98_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const cmaPr = unpaid.headers.get("payment-required");
      assert.ok(cmaPr, "v2 PAYMENT-REQUIRED header");
      const cmaV2 = JSON.parse(Buffer.from(cmaPr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(cmaV2.extensions?.bazaar?.info?.input?.method, "GET");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("Citi-DB Relevant Period"));
      assert.ok(!leak402.includes("gilt auctions"));
      assert.ok(!leak402.includes("commercially sensitive information"));
      assert.ok(!leak402.includes("Numbered article"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CMA_CA98_PATH), true);
      assert.equal(shop.products.some((p) => p.path === ICO_MPN_PATH), true);
      assert.equal(shop.products.some((p) => p.path === SUPERFUND_RODS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CMA_CA98_PATH)), "well-known lists /cma-ca98");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /cma-ca98"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CMA_CA98_PATH]);
      assert.ok(spec.paths[CMA_CA98_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${CMA_CA98_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cma-ca98 free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; docket?: string; id?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Citigroup Global Markets Limited / Deutsche Bank Aktiengesellschaft");
      assert.equal(man.cards?.[0]?.docket, "50601-citi-db");
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("Citi-DB Relevant Period"));
      assert.ok(!manBlob.includes("gilt auctions"));
      assert.ok(!manBlob.includes("commercially sensitive information"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${CMA_CA98_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; docket: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "cma-ca98-infringement-decision-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Citigroup Global Markets Limited / Deutsche Bank Aktiengesellschaft");
      assert.equal(paidBody.cards[0]?.date, "2025-02-21");
      assert.equal(paidBody.cards[0]?.docket, "50601-citi-db");
      assert.ok(paidBody.cards[0]?.body.includes("Citi-DB Relevant Period"));
      assert.ok(paidBody.cards[0]?.body.includes("gilt auctions"));
      assert.ok(paidBody.cards[0]?.body.includes("commercially sensitive information"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2025-02-21");
      assert.equal(paidBody.records?.[0]?.id, "50601-citi-db");
      assert.equal(paidBody.records?.[0]?.type, "cma-ca98");
      assert.equal(paidBody.records?.[0]?.firm, "Citigroup Global Markets Limited / Deutsche Bank Aktiengesellschaft");
    },
  );

  const emaReferralsDir = mkdtempSync(join(tmpdir(), "ema-referrals-"));
  const emaBody = [
    "European Medicines Agency",
    "Committee for Medicinal Products for Human Use (CHMP)",
    "Article 20 referral assessment report",
    "Tavneos (avacopan)",
    "CHMP recommended revocation of the marketing authorisation",
    "benefit-risk of avacopan in ANCA-associated vasculitis",
    ...Array.from({ length: 20 }, (_, i) => `Official Tavneos referral paragraph ${i + 1} from the CHMP assessment report.`),
  ].join("\n");
  writeFileSync(
    join(emaReferralsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ema-referral-procedure-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-13",
      license:
        "EMA copyright. Public EMA documents may be reproduced for commercial purposes if the European Medicines Agency is acknowledged as the source.",
      attribution: "European Medicines Agency (EMA)",
      sources: {
        index: "https://www.ema.europa.eu/en/documents/report/referrals-output-json-report_en.json",
        pdfHost: "https://www.ema.europa.eu/en/documents/referral/",
        pageHost: "https://www.ema.europa.eu/",
      },
      cards: [
        {
          id: "tavneos",
          name: "Tavneos",
          inn: "avacopan",
          date: "2026-08-13",
          status: "European Commission final decision",
          typeOfProcedure: "Article 20 procedures",
          pageUrl: "https://www.ema.europa.eu/en/medicines/human/referrals/tavneos",
          sourceUrl:
            "https://www.ema.europa.eu/en/documents/referral/tavneos-article-20-procedure-assessment-report_en.pdf",
          kind: "assessment-report",
          body: emaBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EMA_REFERRALS_DIR: emaReferralsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ema-referrals-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EMA_REFERRALS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ema-referrals must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, EMA_REFERRALS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EMA_REFERRALS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${EMA_REFERRALS_PATH}?id=tavneos`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ema-referrals?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("CHMP recommended revocation"));
      assert.ok(!leak402.includes("ANCA-associated vasculitis"));
      assert.ok(!leak402.includes("Official Tavneos referral paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EMA_REFERRALS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CMA_CA98_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EMA_REFERRALS_PATH)), "well-known lists /ema-referrals");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ema-referrals"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EMA_REFERRALS_PATH]);
      assert.ok(spec.paths[EMA_REFERRALS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${EMA_REFERRALS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ema-referrals free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { name?: string; id?: string; body?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.name, "Tavneos");
      assert.equal(man.cards?.[0]?.id, "tavneos");
      assert.equal(man.cards?.[0]?.paidUrl, `${EMA_REFERRALS_PATH}?id=tavneos`);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("CHMP recommended revocation"));
      assert.ok(!manBlob.includes("ANCA-associated vasculitis"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const q = await fetch(`${base}${EMA_REFERRALS_MANIFEST_PATH}?q=tavneos`);
      assert.equal(q.status, 200);
      const qMan = (await q.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qMan.cards?.[0]?.id, "tavneos");
      assert.equal(qMan.cards?.[0]?.paidUrl, `${EMA_REFERRALS_PATH}?id=tavneos`);

      const paid = await fetch(`${base}${EMA_REFERRALS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { name: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "ema-referral-procedure-bodies");
      assert.equal(paidBody.cards[0]?.name, "Tavneos");
      assert.equal(paidBody.cards[0]?.date, "2026-08-13");
      assert.equal(paidBody.cards[0]?.id, "tavneos");
      assert.ok(paidBody.cards[0]?.body.includes("CHMP recommended revocation"));
      assert.ok(paidBody.cards[0]?.body.includes("ANCA-associated vasculitis"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-08-13");
      assert.equal(paidBody.records?.[0]?.id, "tavneos");
      assert.equal(paidBody.records?.[0]?.type, "ema-referrals");
      assert.equal(paidBody.records?.[0]?.firm, "Tavneos");

      const paidId = await fetch(`${base}${EMA_REFERRALS_PATH}?id=tavneos`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "tavneos");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("CHMP recommended revocation"));
    },
  );

  const cderReviewsDir = mkdtempSync(join(tmpdir(), "cder-reviews-"));
  const cderBody = [
    "CENTER FOR DRUG EVALUATION AND RESEARCH",
    "APPLICATION NUMBER: 217785Orig1s000",
    "INTEGRATED REVIEW",
    "NDA 217785",
    "REZDIFFRA (resmetirom)",
    "Integrated Review",
    "2. Benefit-Risk Assessment",
    ...Array.from({ length: 20 }, (_, i) => `Official Rezdiffra Integrated Review paragraph ${i + 1} from the CDER package.`),
  ].join("\n");
  writeFileSync(
    join(cderReviewsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-cder-integrated-review-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2024-03-14",
      license: "17 USC 105",
      attribution: "FDA CDER / Drugs@FDA",
      sources: {
        index: "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm",
        pdfHost: "https://www.accessdata.fda.gov/drugsatfda_docs/nda/",
        pageHost: "https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm",
      },
      cards: [
        {
          id: "rezdiffra",
          name: "Rezdiffra",
          inn: "resmetirom",
          application: "217785",
          date: "2024-03-14",
          sponsor: "Madrigal Pharmaceuticals, Inc.",
          pageUrl: "https://www.accessdata.fda.gov/drugsatfda_docs/nda/2024/217785Orig1s000TOC.html",
          sourceUrl: "https://www.accessdata.fda.gov/drugsatfda_docs/nda/2024/217785Orig1s000IntegratedR.pdf",
          kind: "integrated-review",
          body: cderBody,
        },
      ],
    }),
  );

  await withServer(
    {
      CDER_REVIEWS_DIR: cderReviewsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cder-reviews-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CDER_REVIEWS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cder-reviews must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, CDER_REVIEWS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CDER_REVIEWS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${CDER_REVIEWS_PATH}?id=rezdiffra`);
      assert.equal(unpaidId.status, 402, "unpaid GET /cder-reviews?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("resmetirom"));
      assert.ok(!leak402.includes("Official Rezdiffra Integrated Review paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CDER_REVIEWS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === EMA_REFERRALS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CDER_REVIEWS_PATH)), "well-known lists /cder-reviews");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /cder-reviews"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CDER_REVIEWS_PATH]);
      assert.ok(spec.paths[CDER_REVIEWS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${CDER_REVIEWS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cder-reviews free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { name?: string; id?: string; body?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.name, "Rezdiffra");
      assert.equal(man.cards?.[0]?.id, "rezdiffra");
      assert.equal(man.cards?.[0]?.paidUrl, `${CDER_REVIEWS_PATH}?id=rezdiffra`);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("resmetirom"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const q = await fetch(`${base}${CDER_REVIEWS_MANIFEST_PATH}?q=rezdiffra`);
      assert.equal(q.status, 200);
      const qMan = (await q.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qMan.cards?.[0]?.id, "rezdiffra");
      assert.equal(qMan.cards?.[0]?.paidUrl, `${CDER_REVIEWS_PATH}?id=rezdiffra`);

      const paid = await fetch(`${base}${CDER_REVIEWS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { name: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "fda-cder-integrated-review-bodies");
      assert.equal(paidBody.cards[0]?.name, "Rezdiffra");
      assert.equal(paidBody.cards[0]?.date, "2024-03-14");
      assert.equal(paidBody.cards[0]?.id, "rezdiffra");
      assert.ok(paidBody.cards[0]?.body.includes("resmetirom"));
      assert.ok(paidBody.cards[0]?.body.includes("INTEGRATED REVIEW"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2024-03-14");
      assert.equal(paidBody.records?.[0]?.id, "rezdiffra");
      assert.equal(paidBody.records?.[0]?.type, "cder-reviews");
      assert.equal(paidBody.records?.[0]?.firm, "Rezdiffra");

      const paidId = await fetch(`${base}${CDER_REVIEWS_PATH}?id=rezdiffra`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "rezdiffra");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("resmetirom"));
    },
  );

  const npdesPermitsDir = mkdtempSync(join(tmpdir(), "npdes-permits-"));
  const npdesBody = [
    "UNITED STATES ENVIRONMENTAL PROTECTION AGENCY",
    "AUTHORIZATION TO DISCHARGE UNDER THE",
    "NATIONAL POLLUTANT DISCHARGE ELIMINATION SYSTEM",
    "NPDES Permit No. MA0003531",
    "Bird, Incorporated d/b/a CertainTeed is authorized to discharge",
    "Federal Clean Water Act as amended, 33 U.S.C. §§ 1251 et seq.",
    ...Array.from({ length: 20 }, (_, i) => `Official CertainTeed individual NPDES permit paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(npdesPermitsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-npdes-individual-permit-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-05-27",
      license: "17 USC 105",
      attribution: "EPA NPDES / epa.gov/npdes-permits",
      sources: {
        index: "https://www.epa.gov/npdes-permits",
        pdfHost: "https://www.epa.gov/system/files/documents/",
        pageHost: "https://www.epa.gov/npdes-permits",
      },
      cards: [
        {
          id: "ma0003531",
          name: "Bird, Incorporated d/b/a CertainTeed",
          permit: "MA0003531",
          date: "2026-05-27",
          state: "MA",
          pageUrl: "https://www.epa.gov/npdes-permits/massachusetts-final-individual-npdes-permits",
          sourceUrl: "https://www.epa.gov/system/files/documents/2026-05/finalma0003531permit-2026.pdf",
          kind: "individual-npdes-permit",
          body: npdesBody,
        },
      ],
    }),
  );

  await withServer(
    {
      NPDES_PERMITS_DIR: npdesPermitsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-npdes-permits-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${NPDES_PERMITS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /npdes-permits must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, NPDES_PERMITS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, NPDES_PERMITS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${NPDES_PERMITS_PATH}?id=ma0003531`);
      assert.equal(unpaidId.status, 402, "unpaid GET /npdes-permits?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("CertainTeed"));
      assert.ok(!leak402.includes("Official CertainTeed individual NPDES permit paragraph"));
      assert.ok(!leak402.includes("MA0003531"));
      assert.ok(!leak402.includes("AUTHORIZATION TO DISCHARGE"));
      assert.ok(!leak402.includes("NATIONAL POLLUTANT DISCHARGE"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === NPDES_PERMITS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === CDER_REVIEWS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(NPDES_PERMITS_PATH)), "well-known lists /npdes-permits");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /npdes-permits"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[NPDES_PERMITS_PATH]);
      assert.ok(spec.paths[NPDES_PERMITS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${NPDES_PERMITS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "npdes-permits free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { name?: string; id?: string; body?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.name, "Bird, Incorporated d/b/a CertainTeed");
      assert.equal(man.cards?.[0]?.id, "ma0003531");
      assert.equal(man.cards?.[0]?.paidUrl, `${NPDES_PERMITS_PATH}?id=ma0003531`);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("AUTHORIZATION TO DISCHARGE"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const q = await fetch(`${base}${NPDES_PERMITS_MANIFEST_PATH}?q=certainteed`);
      assert.equal(q.status, 200);
      const qMan = (await q.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qMan.cards?.[0]?.id, "ma0003531");
      assert.equal(qMan.cards?.[0]?.paidUrl, `${NPDES_PERMITS_PATH}?id=ma0003531`);

      const paid = await fetch(`${base}${NPDES_PERMITS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { name: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "epa-npdes-individual-permit-bodies");
      assert.equal(paidBody.cards[0]?.name, "Bird, Incorporated d/b/a CertainTeed");
      assert.equal(paidBody.cards[0]?.date, "2026-05-27");
      assert.equal(paidBody.cards[0]?.id, "ma0003531");
      assert.ok(paidBody.cards[0]?.body.includes("CertainTeed"));
      assert.ok(paidBody.cards[0]?.body.includes("AUTHORIZATION TO DISCHARGE"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-05-27");
      assert.equal(paidBody.records?.[0]?.id, "ma0003531");
      assert.equal(paidBody.records?.[0]?.type, "npdes-permits");
      assert.equal(paidBody.records?.[0]?.firm, "Bird, Incorporated d/b/a CertainTeed");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(`${base}${NPDES_PERMITS_PATH}?id=ma0003531`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "ma0003531");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("CertainTeed"));
    },
  );

  const ofstedInspectionsDir = mkdtempSync(join(tmpdir(), "ofsted-inspections-"));
  const ofstedBody = [
    "Inspection of Abberley Parochial VC Primary School",
    "Office for Standards in Education, Children's Services and Skills (Ofsted)",
    "Unique reference number (URN): 116780",
    "What is it like to attend this school",
    "The quality of education is good.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official Abberley inspection paragraph ${i + 1}. Pupils generally achieve well in a broad curriculum.`,
    ),
  ].join("\n");
  writeFileSync(
    join(ofstedInspectionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ofsted-inspection-report-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2025-05-06",
      license: "OGL v3.0",
      attribution: "Ofsted. Contains public sector information licensed under the Open Government Licence v3.0.",
      sources: {
        index: "https://reports.ofsted.gov.uk/",
        pdfHost: "https://files.ofsted.gov.uk/v1/file/",
        pageHost: "https://reports.ofsted.gov.uk/",
      },
      cards: [
        {
          id: "50276206",
          urn: "116780",
          provider: "Abberley Parochial VC Primary School",
          date: "2025-05-06",
          inspectionType: "School inspection",
          pageUrl: "https://reports.ofsted.gov.uk/provider/21/116780",
          sourceUrl: "https://files.ofsted.gov.uk/v1/file/50276206",
          kind: "inspection-report",
          body: ofstedBody,
        },
      ],
    }),
  );

  await withServer(
    {
      OFSTED_INSPECTIONS_DIR: ofstedInspectionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ofsted-inspections-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OFSTED_INSPECTIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ofsted-inspections must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, OFSTED_INSPECTIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OFSTED_INSPECTIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${OFSTED_INSPECTIONS_PATH}?id=50276206`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ofsted-inspections?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("What is it like to attend this school"));
      assert.ok(!leak402.includes("Inspection of Abberley"));
      assert.ok(!leak402.includes("Official Abberley inspection paragraph"));
      assert.ok(!leak402.includes("Pupils generally achieve well"));
      assert.ok(!leak402.includes("116780"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OFSTED_INSPECTIONS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === NPDES_PERMITS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(OFSTED_INSPECTIONS_PATH)), "well-known lists /ofsted-inspections");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ofsted-inspections"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[OFSTED_INSPECTIONS_PATH]);
      assert.ok(spec.paths[OFSTED_INSPECTIONS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${OFSTED_INSPECTIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ofsted-inspections free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { provider?: string; id?: string; urn?: string; body?: string; paidUrl?: string; page?: number }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.provider, "Abberley Parochial VC Primary School");
      assert.equal(man.cards?.[0]?.id, "50276206");
      assert.equal(man.cards?.[0]?.urn, "116780");
      assert.equal(man.cards?.[0]?.paidUrl, `${OFSTED_INSPECTIONS_PATH}?id=50276206`);
      assert.ok(man.cards?.[0]?.page);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("What is it like to attend this school"));
      assert.ok(!manBlob.includes("Official Abberley inspection paragraph"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const qName = await fetch(`${base}${OFSTED_INSPECTIONS_MANIFEST_PATH}?q=abberley`);
      assert.equal(qName.status, 200);
      const qNameMan = (await qName.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qNameMan.cards?.[0]?.id, "50276206");
      assert.equal(qNameMan.cards?.[0]?.paidUrl, `${OFSTED_INSPECTIONS_PATH}?id=50276206`);

      const qUrn = await fetch(`${base}${OFSTED_INSPECTIONS_MANIFEST_PATH}?q=116780`);
      assert.equal(qUrn.status, 200);
      const qUrnMan = (await qUrn.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qUrnMan.cards?.[0]?.id, "50276206");
      assert.equal(qUrnMan.cards?.[0]?.paidUrl, `${OFSTED_INSPECTIONS_PATH}?id=50276206`);

      const paid = await fetch(`${base}${OFSTED_INSPECTIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { provider: string; date: string; id: string; urn: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "ofsted-inspection-report-bodies");
      assert.equal(paidBody.cards[0]?.provider, "Abberley Parochial VC Primary School");
      assert.equal(paidBody.cards[0]?.date, "2025-05-06");
      assert.equal(paidBody.cards[0]?.id, "50276206");
      assert.equal(paidBody.cards[0]?.urn, "116780");
      assert.ok(paidBody.cards[0]?.body.includes("What is it like to attend this school"));
      assert.ok(paidBody.cards[0]?.body.includes("Inspection of Abberley"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2025-05-06");
      assert.equal(paidBody.records?.[0]?.id, "50276206");
      assert.equal(paidBody.records?.[0]?.type, "ofsted-inspections");
      assert.equal(paidBody.records?.[0]?.firm, "Abberley Parochial VC Primary School");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(`${base}${OFSTED_INSPECTIONS_PATH}?id=50276206`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "50276206");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("What is it like to attend this school"));
    },
  );

  const ofwatEnforcementDir = mkdtempSync(join(tmpdir(), "ofwat-enforcement-"));
  const ofwatBody = [
    "Notice of Ofwat's proposal to issue an enforcement order and impose a penalty",
    "Water Services Regulation Authority (Ofwat)",
    "Water Industry Act 1991",
    "South East Water Limited",
    "The proposed financial penalty is £22.46m.",
    "Freeze Thaw Event",
    "Storm Eunice",
    "PWPC",
    "26,705 properties",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official Ofwat enforcement paragraph ${i + 1}. This Water Industry Act notice is not a teaser.`,
    ),
  ].join("\n");
  writeFileSync(
    join(ofwatEnforcementDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ofwat-wia91-enforcement-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-03-01",
      license: "Crown copyright / Open Government Licence v3.0",
      attribution: "Ofwat (Water Services Regulation Authority). Contains public sector information licensed under the Open Government Licence v3.0.",
      sources: {
        index: "https://www.ofwat.gov.uk/regulated-companies/investigations/",
        pdfHost: "https://www.ofwat.gov.uk/wp-content/uploads/",
      },
      cards: [
        {
          id: "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty",
          docket: "sew-enforcement-proposal-2026-03",
          institution: "South East Water Limited",
          date: "2026-03-01",
          kind: "enforcement-notice",
          title: "Notice of Ofwat's proposal to issue an enforcement order and impose a penalty",
          pageUrl: "https://www.ofwat.gov.uk/regulated-companies/investigations/",
          sourceUrl:
            "https://www.ofwat.gov.uk/wp-content/uploads/2026/03/Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty.pdf",
          body: ofwatBody,
        },
      ],
    }),
  );

  await withServer(
    {
      OFWAT_ENFORCEMENT_DIR: ofwatEnforcementDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ofwat-enforcement-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OFWAT_ENFORCEMENT_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ofwat-enforcement must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, OFWAT_ENFORCEMENT_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OFWAT_ENFORCEMENT_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(
        `${base}${OFWAT_ENFORCEMENT_PATH}?id=Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty`,
      );
      assert.equal(unpaidId.status, 402, "unpaid GET /ofwat-enforcement?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("£22.46m"));
      assert.ok(!leak402.includes("Freeze Thaw Event"));
      assert.ok(!leak402.includes("Storm Eunice"));
      assert.ok(!leak402.includes("PWPC"));
      assert.ok(!leak402.includes("26,705"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OFWAT_ENFORCEMENT_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OFSTED_INSPECTIONS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(OFWAT_ENFORCEMENT_PATH)), "well-known lists /ofwat-enforcement");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ofwat-enforcement"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[OFWAT_ENFORCEMENT_PATH]);
      assert.ok(spec.paths[OFWAT_ENFORCEMENT_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${OFWAT_ENFORCEMENT_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ofwat-enforcement free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; id?: string; body?: string; paidUrl?: string; page?: number }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "South East Water Limited");
      assert.equal(man.cards?.[0]?.id, "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty");
      assert.equal(
        man.cards?.[0]?.paidUrl,
        `${OFWAT_ENFORCEMENT_PATH}?id=Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty`,
      );
      assert.ok(man.cards?.[0]?.page);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("£22.46m"));
      assert.ok(!manBlob.includes("Freeze Thaw Event"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const qName = await fetch(`${base}${OFWAT_ENFORCEMENT_MANIFEST_PATH}?q=south%20east`);
      assert.equal(qName.status, 200);
      const qNameMan = (await qName.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qNameMan.cards?.[0]?.id, "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty");

      const paid = await fetch(`${base}${OFWAT_ENFORCEMENT_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "ofwat-wia91-enforcement-bodies");
      assert.equal(paidBody.cards[0]?.institution, "South East Water Limited");
      assert.equal(paidBody.cards[0]?.date, "2026-03-01");
      assert.equal(paidBody.cards[0]?.id, "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty");
      assert.ok(paidBody.cards[0]?.body.includes("£22.46m"));
      assert.ok(paidBody.cards[0]?.body.includes("Freeze Thaw Event"));
      assert.ok(paidBody.cards[0]?.body.includes("Storm Eunice"));
      assert.ok(paidBody.cards[0]?.body.includes("PWPC"));
      assert.ok(paidBody.cards[0]?.body.includes("26,705"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-03-01");
      assert.equal(paidBody.records?.[0]?.id, "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty");
      assert.equal(paidBody.records?.[0]?.type, "ofwat-enforcement");
      assert.equal(paidBody.records?.[0]?.firm, "South East Water Limited");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(
        `${base}${OFWAT_ENFORCEMENT_PATH}?id=Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty`,
        { headers: { "X-PAYMENT": "test" } },
      );
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "Notice-of-Ofwats-proposal-to-issue-an-enforcement-order-and-impose-a-penalty");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("£22.46m"));
    },
  );

  const ofgemEnforcementDir = mkdtempSync(join(tmpdir(), "ofgem-enforcement-"));
  const ofgemBody = [
    "Notice of Proposal to Impose a Financial Penalty Pursuant to Section 27A(3) of the Electricity Act 1989",
    "Proposal of the Gas and Electricity Markets Authority (Ofgem) following a Provisional Order issued to Tomato Energy Ltd.",
    "Standard Licence Condition SLC 4B.1 and the 2022 gas crisis are addressed in this Penalty Policy calculation.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official Tomato Energy enforcement paragraph ${i + 1}. The Authority proposes a financial penalty under section 27A.`,
    ),
  ].join("\n");
  writeFileSync(
    join(ofgemEnforcementDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ofgem-enforcement-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2025-10-10",
      license: "Crown copyright / Open Government Licence v3.0",
      attribution: "Ofgem (Gas and Electricity Markets Authority). Contains public sector information licensed under the Open Government Licence v3.0. Logos reserved.",
      sources: {
        index: "https://www.ofgem.gov.uk/energy-regulation/how-we-regulate/compliance-and-enforcement",
        pdfHost: "https://www.ofgem.gov.uk/sites/default/files/",
      },
      cards: [
        {
          id: "Tomato Energy Limited - Notice of Proposal to Impose a Penalty",
          docket: "tomato-s27a-proposal-2025-10",
          institution: "Tomato Energy Limited",
          date: "2025-10-10",
          kind: "penalty-proposal",
          title: "Notice of Proposal to Impose a Financial Penalty",
          pageUrl: "https://www.ofgem.gov.uk/publications/tomato-energy-limited-failure-maintain-liquidity",
          sourceUrl: "https://www.ofgem.gov.uk/sites/default/files/2025-10/Tomato%20Energy%20Limited%20-%20Notice%20of%20Proposal%20to%20Impose%20a%20Penalty.pdf",
          body: ofgemBody,
        },
      ],
    }),
  );

  await withServer(
    {
      OFGEM_ENFORCEMENT_DIR: ofgemEnforcementDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ofgem-enforcement-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OFGEM_ENFORCEMENT_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ofgem-enforcement must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, OFGEM_ENFORCEMENT_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OFGEM_ENFORCEMENT_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${OFGEM_ENFORCEMENT_PATH}?id=${encodeURIComponent("Tomato Energy Limited - Notice of Proposal to Impose a Penalty")}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ofgem-enforcement?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("SLC 4B.1"));
      assert.ok(!leak402.includes("gas crisis"));
      assert.ok(!leak402.includes("Penalty Policy"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OFGEM_ENFORCEMENT_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OFSTED_INSPECTIONS_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(OFGEM_ENFORCEMENT_PATH)), "well-known lists /ofgem-enforcement");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ofgem-enforcement"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[OFGEM_ENFORCEMENT_PATH]);
      assert.ok(spec.paths[OFGEM_ENFORCEMENT_MANIFEST_PATH]);

      const tomatoId = "Tomato Energy Limited - Notice of Proposal to Impose a Penalty";
      const manifest = await fetch(`${base}${OFGEM_ENFORCEMENT_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ofgem-enforcement free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; id?: string; body?: string; paidUrl?: string; page?: number }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Tomato Energy Limited");
      assert.equal(man.cards?.[0]?.id, tomatoId);
      assert.equal(man.cards?.[0]?.paidUrl, `${OFGEM_ENFORCEMENT_PATH}?id=${encodeURIComponent(tomatoId)}`);
      assert.ok(man.cards?.[0]?.page);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("SLC 4B.1"));
      assert.ok(!manBlob.includes("gas crisis"));
      assert.ok(!manBlob.includes("Penalty Policy"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const qName = await fetch(`${base}${OFGEM_ENFORCEMENT_MANIFEST_PATH}?q=tomato`);
      assert.equal(qName.status, 200);
      const qNameMan = (await qName.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qNameMan.cards?.[0]?.id, tomatoId);

      const paid = await fetch(`${base}${OFGEM_ENFORCEMENT_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "ofgem-enforcement-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Tomato Energy Limited");
      assert.equal(paidBody.cards[0]?.date, "2025-10-10");
      assert.equal(paidBody.cards[0]?.id, tomatoId);
      assert.ok(paidBody.cards[0]?.body.includes("SLC 4B.1"));
      assert.ok(paidBody.cards[0]?.body.includes("gas crisis"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2025-10-10");
      assert.equal(paidBody.records?.[0]?.id, tomatoId);
      assert.equal(paidBody.records?.[0]?.type, "ofgem-enforcement");
      assert.equal(paidBody.records?.[0]?.firm, "Tomato Energy Limited");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(`${base}${OFGEM_ENFORCEMENT_PATH}?id=${encodeURIComponent(tomatoId)}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, tomatoId);
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("Penalty Policy"));
    },
  );


  const gainDir = mkdtempSync(join(tmpdir(), "gain-"));
  const gainBody = [
    "Required Report: Required - Public Distribution                       Date: August 24, 2026",
    "Report Number:      MX2026-0040",
    "Report Name: Livestock and Products Annual",
    "Country: Mexico",
    "Post: Mexico City",
    "Report Category: Livestock and Products",
    "Prepared By:    Gustavo Lara",
    "Approved By: Morgan Perkins",
    "While the outbreak of New World screwworm (NWS) has disrupted traditional livestock trade flows.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official Mexico livestock attaché paragraph ${i + 1}. USDA FAS GAIN MX2026-0040.`,
    ),
  ].join("\n");
  writeFileSync(
    join(gainDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "gain-attache-report-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-24",
      license: "17 U.S.C. § 105 (U.S. government work; public domain)",
      attribution: "USDA Foreign Agricultural Service, Global Agricultural Information Network (GAIN). U.S. government work. 17 U.S.C. § 105.",
      sources: {
        index: "https://gain.fas.usda.gov/",
        pdfHost: "https://gain.fas.usda.gov/Download.aspx",
        schedule: "https://gain.fas.usda.gov/assets/GAIN%20Report%20Schedule.pdf",
      },
      cards: [
        {
          id: "MX2026-0040",
          reportNumber: "MX2026-0040",
          country: "Mexico",
          post: "Mexico City",
          date: "2026-08-24",
          category: "Livestock and Products",
          title: "Livestock and Products Annual",
          pageUrl: "https://www.fas.usda.gov/data/gain/2026/08/mexico-livestock-and-products-annual",
          sourceUrl: "https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Livestock%20and%20Products%20Annual_Mexico%20City_Mexico_MX2026-0040.pdf",
          body: gainBody,
        },
      ],
    }),
  );

  await withServer(
    {
      GAIN_DIR: gainDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-gain-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${GAIN_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /gain must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, GAIN_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, GAIN_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${GAIN_PATH}?id=MX2026-0040`);
      assert.equal(unpaidId.status, 402, "unpaid GET /gain?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("New World screwworm"));
      assert.ok(!leak402.includes("546,000 MT"));
      assert.ok(!leak402.includes("277.2 million MT"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === GAIN_PATH), true);
      assert.equal(shop.products.some((p) => p.path === OFGEM_ENFORCEMENT_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(GAIN_PATH)), "well-known lists /gain");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /gain"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[GAIN_PATH]);
      assert.ok(spec.paths[GAIN_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${GAIN_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "gain free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { country?: string; id?: string; body?: string; paidUrl?: string; page?: number }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-24");
      assert.equal(man.cards?.[0]?.country, "Mexico");
      assert.equal(man.cards?.[0]?.id, "MX2026-0040");
      assert.equal(man.cards?.[0]?.paidUrl, `${GAIN_PATH}?id=MX2026-0040`);
      assert.ok(man.cards?.[0]?.page);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("New World screwworm"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const qName = await fetch(`${base}${GAIN_MANIFEST_PATH}?q=mexico`);
      assert.equal(qName.status, 200);
      const qNameMan = (await qName.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qNameMan.cards?.[0]?.id, "MX2026-0040");

      const paid = await fetch(`${base}${GAIN_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { country: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "gain-attache-report-bodies");
      assert.equal(paidBody.cards[0]?.country, "Mexico");
      assert.equal(paidBody.cards[0]?.date, "2026-08-24");
      assert.equal(paidBody.cards[0]?.id, "MX2026-0040");
      assert.ok(paidBody.cards[0]?.body.includes("New World screwworm"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-08-24");
      assert.equal(paidBody.records?.[0]?.id, "MX2026-0040");
      assert.equal(paidBody.records?.[0]?.type, "gain");
      assert.equal(paidBody.records?.[0]?.firm, "Mexico");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(`${base}${GAIN_PATH}?id=MX2026-0040`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, "MX2026-0040");
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("New World screwworm"));
    },
  );


  const orrEnforcementDir = mkdtempSync(join(tmpdir(), "orr-enforcement-"));
  const northernId = "orr-to-northern-trains-limited-statutory-notice-dated-3-march-2026";
  const orrBody = [
    "Office of Rail and Road",
    "Railways Act 1993 section 55(6) statutory notice",
    "To: Northern Trains Limited",
    "Date: 3 March 2026",
    "This is a notice in accordance with section 55 of the Railways Act 1993.",
    "ORR has decided to make a final order if the licence holder does not take the specified steps.",
    "23 actions are listed in the official Northern investigation report, not this fixture.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official Northern Trains Limited Railways Act 1993 section 55 statutory notice paragraph ${i + 1}. Office of Rail and Road ORR.`,
    ),
  ].join("\n");
  writeFileSync(
    join(orrEnforcementDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "orr-enforcement-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-03-03",
      license: "Crown copyright / Open Government Licence v3.0",
      attribution: "Office of Rail and Road. Contains public sector information licensed under the Open Government Licence v3.0. Logos reserved.",
      sources: {
        index: "https://www.orr.gov.uk/monitoring-regulation/rail/investigations",
        pdfHost: "https://www.orr.gov.uk/sites/default/files/",
      },
      cards: [
        {
          id: northernId,
          docket: northernId,
          institution: "Northern Trains Limited",
          date: "2026-03-03",
          kind: "statutory-notice",
          title: "ORR to Northern Trains Limited statutory notice dated 3 March 2026",
          pageUrl: "https://www.orr.gov.uk/monitoring-regulation/rail/investigations/northern-trains-limited",
          sourceUrl: "https://www.orr.gov.uk/sites/default/files/2026-03/orr-to-northern-trains-limited-statutory-notice-dated-3-march-2026.pdf",
          body: orrBody,
        },
      ],
    }),
  );

  await withServer(
    {
      ORR_ENFORCEMENT_DIR: orrEnforcementDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-orr-enforcement-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${ORR_ENFORCEMENT_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /orr-enforcement must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, ORR_ENFORCEMENT_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, ORR_ENFORCEMENT_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      const unpaidId = await fetch(`${base}${ORR_ENFORCEMENT_PATH}?id=${encodeURIComponent(northernId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /orr-enforcement?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("23 actions"));
      assert.ok(!leak402.includes("£3,000,000"));
      assert.ok(!leak402.includes("Enhancements Improvement Plan"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === ORR_ENFORCEMENT_PATH), true);
      assert.equal(shop.products.some((p) => p.path === GAIN_PATH), true);
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), false);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(ORR_ENFORCEMENT_PATH)), "well-known lists /orr-enforcement");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /orr-enforcement"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[ORR_ENFORCEMENT_PATH]);
      assert.ok(spec.paths[ORR_ENFORCEMENT_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${ORR_ENFORCEMENT_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "orr-enforcement free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; paidUrl?: string; page?: number }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-03-03");
      assert.equal(man.cards?.[0]?.institution, "Northern Trains Limited");
      assert.equal(man.cards?.[0]?.id, northernId);
      assert.equal(man.cards?.[0]?.paidUrl, `${ORR_ENFORCEMENT_PATH}?id=${encodeURIComponent(northernId)}`);
      assert.ok(man.cards?.[0]?.page);
      const manBlob = JSON.stringify(man);
      assert.ok(!manBlob.includes("23 actions"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));

      const qName = await fetch(`${base}${ORR_ENFORCEMENT_MANIFEST_PATH}?q=northern`);
      assert.equal(qName.status, 200);
      const qNameMan = (await qName.json()) as { cards?: { id?: string; paidUrl?: string }[] };
      assert.equal(qNameMan.cards?.[0]?.id, northernId);

      const paid = await fetch(`${base}${ORR_ENFORCEMENT_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
        asOf?: string;
      };
      assert.equal(paidBody.product, "orr-enforcement-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Northern Trains Limited");
      assert.equal(paidBody.cards[0]?.date, "2026-03-03");
      assert.equal(paidBody.cards[0]?.id, northernId);
      assert.ok(paidBody.cards[0]?.body.includes("23 actions"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.asOf, "2026-03-03");
      assert.equal(paidBody.records?.[0]?.id, northernId);
      assert.equal(paidBody.records?.[0]?.type, "orr-enforcement");
      assert.equal(paidBody.records?.[0]?.firm, "Northern Trains Limited");
      assert.ok((paidBody.cards.length ?? 0) <= 10, "paid page returns <=10");

      const paidId = await fetch(`${base}${ORR_ENFORCEMENT_PATH}?id=${encodeURIComponent(northernId)}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidId.status, 200);
      const paidIdBody = (await paidId.json()) as { cards: { id: string; body: string }[]; recordCount?: number };
      assert.equal(paidIdBody.cards[0]?.id, northernId);
      assert.equal(paidIdBody.cards.length, 1);
      assert.equal(paidIdBody.recordCount, 1);
      assert.ok(paidIdBody.cards[0]?.body.includes("23 actions"));
    },
  );


  const phmsaOrdersDir = mkdtempSync(join(tmpdir(), "phmsa-orders-"));
  const amocoId = "32026023CAO-corrective-action-order";
  const phmsaBody = [
    "Pipeline and Hazardous Materials Safety Administration",
    "Office of Pipeline Safety",
    "CORRECTIVE ACTION ORDER",
    "In the Matter of Amoco Oil Co, Respondent.",
    "CPF No. 3-2026-023-CAO",
    "On August 3, 2026, pursuant to 49 CFR Part 190, PHMSA issued this Corrective Action Order.",
    "This fixture is official PHMSA-authored CAO text. Not an operator response. Not the TSV.",
    ...Array.from(
      { length: 30 },
      (_, i) => `Official PHMSA Corrective Action Order paragraph ${i + 1}. Pipeline and Hazardous Materials Safety Administration.`,
    ),
  ].join("\n");
  writeFileSync(
    join(phmsaOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "phmsa-enforcement-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-03",
      license: "17 USC 105",
      attribution: "PHMSA / U.S. Department of Transportation",
      sources: {
        listing: "https://primis.phmsa.dot.gov/enforcement-documents/PHMSA%20Pipeline%20Enforcement%20Raw%20Data.txt",
        pdfHost: "https://primis.phmsa.dot.gov/enforcement-documents",
      },
      cards: [
        {
          id: amocoId,
          cpf: "32026023CAO",
          docket: "3-2026-023-CAO",
          institution: "AMOCO OIL CO",
          date: "2026-08-03",
          kind: "Corrective Action Order",
          title: "Corrective Action Order — Amoco Oil Co (CPF 3-2026-023-CAO)",
          sourceUrl: "https://primis.phmsa.dot.gov/enforcement-documents/32026023CAO/32026023CAO_Corrective%20Action%20Order_08032026_(26-379109).pdf",
          wms: "26-379109",
          body: phmsaBody,
        },
      ],
    }),
  );

  await withServer(
    {
      PHMSA_ORDERS_DIR: phmsaOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-phmsa-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${PHMSA_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /phmsa-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, PHMSA_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, PHMSA_ORDERS_AMOUNT_ATOMIC);
      const unpaidId = await fetch(`${base}${PHMSA_ORDERS_PATH}?id=${encodeURIComponent(amocoId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /phmsa-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("49 CFR Part 190"));
      assert.ok(!leak402.includes("CPF_Number"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === PHMSA_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(PHMSA_ORDERS_PATH)), "well-known lists /phmsa-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /phmsa-orders"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[PHMSA_ORDERS_PATH]);
      assert.ok(spec.paths[PHMSA_ORDERS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${PHMSA_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "phmsa-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-03");
      assert.equal(man.cards?.[0]?.institution, "AMOCO OIL CO");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("49 CFR Part 190"));

      const paid = await fetch(`${base}${PHMSA_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "phmsa-enforcement-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "AMOCO OIL CO");
      assert.equal(paidBody.cards[0]?.id, amocoId);
      assert.ok(paidBody.cards[0]?.body.includes("CORRECTIVE ACTION ORDER"));
      assert.equal(paidBody.records?.[0]?.type, "phmsa-orders");
      assert.equal(paidBody.records?.[0]?.firm, "AMOCO OIL CO");
    },
  );

  const aaibReportsDir = mkdtempSync(join(tmpdir(), "aaib-reports-"));
  const eurofoxId = "aaib-investigation-to-eurofox-2k-g-cmax";
  const aaibBody = [
    "AAIB Bulletin:                             G-CMAX                                  AAIB-31440",
    "",
    "Accident",
    "",
    "Aircraft Type and Registration:             Eurofox 2K, G-CMAX",
    "History of the flight",
    "Safety actions",
    "This fixture is official AAIB investigation-report text. Not the GOV.UK synopsis.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official AAIB investigation paragraph ${i + 1}. AAIB Bulletin Aircraft Type and Registration AAIB-31440.`,
    ),
  ].join("\n");
  writeFileSync(
    join(aaibReportsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "aaib-investigation-report-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-08-31T22:00:00.000Z",
      asOf: "2026-08-20",
      license: "OGL v3.0",
      attribution: "Air Accidents Investigation Branch. OGL v3.0.",
      sources: { index: "https://www.gov.uk/aaib-reports", search: "https://www.gov.uk/api/search.json", pdfHost: "https://assets.publishing.service.gov.uk/media/" },
      cards: [
        {
          id: eurofoxId,
          registration: "G-CMAX",
          aircraft: "Eurofox 2K",
          date: "2026-08-20",
          title: "AAIB investigation to Eurofox 2K, G-CMAX",
          pageUrl: "https://www.gov.uk/aaib-reports/aaib-investigation-to-eurofox-2k-g-cmax",
          sourceUrl: "https://assets.publishing.service.gov.uk/media/6a730cd0de77e2943cd3bbe8/Eurofox_2K_G-CMAX_09-26.pdf",
          kind: "investigation-report",
          body: aaibBody,
        },
      ],
    }),
  );

  await withServer(
    {
      AAIB_REPORTS_DIR: aaibReportsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-aaib-reports-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${AAIB_REPORTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /aaib-reports must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, AAIB_REPORTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, AAIB_REPORTS_AMOUNT_ATOMIC);
      const unpaidId = await fetch(`${base}${AAIB_REPORTS_PATH}?id=${encodeURIComponent(eurofoxId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /aaib-reports?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("AAIB-31440"));
      assert.ok(!leak402.includes("Talgarth"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === AAIB_REPORTS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(AAIB_REPORTS_PATH)), "well-known lists /aaib-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /aaib-reports"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[AAIB_REPORTS_PATH]);
      assert.ok(spec.paths[AAIB_REPORTS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${AAIB_REPORTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "aaib-reports free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { aircraft?: string; id?: string; body?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-20");
      assert.equal(man.cards?.[0]?.aircraft, "Eurofox 2K");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("AAIB-31440"));

      const paid = await fetch(`${base}${AAIB_REPORTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { aircraft: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "aaib-investigation-report-bodies");
      assert.equal(paidBody.cards[0]?.aircraft, "Eurofox 2K");
      assert.equal(paidBody.cards[0]?.id, eurofoxId);
      assert.ok(paidBody.cards[0]?.body.includes("AAIB Bulletin"));
      assert.equal(paidBody.records?.[0]?.type, "aaib-reports");
      assert.equal(paidBody.records?.[0]?.firm, "Eurofox 2K G-CMAX");
    },
  );

  const csbReportsDir = mkdtempSync(join(tmpdir(), "csb-reports-"));
  const bioId = "bio-lab-inc-conyers-fire-and-chemical-release";
  const csbPdfBytes = Buffer.from(
    "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n% fixture-csb-final-pdf-bytes trichloroisocyanuric-acid-runaway-decomposition-sequence\n%%EOF",
  );
  writeFileSync(join(csbReportsDir, `${bioId}.pdf`), csbPdfBytes);
  writeFileSync(
    join(csbReportsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "csb-final-investigation-report-pdfs",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-01T00:00:00.000Z",
      asOf: "2026-07-21",
      license: "17 USC 105",
      attribution: "U.S. Chemical Safety and Hazard Investigation Board",
      sources: {
        index: "https://www.csb.gov/investigations/completed-investigations/",
        current: "https://www.csb.gov/investigations/current-investigations/",
        pdfHost: "https://www.csb.gov/assets/",
      },
      cards: [
        {
          id: bioId,
          facility: "Bio-Lab Inc. Conyers",
          date: "2026-07-21",
          title: "Bio-Lab Inc. Conyers Fire and Chemical Release",
          pageUrl: "https://www.csb.gov/bio-lab-inc-conyers-fire-and-chemical-release-/",
          sourceUrl: "https://www.csb.gov/assets/1/20/bio-lab_report__public_record_copy_.pdf",
          kind: "final-investigation-report",
          bytes: csbPdfBytes.byteLength,
          sha256: "fixture",
          pdfFile: join(csbReportsDir, `${bioId}.pdf`),
        },
      ],
    }),
  );

  await withServer(
    {
      CSB_REPORTS_DIR: csbReportsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-csb-reports-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CSB_REPORTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /csb-reports must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, CSB_REPORTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CSB_REPORTS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/pdf");
      assert.equal(body402.accepts[0]?.extra?.pdf, true);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(CSB_REPORTS_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${CSB_REPORTS_PATH}?id=${encodeURIComponent(bioId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /csb-reports?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, CSB_REPORTS_AMOUNT_ATOMIC, "id bag stays $0.05");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("trichloroisocyanuric-acid-runaway-decomposition-sequence"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CSB_REPORTS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CSB_REPORTS_PATH)), "well-known lists /csb-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /csb-reports"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CSB_REPORTS_PATH]);
      assert.ok(spec.paths[CSB_REPORTS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${CSB_REPORTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "csb-reports free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { facility?: string; id?: string; body?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-07-21");
      assert.equal(man.cards?.[0]?.facility, "Bio-Lab Inc. Conyers");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free CSB cards must not leak sourceUrl");
      assert.ok(!("pageUrl" in (man.cards?.[0] ?? {})), "free CSB cards must not leak pageUrl");
      assert.ok(!JSON.stringify(man.cards).includes("csb.gov/assets"));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("trichloroisocyanuric-acid-runaway-decomposition-sequence"));

      const paid = await fetch(`${base}${CSB_REPORTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/pdf/);
      const paidBuf = Buffer.from(await paid.arrayBuffer());
      assert.equal(paidBuf.subarray(0, 5).toString(), "%PDF-");
      assert.ok(paidBuf.toString("utf8").includes("trichloroisocyanuric-acid-runaway-decomposition-sequence"));
    },
  );

  const hhsOigReportsDir = mkdtempSync(join(tmpdir(), "hhs-oig-reports-"));
  const oasId = "oas-24-02-004";
  const hhsPdfBytes = Buffer.from(
    "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n% WHY WE DID THIS AUDIT\n% Appendix A\n%%EOF",
  );
  writeFileSync(join(hhsOigReportsDir, `${oasId}.pdf`), hhsPdfBytes);
  writeFileSync(
    join(hhsOigReportsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "hhs-oig-audit-evaluation-report-pdfs",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-03T00:00:00.000Z",
      asOf: "2026-08-31",
      license: "17 USC 105",
      attribution: "U.S. Department of Health and Human Services Office of Inspector General",
      sources: {
        index: "https://oig.hhs.gov/reports/all/?fy=2026",
        auditHost: "https://oig.hhs.gov/documents/audit/",
        evaluationHost: "https://oig.hhs.gov/documents/evaluation/",
      },
      cards: [
        {
          id: oasId,
          reportNumber: "OAS-24-02-004",
          kind: "audit",
          date: "2026-08-31",
          title: "CMS Oversight Did Not Prevent Medicare Part D Sponsors From Making $587.7 Million in Ineligible Payments",
          pageUrl:
            "https://oig.hhs.gov/reports/all/2026/cms-oversight-did-not-prevent-medicare-part-d-sponsors-from-making-5877-million-in-ineligible-payments-to-pharmacies-for-drugs-available-over-the-counter-but-labeled-as-prescription-only/",
          sourceUrl: "https://oig.hhs.gov/documents/audit/11864/OAS-24-02-004.pdf",
          bytes: hhsPdfBytes.byteLength,
          sha256: "fixture",
          pdfFile: join(hhsOigReportsDir, `${oasId}.pdf`),
        },
      ],
    }),
  );

  await withServer(
    {
      HHS_OIG_REPORTS_DIR: hhsOigReportsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-hhs-oig-reports-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${HHS_OIG_REPORTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /hhs-oig-reports must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, HHS_OIG_REPORTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, HHS_OIG_REPORTS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/pdf");
      assert.equal(body402.accepts[0]?.extra?.pdf, true);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(HHS_OIG_REPORTS_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${HHS_OIG_REPORTS_PATH}?id=${encodeURIComponent(oasId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /hhs-oig-reports?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, HHS_OIG_REPORTS_AMOUNT_ATOMIC, "id bag stays $0.05");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("WHY WE DID THIS AUDIT"));
      assert.ok(!leak402.toLowerCase().includes("leie"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === HHS_OIG_REPORTS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(HHS_OIG_REPORTS_PATH)), "well-known lists /hhs-oig-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /hhs-oig-reports"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[HHS_OIG_REPORTS_PATH]);
      assert.ok(spec.paths[HHS_OIG_REPORTS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${HHS_OIG_REPORTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "hhs-oig-reports free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { reportNumber?: string; id?: string; body?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-31");
      assert.equal(man.cards?.[0]?.reportNumber, "OAS-24-02-004");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free HHS OIG cards must not leak sourceUrl");
      assert.ok(!("pageUrl" in (man.cards?.[0] ?? {})), "free HHS OIG cards must not leak pageUrl");
      assert.ok(!JSON.stringify(man.cards).includes("oig.hhs.gov/documents"));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("WHY WE DID THIS AUDIT"));
      assert.ok(!JSON.stringify(man).toLowerCase().includes("updated.csv"));

      const paid = await fetch(`${base}${HHS_OIG_REPORTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/pdf/);
      const paidBuf = Buffer.from(await paid.arrayBuffer());
      assert.equal(paidBuf.subarray(0, 5).toString(), "%PDF-");
      assert.ok(paidBuf.toString("utf8").includes("WHY WE DID THIS AUDIT"));
      assert.ok(paidBuf.toString("utf8").includes("Appendix A"));
    },
  );

  const eisReportsDir = mkdtempSync(join(tmpdir(), "eis-reports-"));
  const eisId = "20260104";
  const eisBody = [
    "DRAFT ENVIRONMENTAL IMPACT STATEMENT",
    "F-35A Beddown at Moody Air Force Base, Georgia",
    "EIS_BODY_NEEDLE_F35A_BEDDOWN_20260104",
    "Purpose and Need for the Proposed Action.",
    ...Array.from(
      { length: 40 },
      (_, i) => `Official EIS paragraph ${i + 1}. Environmental Impact Statement airspace utilization alternative analysis.`,
    ),
  ].join("\n");
  writeFileSync(
    join(eisReportsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-nepa-eis-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-03T00:00:00.000Z",
      asOf: "2026-08-28",
      license: "17 USC 105",
      attribution: "U.S. Environmental Protection Agency CDX e-NEPA",
      sources: {
        search: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/search",
        lastWeek: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/search?search=&commonSearch=lastWeek",
        last30: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/search?search=&commonSearch=last30Published",
        details: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/details",
      },
      cards: [
        {
          id: eisId,
          ceqNumber: "20260104",
          eisId: "569578",
          attachmentId: "569535",
          documentType: "Draft",
          date: "2026-08-28",
          title: "F-35A Beddown at Moody Air Force Base, Georgia",
          agency: "United States Air Force",
          state: "GA",
          pageUrl: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/details?eisId=569578",
          sourceUrl: "https://cdxapps.epa.gov/cdx-enepa-II/public/action/eis/details?eisId=569578#attachment-569535",
          attachmentTitle: "Draft EIS for F-35A Beddown at Moody Air Force Base, Georgia (August 2026).pdf",
          kind: "eis-document",
          body: eisBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EIS_REPORTS_DIR: eisReportsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-eis-reports-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EIS_REPORTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /eis-reports must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, EIS_REPORTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EIS_REPORTS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${EIS_REPORTS_PATH}?id=${encodeURIComponent(eisId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /eis-reports?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("EIS_BODY_NEEDLE_F35A_BEDDOWN_20260104"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EIS_REPORTS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EIS_REPORTS_PATH)), "well-known lists /eis-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /eis-reports"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EIS_REPORTS_PATH]);
      assert.ok(spec.paths[EIS_REPORTS_MANIFEST_PATH]);

      const manifest = await fetch(`${base}${EIS_REPORTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "eis-reports free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { ceqNumber?: string; id?: string; body?: string; agency?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-28");
      assert.equal(man.cards?.[0]?.ceqNumber, "20260104");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("EIS_BODY_NEEDLE_F35A_BEDDOWN_20260104"));

      const paid = await fetch(`${base}${EIS_REPORTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { agency: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "epa-nepa-eis-bodies");
      assert.equal(paidBody.cards[0]?.agency, "United States Air Force");
      assert.equal(paidBody.cards[0]?.id, eisId);
      assert.ok(paidBody.cards[0]?.body.includes("EIS_BODY_NEEDLE_F35A_BEDDOWN_20260104"));
      assert.equal(paidBody.records?.[0]?.type, "eis-reports");
      assert.equal(paidBody.records?.[0]?.firm, "United States Air Force");
    },
  );

  const fsisHumaneDir = mkdtempSync(join(tmpdir(), "fsis-humane-"));
  const fsisId = "7420mv-noros-04252024";
  const fsisBody = [
    "United States Department of Agriculture",
    "Food Safety and Inspection Service",
    "NOTICE OF REINSTATEMENT OF SUSPENSION",
    "Honest Meats, LLC",
    "FSIS_HUMANE_BODY_NEEDLE_7420MV_NOROS",
    "Humane Methods of Slaughter Act",
    "Federal Meat Inspection Act",
    "9 CFR Part 313",
    ...Array.from({ length: 20 }, (_, i) => `Official FSIS humane-handling letter paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(fsisHumaneDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fsis-humane-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-04T00:00:00.000Z",
      asOf: "2026-09-01",
      license: "17 USC 105",
      attribution: "USDA Food Safety and Inspection Service (FSIS). Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.fsis.usda.gov/inspection/regulatory-enforcement/humane-handling-enforcement",
        pdfHost: "https://www.fsis.usda.gov/sites/default/files/media_file/documents/",
      },
      cards: [
        {
          id: fsisId,
          estNumber: "7420MV",
          letterType: "NOROS",
          pdfId: "7420MV-NOROS-04252024.pdf",
          institution: "Honest Meats, LLC",
          date: "2024-04-25",
          title: "Notice of Reinstatement of Suspension",
          sourceUrl: "https://www.fsis.usda.gov/sites/default/files/media_file/documents/7420MV-NOROS-04252024.pdf",
          body: fsisBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FSIS_HUMANE_DIR: fsisHumaneDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fsis-humane-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FSIS_HUMANE_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fsis-humane must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FSIS_HUMANE_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FSIS_HUMANE_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FSIS_HUMANE_PATH}?id=${encodeURIComponent(fsisId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /fsis-humane?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("FSIS_HUMANE_BODY_NEEDLE_7420MV_NOROS"));
      assert.ok(!leak402.includes("Consciousness on the Rail"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FSIS_HUMANE_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FSIS_HUMANE_PATH)), "well-known lists /fsis-humane");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /fsis-humane"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FSIS_HUMANE_PATH]);
      assert.ok(spec.paths[FSIS_HUMANE_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${FSIS_HUMANE_PATH}?since=2026-09-02`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FSIS_HUMANE_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fsis-humane free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Honest Meats, LLC");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("FSIS_HUMANE_BODY_NEEDLE_7420MV_NOROS"));

      const paid = await fetch(`${base}${FSIS_HUMANE_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "fsis-humane-letter-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Honest Meats, LLC");
      assert.equal(paidBody.cards[0]?.id, fsisId);
      assert.ok(paidBody.cards[0]?.body.includes("FSIS_HUMANE_BODY_NEEDLE_7420MV_NOROS"));
      assert.equal(paidBody.records?.[0]?.type, "fsis-humane");
      assert.equal(paidBody.records?.[0]?.firm, "Honest Meats, LLC");
    },
  );

  const epaCafoDir = mkdtempSync(join(tmpdir(), "epa-cafo-"));
  const epaCafoId = "CWA-06-2026-1792";
  const epaCafoBody = [
    "UNITED STATES ENVIRONMENTAL PROTECTION AGENCY",
    "REGION 6",
    "CONSENT AGREEMENT AND FINAL ORDER",
    "In the Matter of Apache Feedyard",
    "Docket No. CWA-06-2026-1792",
    "40 C.F.R. Part 22",
    "Notice of Change of Ownership on December 11, 2023",
    "Rabbit Ear Creek",
    ...Array.from({ length: 40 }, (_, i) => `Official EPA CAFO letter paragraph ${i + 1} describing the Part 22 administrative penalty findings.`),
  ].join("\n");
  writeFileSync(
    join(epaCafoDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-cafo-letter-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-04T00:00:00.000Z",
      asOf: "2026-07-14",
      license: "17 USC 105",
      attribution: "U.S. Environmental Protection Agency. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf",
        filings: "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf/Filings?OpenView",
        pdfHost: "https://yosemite.epa.gov/OA/RHC/EPAAdmin.nsf/Filings/",
        hqCompanion: "https://www.epa.gov/enforcement/civil-cases-and-settlements",
      },
      cards: [
        {
          id: epaCafoId,
          docket: epaCafoId,
          pdfId: "apache-feedyard_nmg010040_cwa0620261792_07142026.pdf",
          institution: "Apache Feedyard",
          date: "2026-07-14",
          title: "Complaint, Consent Agreement and Final Order",
          statute: "CWA",
          sourceUrl: "https://www.epa.gov/system/files/documents/2026-07/apache-feedyard_nmg010040_cwa0620261792_07142026.pdf",
          body: epaCafoBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EPA_CAFO_DIR: epaCafoDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-epa-cafo-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EPA_CAFO_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /epa-cafo must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, EPA_CAFO_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EPA_CAFO_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${EPA_CAFO_PATH}?id=${encodeURIComponent(epaCafoId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /epa-cafo?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Notice of Change of Ownership on December 11, 2023"));
      assert.ok(!leak402.includes("Rabbit Ear Creek"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EPA_CAFO_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EPA_CAFO_PATH)), "well-known lists /epa-cafo");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /epa-cafo"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EPA_CAFO_PATH]);
      assert.ok(spec.paths[EPA_CAFO_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${EPA_CAFO_PATH}?since=2026-09-02`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${EPA_CAFO_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "epa-cafo free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Apache Feedyard");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Notice of Change of Ownership on December 11, 2023"));
      assert.ok(!JSON.stringify(man).includes("Rabbit Ear Creek"));

      const paid = await fetch(`${base}${EPA_CAFO_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "epa-cafo-letter-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Apache Feedyard");
      assert.equal(paidBody.cards[0]?.id, epaCafoId);
      assert.ok(paidBody.cards[0]?.body.includes("Notice of Change of Ownership on December 11, 2023"));
      assert.equal(paidBody.records?.[0]?.type, "epa-cafo");
      assert.equal(paidBody.records?.[0]?.firm, "Apache Feedyard");
    },
  );

  const fmshrcDir = mkdtempSync(join(tmpdir(), "fmshrc-orders-"));
  const fmshrcId = "CENT-2025-0091";
  const fmshrcBody = [
    "FEDERAL MINE SAFETY AND HEALTH REVIEW COMMISSION",
    "OFFICE OF THE CHIEF ADMINISTRATIVE LAW JUDGE",
    "July 2, 2026",
    "SECRETARY OF LABOR, CIVIL PENALTY PROCEEDING",
    "Docket No. CENT 2025-0091",
    "v. BIG SPRING SANDS LLC",
    "DECISION AND ORDER",
    "Order No. 9994013 alleges Big Spring violated 30 C.F.R. § 56.14101(a)",
    ...Array.from({ length: 40 }, (_, i) => `Official FMSHRC Decision and Order paragraph ${i + 1} describing the civil-penalty findings.`),
  ].join("\n");
  writeFileSync(
    join(fmshrcDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fmshrc-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-06T00:00:00.000Z",
      asOf: "2026-07-02",
      license: "17 USC 105",
      attribution:
        "Federal Mine Safety and Health Review Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        alj: "https://www.fmshrc.gov/decisions/alj",
        commission: "https://www.fmshrc.gov/decisions/commission",
        pdfHost: "https://www.fmshrc.gov/sites/default/files/decisions/",
      },
      cards: [
        {
          id: fmshrcId,
          docket: fmshrcId,
          board: "alj",
          kind: "Decision and Order",
          institution: "Big Spring Sands LLC",
          date: "2026-07-02",
          title: "SECRETARY OF LABOR v. BIG SPRING SANDS LLC",
          sourceUrl:
            "https://www.fmshrc.gov/sites/default/files/decisions/alj/Big%20Spring%20Sands%20LLC%20CENT%202025-0091-Decision%20and%20Order.pdf",
          body: fmshrcBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FMSHRC_ORDERS_DIR: fmshrcDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fmshrc-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FMSHRC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fmshrc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FMSHRC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FMSHRC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FMSHRC_ORDERS_PATH}?id=${encodeURIComponent(fmshrcId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /fmshrc-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Order No. 9994013 alleges Big Spring violated"));
      assert.ok(!leak402.includes("9994013"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FMSHRC_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FMSHRC_ORDERS_PATH)), "well-known lists /fmshrc-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /fmshrc-orders"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FMSHRC_ORDERS_PATH]);
      assert.ok(spec.paths[FMSHRC_ORDERS_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${FMSHRC_ORDERS_PATH}?since=2026-09-02`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FMSHRC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fmshrc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Big Spring Sands LLC");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Order No. 9994013 alleges Big Spring violated"));

      const paid = await fetch(`${base}${FMSHRC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "fmshrc-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Big Spring Sands LLC");
      assert.equal(paidBody.cards[0]?.id, fmshrcId);
      assert.ok(paidBody.cards[0]?.body.includes("Order No. 9994013 alleges Big Spring violated"));
      assert.equal(paidBody.records?.[0]?.type, "fmshrc-orders");
      assert.equal(paidBody.records?.[0]?.firm, "Big Spring Sands LLC");
    },
  );

  const bseeDir = mkdtempSync(join(tmpdir(), "bsee-reports-"));
  const bseeId = "mp-298-cantium-2026-05-24";
  const bseeBody = [
    "UNITED STATES DEPARTMENT OF THE INTERIOR",
    "BUREAU OF SAFETY AND ENVIRONMENTAL ENFORCEMENT",
    "ACCIDENT INVESTIGATION REPORT",
    "DATE: 24-MAY-2026",
    "OPERATOR: Cantium, LLC",
    "LEASE: G01315",
    "AREA: MP",
    "BLOCK: 298",
    "X FIRE",
    "Cantium’s investigation determined that glycol leaked from a failed hose connection on one of the glycol pumps (PBA 1210/11).",
    ...Array.from({ length: 40 }, (_, i) => `Official BSEE District Accident Investigation Report paragraph ${i + 1} describing the fire findings.`),
  ].join("\n");
  writeFileSync(
    join(bseeDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "bsee-district-investigation-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-07T00:00:00.000Z",
      asOf: "2026-05-24",
      license: "17 USC 105",
      attribution:
        "Bureau of Safety and Environmental Enforcement, U.S. Department of the Interior. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing:
          "https://www.bsee.gov/what-we-do/incident-investigations/offshore-incident-investigations/district-investigation-reports",
        pdfHost: "https://www.bsee.gov/sites/bsee.gov/files/",
      },
      cards: [
        {
          id: bseeId,
          title: "Cantium MP 298 A Lease G01315 fire 24-MAY-2026",
          date: "2026-05-24",
          lease: "G01315",
          areaBlock: "MP 298",
          accidentType: "Fire",
          institution: "Cantium",
          sourceUrl:
            "https://www.bsee.gov/sites/bsee.gov/files/2026-07/MP%20298%20Cantium%2024-May-26.pdf",
          pdfId: "MP 298 Cantium 24-May-26.pdf",
          body: bseeBody,
        },
      ],
    }),
  );

  await withServer(
    {
      BSEE_REPORTS_DIR: bseeDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-bsee-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${BSEE_REPORTS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /bsee-reports must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, BSEE_REPORTS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, BSEE_REPORTS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${BSEE_REPORTS_PATH}?id=${encodeURIComponent(bseeId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /bsee-reports?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("PBA 1210/11"));
      assert.ok(!leak402.includes("glycol leaked from a failed hose"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === BSEE_REPORTS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(BSEE_REPORTS_PATH)), "well-known lists /bsee-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /bsee-reports"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[BSEE_REPORTS_PATH]);
      assert.ok(spec.paths[BSEE_REPORTS_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${BSEE_REPORTS_PATH}?since=2026-09-02`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${BSEE_REPORTS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "bsee-reports free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; lease?: string; sourceUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Cantium");
      assert.equal(man.cards?.[0]?.lease, "G01315");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("PBA 1210/11"));

      const paid = await fetch(`${base}${BSEE_REPORTS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "bsee-district-investigation-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Cantium");
      assert.equal(paidBody.cards[0]?.id, bseeId);
      assert.ok(paidBody.cards[0]?.body.includes("PBA 1210/11"));
      assert.equal(paidBody.records?.[0]?.type, "bsee-reports");
      assert.equal(paidBody.records?.[0]?.firm, "Cantium");
    },
  );

  const oshrcDir = mkdtempSync(join(tmpdir(), "oshrc-orders-"));
  const oshrcId = "24-0889-eaja";
  const oshrcBody = [
    "OCCUPATIONAL SAFETY AND HEALTH REVIEW COMMISSION",
    "OFFICE OF THE ADMINISTRATIVE LAW JUDGES",
    "September 4, 2026",
    "SECRETARY OF LABOR, Complainant,",
    "v. FINLEY FARMERS GRAIN & ELEVATOR, Respondent.",
    "OSHRC DOCKET NO.: 24-0889 (EAJA)",
    "DECISION AND ORDER",
    "Equal Access to Justice Act (EAJA), 5 U.S.C. § 504",
    ...Array.from({ length: 40 }, (_, i) => `Official OSHRC ALJ Decision and Order paragraph ${i + 1} describing the EAJA findings.`),
  ].join("\n");
  writeFileSync(
    join(oshrcDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "oshrc-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-08T00:00:00.000Z",
      asOf: "2026-09-04",
      license: "17 USC 105",
      attribution:
        "Occupational Safety and Health Review Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.oshrc.gov/decision-search/",
        pdfHost: "https://www.oshrc.gov/wp-content/uploads/",
      },
      cards: [
        {
          id: oshrcId,
          docket: "24-0889 (EAJA)",
          board: "alj",
          kind: "EAJA Decision and Order",
          institution: "Finley Farmers Grain & Elevator",
          date: "2026-09-04",
          title: "Finley Farmers Grain & Elevator",
          sourceUrl: "https://www.oshrc.gov/wp-content/uploads/ALJ-Dec-Finley-Farmers-24-0889-EAJA.pdf",
          htmlUrl: "https://www.oshrc.gov/wp-content/uploads/ALJ-Dec-Finley-Farmers-24-0889-EAJA.html",
          pdfId: "ALJ-Dec-Finley-Farmers-24-0889-EAJA.pdf",
          body: oshrcBody,
        },
      ],
    }),
  );

  await withServer(
    {
      OSHRC_ORDERS_DIR: oshrcDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-oshrc-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OSHRC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /oshrc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, OSHRC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OSHRC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${OSHRC_ORDERS_PATH}?id=${encodeURIComponent(oshrcId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /oshrc-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Equal Access to Justice Act (EAJA), 5 U.S.C. § 504"));
      assert.ok(!leak402.includes("5 U.S.C. § 504"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OSHRC_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(OSHRC_ORDERS_PATH)), "well-known lists /oshrc-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /oshrc-orders"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[OSHRC_ORDERS_PATH]);
      assert.ok(spec.paths[OSHRC_ORDERS_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${OSHRC_ORDERS_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${OSHRC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "oshrc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Finley Farmers Grain & Elevator");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Equal Access to Justice Act (EAJA), 5 U.S.C. § 504"));

      const paid = await fetch(`${base}${OSHRC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "oshrc-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Finley Farmers Grain & Elevator");
      assert.equal(paidBody.cards[0]?.id, oshrcId);
      assert.ok(paidBody.cards[0]?.body.includes("Equal Access to Justice Act (EAJA), 5 U.S.C. § 504"));
      assert.equal(paidBody.records?.[0]?.type, "oshrc-orders");
      assert.equal(paidBody.records?.[0]?.firm, "Finley Farmers Grain & Elevator");
    },
  );

  const epaAljDir = mkdtempSync(join(tmpdir(), "epa-alj-"));
  const epaAljId = "FIFRA-07-2023-0135-2026-09-01";
  const epaAljBody = [
    "UNITED STATES ENVIRONMENTAL PROTECTION AGENCY",
    "BEFORE THE ADMINISTRATOR",
    "In the Matter of: Timothy Wilson, d/b/a Wilson's Pest Control",
    "Docket No. FIFRA-07-2023-0135",
    "INITIAL DECISION AND ORDER",
    "DATED: September 1, 2026",
    "BEFORE: Chief Administrative Law Judge Michael B. Wright",
    "distributing or selling 10 different pesticides that were not registered",
    ...Array.from({ length: 40 }, (_, i) => `Official EPA OALJ Initial Decision paragraph ${i + 1} describing the FIFRA counts.`),
  ].join("\n");
  writeFileSync(
    join(epaAljDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-alj-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-09T00:00:00.000Z",
      asOf: "2026-09-04",
      license: "17 USC 105",
      attribution:
        "U.S. Environmental Protection Agency, Office of Administrative Law Judges. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://yosemite.epa.gov/oarm/alj/alj_web_docket.nsf/Decisions+and+Orders?OpenView",
        pdfHost: "https://yosemite.epa.gov/oarm/alj/alj_web_docket.nsf/Decisions%20and%20Orders/",
      },
      cards: [
        {
          id: epaAljId,
          docket: "FIFRA-07-2023-0135",
          unid: "33055BE9DA2755FA85258E650060F6AC",
          kind: "Initial Decision",
          institution: "Timothy Wilson d/b/a Wilson's Pest Control",
          date: "2026-09-01",
          title: "Initial Decision and Order",
          statute: "FIFRA",
          sourceUrl:
            "https://yosemite.epa.gov/oarm/alj/alj_web_docket.nsf/Decisions%20and%20Orders/33055BE9DA2755FA85258E650060F6AC/$File/2026-09-01%20-%20wilsons%20pest%20control%20-%20initial%20decision%20and%20order%20(final)%20issued.pdf",
          docUrl: null,
          pdfId: "33055BE9DA2755FA85258E650060F6AC",
          body: epaAljBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EPA_ALJ_DIR: epaAljDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-epa-alj-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EPA_ALJ_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /epa-alj must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, EPA_ALJ_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EPA_ALJ_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${EPA_ALJ_PATH}?id=${encodeURIComponent(epaAljId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /epa-alj?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("distributing or selling 10 different pesticides that were not registered"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EPA_ALJ_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EPA_ALJ_PATH)), "well-known lists /epa-alj");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /epa-alj"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EPA_ALJ_PATH]);
      assert.ok(spec.paths[EPA_ALJ_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${EPA_ALJ_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${EPA_ALJ_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "epa-alj free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Timothy Wilson d/b/a Wilson's Pest Control");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("yosemite.epa.gov"), "free cards have no official PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("distributing or selling 10 different pesticides that were not registered"));

      const paid = await fetch(`${base}${EPA_ALJ_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "epa-alj-decision-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Timothy Wilson d/b/a Wilson's Pest Control");
      assert.equal(paidBody.cards[0]?.id, epaAljId);
      assert.ok(paidBody.cards[0]?.body.includes("distributing or selling 10 different pesticides that were not registered"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /oarm\/alj\/alj_web_docket\.nsf/);
      assert.equal(paidBody.records?.[0]?.type, "epa-alj");
      assert.equal(paidBody.records?.[0]?.firm, "Timothy Wilson d/b/a Wilson's Pest Control");
    },
  );

  const epaEabDir = mkdtempSync(join(tmpdir(), "epa-eab-"));
  const epaEabId = "NPDES-26-03-2026-07-15";
  const epaEabBody = [
    "ENVIRONMENTAL APPEALS BOARD",
    "UNITED STATES ENVIRONMENTAL PROTECTION AGENCY",
    "In re South Essex Sewerage District",
    "NPDES Appeal No. 26-03",
    "NPDES Permit No. MA0100501",
    "ORDER GRANTING PETITIONER'S MOTION AND DISMISSING PETITION FOR REVIEW",
    "Decided July 15, 2026",
    "Before Environmental Appeals Judges Aaron P. Avila and Ammie Roseman-Orr.",
    "South Essex Sewerage District's Assented Motion to Dismiss",
    "draft permit modification for public notice",
    ...Array.from({ length: 40 }, (_, i) => `Official EPA EAB Board Order paragraph ${i + 1} dismissing the NPDES petition.`),
  ].join("\n");
  writeFileSync(
    join(epaEabDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "epa-eab-board-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-10T00:00:00.000Z",
      asOf: "2026-07-15",
      license: "17 USC 105",
      attribution:
        "U.S. Environmental Protection Agency, Environmental Appeals Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://yosemite.epa.gov/oa/EAB_Web_Docket.nsf/Unpublished~Final~Orders?OpenView",
        pdfHost: "https://yosemite.epa.gov/oa/EAB_Web_Docket.nsf/Unpublished~Final~Orders/",
      },
      cards: [
        {
          id: epaEabId,
          appeal: "NPDES-26-03",
          docket: "MA0100501",
          unid: "045E51645556248785258E35005C159E",
          kind: "Board Order",
          type: "Permit",
          institution: "South Essex Sewerage District",
          date: "2026-07-15",
          title: "Order Granting Petitioner's Motion and Dismissing Petition for Review",
          result: "Order Granting Petitioner's Motion and Dismissing Petition for Review",
          statute: "NPDES",
          citation: "Unpublished Final Order",
          sourceUrl:
            "https://yosemite.epa.gov/oa/EAB_Web_Docket.nsf/4d60a7db00f72aa685258e06006de32c/045e51645556248785258e35005c159e/$FILE/South%20Essex%20Order%20Granting%20Petitioner's%20Motion%20and%20Dismissing%20Petition%20for%20Review,%20Issued%207-15-2026.pdf",
          docUrl: null,
          pdfId: "045E51645556248785258E35005C159E",
          body: epaEabBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EPA_EAB_DIR: epaEabDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-epa-eab-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EPA_EAB_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /epa-eab must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, EPA_EAB_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EPA_EAB_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${EPA_EAB_PATH}?id=${encodeURIComponent(epaEabId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /epa-eab?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Assented Motion to Dismiss"));
      assert.ok(!leak402.includes("draft permit modification"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EPA_EAB_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EPA_EAB_PATH)), "well-known lists /epa-eab");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /epa-eab"));
      assert.ok(llms.includes("EAB Unpublished Final Order"));
      assert.ok(!llms.includes("GET /epa-eab") || !/GET \/epa-eab[\s\S]{0,80}OALJ/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EPA_EAB_PATH]);
      assert.ok(spec.paths[EPA_EAB_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${EPA_EAB_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${EPA_EAB_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "epa-eab free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "South Essex Sewerage District");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("yosemite.epa.gov"), "free cards have no official PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Assented Motion to Dismiss"));
      assert.ok(!JSON.stringify(man).includes("draft permit modification"));

      const paid = await fetch(`${base}${EPA_EAB_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "epa-eab-board-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "South Essex Sewerage District");
      assert.equal(paidBody.cards[0]?.id, epaEabId);
      assert.ok(paidBody.cards[0]?.body.includes("Assented Motion to Dismiss"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /EAB_Web_Docket\.nsf/);
      assert.equal(paidBody.records?.[0]?.type, "epa-eab");
      assert.equal(paidBody.records?.[0]?.firm, "South Essex Sewerage District");
    },
  );

  const faaCivilPenaltyDir = mkdtempSync(join(tmpdir(), "faa-civil-penalty-"));
  const faaCivilPenaltyId = "2026-04";
  const faaCivilPenaltyBody = [
    "UNITED STATES DEPARTMENT OF TRANSPORTATION",
    "FEDERAL AVIATION ADMINISTRATION",
    "WASHINGTON, DC",
    "In the Matter of: Michael Leahey",
    "FAA Order No. 2026-04",
    "Dkt. No. G13-22-040",
    "ORDER GRANTING MOTION FOR LEAVE TO FILE AMICUS CURIAE BRIEF",
    "Diana R. Rabinowitz",
    ...Array.from({ length: 40 }, (_, i) => `Official FAA Civil Penalty Appeals Administrator Order paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(faaCivilPenaltyDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "faa-civil-penalty-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-11T00:00:00.000Z",
      asOf: "2026-07-02",
      license: "17 USC 105",
      attribution:
        "Federal Aviation Administration, Civil Penalty Appeals. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://drs.faa.gov/browse/CIVIL_PENALTY_APPEALS/doctypeDetails",
        hub: "https://www.faa.gov/about/office_org/headquarters_offices/agc/practice_areas/adjudication/civil_penalty",
        pdfHost: "https://drs.faa.gov/api/content/reports/",
      },
      cards: [
        {
          id: faaCivilPenaltyId,
          orderNo: "2026-04",
          institution: "Matter of Michael Leahey",
          docket: "G13-22-040",
          kind: "Administrator Order",
          date: "2026-07-02",
          served: "2026-07-02",
          issued: null,
          title: "Amicus Curiae Briefs",
          subjects: "Amicus Curiae Briefs",
          guid: "df4fc23a-5ec0-4c54-893d-3fff1e63de03",
          mimeType: "application/pdf",
          sourceUrl: "https://drs.faa.gov/browse/CIVIL_PENALTY_APPEALS/doctypeDetails",
          body: faaCivilPenaltyBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FAA_CIVIL_PENALTY_DIR: faaCivilPenaltyDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-faa-civil-penalty-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FAA_CIVIL_PENALTY_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /faa-civil-penalty must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FAA_CIVIL_PENALTY_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FAA_CIVIL_PENALTY_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FAA_CIVIL_PENALTY_PATH}?id=${encodeURIComponent(faaCivilPenaltyId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /faa-civil-penalty?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("ORDER GRANTING MOTION FOR LEAVE TO FILE AMICUS"));
      assert.ok(!leak402.includes("Diana R. Rabinowitz"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FAA_CIVIL_PENALTY_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FAA_CIVIL_PENALTY_PATH)), "well-known lists /faa-civil-penalty");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /faa-civil-penalty"));
      assert.ok(llms.includes("Civil Penalty Appeals"));
      assert.ok(!/GET \/faa-civil-penalty[\s\S]{0,80}air-letters/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FAA_CIVIL_PENALTY_PATH]);
      assert.ok(spec.paths[FAA_CIVIL_PENALTY_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${FAA_CIVIL_PENALTY_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FAA_CIVIL_PENALTY_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "faa-civil-penalty free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.cards?.[0]?.institution, "Matter of Michael Leahey");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("drs.faa.gov/api/content/reports"), "free cards have no DRS PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("ORDER GRANTING MOTION FOR LEAVE TO FILE AMICUS"));
      assert.ok(!JSON.stringify(man).includes("Diana R. Rabinowitz"));

      const paid = await fetch(`${base}${FAA_CIVIL_PENALTY_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "faa-civil-penalty-order-bodies");
      assert.equal(paidBody.cards[0]?.institution, "Matter of Michael Leahey");
      assert.equal(paidBody.cards[0]?.id, faaCivilPenaltyId);
      assert.ok(paidBody.cards[0]?.body.includes("ORDER GRANTING MOTION FOR LEAVE TO FILE AMICUS"));
      assert.ok(paidBody.cards[0]?.body.includes("Diana R. Rabinowitz"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /CIVIL_PENALTY_APPEALS/);
      assert.equal(paidBody.records?.[0]?.type, "faa-civil-penalty");
      assert.equal(paidBody.records?.[0]?.firm, "Matter of Michael Leahey");
    },
  );

  const stbDecisionsDir = mkdtempSync(join(tmpdir(), "stb-decisions-"));
  const stbDecisionsId = "52932";
  const stbDecisionsBody = [
    "52932                          SERVICE DATE – JULY 21, 2026",
    "SURFACE TRANSPORTATION BOARD",
    "DECISION",
    "Docket No. FD 32760 (Sub-No. 46)",
    "BNSF RAILWAY COMPANY—TERMINAL TRACKAGE RIGHTS—KANSAS CITY SOUTHERN",
    "Decision No. 16",
    "It is ordered:",
    "The Board establishes compensation terms for BNSF use of the Rosebluff Lead.",
    "$9.90 per carload is the compensation rate.",
    ...Array.from({ length: 40 }, (_, i) => `Official STB Board Decision paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(stbDecisionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "stb-board-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-14T00:00:00.000Z",
      asOf: "2026-07-21",
      license: "17 USC 105",
      attribution:
        "Surface Transportation Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.stb.gov/proceedings-actions/decisions/",
        ajax: "https://www.stb.gov/wp-admin/admin-ajax.php",
        pdfHost: "https://dcms-external.s3.amazonaws.com/DCMS_External_PROD/",
      },
      cards: [
        {
          id: stbDecisionsId,
          decisionId: stbDecisionsId,
          decisionNo: "16",
          docket: "FD-32760-46",
          kind: "Board Decision",
          decisionType: "Decision",
          decidingBody: "Entire Board",
          institution:
            "BNSF Railway Company—Terminal Trackage Rights—Kansas City Southern Railway Company and Union Pacific Railroad Company",
          date: "2026-07-21",
          title:
            "BNSF Railway Company—Terminal Trackage Rights—Kansas City Southern Railway Company and Union Pacific Railroad Company",
          summary: "Decision No. 16. Compensation terms for BNSF terminal trackage rights.",
          sourceUrl: "https://dcms-external.s3.amazonaws.com/DCMS_External_PROD/1784658941212/52932.pdf",
          body: stbDecisionsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      STB_DECISIONS_DIR: stbDecisionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-stb-decisions-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${STB_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /stb-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, STB_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, STB_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${STB_DECISIONS_PATH}?id=${encodeURIComponent(stbDecisionsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /stb-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Rosebluff Lead"));
      assert.ok(!leak402.includes("$9.90 per"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === STB_DECISIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(STB_DECISIONS_PATH)), "well-known lists /stb-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /stb-decisions"));
      assert.ok(llms.includes("Board Decision"));
      assert.ok(!/GET \/stb-decisions[\s\S]{0,80}Open Data/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[STB_DECISIONS_PATH]);
      assert.ok(spec.paths[STB_DECISIONS_MANIFEST_PATH]);

      const unpaidSince = await fetch(`${base}${STB_DECISIONS_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${STB_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "stb-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.match(man.cards?.[0]?.institution ?? "", /BNSF/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("dcms-external.s3.amazonaws.com"), "free cards have no DCMS PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Rosebluff Lead"));
      assert.ok(!JSON.stringify(man).includes("$9.90 per"));

      const paid = await fetch(`${base}${STB_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "stb-board-decision-bodies");
      assert.match(paidBody.cards[0]?.institution ?? "", /BNSF/i);
      assert.equal(paidBody.cards[0]?.id, stbDecisionsId);
      assert.ok(paidBody.cards[0]?.body.includes("Rosebluff Lead"));
      assert.ok(paidBody.cards[0]?.body.includes("$9.90 per"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /dcms-external\.s3\.amazonaws\.com/);
      assert.equal(paidBody.records?.[0]?.type, "stb-decisions");
      assert.match(paidBody.records?.[0]?.firm ?? "", /BNSF/i);
    },
  );

  const oaljDecisionsDir = mkdtempSync(join(tmpdir(), "oalj-decisions-"));
  const oaljDecisionsId = "2026-spa-00001";
  const oaljDecisionsBody = [
    "U.S. Department of Labor",
    "Office of Administrative Law Judges",
    "OALJ No.: 2026-SPA-00001",
    "In the Matter of: JAMIE MCLAUGHLIN v. TROY CONSTRUCTION, LLC",
    "ORDER ON RESPONDENT'S MOTION TO DISMISS",
    "Complainant worked as a night watch worker on a pipeline project near Orange, Texas.",
    "The record concerns a burn pile was left burning unattended at the worksite.",
    "It is hereby ORDERED that the motion is resolved on the official record.",
    "SO ORDERED.",
    ...Array.from({ length: 40 }, (_, i) => `Official OALJ Decision and Order paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(oaljDecisionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "oalj-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-15T00:00:00.000Z",
      asOf: "2026-07-30",
      license: "17 USC 105",
      attribution:
        "U.S. Department of Labor, Office of Administrative Law Judges / Board of Alien Labor Certification Appeals / Administrative Review Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.dol.gov/agencies/oalj/topics/information/DECISIONS",
        caselists: [
          "https://www.dol.gov/agencies/oalj/topics/information/DECISIONS",
          "https://www.dol.gov/agencies/oalj/PUBLIC/INA/REFERENCES/CASELISTS/TLC_DECISIONS_FY2026",
        ],
        pdfHosts: [
          "https://www.oalj.dol.gov/DECISIONS/ALJ/",
          "https://www.dol.gov/sites/dolgov/files/OALJ/PUBLIC/ARB/DECISIONS/",
        ],
      },
      cards: [
        {
          id: oaljDecisionsId,
          caseNo: "2026-SPA-00001",
          aljNo: "2026-SPA-00001",
          board: "oalj",
          kind: "Order",
          program: "SPA",
          institution: "McLaughlin v. Troy Construction, LLC",
          date: "2026-07-30",
          title: "Order on Respondent's Motion to Dismiss",
          sourceUrl:
            "https://www.oalj.dol.gov/DECISIONS/ALJ/SPA/2026/McLaughlin_v_Troy_Construction_LL_2026SPA00001_(JUL_30_2026)_100012_CADEC_PD.PDF",
          body: oaljDecisionsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      OALJ_DECISIONS_DIR: oaljDecisionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-oalj-decisions-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${OALJ_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /oalj-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, OALJ_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, OALJ_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${OALJ_DECISIONS_PATH}?id=${encodeURIComponent(oaljDecisionsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /oalj-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("night watch worker on a pipeline project near Orange, Texas"));
      assert.ok(!leak402.includes("burn pile was left burning unattended"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === OALJ_DECISIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(OALJ_DECISIONS_PATH)), "well-known lists /oalj-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /oalj-decisions"));
      assert.ok(llms.includes("OALJ"));
      assert.ok(!/GET \/oalj-decisions[\s\S]{0,80}OFLC/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[OALJ_DECISIONS_PATH]);
      assert.ok(spec.paths[OALJ_DECISIONS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[OALJ_DECISIONS_PATH]);
      assert.ok(!bazaar.includes("night watch worker on a pipeline project near Orange, Texas"));
      assert.ok(!bazaar.includes("organic grassfed dairy farm in Wisconsin"));

      const unpaidSince = await fetch(`${base}${OALJ_DECISIONS_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${OALJ_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "oalj-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.match(man.cards?.[0]?.institution ?? "", /McLaughlin|Troy/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("oalj.dol.gov/DECISIONS"), "free cards have no OALJ PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("night watch worker on a pipeline project near Orange, Texas"));
      assert.ok(!JSON.stringify(man).includes("burn pile was left burning unattended"));

      const paid = await fetch(`${base}${OALJ_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "oalj-decision-bodies");
      assert.match(paidBody.cards[0]?.institution ?? "", /McLaughlin|Troy/i);
      assert.equal(paidBody.cards[0]?.id, oaljDecisionsId);
      assert.ok(paidBody.cards[0]?.body.includes("night watch worker on a pipeline project near Orange, Texas"));
      assert.ok(paidBody.cards[0]?.body.includes("burn pile was left burning unattended"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /oalj\.dol\.gov\/DECISIONS\/ALJ/);
      assert.equal(paidBody.records?.[0]?.type, "oalj-decisions");
      assert.match(paidBody.records?.[0]?.firm ?? "", /McLaughlin|Troy/i);
    },
  );

  const fmcOrdersDir = mkdtempSync(join(tmpdir(), "fmc-orders-"));
  const fmcOrdersId = "23-08-131865";
  const fmcOrdersBody = [
    "FEDERAL MARITIME COMMISSION",
    "Docket No. 23-08",
    "Order on Initial Decision",
    "Mediterranean Shipping Company, S.A.",
    "The Commission reviews the Initial Decision of the Administrative Law Judge under the Shipping Act.",
    "MSC billed customs agents as notify parties for demurrage and detention through the merchant clause, including charges for non-operating reefers (NORs).",
    "IT IS ORDERED that the official Initial Decision and Commission Order text extracted here is the paid product.",
    "SO ORDERED.",
    ...Array.from({ length: 40 }, (_, i) => `Official FMC Reading Room Decision paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(fmcOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fmc-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-16T00:00:00.000Z",
      asOf: "2026-01-06",
      license: "17 USC 105",
      attribution:
        "Federal Maritime Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www2.fmc.gov/readingroom/DocumentSearch",
        proceedingSearch: "https://www2.fmc.gov/readingroom/ProceedingSearch",
        pdfHost: "https://www2.fmc.gov/readingroom/docs/",
      },
      cards: [
        {
          id: fmcOrdersId,
          docket: "23-08",
          documentId: "131865",
          kind: "Order on Initial Decision",
          board: "commission",
          institution: "Mediterranean Shipping Company, S.A.",
          date: "2026-01-06",
          title: "Served Order on Initial Decision",
          filename: "(32) 23-08 Order on Initial Decision (public).pdf",
          sourceUrl:
            "https://www2.fmc.gov/readingroom/docs/23-08/(32)%2023-08%20Order%20on%20Initial%20Decision%20(public).pdf/",
          body: fmcOrdersBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FMC_ORDERS_DIR: fmcOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fmc-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FMC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fmc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FMC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FMC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FMC_ORDERS_PATH}?id=${encodeURIComponent(fmcOrdersId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /fmc-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("non-operating reefers (NORs)"));
      assert.ok(!leak402.includes("never loaded onto an ocean vessel after taking the deposit"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FMC_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FMC_ORDERS_PATH)), "well-known lists /fmc-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /fmc-orders"));
      assert.ok(llms.includes("FMC"));
      assert.ok(!/GET \/fmc-orders[\s\S]{0,80}Pipeline Enforcement Raw Data/.test(llms));
      assert.ok(!/GET \/fmc-orders[\s\S]{0,80}wp-json/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FMC_ORDERS_PATH]);
      assert.ok(spec.paths[FMC_ORDERS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[FMC_ORDERS_PATH]);
      assert.ok(!bazaar.includes("non-operating reefers (NORs)"));
      assert.ok(!bazaar.includes("abandoned the car at an inland depot"));

      const unpaidSince = await fetch(`${base}${FMC_ORDERS_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FMC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fmc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.match(man.cards?.[0]?.institution ?? "", /Mediterranean Shipping/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("www2.fmc.gov/readingroom/docs"), "free cards have no FMC PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("non-operating reefers (NORs)"));
      assert.ok(!JSON.stringify(man).includes("never loaded onto an ocean vessel after taking the deposit"));

      const paid = await fetch(`${base}${FMC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "fmc-order-bodies");
      assert.match(paidBody.cards[0]?.institution ?? "", /Mediterranean Shipping/i);
      assert.equal(paidBody.cards[0]?.id, fmcOrdersId);
      assert.ok(paidBody.cards[0]?.body.includes("non-operating reefers (NORs)"));
      assert.ok(paidBody.cards[0]?.body.includes("IT IS ORDERED"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /www2\.fmc\.gov\/readingroom\/docs/);
      assert.equal(paidBody.records?.[0]?.type, "fmc-orders");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Mediterranean Shipping/i);
    },
  );

  const ftcOrdersDir = mkdtempSync(join(tmpdir(), "ftc-orders-"));
  const ftcOrdersId = "9449-2026-08-31";
  const ftcOrdersBody = [
    "FEDERAL TRADE COMMISSION",
    "Docket No. 9449",
    "ADMINISTRATIVE LAW JUDGE DECISION",
    "In the Matter of Jason Scott, D.V.M.",
    "The Administrative Law Judge reviews the Horseracing Integrity and Safety Authority application.",
    "Banned Substances on his veterinary SUV were among the facts found on the official record.",
    "IT IS ORDERED that the official ALJ Decision text extracted here is the paid product.",
    "SO ORDERED.",
    ...Array.from({ length: 40 }, (_, i) => `Official FTC cases-proceedings Decision paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(ftcOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ftc-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-17T00:00:00.000Z",
      asOf: "2026-08-31",
      license: "17 USC 105",
      attribution:
        "Federal Trade Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.ftc.gov/legal-library/browse/cases-proceedings",
        caseBase: "https://www.ftc.gov/legal-library/browse/cases-proceedings/",
        pdfHost: "https://www.ftc.gov/system/files/ftc_gov/pdf/",
      },
      cards: [
        {
          id: ftcOrdersId,
          docket: "9449",
          oscar: "616193",
          kind: "ALJ Decision",
          board: "alj",
          institution: "Jason Scott, D.V.M.",
          date: "2026-08-31",
          title: "Administrative Law Judge Decision on Application for Review",
          filename: "616193.2026.08.31_administrative_law_judge_decision_on_application_for_review_0.pdf",
          sourceUrl:
            "https://www.ftc.gov/system/files/ftc_gov/pdf/616193.2026.08.31_administrative_law_judge_decision_on_application_for_review_0.pdf",
          caseUrl: "https://www.ftc.gov/legal-library/browse/cases-proceedings/jason-scott-dvm-matter",
          body: ftcOrdersBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FTC_ORDERS_DIR: ftcOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ftc-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FTC_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ftc-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FTC_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FTC_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FTC_ORDERS_PATH}?id=${encodeURIComponent(ftcOrdersId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ftc-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("Banned Substances on his veterinary SUV"));
      assert.ok(!leak402.includes("HIWU’s Discovery of Testosterone and Isoxsuprine"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FTC_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FTC_ORDERS_PATH)), "well-known lists /ftc-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ftc-orders"));
      assert.ok(llms.includes("FTC"));
      assert.ok(!/GET \/ftc-orders[\s\S]{0,80}warning letter/i.test(llms));
      assert.ok(!/GET \/ftc-orders[\s\S]{0,80}CourtListener/.test(llms));
      assert.ok(!llms.includes("/dea-orders"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FTC_ORDERS_PATH]);
      assert.ok(spec.paths[FTC_ORDERS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[FTC_ORDERS_PATH]);
      assert.ok(!bazaar.includes("Banned Substances on his veterinary SUV"));
      assert.ok(!bazaar.includes("diisopropylamine"));

      const unpaidSince = await fetch(`${base}${FTC_ORDERS_PATH}?since=2026-09-08`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FTC_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ftc-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.match(man.cards?.[0]?.institution ?? "", /Jason Scott/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(!("htmlUrl" in (man.cards?.[0] ?? {})));
      assert.ok(!("pdfUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("ftc.gov/system/files"), "free cards have no FTC PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("Banned Substances on his veterinary SUV"));
      assert.ok(!JSON.stringify(man).includes("HIWU’s Discovery of Testosterone and Isoxsuprine"));

      const paid = await fetch(`${base}${FTC_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "ftc-order-bodies");
      assert.match(paidBody.cards[0]?.institution ?? "", /Jason Scott/i);
      assert.equal(paidBody.cards[0]?.id, ftcOrdersId);
      assert.ok(paidBody.cards[0]?.body.includes("Banned Substances on his veterinary SUV"));
      assert.ok(paidBody.cards[0]?.body.includes("IT IS ORDERED"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /ftc\.gov\/system\/files\/ftc_gov\/pdf/);
      assert.equal(paidBody.records?.[0]?.type, "ftc-orders");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Jason Scott/i);
    },
  );

  const nlrbDecisionsDir = mkdtempSync(join(tmpdir(), "nlrb-decisions-"));
  const nlrbDecisionsId = "375-nlrb-no-40";
  const nlrbDecisionsBody = [
    "NATIONAL LABOR RELATIONS BOARD",
    "375 NLRB No. 40",
    "Nexstar Media Corporation d/b/a NewsNation and International Brotherhood of Electrical Workers, Local 1200",
    "Case 05-CA-367812",
    "September 17, 2026",
    "DECISION AND ORDER",
    "This is a refusal-to-bargain case in which Nexstar failed and refused to recognize and bargain with the Union.",
    ...Array.from({ length: 40 }, (_, i) => `Official NLRB Board Decision paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(nlrbDecisionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "nlrb-board-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-22T00:00:00.000Z",
      asOf: "2026-09-17",
      license: "17 USC 105",
      attribution: "National Labor Relations Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.nlrb.gov/cases-decisions/decisions/board-decisions",
        sort: "https://www.nlrb.gov/sort-case-decisions-bd/date_issued+desc/board-decisions/date-issued/-1/all/20",
        pdfHost: "https://apps.nlrb.gov/link/document.aspx/",
      },
      cards: [
        {
          id: nlrbDecisionsId,
          citation: "375 NLRB No. 40",
          caseNo: "05-CA-367812",
          documentId: "09031d458436f374",
          kind: "Decision and Order",
          institution: "Nexstar Media Corporation d/b/a NewsNation",
          date: "2026-09-17",
          title: "375 NLRB No. 40",
          sourceUrl: "https://apps.nlrb.gov/link/document.aspx/09031d458436f374",
          body: nlrbDecisionsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      NLRB_DECISIONS_DIR: nlrbDecisionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-nlrb-decisions-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${NLRB_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /nlrb-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, NLRB_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, NLRB_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${NLRB_DECISIONS_PATH}?id=${encodeURIComponent(nlrbDecisionsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /nlrb-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes("This is a refusal-to-bargain case in which Nexstar"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === NLRB_DECISIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(NLRB_DECISIONS_PATH)), "well-known lists /nlrb-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /nlrb-decisions"));
      assert.ok(llms.includes("NLRB"));
      assert.ok(!/GET \/nlrb-decisions[\s\S]{0,80}CiteNet/.test(llms));
      assert.ok(!/GET \/nlrb-decisions[\s\S]{0,120}FLRA/.test(llms));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[NLRB_DECISIONS_PATH]);
      assert.ok(spec.paths[NLRB_DECISIONS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[NLRB_DECISIONS_PATH]);
      assert.ok(!bazaar.includes("This is a refusal-to-bargain case in which Nexstar"));
      assert.ok(!bazaar.includes("terminated Charging Party Scott Bessler"));

      const unpaidSince = await fetch(`${base}${NLRB_DECISIONS_PATH}?since=2026-09-18`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${NLRB_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "nlrb-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.match(man.cards?.[0]?.institution ?? "", /Nexstar/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      assert.ok(!JSON.stringify(man.cards).includes("apps.nlrb.gov/link/document.aspx"), "free cards have no NLRB PDF deep link");
      assert.ok(!JSON.stringify(man).includes("%PDF-"));
      assert.ok(!JSON.stringify(man).includes("This is a refusal-to-bargain case in which Nexstar"));

      const paid = await fetch(`${base}${NLRB_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "nlrb-board-decision-bodies");
      assert.match(paidBody.cards[0]?.institution ?? "", /Nexstar/i);
      assert.equal(paidBody.cards[0]?.id, nlrbDecisionsId);
      assert.ok(paidBody.cards[0]?.body.includes("This is a refusal-to-bargain case in which Nexstar"));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /apps\.nlrb\.gov\/link\/document\.aspx/);
      assert.equal(paidBody.records?.[0]?.type, "nlrb-decisions");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Nexstar/i);
    },
  );

  const flraDecisionsDir = mkdtempSync(join(tmpdir(), "flra-decisions-"));
  const flraDecisionsId = "74-flra-541";
  const flraDecisionsBody = [
    "Decisions of the Federal Labor Relations Authority",
    "74 FLRA No. 80",
    "UNITED STATES MARINE CORPS",
    "0-AR-5810",
    "ORDER DISMISSING EXCEPTIONS",
    "September 22, 2026",
    "Before the Authority: Colleen Duffy Kiko, Chairman",
    BODY_NEEDLE_USMC,
    ...Array.from({ length: 40 }, (_, i) => `Official FLRA Authority Decision paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(flraDecisionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "flra-authority-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-22T00:00:00.000Z",
      asOf: "2026-09-22",
      license: "17 USC 105",
      attribution: "Federal Labor Relations Authority. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.flra.gov/decisions/authority-decisions",
        pdfHost: "https://www.flra.gov/system/files/decisions/",
      },
      cards: [
        {
          id: flraDecisionsId,
          citation: "74 FLRA 541",
          caseNo: "0-AR-5810",
          documentId: "v74_80.pdf",
          kind: "Order Dismissing Exceptions",
          institution: "United States Marine Corps, Twentynine Palms, California",
          date: "2026-09-22",
          title: "74 FLRA 541",
          sourceUrl: "https://www.flra.gov/system/files/decisions/v74_80.pdf",
          body: flraDecisionsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FLRA_DECISIONS_DIR: flraDecisionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-flra-decisions-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FLRA_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /flra-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FLRA_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FLRA_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FLRA_DECISIONS_PATH}?id=${encodeURIComponent(flraDecisionsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /flra-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes(BODY_NEEDLE_USMC));
      assert.ok(!leak402.includes("/decisions/v74/"), "402 challenge has no HTML slip");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FLRA_DECISIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FLRA_DECISIONS_PATH)), "well-known lists /flra-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /flra-decisions"));
      assert.ok(llms.includes("FLRA"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FLRA_DECISIONS_PATH]);
      assert.ok(spec.paths[FLRA_DECISIONS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[FLRA_DECISIONS_PATH]);
      assert.ok(!bazaar.includes(BODY_NEEDLE_USMC));

      const unpaidSince = await fetch(`${base}${FLRA_DECISIONS_PATH}?since=2026-09-23`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FLRA_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "flra-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-09-22");
      assert.match(man.cards?.[0]?.institution ?? "", /Marine Corps/i);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/system/files/decisions/"), "free manifest has no FLRA PDF deep link");
      assert.ok(!manJson.includes("/decisions/v74/"), "free manifest has no HTML slip");
      assert.ok(!manJson.includes("%PDF-"));
      assert.ok(!manJson.includes(BODY_NEEDLE_USMC));

      const paid = await fetch(`${base}${FLRA_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "flra-authority-decision-bodies");
      assert.equal(paidBody.asOf, "2026-09-22");
      assert.match(paidBody.cards[0]?.institution ?? "", /Marine Corps/i);
      assert.equal(paidBody.cards[0]?.id, flraDecisionsId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_USMC));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /flra\.gov\/system\/files\/decisions\/v74_80\.pdf/);
      assert.equal(paidBody.records?.[0]?.type, "flra-decisions");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Marine Corps/i);
    },
  );

  const ecabDecisionsDir = mkdtempSync(join(tmpdir(), "ecab-decisions-"));
  const ecabDecisionsId = "26-0528";
  const ecabDecisionsBody = [
    "United States Department of Labor",
    "Employees' Compensation Appeals Board",
    "C.P., Appellant",
    "and",
    "U.S. POSTAL SERVICE, GERMANTOWN POST OFFICE, Philadelphia, PA, Employer",
    "Docket No. 26-0528",
    "Issued: August 27, 2026",
    "DECISION AND ORDER",
    "Before: PATRICIA H. FITZGERALD, Deputy Chief Judge",
    "JURISDICTION",
    "Pursuant to the Federal Employees' Compensation Act (FECA) and 20 C.F.R. §§ 501.2(c) and 501.3, the Board has jurisdiction over the merits of this case.",
    BODY_NEEDLE_CP,
    ...Array.from({ length: 40 }, (_, i) => `Official ECAB Decision and Order paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(ecabDecisionsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ecab-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-22T00:00:00.000Z",
      asOf: "2026-08-27",
      license: "17 USC 105",
      attribution:
        "U.S. Department of Labor, Employees' Compensation Appeals Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.dol.gov/agencies/ecab/decisions",
        pdfHost: "https://www.dol.gov/sites/dolgov/files/ecab/decisions/",
      },
      cards: [
        {
          id: ecabDecisionsId,
          citation: "Docket No. 26-0528",
          docket: "26-0528",
          caseNo: "26-0528",
          documentId: "26-0528.pdf",
          kind: "Decision and Order",
          institution: "C.P. and U.S. POSTAL SERVICE, GERMANTOWN POST OFFICE, Philadelphia, PA",
          date: "2026-08-27",
          title: "Docket No. 26-0528",
          sourceUrl: "https://www.dol.gov/sites/dolgov/files/ecab/decisions/2026/AUG/26-0528.pdf",
          body: ecabDecisionsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      ECAB_DECISIONS_DIR: ecabDecisionsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ecab-decisions-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${ECAB_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ecab-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, ECAB_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, ECAB_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${ECAB_DECISIONS_PATH}?id=${encodeURIComponent(ecabDecisionsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ecab-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes(BODY_NEEDLE_CP));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === ECAB_DECISIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(ECAB_DECISIONS_PATH)), "well-known lists /ecab-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ecab-decisions"));
      assert.ok(llms.includes("ECAB"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[ECAB_DECISIONS_PATH]);
      assert.ok(spec.paths[ECAB_DECISIONS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[ECAB_DECISIONS_PATH]);
      assert.ok(!bazaar.includes(BODY_NEEDLE_CP));

      const unpaidSince = await fetch(`${base}${ECAB_DECISIONS_PATH}?since=2026-08-28`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${ECAB_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ecab-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string; docket?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-27");
      assert.match(man.cards?.[0]?.institution ?? "", /POSTAL SERVICE/i);
      assert.equal(man.cards?.[0]?.docket, "26-0528");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/sites/dolgov/files/ecab/"), "free manifest has no ECAB PDF deep link");
      assert.ok(!manJson.includes("%PDF-"));
      assert.ok(!manJson.includes(BODY_NEEDLE_CP));

      const paid = await fetch(`${base}${ECAB_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "ecab-decision-bodies");
      assert.equal(paidBody.asOf, "2026-08-27");
      assert.match(paidBody.cards[0]?.institution ?? "", /POSTAL SERVICE/i);
      assert.equal(paidBody.cards[0]?.id, ecabDecisionsId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_CP));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /dol\.gov\/sites\/dolgov\/files\/ecab\/decisions\/2026\/AUG\/26-0528\.pdf/);
      assert.equal(paidBody.records?.[0]?.type, "ecab-decisions");
      assert.match(paidBody.records?.[0]?.firm ?? "", /POSTAL SERVICE/i);
    },
  );

  const fccEbOrdersDir = mkdtempSync(join(tmpdir(), "fcc-eb-orders-"));
  const fccEbOrdersId = "DA-26-1006";
  const fccEbOrdersBody = [
    "Federal Communications Commission",
    "DA 26-1006",
    "Before the Federal Communications Commission",
    "In the Matter of Vazquez Broadcasting Corporation",
    "Licensee of AM Station WSDS",
    "Salem Township, Michigan",
    "File No.: EB-FIELDNER-24-00037648",
    "NOTICE OF VIOLATION",
    "Released: September 18, 2026",
    "By the Regional Director, Region One, Enforcement Bureau:",
    BODY_NEEDLE_VZ,
    ...Array.from({ length: 40 }, (_, i) => `Official FCC Enforcement Bureau order paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(fccEbOrdersDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fcc-eb-order-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-22T00:00:00.000Z",
      asOf: "2026-09-18",
      license: "17 USC 105",
      attribution:
        "Federal Communications Commission, Enforcement Bureau. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.fcc.gov/edocs/daily-digest",
        pdfHost: "https://docs.fcc.gov/public/attachments/",
      },
      cards: [
        {
          id: fccEbOrdersId,
          citation: "DA 26-1006",
          docket: "EB-FIELDNER-24-00037648",
          caseNo: "EB-FIELDNER-24-00037648",
          documentId: "DA-26-1006A1.pdf",
          kind: "Notice of Violation",
          institution: "Vazquez Broadcasting Corporation, licensee of AM Station WSDS, Salem Township, Michigan",
          date: "2026-09-18",
          title: "DA 26-1006",
          sourceUrl: "https://docs.fcc.gov/public/attachments/DA-26-1006A1.pdf",
          body: fccEbOrdersBody,
        },
      ],
    }),
  );

  await withServer(
    {
      FCC_EB_ORDERS_DIR: fccEbOrdersDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-fcc-eb-orders-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FCC_EB_ORDERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /fcc-eb-orders must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, FCC_EB_ORDERS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FCC_EB_ORDERS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${FCC_EB_ORDERS_PATH}?id=${encodeURIComponent(fccEbOrdersId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /fcc-eb-orders?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes(BODY_NEEDLE_VZ));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FCC_EB_ORDERS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FCC_EB_ORDERS_PATH)), "well-known lists /fcc-eb-orders");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /fcc-eb-orders"));
      assert.ok(llms.includes("Enforcement Bureau"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FCC_EB_ORDERS_PATH]);
      assert.ok(spec.paths[FCC_EB_ORDERS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[FCC_EB_ORDERS_PATH]);
      assert.ok(!bazaar.includes(BODY_NEEDLE_VZ));

      const unpaidSince = await fetch(`${base}${FCC_EB_ORDERS_PATH}?since=2026-09-19`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${FCC_EB_ORDERS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "fcc-eb-orders free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string; docket?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-09-18");
      assert.match(man.cards?.[0]?.institution ?? "", /Vazquez Broadcasting/i);
      assert.equal(man.cards?.[0]?.docket, "EB-FIELDNER-24-00037648");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("docs.fcc.gov"), "free manifest has no FCC PDF deep link");
      assert.ok(!manJson.includes("%PDF-"));
      assert.ok(!manJson.includes(BODY_NEEDLE_VZ));

      const paid = await fetch(`${base}${FCC_EB_ORDERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "fcc-eb-order-bodies");
      assert.equal(paidBody.asOf, "2026-09-18");
      assert.match(paidBody.cards[0]?.institution ?? "", /Vazquez Broadcasting/i);
      assert.equal(paidBody.cards[0]?.id, fccEbOrdersId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_VZ));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /docs\.fcc\.gov\/public\/attachments\/DA-26-1006A1\.pdf/);
      assert.equal(paidBody.records?.[0]?.type, "fcc-eb-orders");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Vazquez Broadcasting/i);
    },
  );

  const nmbDeterminationsDir = mkdtempSync(join(tmpdir(), "nmb-determinations-"));
  const nmbDeterminationsId = "53-nmb-no-34";
  const nmbDeterminationsBody = [
    "NATIONAL MEDIATION BOARD",
    "53 NMB No. 34",
    "CASE NO. R-7687",
    "CERTIFICATION",
    "September 17, 2026",
    "California Northern Railroad Company",
    "Signal Department Employees",
    "Railway Labor Act",
    "Section 2, Ninth",
    BODY_NEEDLE_R7687,
    ...Array.from({ length: 40 }, (_, i) => `Official NMB representation determination paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(nmbDeterminationsDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "nmb-determination-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-22T00:00:00.000Z",
      asOf: "2026-09-17",
      license: "17 USC 105",
      attribution: "National Mediation Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://nmb.gov/NMB_Application/index.php/agency-determinations/",
        pdfHost: "https://nmb.gov/NMB_Application/wp-content/uploads/",
      },
      cards: [
        {
          id: nmbDeterminationsId,
          citation: "53 NMB No. 34",
          docket: "R-7687",
          caseNo: "R-7687",
          documentId: "Certification-R-7687.pdf",
          kind: "Certification",
          institution: "California Northern Railroad Company; BRS; Signal Department Employees",
          date: "2026-09-17",
          title: "53 NMB No. 34",
          sourceUrl: "https://nmb.gov/NMB_Application/wp-content/uploads/2026/09/Certification-R-7687.pdf",
          body: nmbDeterminationsBody,
        },
      ],
    }),
  );

  await withServer(
    {
      NMB_DETERMINATIONS_DIR: nmbDeterminationsDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-nmb-determinations-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${NMB_DETERMINATIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /nmb-determinations must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, NMB_DETERMINATIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, NMB_DETERMINATIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${NMB_DETERMINATIONS_PATH}?id=${encodeURIComponent(nmbDeterminationsId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /nmb-determinations?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes(BODY_NEEDLE_R7687));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === NMB_DETERMINATIONS_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(NMB_DETERMINATIONS_PATH)), "well-known lists /nmb-determinations");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /nmb-determinations"));
      assert.ok(llms.includes("Railway Labor Act"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[NMB_DETERMINATIONS_PATH]);
      assert.ok(spec.paths[NMB_DETERMINATIONS_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[NMB_DETERMINATIONS_PATH]);
      assert.ok(!bazaar.includes(BODY_NEEDLE_R7687));

      const unpaidSince = await fetch(`${base}${NMB_DETERMINATIONS_PATH}?since=2026-09-18`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${NMB_DETERMINATIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "nmb-determinations free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string; caseNo?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-09-17");
      assert.match(man.cards?.[0]?.institution ?? "", /California Northern Railroad Company/);
      assert.equal(man.cards?.[0]?.caseNo, "R-7687");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("wp-content/uploads"), "free manifest has no nmb.gov PDF deep link");
      assert.ok(!manJson.includes("%PDF-"));
      assert.ok(!manJson.includes(BODY_NEEDLE_R7687));

      const paid = await fetch(`${base}${NMB_DETERMINATIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "nmb-determination-bodies");
      assert.equal(paidBody.asOf, "2026-09-17");
      assert.match(paidBody.cards[0]?.institution ?? "", /California Northern Railroad Company/);
      assert.equal(paidBody.cards[0]?.id, nmbDeterminationsId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_R7687));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /nmb\.gov\/NMB_Application\/wp-content\/uploads\/2026\/09\/Certification-R-7687\.pdf/);
      assert.equal(paidBody.records?.[0]?.type, "nmb-determinations");
      assert.match(paidBody.records?.[0]?.firm ?? "", /California Northern Railroad Company/);
    },
  );


  const eeocAppellateDir = mkdtempSync(join(tmpdir(), "eeoc-appellate-"));
  const eeocAppellateId = "request-2026002858";
  const eeocAppellateBody = [
    "U.S. EQUAL EMPLOYMENT OPPORTUNITY COMMISSION",
    "Office of Federal Sector",
    "Lenard T, Complainant,",
    "Request No. 2026002858",
    "DECISION ON REQUEST FOR RECONSIDERATION",
    "29 C.F.R. § 1614.405(c)",
    BODY_NEEDLE_2858,
    ...Array.from({ length: 40 }, (_, i) => `Official EEOC OFS appellate paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(eeocAppellateDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "eeoc-appellate-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-23T00:00:00.000Z",
      asOf: "2026-08-24",
      license: "17 USC 105",
      attribution: "U.S. Equal Employment Opportunity Commission, Office of Federal Sector. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.eeoc.gov/federal-sector/appellate-decisions",
        pdfHost: "https://www.eeoc.gov/sites/default/files/",
      },
      cards: [
        {
          id: eeocAppellateId,
          citation: "Request No. 2026002858",
          docket: "2026002858",
          caseNo: "2025001848",
          documentId: "2026002858. DEC.pdf",
          kind: "Request for Reconsideration",
          institution: "Lenard T; Department of Transportation; Federal Aviation Administration",
          date: "2026-08-24",
          title: "Request No. 2026002858",
          sourceUrl: "https://www.eeoc.gov/sites/default/files/decisions/2026_09_08/2026002858.%20DEC.pdf",
          body: eeocAppellateBody,
        },
      ],
    }),
  );

  await withServer(
    {
      EEOC_APPELLATE_DIR: eeocAppellateDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-eeoc-appellate-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${EEOC_APPELLATE_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /eeoc-appellate must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string; extra?: { pdf?: boolean; priceAtomic?: number } }[];
      };
      assert.equal(body402.resource, EEOC_APPELLATE_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, EEOC_APPELLATE_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      assert.equal(body402.accepts[0]?.extra?.pdf, undefined);
      assert.equal(body402.accepts[0]?.extra?.priceAtomic, Number(SINGLE_DOC_AMOUNT_ATOMIC));
      const unpaidId = await fetch(`${base}${EEOC_APPELLATE_PATH}?id=${encodeURIComponent(eeocAppellateId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /eeoc-appellate?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");

      const leak402 = JSON.stringify(body402);
      assert.ok(!leak402.includes("%PDF-"));
      assert.ok(!leak402.includes(BODY_NEEDLE_2858));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === EEOC_APPELLATE_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(EEOC_APPELLATE_PATH)), "well-known lists /eeoc-appellate");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /eeoc-appellate"));
      assert.ok(llms.includes("Office of Federal Sector"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[EEOC_APPELLATE_PATH]);
      assert.ok(spec.paths[EEOC_APPELLATE_MANIFEST_PATH]);
      const bazaar = JSON.stringify(spec.paths[EEOC_APPELLATE_PATH]);
      assert.ok(!bazaar.includes(BODY_NEEDLE_2858));

      const unpaidSince = await fetch(`${base}${EEOC_APPELLATE_PATH}?since=2026-08-25`);
      assert.equal(unpaidSince.status, 304, "empty ?since= delta is 304 unpaid");

      const manifest = await fetch(`${base}${EEOC_APPELLATE_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "eeoc-appellate free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { institution?: string; id?: string; body?: string; sourceUrl?: string; paidUrl?: string; docket?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-08-24");
      assert.match(man.cards?.[0]?.institution ?? "", /Lenard T/);
      assert.equal(man.cards?.[0]?.docket, "2026002858");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})), "free cards must not leak sourceUrl");
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("sites/default/files"), "free manifest has no eeoc.gov PDF deep link");
      assert.ok(!manJson.includes("%PDF-"));
      assert.ok(!manJson.includes(BODY_NEEDLE_2858));

      const paid = await fetch(`${base}${EEOC_APPELLATE_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      assert.match(paid.headers.get("content-type") ?? "", /application\/json/);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { institution: string; date: string; id: string; body: string; sourceUrl?: string }[];
        records?: { id: string; firm: string; type: string }[];
      };
      assert.equal(paidBody.product, "eeoc-appellate-bodies");
      assert.equal(paidBody.asOf, "2026-08-24");
      assert.match(paidBody.cards[0]?.institution ?? "", /Lenard T/);
      assert.equal(paidBody.cards[0]?.id, eeocAppellateId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_2858));
      assert.match(paidBody.cards[0]?.sourceUrl ?? "", /eeoc\.gov\/sites\/default\/files\/decisions\/2026_09_08\/2026002858\.%20DEC\.pdf/);
      assert.equal(paidBody.records?.[0]?.type, "eeoc-appellate");
      assert.match(paidBody.records?.[0]?.firm ?? "", /Lenard T/);
    },
  );

  const ttabDir = mkdtempSync(join(tmpdir(), "ttab-decisions-"));
  const ttabId = "92081421-can-45";
  const ttabBody = [
    "UNITED STATES PATENT AND TRADEMARK OFFICE",
    "Trademark Trial and Appeal Board",
    "Cancellation No. 92081421",
    "DERMALIZE",
    "Decision",
    BODY_NEEDLE_DERMALIZE,
    ...Array.from({ length: 40 }, (_, i) => `Official TTAB reading-room paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(ttabDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ttab-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-24T16:00:00.000Z",
      asOf: "2026-09-11",
      license: "17 USC 105",
      attribution: "United States Patent and Trademark Office, Trademark Trial and Appeal Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://ttab-reading-room.uspto.gov/ttab-efoia-api/decision/search",
        pdfHost: "https://ttab-reading-room.uspto.gov/cms/rest",
      },
      cards: [
        {
          id: ttabId,
          proceedingNumber: "92081421",
          proceedingType: "Cancellation",
          parties: "D-Lize srl v. Genex Enterprises LLC and Saniderm Medical, LLC",
          mark: "DERMALIZE",
          outcome: "Petition to Cancel Denied",
          precedential: false,
          grounds: [],
          issue: "14(3)",
          kind: "Final Decision",
          date: "2026-09-11",
          title: "Cancellation 92081421 DERMALIZE",
          institution: "D-Lize srl v. Genex Enterprises LLC and Saniderm Medical, LLC",
          documentId: "/legal-proceeding/92081421/decision/CAN_45.pdf",
          sourceUrl: "https://ttab-reading-room.uspto.gov/cms/rest/legal-proceeding/92081421/decision/CAN_45.pdf",
          body: ttabBody,
        },
      ],
    }),
  );

  await withServer(
    {
      TTAB_DECISIONS_DIR: ttabDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ttab-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${TTAB_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ttab-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, TTAB_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, TTAB_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${TTAB_DECISIONS_PATH}?id=${encodeURIComponent(ttabId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ttab-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_DERMALIZE));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === TTAB_DECISIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(TTAB_DECISIONS_PATH)), "well-known lists /ttab-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ttab-decisions"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[TTAB_DECISIONS_PATH]);
      assert.ok(spec.paths[TTAB_DECISIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/ttab-decisions/index"]);

      const manifest = await fetch(`${base}${TTAB_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ttab-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { parties?: string; mark?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-09-11");
      assert.match(man.cards?.[0]?.parties ?? "", /D-Lize/);
      assert.match(man.cards?.[0]?.mark ?? "", /DERMALIZE/);
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/cms/rest"));
      assert.ok(!manJson.includes(BODY_NEEDLE_DERMALIZE));

      const index = await fetch(`${base}/ttab-decisions/index`);
      assert.equal(index.status, 200, "/ttab-decisions/index is the free catalog");

      const paid = await fetch(`${base}${TTAB_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { parties: string; id: string; body: string }[];
        records?: { type: string; firm: string }[];
      };
      assert.equal(paidBody.product, "ttab-decision-bodies");
      assert.equal(paidBody.asOf, "2026-09-11");
      assert.equal(paidBody.cards[0]?.id, ttabId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_DERMALIZE));
      assert.equal(paidBody.records?.[0]?.type, "ttab-decisions");
    },
  );

  const iblaDir = mkdtempSync(join(tmpdir(), "ibla-decisions-"));
  const iblaId = "201-ibla-53";
  const iblaBody = [
    "MAVERICK SOLAR, LLC ET AL.",
    "IBLA 2021-0216 et al. Decided June 16, 2026",
    "Set aside and remanded.",
    "OPINION BY ADMINISTRATIVE JUDGE BALLENGER",
    BODY_NEEDLE_MAVERICK,
    "201 IBLA 53",
    ...Array.from({ length: 40 }, (_, i) => `Official IBLA precedential paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(iblaDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ibla-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-24T16:00:00.000Z",
      asOf: "2026-06-16",
      license: "17 USC 105",
      attribution: "U.S. Department of the Interior, Office of Hearings and Appeals, Interior Board of Land Appeals. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.oha.doi.gov/IBLA/Ibladecisions/",
        chrono: "https://www.doi.gov/oha/organization/ibla/Finding-IBLA-Decisions/Chronological-Index-of-Decisions",
        pdfHost: "https://www.oha.doi.gov/IBLA/Ibladecisions/",
      },
      cards: [
        {
          id: iblaId,
          citation: "201 IBLA 53",
          volume: 201,
          page: 53,
          docket: "IBLA 2021-0216 et al.",
          parties: "Maverick Solar, LLC et al.",
          disposition: "Set aside and remanded.",
          kind: "Precedential decision",
          institution: "Maverick Solar, LLC et al.",
          date: "2026-06-16",
          title: "201 IBLA 53 Maverick Solar, LLC et al.",
          sourceUrl: "https://www.oha.doi.gov/IBLA/Ibladecisions/201IBLA/201ibla53.pdf",
          body: iblaBody,
        },
      ],
    }),
  );

  await withServer(
    {
      IBLA_DECISIONS_DIR: iblaDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ibla-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${IBLA_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ibla-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, IBLA_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, IBLA_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${IBLA_DECISIONS_PATH}?id=${encodeURIComponent(iblaId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ibla-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_MAVERICK));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === IBLA_DECISIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(IBLA_DECISIONS_PATH)), "well-known lists /ibla-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ibla-decisions"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[IBLA_DECISIONS_PATH]);
      assert.ok(spec.paths[IBLA_DECISIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/ibla-decisions/index"]);

      const manifest = await fetch(`${base}${IBLA_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ibla-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { parties?: string; citation?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-06-16");
      assert.match(man.cards?.[0]?.parties ?? "", /Maverick Solar/);
      assert.equal(man.cards?.[0]?.citation, "201 IBLA 53");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("201ibla53.pdf"));
      assert.ok(!manJson.includes(BODY_NEEDLE_MAVERICK));

      const index = await fetch(`${base}/ibla-decisions/index`);
      assert.equal(index.status, 200, "/ibla-decisions/index is the free catalog");

      const paid = await fetch(`${base}${IBLA_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { parties: string; id: string; body: string }[];
        records?: { type: string; firm: string }[];
      };
      assert.equal(paidBody.product, "ibla-decision-bodies");
      assert.equal(paidBody.asOf, "2026-06-16");
      assert.equal(paidBody.cards[0]?.id, iblaId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_MAVERICK));
      assert.equal(paidBody.records?.[0]?.type, "ibla-decisions");
    },
  );

  const ccbDir = mkdtempSync(join(tmpdir(), "ccb-determinations-"));
  const ccbId = "24-ccb-0180";
  const ccbBody = [
    "Docket number: 24-CCB-0180",
    "September 22, 2026",
    "Ping Lau",
    "Roselinde Skievaski",
    "FINAL DETERMINATION",
    "Copyright Claims Board",
    BODY_NEEDLE_LAU,
    BODY_NEEDLE_LAU_OPINION,
    ...Array.from({ length: 40 }, (_, i) => `Official CCB Final Determination paragraph ${i + 1}.`),
  ].join("\n");
  writeFileSync(
    join(ccbDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ccb-determination-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-25T16:00:00.000Z",
      asOf: "2026-09-22",
      license: "17 USC 105",
      attribution:
        "United States Copyright Office, Copyright Claims Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://dockets.ccb.gov/search/documents",
        pdfHost: "https://dockets.ccb.gov/document/download/",
      },
      cards: [
        {
          id: ccbId,
          docket: "24-CCB-0180",
          documentId: "21779",
          parties: "Ping Lau; Roselinde Skievaski",
          caption: "Lau v. Skievaski",
          kind: "Final Determination",
          institution: "Ping Lau; Roselinde Skievaski",
          date: "2026-09-22",
          title: "24-CCB-0180 Final Determination",
          sourceUrl: "https://dockets.ccb.gov/document/download/21779",
          body: ccbBody,
        },
      ],
    }),
  );

  await withServer(
    {
      CCB_DETERMINATIONS_DIR: ccbDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ccb-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CCB_DETERMINATIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ccb-determinations must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, CCB_DETERMINATIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CCB_DETERMINATIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${CCB_DETERMINATIONS_PATH}?id=${encodeURIComponent(ccbId)}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ccb-determinations?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_LAU_OPINION));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CCB_DETERMINATIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CCB_DETERMINATIONS_PATH)), "well-known lists /ccb-determinations");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ccb-determinations"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CCB_DETERMINATIONS_PATH]);
      assert.ok(spec.paths[CCB_DETERMINATIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/ccb-determinations/index"]);

      const manifest = await fetch(`${base}${CCB_DETERMINATIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ccb-determinations free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { parties?: string; docket?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 1);
      assert.equal(man.asOf, "2026-09-22");
      assert.match(man.cards?.[0]?.parties ?? "", /Ping Lau/);
      assert.equal(man.cards?.[0]?.docket, "24-CCB-0180");
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("sourceUrl" in (man.cards?.[0] ?? {})));
      assert.ok(man.cards?.[0]?.paidUrl);
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/document/download/"));
      assert.ok(!manJson.includes(BODY_NEEDLE_LAU_OPINION));

      const index = await fetch(`${base}/ccb-determinations/index`);
      assert.equal(index.status, 200, "/ccb-determinations/index is the free catalog");

      const paid = await fetch(`${base}${CCB_DETERMINATIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { parties: string; id: string; body: string }[];
        records?: { type: string; firm: string }[];
      };
      assert.equal(paidBody.product, "ccb-determination-bodies");
      assert.equal(paidBody.asOf, "2026-09-22");
      assert.equal(paidBody.cards[0]?.id, ccbId);
      assert.ok(paidBody.cards[0]?.body.includes(BODY_NEEDLE_LAU_OPINION));
      assert.equal(paidBody.records?.[0]?.type, "ccb-determinations");
    },
  );

  const uscgDir = mkdtempSync(join(tmpdir(), "uscg-alj-decisions-"));
  const uscgPad = Array.from({ length: 30 }, (_, i) => `Official USCG ALJ order paragraph ${i + 1}.`).join(" ");
  const uscgCard = (
    id: string,
    date: string,
    kind: string,
    needle: string,
    extra: string,
  ) => ({
    id,
    docket: id,
    kind,
    findings: kind === "Consent Order" ? "Settled" : "Revoked",
    allegations: "Use of, or addiction to the use of dangerous drugs",
    date,
    title: `${id} ${kind}`,
    respondent: needle,
    institution: needle,
    sourceUrl: `https://www.uscg.mil/Portals/0/Headquarters/Administrative%20Law%20Judges/Decisions%20and%20Orders/2026/${id}.pdf`,
    body: `UNITED STATES COAST GUARD vs. ${needle}, Respondent. Docket Number ${id}. ${kind === "Consent Order" ? "CONSENT ORDER" : "DEFAULT ORDER"}. ${extra} ${uscgPad}`,
  });
  writeFileSync(
    join(uscgDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "uscg-alj-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-28T22:00:00.000Z",
      asOf: "2026-07-09",
      license: "17 USC 105",
      attribution:
        "United States Coast Guard, Office of the Chief Administrative Law Judge. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        listing: "https://www.uscg.mil/Resources/Administrative-Law-Judges/Decisions/ALJ-Decisions-2026/",
        pdfHost: "https://www.uscg.mil/Portals/0/Headquarters/Administrative Law Judges/Decisions and Orders/",
      },
      cards: [
        uscgCard("2026-0155", "2026-07-09", "Default Order", BODY_NEEDLE_TREVINO, BODY_NEEDLE_TREVINO_EA),
        uscgCard("2026-0152", "2026-07-01", "Default Order", BODY_NEEDLE_WOOTEN, "8332444"),
        uscgCard("2026-0157", "2026-06-01", "Consent Order", BODY_NEEDLE_SINGLETON, "8357522"),
      ],
    }),
  );

  await withServer(
    {
      USCG_ALJ_DECISIONS_DIR: uscgDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-uscg-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${USCG_ALJ_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /uscg-alj-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, USCG_ALJ_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, USCG_ALJ_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${USCG_ALJ_DECISIONS_PATH}?id=2026-0155`);
      assert.equal(unpaidId.status, 402, "unpaid GET /uscg-alj-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_TREVINO_EA));
      assert.ok(!JSON.stringify(body402).includes("Official USCG ALJ order paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === USCG_ALJ_DECISIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(USCG_ALJ_DECISIONS_PATH)), "well-known lists /uscg-alj-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /uscg-alj-decisions"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[USCG_ALJ_DECISIONS_PATH]);
      assert.ok(spec.paths[USCG_ALJ_DECISIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/uscg-alj-decisions/index"]);

      const manifest = await fetch(`${base}${USCG_ALJ_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "uscg-alj-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { docket?: string; kind?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 3);
      assert.equal(man.asOf, "2026-07-09");
      assert.ok(man.cards?.some((card) => card.docket === "2026-0155" && card.kind === "Default Order"));
      assert.ok(man.cards?.some((card) => card.docket === "2026-0152"));
      assert.ok(man.cards?.some((card) => card.docket === "2026-0157" && card.kind === "Consent Order"));
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/Portals/0/"));
      assert.ok(!manJson.includes(BODY_NEEDLE_TREVINO));
      assert.ok(!manJson.includes(BODY_NEEDLE_TREVINO_EA));

      const index = await fetch(`${base}/uscg-alj-decisions/index`);
      assert.equal(index.status, 200, "/uscg-alj-decisions/index is the free catalog");

      const paid = await fetch(`${base}${USCG_ALJ_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "uscg-alj-decision-bodies");
      assert.equal(paidBody.asOf, "2026-07-09");
      const paidIds = paidBody.cards.map((card) => card.id);
      assert.ok(paidIds.includes("2026-0155"));
      assert.ok(paidIds.includes("2026-0152"));
      assert.ok(paidIds.includes("2026-0157"));
      assert.ok(paidBody.cards.some((card) => card.body.includes(BODY_NEEDLE_TREVINO) && card.body.includes(BODY_NEEDLE_TREVINO_EA)));
      assert.ok(paidBody.cards.some((card) => card.body.includes(BODY_NEEDLE_WOOTEN)));
      assert.ok(paidBody.cards.some((card) => card.body.includes(BODY_NEEDLE_SINGLETON)));
      assert.equal(paidBody.records?.[0]?.type, "uscg-alj-decisions");

      const paidOne = await fetch(`${base}${USCG_ALJ_DECISIONS_PATH}?id=2026-0152`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as { cards: { id: string; body: string }[] };
      assert.equal(oneBody.cards.length, 1);
      assert.equal(oneBody.cards[0]?.id, "2026-0152");
      assert.ok(oneBody.cards[0]?.body.includes(BODY_NEEDLE_WOOTEN));
    },
  );

  const cbcaDir = mkdtempSync(join(tmpdir(), "cbca-decisions-"));
  const cbcaPad = Array.from({ length: 40 }, (_, i) => `Official CBCA slip paragraph ${i + 1}.`).join(" ");
  const cbcaCard = (
    id: string,
    docket: string,
    program: string,
    kind: string,
    date: string,
    institution: string,
    sourceUrl: string,
    needle: string,
  ) => ({
    id,
    docket,
    caseNo: docket,
    program,
    kind,
    date,
    judge: "Board",
    institution,
    title: `${docket} ${kind}`,
    sourceUrl,
    body: `CIVILIAN BOARD OF CONTRACT APPEALS. ${docket}. ${kind.toUpperCase()}. ${needle} ${cbcaPad}`,
  });
  writeFileSync(
    join(cbcaDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "cbca-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-23T22:00:00.000Z",
      asOf: "2026-09-23",
      license: "17 USC 105",
      attribution:
        "Civilian Board of Contract Appeals, U.S. General Services Administration. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        cda: "https://www.cbca.gov/decisions/cda-cases.html",
        fema: "https://www.cbca.gov/decisions/fema.html",
        relocation: "https://www.cbca.gov/decisions/relocation.html",
        travel: "https://www.cbca.gov/decisions/travel.html",
        pdfHost: "https://www.cbca.gov/files/decisions/",
      },
      cards: [
        cbcaCard(GILCHRIST_ID, "CBCA 8825", "cda", "Decision", "2026-09-23", "The Gilchrist Law Firm, P.A.", GILCHRIST_URL, BODY_NEEDLE_GILCHRIST),
        cbcaCard(ECG_ID, "CBCA 8875", "cda", "Dismissal", "2026-09-21", "ECG GSA 1, LLC", ECG_URL, BODY_NEEDLE_ECG),
        cbcaCard(CARE_ID, "CBCA 8974-FEMA", "fema", "Decision", "2026-09-21", "Care Plus Bergen", CARE_URL, BODY_NEEDLE_CARE),
        cbcaCard(BAY_ID, "CBCA 8350-FEMA", "fema", "Order", "2026-08-12", "Board of Trustees of Bay Medical Center", BAY_URL, BODY_NEEDLE_BAY),
      ],
    }),
  );

  await withServer(
    {
      CBCA_DECISIONS_DIR: cbcaDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cbca-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CBCA_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cbca-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, CBCA_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CBCA_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${CBCA_DECISIONS_PATH}?id=${GILCHRIST_ID}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /cbca-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      const emptySince = await fetch(`${base}${CBCA_DECISIONS_PATH}?since=2026-12-31`);
      assert.equal(emptySince.status, 304, "empty ?since= delta is 304 unpaid");
      const unpaidSince = await fetch(`${base}${CBCA_DECISIONS_PATH}?since=${BAY_ID}`);
      assert.equal(unpaidSince.status, 402, "unpaid GET /cbca-decisions?since= with newer slips must be 402");
      const since402 = (await unpaidSince.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(since402.accepts[0]?.maxAmountRequired, CBCA_DECISIONS_AMOUNT_ATOMIC, "since bag is $0.05");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_GILCHRIST));
      assert.ok(!JSON.stringify(body402).includes("Official CBCA slip paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CBCA_DECISIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CBCA_DECISIONS_PATH)), "well-known lists /cbca-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /cbca-decisions"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CBCA_DECISIONS_PATH]);
      assert.ok(spec.paths[CBCA_DECISIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/cbca-decisions/index"]);

      const manifest = await fetch(`${base}${CBCA_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cbca-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { id?: string; docket?: string; kind?: string; program?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 4);
      assert.equal(man.asOf, "2026-09-23");
      assert.ok(man.cards?.some((card) => card.id === GILCHRIST_ID && card.kind === "Decision" && card.program === "cda"));
      assert.ok(man.cards?.some((card) => card.id === ECG_ID && card.kind === "Dismissal"));
      assert.ok(man.cards?.some((card) => card.id === CARE_ID && card.program === "fema"));
      assert.ok(man.cards?.some((card) => card.id === BAY_ID && card.kind === "Order"));
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes("/files/decisions/"));
      assert.ok(!manJson.includes(BODY_NEEDLE_GILCHRIST));
      assert.ok(!manJson.includes(BODY_NEEDLE_ECG));
      assert.ok(!manJson.includes(BODY_NEEDLE_CARE));
      assert.ok(!manJson.includes(BODY_NEEDLE_BAY));

      const index = await fetch(`${base}/cbca-decisions/index`);
      assert.equal(index.status, 200, "/cbca-decisions/index is the free catalog");

      const paid = await fetch(`${base}${CBCA_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "cbca-decision-bodies");
      assert.equal(paidBody.asOf, "2026-09-23");
      const paidIds = paidBody.cards.map((card) => card.id);
      assert.ok(paidIds.includes(GILCHRIST_ID));
      assert.ok(paidIds.includes(ECG_ID));
      assert.ok(paidIds.includes(CARE_ID));
      assert.ok(paidIds.includes(BAY_ID));
      assert.ok(paidBody.cards.some((card) => card.body.includes(BODY_NEEDLE_GILCHRIST)));
      assert.equal(paidBody.records?.[0]?.type, "cbca-decisions");

      const paidOne = await fetch(`${base}${CBCA_DECISIONS_PATH}?id=${GILCHRIST_ID}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as { cards: { id: string; body: string }[] };
      assert.equal(oneBody.cards.length, 1);
      assert.equal(oneBody.cards[0]?.id, GILCHRIST_ID);
      assert.ok(oneBody.cards[0]?.body.includes(BODY_NEEDLE_GILCHRIST));
    },
  );

  const mspbDir = mkdtempSync(join(tmpdir(), "mspb-decisions-"));
  const mspbPad = Array.from({ length: 40 }, (_, i) => `Official MSPB slip paragraph ${i + 1}.`).join(" ");
  const mspbCard = (
    id: string,
    docket: string,
    kind: string,
    orderKind: string,
    date: string,
    institution: string,
    sourceUrl: string,
    needle: string,
    citation = "",
  ) => ({
    id,
    docket,
    caseNo: docket,
    kind,
    orderKind,
    date,
    citation,
    institution,
    agency: institution.split(", ").slice(1).join(", "),
    appellant: institution.split(",")[0],
    fileName: sourceUrl.split("/").pop(),
    title: `${docket} ${kind} ${orderKind}`,
    sourceUrl,
    body: `UNITED STATES OF AMERICA MERIT SYSTEMS PROTECTION BOARD. DOCKET NUMBER ${docket}. THIS FINAL ORDER IS NONPRECEDENTIAL. ${needle} ${mspbPad}`,
  });
  writeFileSync(
    join(mspbDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "mspb-decision-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-28T16:34:39.000Z",
      asOf: "2026-09-28",
      license: "17 USC 105",
      attribution: "Merit Systems Protection Board. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        nonprecedential:
          "https://mspbpublic.azurewebsites.net/decisions/nonprecedential/NonPrecedentialDecisions_Manifest-updmar2025.json",
        precedential:
          "https://mspbpublic.azurewebsites.net/decisions/precedential/PrecedentialDecisions_Manifest_updMar2025.json",
        pdfHost: "https://mspbpublic.azurewebsites.net/decisions/",
      },
      cards: [
        mspbCard(ISLER_ID, "DC-3443-25-2251-I-1", "nonprecedential", "Final Order", "2026-09-28", "Tanetta N. Isler, Consumer Product Safety Commission", ISLER_URL, BODY_NEEDLE_ISLER),
        mspbCard(WAIS_ID, "PH-0752-24-0241-I-1", "nonprecedential", "Final Order", "2026-09-17", "Lucianna Wais, Department of the Army", WAIS_URL, BODY_NEEDLE_WAIS),
        mspbCard(PHELPS_ID, "PH-3443-25-1805-I-1", "nonprecedential", "Final Order", "2026-09-17", "Juliann Phelps, General Services Administration", PHELPS_URL, BODY_NEEDLE_PHELPS),
        mspbCard(RIVERA_ID, "DA-0752-25-0110-I-1", "precedential", "Opinion and Order", "2026-09-01", "Arielle Rivera, Department of Justice", RIVERA_URL, BODY_NEEDLE_RIVERA, "2026 MSPB 8"),
      ],
    }),
  );

  await withServer(
    {
      MSPB_DECISIONS_DIR: mspbDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-mspb-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MSPB_DECISIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /mspb-decisions must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, MSPB_DECISIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MSPB_DECISIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${MSPB_DECISIONS_PATH}?id=${ISLER_ID}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /mspb-decisions?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      const emptySince = await fetch(`${base}${MSPB_DECISIONS_PATH}?since=2026-12-31`);
      assert.equal(emptySince.status, 304, "empty ?since= delta is 304 unpaid");
      const unpaidSince = await fetch(`${base}${MSPB_DECISIONS_PATH}?since=${RIVERA_ID}`);
      assert.equal(unpaidSince.status, 402, "unpaid GET /mspb-decisions?since= with newer slips must be 402");
      const since402 = (await unpaidSince.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(since402.accepts[0]?.maxAmountRequired, MSPB_DECISIONS_AMOUNT_ATOMIC, "since bag is $0.05");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_ISLER));
      assert.ok(!JSON.stringify(body402).includes("Official MSPB slip paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === MSPB_DECISIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(MSPB_DECISIONS_PATH)), "well-known lists /mspb-decisions");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /mspb-decisions"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[MSPB_DECISIONS_PATH]);
      assert.ok(spec.paths[MSPB_DECISIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/mspb-decisions/index"]);

      const manifest = await fetch(`${base}${MSPB_DECISIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "mspb-decisions free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { id?: string; docket?: string; kind?: string; orderKind?: string; citation?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 4);
      assert.equal(man.asOf, "2026-09-28");
      assert.ok(man.cards?.some((card) => card.id === ISLER_ID && card.kind === "nonprecedential"));
      assert.ok(man.cards?.some((card) => card.id === RIVERA_ID && card.kind === "precedential" && card.citation === "2026 MSPB 8"));
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes(".pdf"), "free manifest has no official PDF deep link");
      assert.ok(!manJson.includes("Isler_Tanetta"));
      assert.ok(!manJson.includes("4142556"));
      assert.ok(manJson.includes("NonPrecedentialDecisions_Manifest"), "free manifest names the official index");
      assert.ok(!manJson.includes(BODY_NEEDLE_ISLER));
      assert.ok(!manJson.includes(BODY_NEEDLE_WAIS));
      assert.ok(!manJson.includes(BODY_NEEDLE_PHELPS));
      assert.ok(!manJson.includes(BODY_NEEDLE_RIVERA));

      const kindSearch = await fetch(`${base}${MSPB_DECISIONS_MANIFEST_PATH}?kind=precedential`);
      assert.equal(kindSearch.status, 200);
      const kindBody = (await kindSearch.json()) as { cards?: { id?: string; kind?: string }[] };
      assert.ok(kindBody.cards?.some((card) => card.id === RIVERA_ID && card.kind === "precedential"));
      assert.ok(!kindBody.cards?.some((card) => card.kind === "nonprecedential"));

      const index = await fetch(`${base}/mspb-decisions/index`);
      assert.equal(index.status, 200, "/mspb-decisions/index is the free catalog");

      const paid = await fetch(`${base}${MSPB_DECISIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; kind?: string; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "mspb-decision-bodies");
      assert.equal(paidBody.asOf, "2026-09-28");
      const paidIds = paidBody.cards.map((card) => card.id);
      assert.ok(paidIds.includes(ISLER_ID));
      assert.ok(paidIds.includes(WAIS_ID));
      assert.ok(paidIds.includes(PHELPS_ID));
      assert.ok(paidIds.includes(RIVERA_ID));
      assert.ok(paidBody.cards.some((card) => card.kind === "nonprecedential" && card.body.includes(BODY_NEEDLE_ISLER)));
      assert.ok(paidBody.cards.some((card) => card.kind === "precedential" && card.body.includes(BODY_NEEDLE_RIVERA)));
      assert.equal(paidBody.records?.[0]?.type, "mspb-decisions");

      const paidOne = await fetch(`${base}${MSPB_DECISIONS_PATH}?id=${ISLER_ID}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as { cards: { id: string; body: string }[] };
      assert.equal(oneBody.cards.length, 1);
      assert.equal(oneBody.cards[0]?.id, ISLER_ID);
      assert.ok(oneBody.cards[0]?.body.includes(BODY_NEEDLE_ISLER));
    },
  );

  const fercDir = mkdtempSync(join(tmpdir(), "ferc-issuances-"));
  const fercPad = Array.from({ length: 40 }, (_, i) => `Official FERC issuance paragraph ${i + 1}.`).join(" ");
  const fercCard = (
    id: string,
    accession: string,
    docket: string,
    kind: string,
    orderKind: string,
    date: string,
    institution: string,
    sourceUrl: string,
    needle: string,
    citation = "",
    dockets: string[] = [docket],
  ) => ({
    id,
    accession,
    docket,
    dockets,
    caseNo: docket,
    kind,
    orderKind,
    date,
    citation,
    institution,
    library: kind === "commission" ? "Gas" : "Electric",
    title: `${docket} ${orderKind}${citation ? ` ${citation}` : ""}`,
    fileId: "3B64817D-4E72-CDED-9666-A0EA09600000",
    fileName: `${docket}.docx`,
    fileType: "DOCX",
    sourceUrl,
    body: `UNITED STATES OF AMERICA FEDERAL ENERGY REGULATORY COMMISSION. ORDER. INITIAL DECISION. ${needle} ${fercPad}`,
  });
  writeFileSync(
    join(fercDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "ferc-issuance-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-28T16:34:39.000Z",
      asOf: "2026-09-28",
      license: "17 USC 105",
      attribution: "Federal Energy Regulatory Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        search: "https://elibrary.ferc.gov/eLibrarywebapi/api/Search/AdvancedSearch",
        commission: "Order/Opinion / Commission Order/Opinion",
        alj: "ALJ Issuance / ALJ Initial Decision",
      },
      cards: [
        fercCard(SAGUARO_ID, "20260928-3137", "CP23-29-002", "commission", "Commission Order/Opinion", "2026-09-28", "Saguaro Connector Pipeline, L.L.C.", SAGUARO_URL, BODY_NEEDLE_SAGUARO, "196 FERC ¶ 61,241"),
        fercCard(EXXON_ID, "20260925-3063", "OR26-1-000", "commission", "Commission Order/Opinion", "2026-09-25", "ExxonMobil Oil Corporation v. LOCAP LLC", EXXON_URL, BODY_NEEDLE_EXXON, "196 FERC ¶ 61,236"),
        fercCard(VIRIDON_ID, "20260505-3058", "EL24-67-001", "alj", "ALJ Initial Decision", "2026-05-05", "Viridon New York Inc.", VIRIDON_URL, BODY_NEEDLE_VIRIDON, "195 FERC ¶ 63,017"),
        fercCard(CPUC_ID, "20251125-3026", "EL02-60-018", "alj", "ALJ Initial Decision", "2025-11-25", "Public Utilities Commission of the State of California et al.", CPUC_URL, BODY_NEEDLE_CPUC, "193 FERC ¶ 63,028", ["EL02-60-018", "EL02-62-017"]),
      ],
    }),
  );

  await withServer(
    {
      FERC_ISSUANCES_DIR: fercDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-ferc-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FERC_ISSUANCES_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /ferc-issuances must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, FERC_ISSUANCES_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FERC_ISSUANCES_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${FERC_ISSUANCES_PATH}?id=${SAGUARO_ID}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /ferc-issuances?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      const emptySince = await fetch(`${base}${FERC_ISSUANCES_PATH}?since=2026-12-31`);
      assert.equal(emptySince.status, 304, "empty ?since= delta is 304 unpaid");
      const unpaidSince = await fetch(`${base}${FERC_ISSUANCES_PATH}?since=${CPUC_ID}`);
      assert.equal(unpaidSince.status, 402, "unpaid GET /ferc-issuances?since= with newer slips must be 402");
      const since402 = (await unpaidSince.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(since402.accepts[0]?.maxAmountRequired, FERC_ISSUANCES_AMOUNT_ATOMIC, "since bag is $0.05");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_SAGUARO));
      assert.ok(!JSON.stringify(body402).includes("Official FERC issuance paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FERC_ISSUANCES_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(FERC_ISSUANCES_PATH)), "well-known lists /ferc-issuances");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /ferc-issuances"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[FERC_ISSUANCES_PATH]);
      assert.ok(spec.paths[FERC_ISSUANCES_MANIFEST_PATH]);
      assert.ok(spec.paths["/ferc-issuances/index"]);

      const manifest = await fetch(`${base}${FERC_ISSUANCES_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "ferc-issuances free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { id?: string; docket?: string; kind?: string; orderKind?: string; citation?: string; body?: string; sourceUrl?: string; paidUrl?: string; fileName?: string }[];
      };
      assert.equal(man.cardCount, 4);
      assert.equal(man.asOf, "2026-09-28");
      assert.ok(man.cards?.some((card) => card.id === SAGUARO_ID && card.kind === "commission"));
      assert.ok(man.cards?.some((card) => card.id === VIRIDON_ID && card.kind === "alj" && card.citation === "195 FERC ¶ 63,017"));
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes(".pdf"), "free manifest has no official PDF deep link");
      assert.ok(!manJson.includes("DownloadPDF"));
      assert.ok(manJson.includes("AdvancedSearch"), "free manifest names the official search");
      assert.ok(manJson.includes("Commission Order/Opinion"));
      assert.ok(!manJson.includes(BODY_NEEDLE_SAGUARO));
      assert.ok(!manJson.includes(BODY_NEEDLE_EXXON));
      assert.ok(!manJson.includes(BODY_NEEDLE_VIRIDON));
      assert.ok(!manJson.includes(BODY_NEEDLE_CPUC));

      const kindSearch = await fetch(`${base}${FERC_ISSUANCES_MANIFEST_PATH}?kind=alj`);
      assert.equal(kindSearch.status, 200);
      const kindBody = (await kindSearch.json()) as { cards?: { id?: string; kind?: string }[] };
      assert.ok(kindBody.cards?.some((card) => card.id === VIRIDON_ID && card.kind === "alj"));
      assert.ok(kindBody.cards?.some((card) => card.id === CPUC_ID));
      assert.ok(!kindBody.cards?.some((card) => card.kind === "commission"));

      const qSearch = await fetch(`${base}${FERC_ISSUANCES_MANIFEST_PATH}?q=EL02-62-017`);
      assert.equal(qSearch.status, 200);
      const qBody = (await qSearch.json()) as { cards?: { id?: string }[] };
      assert.ok(qBody.cards?.some((card) => card.id === CPUC_ID));

      const index = await fetch(`${base}/ferc-issuances/index`);
      assert.equal(index.status, 200, "/ferc-issuances/index is the free catalog");

      const paid = await fetch(`${base}${FERC_ISSUANCES_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; kind?: string; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "ferc-issuance-bodies");
      assert.equal(paidBody.asOf, "2026-09-28");
      const paidIds = paidBody.cards.map((card) => card.id);
      assert.ok(paidIds.includes(SAGUARO_ID));
      assert.ok(paidIds.includes(EXXON_ID));
      assert.ok(paidIds.includes(VIRIDON_ID));
      assert.ok(paidIds.includes(CPUC_ID));
      assert.ok(paidBody.cards.some((card) => card.kind === "commission" && card.body.includes(BODY_NEEDLE_SAGUARO)));
      assert.ok(paidBody.cards.some((card) => card.kind === "alj" && card.body.includes(BODY_NEEDLE_VIRIDON)));
      assert.equal(paidBody.records?.[0]?.type, "ferc-issuances");

      const paidOne = await fetch(`${base}${FERC_ISSUANCES_PATH}?id=${SAGUARO_ID}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as { cards: { id: string; body: string }[] };
      assert.equal(oneBody.cards.length, 1);
      assert.equal(oneBody.cards[0]?.id, SAGUARO_ID);
      assert.ok(oneBody.cards[0]?.body.includes(BODY_NEEDLE_SAGUARO));
    },
  );

  const cftcRepDir = mkdtempSync(join(tmpdir(), "cftc-reparations-"));
  const cftcRepPad = Array.from({ length: 40 }, (_, i) => `Official CFTC reparations paragraph ${i + 1}.`).join(" ");
  const cftcRepCard = (
    id: string,
    docket: string,
    kind: string,
    date: string,
    institution: string,
    needle: string,
  ) => ({
    id,
    docket,
    dockets: [docket],
    caseNo: docket,
    kind,
    orderKind: kind === "opinion" ? "Commission opinion" : "Reparations disposition",
    date,
    institution,
    title: institution,
    sourceUrl: `https://www.cftc.gov/sites/default/files/2026/09/${id}.pdf`,
    body: `COMMODITY FUTURES TRADING COMMISSION. CFTC Docket No. ${docket}. INITIAL DECISION. ${needle} ${cftcRepPad}`,
  });
  writeFileSync(
    join(cftcRepDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "cftc-reparations-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-29T18:31:26.000Z",
      asOf: "2026-09-29",
      license: "17 USC 105",
      attribution: "Commodity Futures Trading Commission. Work of the United States Government; 17 U.S.C. § 105.",
      sources: {
        dispositions: "https://www.cftc.gov/LawRegulation/Dispositions/index.htm",
        opinions: "https://www.cftc.gov/LawRegulation/OpinionsAdjudicatoryOrders/index.htm",
      },
      cards: [
        cftcRepCard(ASMAD_ID, "26-R021", "disposition", "2026-09-29", "Cristofer Arguedas Asmad v. Interactive Brokers, LLC", BODY_NEEDLE_ASMAD),
        cftcRepCard(SHAH_ID, "23-R001", "opinion", "2025-12-12", "Himanshu Shah v. GAIN Capital Group, LLC", BODY_NEEDLE_SHAH),
      ],
    }),
  );

  await withServer(
    {
      CFTC_REPARATIONS_DIR: cftcRepDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-cftc-reparations-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${CFTC_REPARATIONS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /cftc-reparations must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, CFTC_REPARATIONS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, CFTC_REPARATIONS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${CFTC_REPARATIONS_PATH}?id=${ASMAD_ID}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /cftc-reparations?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      const emptySince = await fetch(`${base}${CFTC_REPARATIONS_PATH}?since=2026-12-31`);
      assert.equal(emptySince.status, 304, "empty ?since= delta is 304 unpaid");
      const unpaidSince = await fetch(`${base}${CFTC_REPARATIONS_PATH}?since=${SHAH_ID}`);
      assert.equal(unpaidSince.status, 402, "unpaid GET /cftc-reparations?since= with newer slips must be 402");
      const since402 = (await unpaidSince.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(since402.accepts[0]?.maxAmountRequired, CFTC_REPARATIONS_AMOUNT_ATOMIC, "since bag is $0.05");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_ASMAD));
      assert.ok(!JSON.stringify(body402).includes("Official CFTC reparations paragraph"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === CFTC_REPARATIONS_PATH), true);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(CFTC_REPARATIONS_PATH)), "well-known lists /cftc-reparations");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /cftc-reparations"));
      assert.ok(llms.includes("GET /cftc-orders"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[CFTC_REPARATIONS_PATH]);
      assert.ok(spec.paths[CFTC_REPARATIONS_MANIFEST_PATH]);
      assert.ok(spec.paths["/cftc-reparations/index"]);

      const manifest = await fetch(`${base}${CFTC_REPARATIONS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "cftc-reparations free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { id?: string; docket?: string; kind?: string; title?: string; date?: string; body?: string; sourceUrl?: string; paidUrl?: string }[];
      };
      assert.equal(man.cardCount, 2);
      assert.equal(man.asOf, "2026-09-29");
      assert.ok(man.cards?.some((card) => card.id === ASMAD_ID && card.docket === "26-R021" && card.kind === "disposition" && card.date === "2026-09-29"));
      assert.ok(man.cards?.some((card) => card.id === SHAH_ID && card.kind === "opinion" && card.title?.includes("Shah")));
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes(".pdf"), "free manifest has no official PDF deep link");
      assert.ok(!manJson.includes(BODY_NEEDLE_ASMAD));
      assert.ok(!manJson.includes(BODY_NEEDLE_SHAH));
      assert.ok(manJson.includes("Dispositions/index.htm"));
      assert.ok(!manJson.includes("_format=json"));

      const kindSearch = await fetch(`${base}${CFTC_REPARATIONS_MANIFEST_PATH}?kind=opinion`);
      assert.equal(kindSearch.status, 200);
      const kindBody = (await kindSearch.json()) as { cards?: { id?: string; kind?: string }[] };
      assert.ok(kindBody.cards?.some((card) => card.id === SHAH_ID && card.kind === "opinion"));
      assert.ok(!kindBody.cards?.some((card) => card.kind === "disposition"));

      const qSearch = await fetch(`${base}${CFTC_REPARATIONS_MANIFEST_PATH}?q=26-R021`);
      assert.equal(qSearch.status, 200);
      const qBody = (await qSearch.json()) as { cards?: { id?: string }[] };
      assert.ok(qBody.cards?.some((card) => card.id === ASMAD_ID));

      const index = await fetch(`${base}/cftc-reparations/index`);
      assert.equal(index.status, 200, "/cftc-reparations/index is the free catalog");

      const paid = await fetch(`${base}${CFTC_REPARATIONS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; kind?: string; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "cftc-reparations-bodies");
      assert.equal(paidBody.asOf, "2026-09-29");
      assert.ok(paidBody.cards.some((card) => card.id === ASMAD_ID && card.kind === "disposition" && card.body.includes(BODY_NEEDLE_ASMAD)));
      assert.ok(paidBody.cards.some((card) => card.id === SHAH_ID && card.kind === "opinion" && card.body.includes(BODY_NEEDLE_SHAH)));
      assert.equal(paidBody.records?.[0]?.type, "cftc-reparations");

      const paidOne = await fetch(`${base}${CFTC_REPARATIONS_PATH}?id=${ASMAD_ID}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneRep = (await paidOne.json()) as { cards: { id: string; body: string }[] };
      assert.equal(oneRep.cards.length, 1);
      assert.equal(oneRep.cards[0]?.id, ASMAD_ID);
      assert.ok(oneRep.cards[0]?.body.includes(BODY_NEEDLE_ASMAD));
    },
  );

  const officialDir = dirname(fileURLToPath(import.meta.url));
  const pmaDir = mkdtempSync(join(tmpdir(), "pma-ssed-door-"));
  const cberDir = mkdtempSync(join(tmpdir(), "cber-reviews-door-"));
  const nioshDir = mkdtempSync(join(tmpdir(), "niosh-fffipp-door-"));
  const prevPma = process.env.PMA_SSED_DIR;
  const prevCber = process.env.CBER_REVIEWS_DIR;
  const prevNiosh = process.env.NIOSH_FFFIPP_DIR;
  process.env.PMA_SSED_DIR = pmaDir;
  process.env.CBER_REVIEWS_DIR = cberDir;
  process.env.NIOSH_FFFIPP_DIR = nioshDir;
  await collectPmaSsed({ htmlDir: join(officialDir, "../src/fixtures/pma-ssed"), limit: 12 });
  await collectCberReviews({ htmlDir: join(officialDir, "../src/fixtures/cber-reviews"), limit: 8 });
  await collectNioshFffipp({ htmlDir: join(officialDir, "../src/fixtures/niosh-fffipp"), limit: 8 });
  if (prevPma === undefined) delete process.env.PMA_SSED_DIR;
  else process.env.PMA_SSED_DIR = prevPma;
  if (prevCber === undefined) delete process.env.CBER_REVIEWS_DIR;
  else process.env.CBER_REVIEWS_DIR = prevCber;
  if (prevNiosh === undefined) delete process.env.NIOSH_FFFIPP_DIR;
  else process.env.NIOSH_FFFIPP_DIR = prevNiosh;

  await withServer(
    {
      PMA_SSED_DIR: pmaDir,
      CBER_REVIEWS_DIR: cberDir,
      NIOSH_FFFIPP_DIR: nioshDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-official-doors-"),
    },
    async (base) => {
      const doors = [
        {
          path: PMA_SSED_PATH,
          manifest: PMA_SSED_MANIFEST_PATH,
          amount: PMA_SSED_AMOUNT_ATOMIC,
          id: "P250015B",
          needle: BODY_NEEDLE_P250015B,
          qHit: "PerQseal",
          qMiss: "cdrh_docs",
        },
        {
          path: CBER_REVIEWS_PATH,
          manifest: CBER_REVIEWS_MANIFEST_PATH,
          amount: CBER_REVIEWS_AMOUNT_ATOMIC,
          id: "waskyra",
          needle: BODY_NEEDLE_WASKYRA,
          qHit: "WASKYRA",
          qMiss: "190281",
        },
        {
          path: NIOSH_FFFIPP_PATH,
          manifest: NIOSH_FFFIPP_MANIFEST_PATH,
          amount: NIOSH_FFFIPP_AMOUNT_ATOMIC,
          id: "F2024-04",
          needle: BODY_NEEDLE_F2024_04,
          qHit: "Kansas",
          qMiss: "face202404",
        },
      ];
      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      for (const door of doors) {
        const unpaid = await fetch(`${base}${door.path}`);
        assert.equal(unpaid.status, 402, `unpaid GET ${door.path} must be 402`);
        const body402 = (await unpaid.json()) as { accepts: { maxAmountRequired?: string }[] };
        assert.equal(body402.accepts[0]?.maxAmountRequired, door.amount, `${door.path} page is $0.05`);
        assert.ok(!JSON.stringify(body402).includes(door.needle), `${door.path} 402 does not leak the body needle`);
        const unpaidId = await fetch(`${base}${door.path}?id=${door.id}`);
        assert.equal(unpaidId.status, 402, `unpaid GET ${door.path}?id= must be 402`);
        const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
        assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, `${door.path} id is $0.02`);
        const manifest = await fetch(`${base}${door.manifest}`);
        assert.equal(manifest.status, 200, `${door.manifest} is free`);
        const man = (await manifest.json()) as { cards?: { body?: string; sourceUrl?: string; paidUrl?: string }[] };
        const manJson = JSON.stringify(man);
        assert.ok(!manJson.includes(door.needle));
        assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && card.paidUrl));
        const hit = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.qHit)}`);
        const hitBody = (await hit.json()) as { matchCount?: number };
        assert.ok(Number(hitBody.matchCount) >= 1, `${door.path} free ?q= hits a catalog field`);
        const miss = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.qMiss)}`);
        const missBody = (await miss.json()) as { matchCount?: number };
        assert.equal(missBody.matchCount, 0, `${door.path} free ?q= misses the source URL`);
        const bodyMiss = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.needle)}`);
        const bodyMissBody = (await bodyMiss.json()) as { matchCount?: number };
        assert.equal(bodyMissBody.matchCount, 0, `${door.path} free ?q= misses body text`);
        assert.ok(wk.resources.some((r) => r.includes(door.path)));
        assert.ok(llms.includes(`GET ${door.path}`));
        assert.ok(spec.paths[door.path]);
        assert.ok(spec.paths[door.manifest]);
        const paid = await fetch(`${base}${door.path}?id=${door.id}`, { headers: { "X-PAYMENT": "test" } });
        assert.equal(paid.status, 200);
        const paidBody = (await paid.json()) as { cards: { id: string; body: string }[] };
        assert.equal(paidBody.cards.length, 1);
        assert.equal(paidBody.cards[0]?.id, door.id);
        assert.ok(paidBody.cards[0]?.body.includes(door.needle));
      }
    },
  );

  const inklingPad = "Official public-domain report paragraph. ".repeat(40);
  const inklingDirs = {
    dhs: mkdtempSync(join(tmpdir(), "dhs-oig-reports-door-")),
    dot: mkdtempSync(join(tmpdir(), "dot-oig-reports-door-")),
    doj: mkdtempSync(join(tmpdir(), "doj-oig-reports-door-")),
    treasury: mkdtempSync(join(tmpdir(), "treasury-oig-reports-door-")),
    ntsb: mkdtempSync(join(tmpdir(), "ntsb-orders-door-")),
    doi: mkdtempSync(join(tmpdir(), "doi-oig-reports-door-")),
    dol: mkdtempSync(join(tmpdir(), "dol-oig-reports-door-")),
    doe: mkdtempSync(join(tmpdir(), "doe-oha-psh-door-")),
    osc: mkdtempSync(join(tmpdir(), "osc-disclosures-door-")),
    jtsb: mkdtempSync(join(tmpdir(), "jtsb-reports-door-")),
    usda: mkdtempSync(join(tmpdir(), "usda-oig-reports-door-")),
    nsia: mkdtempSync(join(tmpdir(), "nsia-reports-door-")),
    taic: mkdtempSync(join(tmpdir(), "taic-reports-door-")),
  };
  const writeInklingSnap = (dir: string, product: string, asOf: string, card: Record<string, unknown>) => {
    writeFileSync(join(dir, "snapshot.json"), JSON.stringify({
      ok: true,
      product,
      status: "ok",
      reason: null,
      fetchedAt: "2026-11-24T12:00:00.000Z",
      asOf,
      license: "17 USC 105",
      attribution: "United States Government",
      disclaimer: null,
      sources: { index: "https://www.usa.gov/", pdfHost: "https://www.usa.gov/" },
      cards: [card],
    }));
  };
  writeInklingSnap(inklingDirs.dhs, DHS_OIG_PRODUCT_ID, "2026-11-05", {
    id: "oig-27-03",
    reportNumber: "OIG-27-03",
    kind: null,
    date: "2026-11-05",
    title: "Failures in TSA's Vetting of Airport Workers Allowed Uncleared Individuals Access to Secure Areas - (REDACTED)",
    pageUrl: null,
    sourceUrl: "https://www.oig.dhs.gov/sites/default/files/assets/2026-11/OIG-27-03-Nov26-Redacted.pdf",
    firm: "DHS OIG",
    institution: "DHS OIG",
    body: `dhs-body-needle-apron\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.dot, DOT_OIG_PRODUCT_ID, "2026-11-27", {
    id: "dot-oig-47444",
    reportNumber: null,
    kind: null,
    date: "2026-11-27",
    title: "Summary Report on Significant Single Audit Findings Impacting DOT Programs for the 3-Month Period Ending September 30, 2026",
    pageUrl: "https://www.oig.dot.gov/library-item/47444",
    sourceUrl: "https://www.oig.dot.gov/sites/default/files/dot-hidden-pdf.pdf",
    firm: "DOT OIG",
    institution: "DOT OIG",
    body: `dot-body-needle-zeta\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.doj, DOJ_OIG_PRODUCT_ID, "2026-11-24", {
    id: "audit-federal-prison-industries-inc-annual-financial-statements-fiscal-year-2026",
    reportNumber: null,
    kind: "audit",
    date: "2026-11-24",
    title: "Audit of the Federal Prison Industries, Inc. Annual Financial Statements Fiscal Year 2026",
    pageUrl: "https://oig.justice.gov/reports/audit-federal-prison-industries-inc-annual-financial-statements-fiscal-year-2026",
    sourceUrl: "https://oig.justice.gov/sites/default/files/doj-hidden-audit.pdf",
    firm: "DOJ OIG",
    institution: "DOJ OIG",
    body: `doj-body-needle-fpi\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.treasury, TREASURY_OIG_PRODUCT_ID, "2026-11-20", {
    id: "oig-27-031",
    reportNumber: "OIG-27-031",
    kind: null,
    date: "2026-11-20",
    title: "OIG-27-031 FINANCIAL MANAGEMENT: Audit of the Department of the Treasury’s Schedules of United States Gold Reserves Held by Federal Reserve Banks as of September 30, 2026 and 2025",
    pageUrl: null,
    sourceUrl: "https://oig.treasury.gov/sites/default/files/100/OIG-27-031%20locked.pdf",
    firm: "Treasury OIG",
    institution: "FRB",
    agency: "FRB",
    body: `treasury-body-needle-bullion\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.ntsb, NTSB_ORDERS_PRODUCT_ID, "2026-10-23", {
    id: "ea-6036",
    reportNumber: "EA-6036",
    kind: "aviation",
    date: "2026-10-23",
    title: "NTSB Order No. EA-6036",
    pageUrl: null,
    sourceUrl: "https://www.ntsb.gov/legal/alj/OnODocuments/Aviation/6036.pdf",
    firm: "NTSB",
    institution: "NTSB",
    body: `ntsb-body-needle-appeal\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.doi, DOI_OIG_REPORTS_PRODUCT_ID, "2026-09-29", {
    id: "doi-2024-cgd-039",
    reportNumber: '2024-CGD-039',
    kind: 'audit',
    date: "2026-09-29",
    title: 'Wildlife and Sport Fish Restoration Program — Rhode Island',
    pageUrl: null,
    sourceUrl: 'https://www.doioig.gov/sites/default/files/2021-migration/Final-Audit-Report_WSFR-Rhode-Island_Public.pdf',
    firm: 'DOI OIG',
    institution: 'DOI OIG',
    body: `doi-body-needle-wsfr\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.dol, DOL_OIG_REPORTS_PRODUCT_ID, "2026-11-24", {
    id: "dol-22-26-008-13-001",
    reportNumber: '22-26-008-13-001',
    kind: null,
    date: "2026-11-24",
    title: 'DOL OIG audit report 22-26-008-13-001',
    pageUrl: null,
    sourceUrl: 'https://www.oig.dol.gov/public/reports/oa/2025/22-26-008-13-001.pdf',
    firm: 'DOL OIG',
    institution: 'DOL OIG',
    body: `dol-body-needle-audit\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.doe, DOE_OHA_PSH_PRODUCT_ID, "2026-11-25", {
    id: "psh-26-0164",
    reportNumber: 'PSH-26-0164',
    kind: null,
    date: "2026-11-25",
    title: 'Personnel Security Hearing PSH-26-0164',
    pageUrl: null,
    sourceUrl: 'https://www.energy.gov/sites/default/files/2026-11/PSH-26-0164.pdf',
    firm: 'DOE OHA',
    institution: 'DOE OHA',
    body: `doe-body-needle-psh\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.osc, OSC_DISCLOSURES_PRODUCT_ID, "2026-11-02", {
    id: "di-25-001246",
    reportNumber: 'DI-25-001246',
    kind: null,
    date: "2026-11-02",
    title: 'OSC disclosure case DI-25-001246',
    pageUrl: null,
    sourceUrl: 'https://osc.gov/~assets/agency-report-di-25-001246.pdf',
    firm: 'OSC',
    institution: 'OSC',
    body: `osc-body-needle-di\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.jtsb, JTSB_REPORTS_PRODUCT_ID, "2026-08-27", {
    id: "jtsb-aa2026-8-1",
    reportNumber: null,
    kind: 'aviation',
    date: "2026-08-27",
    title: 'JTSB aircraft accident report',
    pageUrl: null,
    sourceUrl: 'https://jtsb.mlit.go.jp/eng/rep-acci/example.pdf',
    firm: 'JTSB',
    institution: 'JTSB',
    body: `jtsb-body-needle-air\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.usda, USDA_OIG_REPORTS_PRODUCT_ID, "2026-11-24", {
    id: "usda-oig-placeholder",
    reportNumber: null,
    kind: 'audit',
    date: "2026-11-24",
    title: 'USDA OIG audit report',
    pageUrl: null,
    sourceUrl: 'https://www.oig.usda.gov/sites/default/files/usda-hidden.pdf',
    firm: 'USDA OIG',
    institution: 'USDA OIG',
    body: `usda-body-needle-oig\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.nsia, NSIA_REPORTS_PRODUCT_ID, "2026-03-19", {
    id: "nsia-av-2026-08",
    reportNumber: "2026/08",
    kind: "aviation",
    date: "2026-03-19",
    title: "Textron Aviation Inc.172S LN-AZE Skien airport, Geiteryggen, Norway",
    pageUrl: "https://www.nsia.no/Aviation/Aviation/Published-reports/2026-08",
    sourceUrl: "https://www.nsia.no/Aviation/Aviation/Published-reports/2026-08?pid=SHT-Report-ReportFile&attach=1",
    firm: "NSIA",
    institution: "NSIA",
    body: `nsia-body-needle-lnaze\n${inklingPad}`,
  });
  writeInklingSnap(inklingDirs.taic, TAIC_REPORTS_PRODUCT_ID, "2025-10-15", {
    id: "ro-2025-108",
    reportNumber: "RO-2025-108",
    kind: "rail",
    date: "2025-10-15",
    title: "Freight train 234 Collision with heavy vehicle Elizabeth Street, Waikanae 15 October 2025",
    pageUrl: "https://www.taic.org.nz/inquiry/ro-2025-108",
    sourceUrl: "https://www.taic.org.nz/sites/default/files/reports/2026-11/RO-2025-108%20Final%20Report.pdf",
    firm: "TAIC",
    institution: "TAIC",
    body: `taic-body-needle-rail\n${inklingPad}`,
  });
  await withServer(
    {
      DHS_OIG_REPORTS_DIR: inklingDirs.dhs,
      DOT_OIG_REPORTS_DIR: inklingDirs.dot,
      DOJ_OIG_REPORTS_DIR: inklingDirs.doj,
      TREASURY_OIG_REPORTS_DIR: inklingDirs.treasury,
      NTSB_ORDERS_DIR: inklingDirs.ntsb,
      DOI_OIG_REPORTS_DIR: inklingDirs.doi,
      DOL_OIG_REPORTS_DIR: inklingDirs.dol,
      DOE_OHA_PSH_DIR: inklingDirs.doe,
      OSC_DISCLOSURES_DIR: inklingDirs.osc,
      JTSB_REPORTS_DIR: inklingDirs.jtsb,
      USDA_OIG_REPORTS_DIR: inklingDirs.usda,
      NSIA_REPORTS_DIR: inklingDirs.nsia,
      TAIC_REPORTS_DIR: inklingDirs.taic,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-inkling-doors-"),
    },
    async (base) => {
      const doors = [
        { path: DHS_OIG_REPORTS_PATH, manifest: DHS_OIG_REPORTS_MANIFEST_PATH, amount: DHS_OIG_REPORTS_AMOUNT_ATOMIC, id: "oig-27-03", needle: "dhs-body-needle-apron", qHit: "Vetting", qMiss: "Nov26-Redacted" },
        { path: DOT_OIG_REPORTS_PATH, manifest: DOT_OIG_REPORTS_MANIFEST_PATH, amount: DOT_OIG_REPORTS_AMOUNT_ATOMIC, id: "dot-oig-47444", needle: "dot-body-needle-zeta", qHit: "Single Audit", qMiss: "dot-hidden-pdf" },
        { path: DOJ_OIG_REPORTS_PATH, manifest: DOJ_OIG_REPORTS_MANIFEST_PATH, amount: DOJ_OIG_REPORTS_AMOUNT_ATOMIC, id: "audit-federal-prison-industries-inc-annual-financial-statements-fiscal-year-2026", needle: "doj-body-needle-fpi", qHit: "Federal Prison Industries", qMiss: "doj-hidden-audit" },
        { path: TREASURY_OIG_REPORTS_PATH, manifest: TREASURY_OIG_REPORTS_MANIFEST_PATH, amount: TREASURY_OIG_REPORTS_AMOUNT_ATOMIC, id: "oig-27-031", needle: "treasury-body-needle-bullion", qHit: "Gold Reserves", qMiss: "locked.pdf" },
        { path: NTSB_ORDERS_PATH, manifest: NTSB_ORDERS_MANIFEST_PATH, amount: NTSB_ORDERS_AMOUNT_ATOMIC, id: "ea-6036", needle: "ntsb-body-needle-appeal", qHit: "EA-6036", qMiss: "OnODocuments" },
        { path: DOI_OIG_REPORTS_PATH, manifest: DOI_OIG_REPORTS_MANIFEST_PATH, amount: DOI_OIG_REPORTS_AMOUNT_ATOMIC, id: "doi-2024-cgd-039", needle: "doi-body-needle-wsfr", qHit: 'Rhode', qMiss: 'Public.pdf' },
        { path: DOL_OIG_REPORTS_PATH, manifest: DOL_OIG_REPORTS_MANIFEST_PATH, amount: DOL_OIG_REPORTS_AMOUNT_ATOMIC, id: "dol-22-26-008-13-001", needle: "dol-body-needle-audit", qHit: '22-26-008', qMiss: 'public/reports' },
        { path: DOE_OHA_PSH_PATH, manifest: DOE_OHA_PSH_MANIFEST_PATH, amount: DOE_OHA_PSH_AMOUNT_ATOMIC, id: "psh-26-0164", needle: "doe-body-needle-psh", qHit: 'PSH-26-0164', qMiss: 'sites/default' },
        { path: OSC_DISCLOSURES_PATH, manifest: OSC_DISCLOSURES_MANIFEST_PATH, amount: OSC_DISCLOSURES_AMOUNT_ATOMIC, id: "di-25-001246", needle: "osc-body-needle-di", qHit: '001246', qMiss: '~assets' },
        { path: JTSB_REPORTS_PATH, manifest: JTSB_REPORTS_MANIFEST_PATH, amount: JTSB_REPORTS_AMOUNT_ATOMIC, id: "jtsb-aa2026-8-1", needle: "jtsb-body-needle-air", qHit: 'aircraft', qMiss: 'eng/rep-acci' },
        { path: USDA_OIG_REPORTS_PATH, manifest: USDA_OIG_REPORTS_MANIFEST_PATH, amount: USDA_OIG_REPORTS_AMOUNT_ATOMIC, id: "usda-oig-placeholder", needle: "usda-body-needle-oig", qHit: 'OIG', qMiss: 'sites/default' },
        { path: NSIA_REPORTS_PATH, manifest: NSIA_REPORTS_MANIFEST_PATH, amount: NSIA_REPORTS_AMOUNT_ATOMIC, id: "nsia-av-2026-08", needle: "nsia-body-needle-lnaze", qHit: 'Geiteryggen', qMiss: 'attach=1' },
        { path: TAIC_REPORTS_PATH, manifest: TAIC_REPORTS_MANIFEST_PATH, amount: TAIC_REPORTS_AMOUNT_ATOMIC, id: "ro-2025-108", needle: "taic-body-needle-rail", qHit: 'Waikanae', qMiss: 'Final%20Report' },
      ];
      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length);
      assert.ok(llms.toLowerCase().includes(`${countWord(PUBLIC_BAZAAR_SKUS.length)} paid`));
      for (const door of doors) {
        const unpaid = await fetch(`${base}${door.path}`);
        assert.equal(unpaid.status, 402, `unpaid GET ${door.path} must be 402`);
        const body402 = (await unpaid.json()) as { accepts: { maxAmountRequired?: string; payTo?: string }[] };
        assert.equal(body402.accepts[0]?.maxAmountRequired, door.amount, `${door.path} page is $0.05`);
        assert.equal(body402.accepts[0]?.payTo, PAY_TO, `${door.path} uses the existing payTo`);
        assert.ok(!JSON.stringify(body402).includes(door.needle), `${door.path} 402 does not leak the body needle`);
        const unpaidId = await fetch(`${base}${door.path}?id=${encodeURIComponent(door.id)}`);
        assert.equal(unpaidId.status, 402, `unpaid GET ${door.path}?id= must be 402`);
        const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
        assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, `${door.path} id is $0.02`);
        const manifest = await fetch(`${base}${door.manifest}`);
        assert.equal(manifest.status, 200, `${door.manifest} is free`);
        const man = (await manifest.json()) as { cards?: { body?: string; sourceUrl?: string; pageUrl?: string; pdfUrl?: string; paidUrl?: string }[] };
        const manJson = JSON.stringify(man);
        assert.ok(!manJson.includes(door.needle));
        assert.ok(!manJson.includes(door.qMiss), `${door.path} free catalog hides the source URL token`);
        assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && !("pageUrl" in card) && !("pdfUrl" in card) && card.paidUrl));
        const hit = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.qHit)}`);
        const hitBody = (await hit.json()) as { matchCount?: number };
        assert.ok(Number(hitBody.matchCount) >= 1, `${door.path} free ?q= hits a catalog field`);
        const miss = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.qMiss)}`);
        const missBody = (await miss.json()) as { matchCount?: number };
        assert.equal(missBody.matchCount, 0, `${door.path} free ?q= misses the source URL`);
        const bodyMiss = await fetch(`${base}${door.manifest}?q=${encodeURIComponent(door.needle)}`);
        const bodyMissBody = (await bodyMiss.json()) as { matchCount?: number };
        assert.equal(bodyMissBody.matchCount, 0, `${door.path} free ?q= misses body text`);
        assert.ok(wk.resources.some((r) => r.endsWith(door.path)));
        assert.ok(llms.includes(`GET ${door.path}`));
        assert.ok(shop.products.some((p) => p.path === door.path));
        assert.ok(spec.paths[door.path]);
        assert.ok(spec.paths[door.manifest]);
        const paid = await fetch(`${base}${door.path}?id=${encodeURIComponent(door.id)}`, { headers: { "X-PAYMENT": "test" } });
        assert.equal(paid.status, 200, `paid GET ${door.path}?id=`);
        const paidBody = (await paid.json()) as { cards: { id: string; body: string; sourceUrl?: string }[] };
        assert.equal(paidBody.cards.length, 1);
        assert.equal(paidBody.cards[0]?.id, door.id);
        assert.ok(paidBody.cards[0]?.body.includes(door.needle));
        assert.ok(paidBody.cards[0]?.sourceUrl, "paid card keeps the official URL");
      }
    },
  );

  const mshaDir = mkdtempSync(join(tmpdir(), "msha-fatals-"));
  const mshaPad = Array.from({ length: 40 }, (_, i) => `Official MSHA final report paragraph ${i + 1}.`).join(" ");
  const mshaCard = (
    id: string,
    mine: string,
    operator: string,
    state: string,
    sector: string,
    accidentDate: string,
    reportDate: string,
    classification: string,
    page: string,
    needle: string,
    victimRole: string,
  ) => ({
    id,
    pageUrl: page,
    mine,
    operator,
    institution: operator,
    firm: operator,
    state,
    sector,
    accidentDate,
    reportDate,
    date: reportDate,
    classification,
    victimRole,
    rootCauses: [`Root cause sentence for ${mine}.`],
    enforcement: [{ action: "104(a) citation", standard: "30 CFR 75.220(a)(1)", citation: needle === BODY_NEEDLE_PANTHER ? needle : "", summary: "Enforcement summary." }],
    citations: needle === BODY_NEEDLE_PANTHER ? [needle] : ["104(a) citation"],
    mineId: "11-03182",
    title: `${mine} — ${classification}`,
    sourceUrl: page,
    pdfUrl: "",
    body: `REPORT OF INVESTIGATION ${id} MINE SAFETY AND HEALTH ADMINISTRATION ROOT CAUSE ANALYSIS. ${needle} ${mshaPad}`,
  });
  writeFileSync(
    join(mshaDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "msha-fatality-final-bodies",
      status: "ok",
      reason: null,
      fetchedAt: "2026-09-29T12:00:00.000Z",
      asOf: "2026-08-11",
      license: "17 USC 105",
      attribution: "Mine Safety and Health Administration. Work of the United States Government; 17 U.S.C. § 105.",
      sources: { search: "https://www.msha.gov/data-and-reports/fatality-reports/search" },
      cards: [
        mshaCard(DEER_RUN_ID, "Deer Run Mine", "Patton Mining LLC", "Illinois", "coal", "2026-03-05", "2026-08-11", "Machinery", DEER_RUN_PAGE, BODY_NEEDLE_DEER_RUN, "continuous mining machine operator"),
        mshaCard(PANTHER_EAGLE_ID, "Panther Eagle Mine", "Marfork Coal Company", "West Virginia", "coal", "2026-04-02", "2026-07-24", "Fall of Roof or Back", PANTHER_EAGLE_PAGE, BODY_NEEDLE_PANTHER, "shuttle car operator"),
        mshaCard(OHIO_COUNTY_ID, "Ohio County Mine", "Ohio County Coal Resources, Inc.", "West Virginia", "coal", "2026-04-03", "2026-06-30", "Powered Haulage", OHIO_COUNTY_PAGE, BODY_NEEDLE_OHIO, "section supervisor"),
      ],
    }),
  );

  await withServer(
    {
      MSHA_FATALS_DIR: mshaDir,
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-msha-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${MSHA_FATALS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /msha-fatals must be 402");
      const body402 = (await unpaid.json()) as {
        resource: string;
        accepts: { maxAmountRequired?: string; mimeType?: string }[];
      };
      assert.equal(body402.resource, MSHA_FATALS_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, MSHA_FATALS_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.mimeType, "application/json");
      const unpaidId = await fetch(`${base}${MSHA_FATALS_PATH}?id=${DEER_RUN_ID}`);
      assert.equal(unpaidId.status, 402, "unpaid GET /msha-fatals?id= must be 402");
      const id402 = (await unpaidId.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(id402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "id bag is $0.02");
      const emptySince = await fetch(`${base}${MSHA_FATALS_PATH}?since=2026-12-31`);
      assert.equal(emptySince.status, 304, "empty ?since= delta is 304 unpaid");
      const unpaidSince = await fetch(`${base}${MSHA_FATALS_PATH}?since=2026-07-01`);
      assert.equal(unpaidSince.status, 402, "unpaid GET /msha-fatals?since= with newer reports must be 402");
      const since402 = (await unpaidSince.json()) as { accepts: { maxAmountRequired?: string }[] };
      assert.equal(since402.accepts[0]?.maxAmountRequired, MSHA_FATALS_AMOUNT_ATOMIC, "since bag is $0.05");
      assert.ok(!JSON.stringify(body402).includes(BODY_NEEDLE_DEER_RUN));
      assert.ok(!JSON.stringify(body402).includes(".pdf"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === MSHA_FATALS_PATH), true);
      const fmshrcAt = shop.products.findIndex((p) => p.path === "/fmshrc-orders");
      const mshaAt = shop.products.findIndex((p) => p.path === MSHA_FATALS_PATH);
      assert.equal(mshaAt, fmshrcAt + 1, "/msha-fatals sits next to /fmshrc-orders");

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.ok(wk.resources.some((r) => r.includes(MSHA_FATALS_PATH)), "well-known lists /msha-fatals");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET /msha-fatals"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as { paths: Record<string, unknown> };
      assert.ok(spec.paths[MSHA_FATALS_PATH]);
      assert.ok(spec.paths[MSHA_FATALS_MANIFEST_PATH]);
      assert.ok(spec.paths["/msha-fatals/index"]);

      const manifest = await fetch(`${base}${MSHA_FATALS_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "msha-fatals free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        asOf?: string;
        cards?: { id?: string; mine?: string; sector?: string; body?: string; sourceUrl?: string; paidUrl?: string; rootCauses?: unknown; pdfUrl?: string }[];
      };
      assert.equal(man.cardCount, 3);
      assert.equal(man.asOf, "2026-08-11");
      assert.ok(man.cards?.every((card) => !("body" in card) && !("sourceUrl" in card) && !("rootCauses" in card) && card.paidUrl));
      const manJson = JSON.stringify(man);
      assert.ok(!manJson.includes(".pdf"), "free manifest has no PDF link");
      assert.ok(!manJson.includes(BODY_NEEDLE_DEER_RUN));
      assert.ok(!manJson.includes(BODY_NEEDLE_PANTHER));
      assert.ok(!manJson.includes(BODY_NEEDLE_OHIO));
      assert.ok(manJson.includes("https://www.msha.gov/data-and-reports/fatality-reports/search"));

      const sectorSearch = await fetch(`${base}${MSHA_FATALS_MANIFEST_PATH}?sector=coal`);
      assert.equal(sectorSearch.status, 200);
      const sectorBody = (await sectorSearch.json()) as { cards?: { id?: string; sector?: string }[] };
      assert.equal(sectorBody.cards?.length, 3);
      assert.ok(sectorBody.cards?.every((card) => card.sector === "coal"));

      const qSearch = await fetch(`${base}${MSHA_FATALS_MANIFEST_PATH}?q=Deer%20Run`);
      assert.equal(qSearch.status, 200);
      const qBody = (await qSearch.json()) as { cards?: { id?: string }[] };
      assert.ok(qBody.cards?.some((card) => card.id === DEER_RUN_ID));
      assert.equal(qBody.cards?.length, 1);

      const index = await fetch(`${base}/msha-fatals/index`);
      assert.equal(index.status, 200, "/msha-fatals/index is the free catalog");

      const paid = await fetch(`${base}${MSHA_FATALS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        asOf?: string;
        cards: { id: string; mine?: string; operator?: string; rootCauses?: string[]; body: string }[];
        records?: { type: string }[];
      };
      assert.equal(paidBody.product, "msha-fatality-final-bodies");
      assert.equal(paidBody.asOf, "2026-08-11");
      assert.ok(paidBody.cards.some((card) => card.id === DEER_RUN_ID && card.mine === "Deer Run Mine" && card.operator === "Patton Mining LLC" && card.body.includes(BODY_NEEDLE_DEER_RUN)));
      assert.ok(paidBody.cards.some((card) => card.id === PANTHER_EAGLE_ID && (card.rootCauses?.length ?? 0) >= 1));
      assert.equal(paidBody.records?.[0]?.type, "msha-fatals");

      const paidOne = await fetch(`${base}${MSHA_FATALS_PATH}?id=${OHIO_COUNTY_ID}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as { cards: { id: string; body: string; victimRole?: string }[] };
      assert.equal(oneBody.cards.length, 1);
      assert.equal(oneBody.cards[0]?.id, OHIO_COUNTY_ID);
      assert.ok(oneBody.cards[0]?.body.includes(BODY_NEEDLE_OHIO));
      assert.equal(oneBody.cards[0]?.victimRole, "section supervisor");
    },
  );

  const f483Dir = mkdtempSync(join(tmpdir(), "form-483-"));
  writeFileSync(
    join(f483Dir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-form-483-bodies",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-07-31",
      sources: {
        listing:
          "https://www.fda.gov/about-fda/office-inspections-and-investigations/oii-foia-electronic-reading-room",
        mediaBase: "https://www.fda.gov/media/",
      },
      letters: [
        {
          id: "cascade-specialty-pharmacy-llc-193964",
          mediaId: "193964",
          firm: "Cascade Specialty Pharmacy LLC",
          fei: "3015133983",
          recordDate: "2026-07-17",
          publishedOn: "2026-07-31",
          issuedOn: "2026-07-17",
          state: "Washington",
          country: null,
          establishmentType: "Producer of Non Sterile Drug Products",
          sourceUrl: "https://www.fda.gov/media/193964/download",
          filename: "cascade_specialty_pharmacy_llc_3015133983_483_7-17-26_redacted.508.pdf",
          body: "This document lists observations made by the FDA representative(s) during the inspection of your facility. They are inspectional observations.\nDURING AN INSPECTION OF YOUR FIRM WE OBSERVED:\nOBSERVATION 1\nThe responsibilities and procedures applicable to the quality control unit are not fully followed.\nSpecifically,\nYour firm's written procedure designates the pharmacist as responsible for ensuring the accuracy of compounding records. For example: your firm manufactured Gabapentin 100 mg/mL Suspension Stock Solution Lot 656519.",
          observations: [
            {
              n: 1,
              text: "OBSERVATION 1\nThe responsibilities and procedures applicable to the quality control unit are not fully followed.",
            },
          ],
        },
      ],
    }),
  );

  await withServer(
    {
      FORM_483_DIR: f483Dir,
      FORM_483_TTL_MS: String(24 * 3600 * 1000),
      X402_SKIP_SETTLE: "1",
    },
    async (base) => {
      const unpaid = await fetch(`${base}${FORM_483_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /form-483 must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string }[];
      };
      assert.equal(body402.resource, FORM_483_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, FORM_483_AMOUNT_ATOMIC);
      const f483Pr = unpaid.headers.get("payment-required");
      assert.ok(f483Pr, "v2 PAYMENT-REQUIRED header");
      const f483V2 = JSON.parse(Buffer.from(f483Pr, "base64").toString("utf8")) as {
        extensions?: { bazaar?: { info?: { input?: { method?: string } } } };
      };
      assert.equal(f483V2.extensions?.bazaar?.info?.input?.method, "GET");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === FORM_483_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length + 1);

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as {
        resources: string[];
        instructions?: string;
      };
      assert.equal(wk.resources.length, PUBLIC_BAZAAR_SKUS.length + 1);
      assert.ok(wk.resources.some((r) => r.endsWith(FORM_483_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D11_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D7_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D8_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(UNTITLED_LETTERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(PCAC_PATH)));
      assert.ok((wk.instructions ?? "").includes(`${countWord(PUBLIC_BAZAAR_SKUS.length + 1)} paid`));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
        paths: Record<string, { get?: { "x-payment-info"?: { price?: { amount?: string } } } }>;
      };
      assert.equal(spec.paths[FORM_483_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
      assert.ok(spec.paths[FORM_483_MANIFEST_PATH]?.get);
      assert.equal(
        Object.keys(spec.paths).filter((p) => spec.paths[p].get?.["x-payment-info"]).length,
        PUBLIC_BAZAAR_SKUS.length + 1,
      );

      const llmsBody = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llmsBody.includes("GET /form-483"));
      assert.ok(!llmsBody.includes("WASDE"));

      const manifest = await fetch(`${base}${FORM_483_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "form-483 free manifest is free");
      const man = (await manifest.json()) as {
        letterCount?: number;
        letters?: { firm?: string; body?: string }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.letterCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.letters?.[0]?.firm, "Cascade Specialty Pharmacy LLC");
      assert.ok(!JSON.stringify(man).includes("Gabapentin 100 mg/mL"));
      assert.ok(!("body" in (man.letters?.[0] ?? {})));

      const paid = await fetch(`${base}${FORM_483_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        letters: { firm: string; recordDate: string; body: string }[];
      };
      assert.equal(paidBody.product, "fda-form-483-bodies");
      assert.equal(paidBody.letters[0]?.firm, "Cascade Specialty Pharmacy LLC");
      assert.equal(paidBody.letters[0]?.recordDate, "2026-07-17");
      assert.ok(paidBody.letters[0]?.body.includes("This document lists observations"));
      assert.ok(paidBody.letters[0]?.body.includes("Gabapentin 100 mg/mL"));
      const f483Paid = paidBody as typeof paidBody & {
        asOf?: string;
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
      };
      assert.equal(f483Paid.asOf, "2026-07-31");
      assert.equal(f483Paid.records?.[0]?.id, "cascade-specialty-pharmacy-llc-193964");
      assert.equal(f483Paid.records?.[0]?.type, "form-483");
      assert.equal(f483Paid.records?.[0]?.date, "2026-07-31");
      assert.equal(isPublicBazaarSku("form-483"), true);
      const persistReqs = facilitatorPaymentRequirements("https://ticks.bnm.farm/form-483", "form-483");
      assert.equal(persistReqs.resource, "https://ticks.bnm.farm/form-483");
      const persist = facilitatorBody("not-json", persistReqs);
      const persistPayload = persist.paymentPayload as {
        resource?: { url?: string; mimeType?: string };
        extensions?: { bazaar?: unknown };
      };
      assert.equal(persistPayload.resource?.url, "https://ticks.bnm.farm/form-483");
      assert.equal(persistPayload.resource?.mimeType, "application/json");
      assert.deepEqual(persistPayload.extensions?.bazaar, bazaarExtension("form-483"));
    },
  );

  const gmpDir = mkdtempSync(join(tmpdir(), "gmp-"));
  writeFileSync(
    join(gmpDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "hc-gmp-report-cards",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-04-13",
      license: "Contains information licensed under the Open Government Licence – Canada.",
      sources: {
        listing: "https://www.drug-inspections.canada.ca/gmp/index-en.html",
        search: "https://www.drug-inspections.canada.ca/gmp/controller/searchResult.ashx",
        card: "https://www.drug-inspections.canada.ca/gmp/controller/fullReportCard.ashx",
      },
      cards: [
        {
          id: "apotex-inc-88796",
          inspectionNumber: "88796",
          firm: "Apotex Inc",
          referenceNumber: "501259",
          site: "A",
          inspectedOn: "2026-04-13",
          rating: "C",
          ratingDesc: "Compliant",
          insType: "GMP Domestic",
          insSubType: "Regular Inspection",
          sourceUrl: "https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=88796&lang=en",
          outcome: ["Inspection resulted in a Compliant rating."],
          measuresTaken: ["Drug Establishment Licence was maintained."],
          body: "Health Canada Drug GMP inspection report card\nEstablishment: Apotex Inc\nInspection: 88796\nReference: 501259\nInspected: 2026-04-13\nRating: Compliant\n\nSummary of observations\n\n1. C.02.011 - Manufacturing control\nInvestigations into deviations, reports, and/or follow-up actions were inadequate.",
          observations: [
            {
              n: 1,
              regulation: "C.02.011 - Manufacturing control",
              cite: "C.02.011",
              text: "Investigations into deviations, reports, and/or follow-up actions were inadequate.",
            },
          ],
        },
      ],
    }),
  );

  await withServer(
    {
      FORM_483_DIR: f483Dir,
      GMP_DIR: gmpDir,
      X402_SKIP_SETTLE: "1",
    },
    async (base) => {
      const unpaid = await fetch(`${base}${GMP_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /gmp must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string }; description?: string }[];
      };
      assert.equal(body402.resource, GMP_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, GMP_AMOUNT_ATOMIC, "unpaid /gmp stays $0.05 (50000 atomic)");
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      assert.ok((body402.accepts[0]?.description ?? "").includes("newest 10 official texts"));
      assert.ok(!(body402.accepts[0]?.description ?? "").includes("newest 100 official texts"));

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === GMP_PATH), true);
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length + 2, "next public product is /gmp when a real observation body is cached");

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as {
        resources: string[];
        instructions?: string;
      };
      assert.equal(wk.resources.length, PUBLIC_BAZAAR_SKUS.length + 2);
      assert.ok(wk.resources.some((r) => r.endsWith(GMP_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(MARINERS_D8_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(UNTITLED_LETTERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(AWA_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(SWISSPAR_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(PCAC_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FTC_WL_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(CFPB_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(OCC_CD_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FDIC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FRB_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(NCUA_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FINCEN_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FERC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(OFAC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(BIS_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(CFTC_ORDERS_PATH)));
      assert.ok((wk.instructions ?? "").includes(`${countWord(PUBLIC_BAZAAR_SKUS.length + 2)} paid`));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
        paths: Record<string, { get?: { "x-payment-info"?: { price?: { amount?: string } } } }>;
      };
      assert.equal(spec.paths[GMP_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
      assert.ok(spec.paths[GMP_MANIFEST_PATH]?.get);
      assert.equal(
        Object.keys(spec.paths).filter((p) => spec.paths[p].get?.["x-payment-info"]).length,
        PUBLIC_BAZAAR_SKUS.length + 2,
      );

      const llmsBody = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llmsBody.includes("GET /gmp"));
      assert.ok(llmsBody.includes("Newest 10 official texts"));
      assert.ok(!llmsBody.includes("Newest 100 official texts"));
      assert.ok(!llmsBody.includes("WASDE"));
      assert.ok(!llmsBody.includes("TCPA"));

      const manifest = await fetch(`${base}${GMP_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "gmp free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; body?: string; observations?: unknown }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "Apotex Inc");
      assert.ok(!JSON.stringify(man).includes("Investigations into deviations"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("observations" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${GMP_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; inspectionNumber: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "hc-gmp-report-cards");
      assert.equal(paidBody.cards[0]?.firm, "Apotex Inc");
      assert.equal(paidBody.cards[0]?.inspectionNumber, "88796");
      assert.ok(paidBody.cards[0]?.body.includes("C.02.011"));
      assert.ok(paidBody.cards[0]?.body.includes("Investigations into deviations"));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "apotex-inc-88796");
      assert.equal(paidBody.records?.[0]?.type, "gmp");
      assert.equal(paidBody.records?.[0]?.firm, "Apotex Inc");
      assert.equal(paidBody.records?.[0]?.date, "2026-04-13");
      assert.equal((paidBody as { paidWindow?: number }).paidWindow, 10);
      assert.equal((paidBody as { catalogCount?: number }).catalogCount, 1);
      assert.equal(isPublicBazaarSku("gmp"), true);
      const persistReqs = facilitatorPaymentRequirements("https://ticks.bnm.farm/gmp", "gmp");
      assert.equal(persistReqs.resource, "https://ticks.bnm.farm/gmp");
      assert.equal((persistReqs.extra as { name?: string }).name, "USD Coin");
      const persist = facilitatorBody("not-json", persistReqs);
      const persistPayload = persist.paymentPayload as {
        resource?: { url?: string };
        extensions?: { bazaar?: unknown };
      };
      assert.equal(persistPayload.resource?.url, "https://ticks.bnm.farm/gmp");
      assert.deepEqual(persistPayload.extensions?.bazaar, bazaarExtension("gmp"));
    },
  );

  const fatGmpDir = mkdtempSync(join(tmpdir(), "gmp-fat-"));
  writeFileSync(
    join(fatGmpDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "hc-gmp-report-cards",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-08-11",
      license: "Contains information licensed under the Open Government Licence – Canada.",
      sources: {
        listing: "https://www.drug-inspections.canada.ca/gmp/index-en.html",
      },
      cards: Array.from({ length: 120 }, (_, i) => {
        const n = i + 1;
        const day = String((n % 28) + 1).padStart(2, "0");
        const month = String((Math.floor(n / 28) % 12) + 1).padStart(2, "0");
        return {
          id: `gmp-${String(n).padStart(4, "0")}`,
          inspectionNumber: String(80000 + n),
          firm: `Firm ${n}`,
          inspectedOn: `2024-${month}-${day}`,
          rating: "C",
          sourceUrl: `https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=${80000 + n}&lang=en`,
          body:
            `Health Canada Drug GMP inspection report card\nEstablishment: Firm ${n}\nInspection: ${80000 + n}\n` +
            `Inspected: 2024-${month}-${day}\nRating: Compliant\n\nSummary of observations\n\n` +
            `1. C.02.011 - Manufacturing control\nInvestigations into deviations, reports, and/or follow-up actions were inadequate for card ${n}.`,
          observations: [
            {
              n: 1,
              regulation: "C.02.011 - Manufacturing control",
              cite: "C.02.011",
              text: "Investigations into deviations, reports, and/or follow-up actions were inadequate.",
            },
          ],
        };
      }),
    }),
  );
  await withServer(
    {
      FORM_483_DIR: f483Dir,
      GMP_DIR: fatGmpDir,
      X402_SKIP_SETTLE: "1",
    },
    async (base) => {
      const manifest = await (await fetch(`${base}${GMP_MANIFEST_PATH}`)).json() as {
        cardCount?: number;
        note?: string;
      };
      assert.equal(manifest.cardCount, 120, "free /gmp/manifest.json stays the full catalog");
      assert.ok((manifest.note ?? "").includes("newest 10 official texts"));
      assert.ok(!(manifest.note ?? "").includes("newest 100 official texts"));
      assert.ok((manifest.note ?? "").toLowerCase().includes("free index/search"));
      assert.ok((manifest.note ?? "").includes("?id= URL ($0.02)"));
      assert.ok((manifest.note ?? "").includes("$0.05"));

      const unpaid = await fetch(`${base}${GMP_PATH}`);
      assert.equal(unpaid.status, 402);
      const body402 = (await unpaid.json()) as {
        accepts: { maxAmountRequired?: string }[];
      };
      assert.equal(body402.accepts[0]?.maxAmountRequired, GMP_AMOUNT_ATOMIC);

      const paid = await fetch(`${base}${GMP_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        cards: { body?: string; id?: string }[];
        records: { id?: string }[];
        ids?: string[];
        recordCount?: number;
        paidWindow?: number;
        catalogCount?: number;
        page?: number;
        nextBefore?: string | null;
        prevBefore?: string | null;
      };
      assert.equal(paidBody.paidWindow, 10);
      assert.equal(paidBody.catalogCount, 120);
      assert.equal(paidBody.recordCount, 10);
      assert.equal(paidBody.cards.length, 10);
      assert.equal(paidBody.records.length, 10);
      assert.deepEqual(paidBody.ids, paidBody.records.map((r) => r.id));
      assert.equal(paidBody.ids?.length, 10);
      assert.equal(paidBody.prevBefore, null);
      assert.ok(paidBody.cards.every((row) => String(row.body ?? "").length > 0));
      assert.equal(paidBody.page, 1);
      assert.ok(paidBody.nextBefore);

      const manRows = (await (await fetch(`${base}${GMP_MANIFEST_PATH}`)).json()) as {
        cards?: { id?: string; page?: number; before?: string | null; firm?: string; paidUrl?: string }[];
      };
      assert.ok((manRows.cards ?? []).some((row) => row.page === 2 && row.before));
      const page2Row = (manRows.cards ?? []).find((row) => row.page === 2);
      assert.ok(page2Row?.before);
      assert.ok((manRows.cards ?? []).every((row) => row.paidUrl === `/gmp?id=${row.id}`));

      const found = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?q=Firm%201`)).json()) as {
        matchCount?: number;
        cards?: { firm?: string; page?: number; before?: string | null }[];
      };
      const firm1 = (found.cards ?? []).find((row) => row.firm === "Firm 1");
      assert.ok(firm1, "free ?q= finds Firm 1");
      assert.equal(firm1?.page, 12);

      const olderUnpaid = await fetch(`${base}${GMP_PATH}?before=${encodeURIComponent(paidBody.nextBefore ?? "")}`);
      assert.equal(olderUnpaid.status, 402, "older page is the same door, another $0.05");
      const older402 = (await olderUnpaid.json()) as { accepts: { maxAmountRequired?: string }[]; resource?: string };
      assert.equal(older402.accepts[0]?.maxAmountRequired, GMP_AMOUNT_ATOMIC);
      assert.ok(String(older402.accepts[0] && (olderUnpaid.headers.get("payment-required") ?? "")).length > 0);

      const olderPaid = await fetch(`${base}${GMP_PATH}?before=${encodeURIComponent(paidBody.nextBefore ?? "")}`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(olderPaid.status, 200);
      const olderBody = (await olderPaid.json()) as {
        cards: { id?: string }[];
        records?: { id?: string }[];
        ids?: string[];
        recordCount?: number;
        page?: number;
        catalogCount?: number;
        nextBefore?: string | null;
        prevBefore?: string | null;
      };
      assert.equal(olderBody.page, 2);
      assert.equal(olderBody.catalogCount, 120);
      assert.equal(olderBody.recordCount, 10);
      assert.equal(olderBody.cards.length, 10);
      assert.ok(olderBody.nextBefore);
      assert.deepEqual(olderBody.ids, (olderBody.records ?? []).map((r) => r.id));
      assert.ok(olderBody.prevBefore === null || typeof olderBody.prevBefore === "string");

      const indexAlias = (await (await fetch(`${base}/gmp/index`)).json()) as {
        cardCount?: number;
        cards?: { id?: string; page?: number; before?: string | null; date?: string }[];
      };
      assert.equal(indexAlias.cardCount, 120);
      assert.equal(indexAlias.cards?.length, 120);
      assert.ok((indexAlias.cards ?? []).every((row) => row.id && row.date && row.page));

      const dated = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?date=2024-01`)).json()) as {
        matchCount?: number;
        date?: string;
        cards?: { date?: string }[];
      };
      assert.equal(dated.date, "2024-01");
      assert.ok((dated.matchCount ?? 0) >= 1);
      assert.ok((dated.cards ?? []).every((row) => String(row.date ?? "").startsWith("2024-01")));

      const catalogIds = [...(manRows.cards ?? [])]
        .sort((a, b) => String((b as { date?: string }).date ?? "").localeCompare(String((a as { date?: string }).date ?? "")) || String(a.id ?? "").localeCompare(String(b.id ?? "")))
        .map((row) => row.id);
      const cursorAt = catalogIds.indexOf(String(page2Row?.before ?? ""));
      assert.ok(cursorAt > 0);
      const byCursor = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?before=${encodeURIComponent(page2Row?.before ?? "")}`)).json()) as {
        matchCount?: number;
        beforeHint?: string;
        cards?: { id?: string; page?: number }[];
      };
      assert.deepEqual((byCursor.cards ?? []).map((row) => row.id), catalogIds.slice(cursorAt + 1));
      assert.ok((byCursor.cards ?? []).length > 10, "manifest ?before=<id> returns the older tail");
      assert.equal(byCursor.beforeHint, undefined);
      const page1Id = catalogIds[0] ?? "";
      assert.ok(page1Id);
      assert.notEqual(page1Id, page2Row?.before);
      const byPage1 = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?before=${encodeURIComponent(page1Id)}`)).json()) as {
        cards?: { id?: string }[];
        beforeHint?: string;
      };
      assert.ok((byPage1.cards ?? []).length > 0, "before=<page 1 catalog id> is not empty");
      assert.ok(!(byPage1.cards ?? []).some((row) => row.id === page1Id));
      assert.equal(byPage1.beforeHint, undefined);
      const byIndexId = (await (await fetch(`${base}/gmp/index?before=${encodeURIComponent(page1Id)}`)).json()) as {
        cards?: { id?: string }[];
      };
      assert.deepEqual((byIndexId.cards ?? []).map((row) => row.id), (byPage1.cards ?? []).map((row) => row.id));
      const byDate = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?before=2024-06-01`)).json()) as {
        cards?: { date?: string }[];
        beforeHint?: string;
      };
      assert.ok((byDate.cards ?? []).length >= 1, "date form of before still returns older rows");
      assert.ok((byDate.cards ?? []).every((row) => String(row.date ?? "") < "2024-06-01"));
      assert.equal(byDate.beforeHint, undefined);
      const unknown = (await (await fetch(`${base}${GMP_MANIFEST_PATH}?before=not-a-catalog-id`)).json()) as {
        cards?: unknown[];
        beforeHint?: string;
        matchCount?: number;
      };
      assert.equal(unknown.cards?.length, 0);
      assert.equal(unknown.matchCount, 0);
      assert.match(String(unknown.beforeHint ?? ""), /Unknown catalog id/);

      const mcpSearch = (await (
        await fetch(`${base}${MCP_PATH}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 20,
            method: "tools/call",
            params: { name: "search", arguments: { door: "gmp", q: "Firm 1" } },
          }),
        })
      ).json()) as { result?: { content?: { text?: string }[] } };
      assert.ok(mcpSearch.result?.content?.[0]?.text?.includes("Firm 1"));
      assert.ok(mcpSearch.result?.content?.[0]?.text?.includes("\"page\""));

      const mcpPage = (await (
        await fetch(`${base}${MCP_PATH}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 21,
            method: "tools/call",
            params: { name: "get-page", arguments: { door: "gmp", before: paidBody.nextBefore, x_payment: "test" } },
          }),
        })
      ).json()) as { result?: { content?: { text?: string }[] } };
      assert.ok(mcpPage.result?.content?.[0]?.text?.includes("HTTP 200"));
      assert.ok(/"page":\s*2/.test(mcpPage.result?.content?.[0]?.text ?? ""));

      const oneId = paidBody.ids?.[0] ?? paidBody.records[0]?.id ?? "";
      assert.ok(oneId);
      const unpaidOne = await fetch(`${base}${GMP_PATH}?id=${encodeURIComponent(oneId)}`);
      assert.equal(unpaidOne.status, 402, "unpaid ?id= is 402");
      const one402 = (await unpaidOne.json()) as { accepts: { maxAmountRequired?: string }[]; resource?: string };
      assert.equal(one402.accepts[0]?.maxAmountRequired, SINGLE_DOC_AMOUNT_ATOMIC, "unpaid ?id= asks 20000");
      assert.ok(String(one402.accepts[0] && (unpaidOne.headers.get("payment-required") ?? "")).length > 0);
      const onePr = JSON.parse(Buffer.from(unpaidOne.headers.get("payment-required") ?? "", "base64").toString("utf8")) as {
        accepts?: { amount?: string }[];
        resource?: { url?: string };
      };
      assert.equal(onePr.accepts?.[0]?.amount, SINGLE_DOC_AMOUNT_ATOMIC);
      assert.ok(String(onePr.resource?.url ?? "").includes(`id=${encodeURIComponent(oneId)}`) || String(onePr.resource?.url ?? "").includes(`id=${oneId}`));

      const paidOne = await fetch(`${base}${GMP_PATH}?id=${encodeURIComponent(oneId)}`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(paidOne.status, 200);
      const oneBody = (await paidOne.json()) as {
        cards: { id?: string; body?: string }[];
        ids?: string[];
        id?: string;
        recordCount?: number;
        paidWindow?: number;
      };
      assert.equal(oneBody.paidWindow, 1);
      assert.equal(oneBody.recordCount, 1);
      assert.deepEqual(oneBody.ids, [oneId]);
      assert.equal(oneBody.id, oneId);
      assert.equal(oneBody.cards.length, 1);
      assert.ok(String(oneBody.cards[0]?.body ?? "").length > 0);

      const mcpOne = (await (
        await fetch(`${base}${MCP_PATH}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 22,
            method: "tools/call",
            params: { name: "get-one", arguments: { door: "gmp", id: oneId, x_payment: "test" } },
          }),
        })
      ).json()) as { result?: { content?: { text?: string }[] } };
      assert.ok(mcpOne.result?.content?.[0]?.text?.includes("HTTP 200"));
      assert.ok(mcpOne.result?.content?.[0]?.text?.includes(oneId));
    },
  );

  const gmpMdDir = mkdtempSync(join(tmpdir(), "gmp-md-"));
  writeFileSync(
    join(gmpMdDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "hc-md-inspection-cards",
      status: "ok",
      reason: null,
      fetchedAt: FRESH_FETCHED_AT,
      asOf: "2026-05-25",
      license: "Contains information licensed under the Open Government Licence – Canada.",
      sources: {
        listing: "https://www.drug-inspections.canada.ca/md/index-en.html",
        search: "https://www.drug-inspections.canada.ca/md/handler/searchResult.ashx",
        card: "https://www.drug-inspections.canada.ca/md/handler/fullReportCard.ashx",
      },
      cards: [
        {
          id: "can-med-healthcare-501",
          inspectionNumber: "501",
          firm: "CAN-MED HEALTHCARE",
          referenceNumber: "111868",
          site: "Nova Scotia",
          inspectedOn: "2026-05-25",
          rating: "Non-compliant",
          ratingDesc: "Non-compliant",
          insType: "Domestic - Regular - Onsite",
          insSubType: null,
          sourceUrl: "https://www.drug-inspections.canada.ca/md/fullReportCard-en.html?insNumber=501&lang=en",
          outcome: ["The inspection resulted in a non-compliant rating."],
          measuresTaken: ["Detention of products"],
          body: "Health Canada medical-device inspection report card\nEstablishment: CAN-MED HEALTHCARE\nInspection: 501\nReference: 111868\nInspected: 2026-05-25\nRating: Non-compliant\n\nSummary of observations\n\n1. MDR s.58 (b) Recall procedure\nRisk 1: The company did not adequately implement the written procedure for recalls.",
          observations: [
            {
              n: 1,
              regulation: "MDR s.58 (b) Recall procedure",
              cite: "MDR s.58 (b)",
              text: "Risk 1: The company did not adequately implement the written procedure for recalls.",
            },
          ],
        },
      ],
    }),
  );

  await withServer(
    {
      FORM_483_DIR: f483Dir,
      GMP_DIR: gmpDir,
      GMP_MD_DIR: gmpMdDir,
      X402_SKIP_SETTLE: "1",
    },
    async (base) => {
      const unpaid = await fetch(`${base}${GMP_MD_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid GET /gmp-md must be 402");
      const body402 = (await unpaid.json()) as {
        payTo: string;
        asset: string;
        resource: string;
        accepts: { maxAmountRequired?: string; extra?: { name?: string } }[];
      };
      assert.equal(body402.resource, GMP_MD_PATH);
      assert.equal(body402.accepts[0]?.maxAmountRequired, GMP_MD_AMOUNT_ATOMIC);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");

      const shop = (await (await fetch(`${base}/`)).json()) as { products: { path: string }[] };
      assert.equal(shop.products.some((p) => p.path === GMP_MD_PATH), true);
      assert.equal(shop.products.some((p) => p.path === GMP_PATH), true, "/gmp stays its own door");
      assert.equal(shop.products.length, PUBLIC_BAZAAR_SKUS.length + 3, "next public product is /gmp-md when a real MD body is cached");

      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as {
        resources: string[];
        instructions?: string;
      };
      assert.equal(wk.resources.length, PUBLIC_BAZAAR_SKUS.length + 3);
      assert.ok(wk.resources.some((r) => r.endsWith(GMP_MD_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(GMP_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(SWISSPAR_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(PCAC_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FTC_WL_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(NCUA_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FINCEN_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(FERC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(OFAC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(BIS_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.endsWith(CFTC_ORDERS_PATH)));
      assert.ok((wk.instructions ?? "").includes(`${countWord(PUBLIC_BAZAAR_SKUS.length + 3)} paid`));
      assert.ok((wk.instructions ?? "").includes("whole current table"));
      assert.ok((wk.instructions ?? "").includes("newest 10 official texts"));
      assert.ok((wk.instructions ?? "").includes("?q="));
      assert.ok((wk.instructions ?? "").includes("$0.02"));
      assert.ok((wk.instructions ?? "").includes("whole current set"));
      assert.ok(!(wk.instructions ?? "").includes("entire current cache"));
      assert.ok(!(wk.instructions ?? "").includes("newest 100"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
        paths: Record<string, { get?: { "x-payment-info"?: { price?: { amount?: string } } } }>;
      };
      assert.equal(spec.paths[GMP_MD_PATH]?.get?.["x-payment-info"]?.price?.amount, "0.05");
      assert.ok(spec.paths[GMP_MD_MANIFEST_PATH]?.get);
      assert.equal(
        Object.keys(spec.paths).filter((p) => spec.paths[p].get?.["x-payment-info"]).length,
        PUBLIC_BAZAAR_SKUS.length + 3,
      );

      const llmsBody = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llmsBody.includes("GET /gmp-md"));
      assert.ok(llmsBody.includes("GET /gmp"));
      assert.ok(!llmsBody.includes("WASDE"));
      assert.ok(!llmsBody.includes("TCPA"));

      const manifest = await fetch(`${base}${GMP_MD_MANIFEST_PATH}`);
      assert.equal(manifest.status, 200, "gmp-md free manifest is free");
      const man = (await manifest.json()) as {
        cardCount?: number;
        cards?: { firm?: string; body?: string; observations?: unknown }[];
        openapi?: string;
        wellKnown?: string;
      };
      assert.equal(man.cardCount, 1);
      assert.ok(man.openapi?.endsWith(OPENAPI_PATH));
      assert.ok(man.wellKnown?.endsWith(WELL_KNOWN_PATH));
      assert.equal(man.cards?.[0]?.firm, "CAN-MED HEALTHCARE");
      assert.ok(!JSON.stringify(man).includes("written procedure for recalls"));
      assert.ok(!("body" in (man.cards?.[0] ?? {})));
      assert.ok(!("observations" in (man.cards?.[0] ?? {})));

      const paid = await fetch(`${base}${GMP_MD_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paid.status, 200);
      const paidBody = (await paid.json()) as {
        product: string;
        cards: { firm: string; inspectionNumber: string; body: string }[];
        records?: { id: string; date: string | null; firm: string; url: string; type: string }[];
        recordCount?: number;
      };
      assert.equal(paidBody.product, "hc-md-inspection-cards");
      assert.equal(paidBody.cards[0]?.firm, "CAN-MED HEALTHCARE");
      assert.equal(paidBody.cards[0]?.inspectionNumber, "501");
      assert.ok(paidBody.cards[0]?.body.includes("MDR s.58 (b)"));
      assert.ok(paidBody.cards[0]?.body.includes("written procedure for recalls"));
      assert.ok(!paidBody.cards[0]?.body.includes("C.02."));
      assert.ok((paidBody.recordCount ?? 0) > 0, "empty records[] is a fail");
      assert.equal(paidBody.records?.[0]?.id, "can-med-healthcare-501");
      assert.equal(paidBody.records?.[0]?.type, "gmp-md");
      assert.equal(paidBody.records?.[0]?.firm, "CAN-MED HEALTHCARE");
      assert.equal(isPublicBazaarSku("gmp-md"), true);
      const persistReqs = facilitatorPaymentRequirements("https://ticks.bnm.farm/gmp-md", "gmp-md");
      assert.equal(persistReqs.resource, "https://ticks.bnm.farm/gmp-md");
      assert.equal((persistReqs.extra as { name?: string }).name, "USD Coin");
      const persist = facilitatorBody("not-json", persistReqs);
      const persistPayload = persist.paymentPayload as {
        resource?: { url?: string };
        extensions?: { bazaar?: unknown };
      };
      assert.equal(persistPayload.resource?.url, "https://ticks.bnm.farm/gmp-md");
      assert.deepEqual(persistPayload.extensions?.bazaar, bazaarExtension("gmp-md"));
    },
  );

  await withServer(
    {
      X402_FACILITATOR_URL: "http://127.0.0.1:9",
      CDP_API_KEY_ID: undefined,
      CDP_API_KEY_SECRET: undefined,
      X402_SKIP_SETTLE: undefined,
      TICKS_DIR: "",
      TICKS_PATH: "",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-402-"),
    },
    async (base) => {
      assert.equal(cdpEnvStatus(), "CDP env not set");
      for (const path of [TICKS_PATH, IMPORT_ALERTS_PATH, MARINERS_PATH, MARINERS_D11_PATH, MARINERS_D7_PATH, MARINERS_D8_PATH, MARINERS_D1_PATH, MARINERS_D5_PATH, MARINERS_D9_PATH, MARINERS_D14_PATH, MARINERS_D17_PATH, WARNING_LETTERS_PATH, UNTITLED_LETTERS_PATH, AWA_PATH, SWISSPAR_PATH, PCAC_PATH, FTC_WL_PATH, CFPB_ORDERS_PATH, OCC_CD_PATH, FDIC_ORDERS_PATH, FRB_ORDERS_PATH, NCUA_ORDERS_PATH, FINCEN_ORDERS_PATH, FERC_ORDERS_PATH, OFAC_ORDERS_PATH, BIS_ORDERS_PATH, CFTC_ORDERS_PATH, FIFRA_ORDERS_PATH, DENOVO_ORDERS_PATH, TTB_OIC_PATH, AIR_LETTERS_PATH, SUPERFUND_RODS_PATH, ICO_MPN_PATH, CMA_CA98_PATH, EMA_REFERRALS_PATH, CDER_REVIEWS_PATH, NPDES_PERMITS_PATH, OFSTED_INSPECTIONS_PATH, OFWAT_ENFORCEMENT_PATH, OFGEM_ENFORCEMENT_PATH, GAIN_PATH, ORR_ENFORCEMENT_PATH, PHMSA_ORDERS_PATH, AAIB_REPORTS_PATH, CSB_REPORTS_PATH, HHS_OIG_REPORTS_PATH, EIS_REPORTS_PATH, FSIS_HUMANE_PATH, EPA_CAFO_PATH, FMSHRC_ORDERS_PATH, MSHA_FATALS_PATH, BSEE_REPORTS_PATH, OSHRC_ORDERS_PATH, EPA_ALJ_PATH, EPA_EAB_PATH, FAA_CIVIL_PENALTY_PATH, STB_DECISIONS_PATH, OALJ_DECISIONS_PATH, FMC_ORDERS_PATH, FTC_ORDERS_PATH, NLRB_DECISIONS_PATH, FLRA_DECISIONS_PATH, ECAB_DECISIONS_PATH, FCC_EB_ORDERS_PATH, NMB_DETERMINATIONS_PATH, EEOC_APPELLATE_PATH, FORM_483_PATH, GMP_PATH, GMP_MD_PATH]) {
        const unpaid = await fetch(`${base}${path}`);
        assert.equal(unpaid.status, 402, `unpaid ${path} must stay 402`);
        const present = await fetch(`${base}${path}`, { headers: { "X-PAYMENT": "test" } });
        assert.equal(present.status, 402, `${path} unpaid-or-unsettled stays 402 without inventing keys`);
        const body = (await present.json()) as { error?: string };
        assert.notEqual(body.error, "CDP env not set");
      }
      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as { resources: string[] };
      assert.equal(wk.resources.length, PUBLIC_BAZAAR_SKUS.length);
      assert.ok(wk.resources.some((r) => r.includes(WARNING_LETTERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(UNTITLED_LETTERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(AWA_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(SWISSPAR_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(PCAC_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FTC_WL_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(CFPB_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OCC_CD_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FDIC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FRB_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(NCUA_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FINCEN_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FERC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OFAC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(BIS_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(CFTC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FIFRA_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(DENOVO_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(TTB_OIC_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(AIR_LETTERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(SUPERFUND_RODS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(ICO_MPN_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(CMA_CA98_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(EMA_REFERRALS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(CDER_REVIEWS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(NPDES_PERMITS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OFSTED_INSPECTIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OFWAT_ENFORCEMENT_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OFGEM_ENFORCEMENT_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(GAIN_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(ORR_ENFORCEMENT_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(PHMSA_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(AAIB_REPORTS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(CSB_REPORTS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(HHS_OIG_REPORTS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(EIS_REPORTS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(STB_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(OALJ_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FMC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FTC_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(NLRB_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FLRA_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(ECAB_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(FCC_EB_ORDERS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(NMB_DETERMINATIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(EEOC_APPELLATE_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(TTAB_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(IBLA_DECISIONS_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D11_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D7_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D8_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D1_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D5_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D9_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D14_PATH)));
      assert.ok(wk.resources.some((r) => r.includes(MARINERS_D17_PATH)));
      assert.ok(!wk.resources.some((r) => r.includes(FORM_483_PATH)));
      assert.ok(!wk.resources.some((r) => r.includes(GMP_PATH)));
      assert.ok(!wk.resources.some((r) => r.includes(GMP_MD_PATH)));
    },
  );

  process.env.FORM_483_DIR = join(tmpdir(), "form-483-absent-final-");
  process.env.GMP_DIR = join(tmpdir(), "gmp-absent-final-");
  process.env.GMP_MD_DIR = join(tmpdir(), "gmp-md-absent-final-");
  assert.deepEqual(PUBLIC_BAZAAR_SKUS, ["ticks", "import-alerts", "mariners", "mariners-d11", "mariners-d7", "mariners-d8", "mariners-d1", "mariners-d5", "mariners-d9", "mariners-d14", "mariners-d17", "warning-letters", "untitled-letters", "awa", "swisspar", "pcac", "ftc-wl", "cfpb-orders", "occ-cd", "fdic-orders", "frb-orders", "ncua-orders", "fincen-orders", "ferc-orders", "ofac-orders", "bis-orders", "cftc-orders", "fifra-orders", "denovo-orders", "ttb-oic", "air-letters", "superfund-rods", "ico-mpn", "cma-ca98", "ema-referrals", "cder-reviews", "npdes-permits", "ofsted-inspections", "ofwat-enforcement", "ofgem-enforcement", "gain", "orr-enforcement", "phmsa-orders", "aaib-reports", "csb-reports", "hhs-oig-reports", "eis-reports", "fsis-humane", "epa-cafo", "fmshrc-orders", "msha-fatals", "bsee-reports", "oshrc-orders", "epa-alj", "epa-eab", "faa-civil-penalty", "stb-decisions", "oalj-decisions", "fmc-orders", "ftc-orders", "nlrb-decisions", "flra-decisions", "ecab-decisions", "fcc-eb-orders", "nmb-determinations", "eeoc-appellate", "ttab-decisions", "ibla-decisions", "ccb-determinations", "uscg-alj-decisions", "cbca-decisions", "mspb-decisions", "ferc-issuances", "cftc-reparations", "pma-ssed", "cber-reviews", "niosh-fffipp", "dhs-oig-reports", "dot-oig-reports", "doj-oig-reports", "treasury-oig-reports", "ntsb-orders", "doi-oig-reports", "dol-oig-reports", "doe-oha-psh", "osc-disclosures", "jtsb-reports", "usda-oig-reports", "nsia-reports", "taic-reports"]);
  assert.equal(isPublicBazaarSku("warning-letters"), true);
  assert.equal(isPublicBazaarSku("untitled-letters"), true);
  assert.equal(isPublicBazaarSku("awa"), true);
  assert.equal(isPublicBazaarSku("swisspar"), true);
  assert.equal(isPublicBazaarSku("pcac"), true);
  assert.equal(isPublicBazaarSku("ftc-wl"), true);
  assert.equal(isPublicBazaarSku("cfpb-orders"), true);
  assert.equal(isPublicBazaarSku("occ-cd"), true);
  assert.equal(isPublicBazaarSku("fdic-orders"), true);
  assert.equal(isPublicBazaarSku("frb-orders"), true);
  assert.equal(isPublicBazaarSku("ncua-orders"), true);
  assert.equal(isPublicBazaarSku("fincen-orders"), true);
  assert.equal(isPublicBazaarSku("ferc-orders"), true);
  assert.equal(isPublicBazaarSku("ofac-orders"), true);
  assert.equal(isPublicBazaarSku("bis-orders"), true);
  assert.equal(isPublicBazaarSku("cftc-orders"), true);
  assert.equal(isPublicBazaarSku("fifra-orders"), true);
  assert.equal(isPublicBazaarSku("denovo-orders"), true);
  assert.equal(isPublicBazaarSku("ttb-oic"), true);
  assert.equal(isPublicBazaarSku("air-letters"), true);
  assert.equal(isPublicBazaarSku("superfund-rods"), true);
  assert.equal(isPublicBazaarSku("ico-mpn"), true);
  assert.equal(isPublicBazaarSku("cma-ca98"), true);
  assert.equal(isPublicBazaarSku("ema-referrals"), true);
  assert.equal(isPublicBazaarSku("cder-reviews"), true);
  assert.equal(isPublicBazaarSku("npdes-permits"), true);
  assert.equal(isPublicBazaarSku("ofsted-inspections"), true);
  assert.equal(isPublicBazaarSku("ofwat-enforcement"), true);
  assert.equal(isPublicBazaarSku("ofgem-enforcement"), true);
  assert.equal(isPublicBazaarSku("gain"), true);
  assert.equal(isPublicBazaarSku("orr-enforcement"), true);
  assert.equal(isPublicBazaarSku("phmsa-orders"), true);
  assert.equal(isPublicBazaarSku("aaib-reports"), true);
  assert.equal(isPublicBazaarSku("csb-reports"), true);
  assert.equal(isPublicBazaarSku("hhs-oig-reports"), true);
  assert.equal(isPublicBazaarSku("eis-reports"), true);
  assert.equal(isPublicBazaarSku("fsis-humane"), true);
  assert.equal(isPublicBazaarSku("epa-cafo"), true);
  assert.equal(isPublicBazaarSku("fmshrc-orders"), true);
  assert.equal(isPublicBazaarSku("msha-fatals"), true);
  assert.equal(isPublicBazaarSku("bsee-reports"), true);
  assert.equal(isPublicBazaarSku("oshrc-orders"), true);
  assert.equal(isPublicBazaarSku("epa-alj"), true);
  assert.equal(isPublicBazaarSku("epa-eab"), true);
  assert.equal(isPublicBazaarSku("faa-civil-penalty"), true);
  assert.equal(isPublicBazaarSku("stb-decisions"), true);
  assert.equal(isPublicBazaarSku("oalj-decisions"), true);
  assert.equal(isPublicBazaarSku("fmc-orders"), true);
  assert.equal(isPublicBazaarSku("ftc-orders"), true);
  assert.equal(isPublicBazaarSku("nlrb-decisions"), true);
  assert.equal(isPublicBazaarSku("flra-decisions"), true);
  assert.equal(isPublicBazaarSku("ecab-decisions"), true);
  assert.equal(isPublicBazaarSku("fcc-eb-orders"), true);
  assert.equal(isPublicBazaarSku("nmb-determinations"), true);
  assert.equal(isPublicBazaarSku("eeoc-appellate"), true);
  assert.equal(isPublicBazaarSku("ttab-decisions"), true);
  assert.equal(isPublicBazaarSku("ibla-decisions"), true);
  assert.equal(isPublicBazaarSku("ccb-determinations"), true);
  assert.equal(isPublicBazaarSku("uscg-alj-decisions"), true);
  assert.equal(isPublicBazaarSku("cbca-decisions"), true);
  assert.equal(isPublicBazaarSku("mspb-decisions"), true);
  assert.equal(isPublicBazaarSku("ferc-issuances"), true);
  assert.equal(isPublicBazaarSku("cftc-reparations"), true);
  assert.equal(isPublicBazaarSku("pma-ssed"), true);
  assert.equal(isPublicBazaarSku("cber-reviews"), true);
  assert.equal(isPublicBazaarSku("niosh-fffipp"), true);
  assert.equal(isPublicBazaarSku("dhs-oig-reports"), true);
  assert.equal(isPublicBazaarSku("dot-oig-reports"), true);
  assert.equal(isPublicBazaarSku("doj-oig-reports"), true);
  assert.equal(isPublicBazaarSku("treasury-oig-reports"), true);
  assert.equal(isPublicBazaarSku("ntsb-orders"), true);
  assert.equal(isPublicBazaarSku("doi-oig-reports"), true);
  assert.equal(isPublicBazaarSku("dol-oig-reports"), true);
  assert.equal(isPublicBazaarSku("doe-oha-psh"), true);
  assert.equal(isPublicBazaarSku("osc-disclosures"), true);
  assert.equal(isPublicBazaarSku("jtsb-reports"), true);
  assert.equal(isPublicBazaarSku("usda-oig-reports"), true);
  assert.equal(isPublicBazaarSku("nsia-reports"), true);
  assert.equal(isPublicBazaarSku("taic-reports"), true);
  assert.equal(isPublicBazaarSku("form-483"), false, "do not persist /form-483 to Bazaar without a cached body");
  assert.equal(isPublicBazaarSku("gmp"), false, "do not persist /gmp to Bazaar without a cached observation body");
  assert.equal(isPublicBazaarSku("gmp-md"), false, "do not persist /gmp-md to Bazaar without a cached observation body");
  assert.deepEqual(publicBazaarSkus(), [...PUBLIC_BAZAAR_SKUS]);
  const hidden = facilitatorPaymentRequirements("https://ticks.bnm.farm/form-483", "form-483");
  assert.equal(hidden.extensions, undefined, "/form-483 must not persist to Bazaar until a real body is cached");
  const hiddenGmp = facilitatorPaymentRequirements("https://ticks.bnm.farm/gmp", "gmp");
  assert.equal(hiddenGmp.extensions, undefined, "/gmp must not persist to Bazaar until a real observation body is cached");
  const hiddenGmpMd = facilitatorPaymentRequirements("https://ticks.bnm.farm/gmp-md", "gmp-md");
  assert.equal(hiddenGmpMd.extensions, undefined, "/gmp-md must not persist to Bazaar until a real observation body is cached");
  for (const sku of publicBazaarSkus()) {
    const resource = `https://ticks.bnm.farm/${sku === "ticks" ? "ticks" : sku}`;
    const reqs = facilitatorPaymentRequirements(resource, sku);
    assert.equal(reqs.resource, resource);
    assert.equal(reqs.payTo, PAY_TO);
    assert.equal((reqs.extra as { name?: string }).name, "USD Coin");
    assert.ok(reqs.extensions && typeof reqs.extensions === "object");
    const bazaar = (reqs.extensions as { bazaar?: { info?: { input?: { method?: string } } } }).bazaar;
    assert.equal(bazaar?.info?.input?.method, "GET");
    assert.deepEqual(bazaar, bazaarExtension(sku));
    assert.equal(
      Object.prototype.hasOwnProperty.call(reqs, "outputSchema"),
      false,
      "do not reintroduce outputSchema: null on CDP v1 persist",
    );

    const persist = facilitatorBody("not-json", reqs);
    const payload = persist.paymentPayload as {
      x402Version?: number;
      accepted?: { network?: string; amount?: string };
      resource?: { url?: string; description?: string; mimeType?: string };
      extensions?: { bazaar?: unknown };
    };
    assert.equal(persist.x402Version, 2);
    assert.equal(persist.paymentHeader, undefined, "paymentHeader is not a CDP field and 400s verify");
    assert.equal(payload.x402Version, 2);
    assert.equal(payload.resource?.url, resource, "CDP v2 persist needs paymentPayload.resource.url");
      assert.equal(payload.resource?.mimeType, sku === "csb-reports" || sku === "hhs-oig-reports" ? "application/pdf" : "application/json");
    assert.ok((payload.resource?.description ?? "").length > 0);
    assert.ok((payload.resource?.description ?? "").length <= 500);
    assert.deepEqual(payload.extensions?.bazaar, bazaarExtension(sku));
    assert.equal(payload.accepted?.network, NETWORK_V2);
    assert.equal(typeof payload.accepted?.amount, "string");
    const sentReqs = persist.paymentRequirements as {
      network?: string;
      amount?: string;
      maxAmountRequired?: string;
      resource?: unknown;
      extensions?: unknown;
    };
    assert.equal(sentReqs.network, NETWORK_V2);
    assert.equal(typeof sentReqs.amount, "string");
    assert.equal(sentReqs.maxAmountRequired, undefined);
    assert.equal(sentReqs.resource, undefined, "v2 paymentRequirements must not carry resource");
    assert.equal(sentReqs.extensions, undefined, "v2 paymentRequirements must not carry extensions.bazaar");
  }

  const ticksReqs = facilitatorPaymentRequirements("https://ticks.bnm.farm/ticks", "ticks");
  const v1Exact = {
    x402Version: 1,
    scheme: "exact",
    network: NETWORK_V1,
    payload: {
      signature: `0x${"ab".repeat(65)}`,
      authorization: {
        from: "0x1111111111111111111111111111111111111111",
        to: PAY_TO,
        value: TICKS_AMOUNT_ATOMIC,
        validAfter: "0",
        validBefore: "9999999999",
        nonce: `0x${"22".repeat(32)}`,
      },
    },
  };
  const wellFormed = facilitatorBody(JSON.stringify(v1Exact), ticksReqs);
  assert.deepEqual(
    cdpFacilitatorBodyProblems(wellFormed),
    [],
    "later /ticks CDP settle body must match facilitator OpenAPI",
  );
  assert.equal(wellFormed.x402Version, 2);
  const wellPayload = wellFormed.paymentPayload as {
    resource?: { url?: string };
    extensions?: { bazaar?: unknown };
    accepted?: { amount?: string; network?: string; extra?: { name?: string } };
    payload?: { authorization?: { value?: string } };
  };
  assert.equal(wellPayload.resource?.url, "https://ticks.bnm.farm/ticks");
  assert.deepEqual(wellPayload.extensions?.bazaar, bazaarExtension("ticks"));
  assert.equal(wellPayload.accepted?.amount, TICKS_AMOUNT_ATOMIC);
  assert.equal(wellPayload.accepted?.network, NETWORK_V2);
  assert.equal(wellPayload.accepted?.extra?.name, "USD Coin");
  assert.equal(wellPayload.payload?.authorization?.value, TICKS_AMOUNT_ATOMIC);

  const signedAuthorization = v1Exact.payload.authorization;
  const signedSignature = v1Exact.payload.signature;
  const assertCarried = (header: string, label: string) => {
    const body = facilitatorBody(header, ticksReqs);
    const inner = (body.paymentPayload as { payload?: { signature?: string; authorization?: { value?: string } } }).payload;
    assert.equal(inner?.signature, signedSignature, label);
    assert.equal(inner?.authorization?.value, TICKS_AMOUNT_ATOMIC, label);
    assert.deepEqual(cdpFacilitatorBodyProblems(body), [], label);
    const line = paymentHeaderShapeLine(inspectPaymentHeader(header));
    assert.equal(line.includes(signedSignature), false, `${label} shape log must not include the signature`);
    assert.equal(line.includes(signedAuthorization.from), false, `${label} shape log must not include the payer`);
    assert.match(line, /scheme=exact/, label);
    return line;
  };
  const v1Line = assertCarried(JSON.stringify(v1Exact), "v1 json");
  assert.match(v1Line, /x402Version=1/);
  assert.match(v1Line, /network=base/);
  assert.match(v1Line, /keys=.*payload/);
  assert.match(v1Line, /payloadKeys=signature,authorization/);
  const v1Base64 = Buffer.from(JSON.stringify(v1Exact), "utf8").toString("base64");
  assertCarried(v1Base64, "v1 base64");
  assertCarried(Buffer.from(v1Base64, "utf8").toString("base64"), "v1 base64-in-base64");
  const v2Exact = {
    x402Version: 2,
    accepted: {
      scheme: "exact",
      network: NETWORK_V2,
      asset: USDC_BASE,
      amount: TICKS_AMOUNT_ATOMIC,
      payTo: PAY_TO,
      maxTimeoutSeconds: 60,
      extra: { name: "USD Coin", version: "2" },
    },
    payload: v1Exact.payload,
  };
  const v2Line = assertCarried(JSON.stringify(v2Exact), "v2 json");
  assert.match(v2Line, /x402Version=2/);
  assert.match(v2Line, /network=eip155:8453/);
  assertCarried(
    JSON.stringify({
      ...v2Exact,
      payload: Buffer.from(JSON.stringify(v1Exact.payload), "utf8").toString("base64"),
    }),
    "v2 payload is base64",
  );
  assertCarried(JSON.stringify({ paymentPayload: v2Exact }), "nested paymentPayload");
  assertCarried(
    Buffer.from(Buffer.from(JSON.stringify(v2Exact), "utf8").toString("base64"), "utf8").toString("base64"),
    "v2 base64-in-base64",
  );

  const missingView = inspectPaymentHeader(JSON.stringify({
    x402Version: 2,
    scheme: "exact",
    network: NETWORK_V2,
    accepted: { scheme: "exact", network: NETWORK_V2 },
  }));
  assert.equal(missingView.inner, null);
  assert.match(missingView.missing ?? "", /signed authorization and signature/);
  assert.equal(
    (facilitatorBody(JSON.stringify({ x402Version: 1, scheme: "exact", network: "base" }), ticksReqs).paymentPayload as { payload?: unknown }).payload,
    undefined,
    "a header with no authorization does not invent paymentPayload.payload",
  );
  const signatureOnly = inspectPaymentHeader(JSON.stringify({
    x402Version: 1,
    scheme: "exact",
    network: "base",
    payload: { signature: signedSignature },
  }));
  assert.match(signatureOnly.missing ?? "", /missing the signed authorization/);
  assert.doesNotMatch(signatureOnly.missing ?? "", /signature\.$/);
  const authorizationOnly = inspectPaymentHeader(JSON.stringify({
    x402Version: 1,
    scheme: "exact",
    network: "base",
    payload: { authorization: signedAuthorization },
  }));
  assert.match(authorizationOnly.missing ?? "", /missing the signature/);
  assert.match(inspectPaymentHeader("not-a-payment").missing ?? "", /could not be decoded/);
  const wellReqs = wellFormed.paymentRequirements as { amount?: string; extra?: { name?: string } };
  assert.equal(wellReqs.amount, TICKS_AMOUNT_ATOMIC);
  assert.equal(wellReqs.extra?.name, "USD Coin", "do not change the /ticks EIP-712 name");
  assert.deepEqual(
    wellReqs.extra,
    { name: "USD Coin", version: "2" },
    "facilitator extra is EIP-712 only — bag keys stay on the unpaid 402",
  );
  assert.deepEqual(wellPayload.accepted?.extra, { name: "USD Coin", version: "2" });
  const bagOn402 = paymentRequiredBody("https://ticks.bnm.farm/ticks", "ticks").accepts as {
    extra?: Record<string, unknown>;
  }[];
  assert.equal(bagOn402[0]?.extra?.tableWhole, true, "unpaid 402 extra.tableWhole stays");
  assert.equal(bagOn402[0]?.extra?.pagePriceAtomic, Number(PAGE_AMOUNT_ATOMIC));
  const baggyAccepted = facilitatorBody(
    JSON.stringify({
      ...v1Exact,
      x402Version: 2,
      accepted: {
        scheme: "exact",
        network: NETWORK_V2,
        asset: USDC_BASE,
        amount: TICKS_AMOUNT_ATOMIC,
        payTo: PAY_TO,
        maxTimeoutSeconds: 60,
        extra: paymentExtra("ticks"),
      },
    }),
    ticksReqs,
  );
  const baggyPayload = baggyAccepted.paymentPayload as { accepted?: { extra?: Record<string, unknown> } };
  assert.deepEqual(baggyPayload.accepted?.extra, { name: "USD Coin", version: "2" });
  assert.deepEqual(
    cdpFacilitatorBodyProblems(baggyAccepted),
    [],
    "client accepted.extra bag keys must be stripped before CDP verify",
  );
  const v1Echo = (paymentRequiredBody("https://ticks.bnm.farm/ticks", "ticks").accepts as Record<string, unknown>[])[0];
  const echoedV1 = facilitatorBody(
    JSON.stringify({
      x402Version: 2,
      accepted: v1Echo,
      payload: v1Exact.payload,
      resource: { url: "https://ticks.bnm.farm/ticks", mimeType: "application/json" },
    }),
    ticksReqs,
  );
  assert.deepEqual(
    cdpFacilitatorBodyProblems(echoedV1),
    [],
    "echoing the v1 402 accepts[0] must not be forwarded as paymentPayload.accepted",
  );
  const echoedAccepted = (echoedV1.paymentPayload as { accepted?: Record<string, unknown> }).accepted;
  const echoedReqs = echoedV1.paymentRequirements as Record<string, unknown>;
  assert.equal(echoedAccepted?.network, NETWORK_V2);
  assert.equal(echoedAccepted?.amount, TICKS_AMOUNT_ATOMIC);
  assert.equal(echoedAccepted?.maxAmountRequired, undefined);
  assert.equal(echoedAccepted?.resource, undefined);
  assert.equal(echoedAccepted?.description, undefined);
  assert.equal(echoedAccepted?.mimeType, undefined);
  assert.deepEqual(echoedAccepted, echoedReqs, "accepted must match our sanitized requirements");
  const cheapAccepted = facilitatorBody(
    JSON.stringify({
      x402Version: 2,
      accepted: {
        scheme: "exact",
        network: NETWORK_V2,
        asset: USDC_BASE,
        amount: "1",
        payTo: PAY_TO,
        maxTimeoutSeconds: 60,
        extra: { name: "USD Coin", version: "2" },
      },
      payload: v1Exact.payload,
    }),
    ticksReqs,
  );
  assert.equal(
    (cheapAccepted.paymentPayload as { accepted?: { amount?: string } }).accepted?.amount,
    TICKS_AMOUNT_ATOMIC,
    "client accepted.amount must not lower the price sent to CDP",
  );
  assert.equal(
    facilitatorFailureDetail({
      errorType: "invalid_request",
      errorMessage: "'paymentPayload' is invalid: must match one of [x402V2PaymentPayload, x402V1PaymentPayload]",
    }),
    "invalid_request: 'paymentPayload' is invalid: must match one of [x402V2PaymentPayload, x402V1PaymentPayload]",
  );
  assert.equal(
    facilitatorFailureDetail({
      isValid: false,
      invalidReason: "insufficient_funds",
      invalidMessage: "payer does not have enough USDC",
      payer: "0x1111111111111111111111111111111111111111",
    }),
    "insufficient_funds: payer does not have enough USDC",
  );
  assert.equal(facilitatorFailureDetail({ payer: "0x1111111111111111111111111111111111111111" }), "");
  const baggyProblems = cdpFacilitatorBodyProblems({
    x402Version: 2,
    paymentPayload: {
      x402Version: 2,
      accepted: {
        scheme: "exact",
        network: NETWORK_V2,
        asset: USDC_BASE,
        amount: TICKS_AMOUNT_ATOMIC,
        payTo: PAY_TO,
        maxTimeoutSeconds: 60,
        extra: paymentExtra("ticks"),
      },
      payload: v1Exact.payload,
    },
    paymentRequirements: (wellFormed.paymentRequirements as Record<string, unknown>),
  });
  assert.ok(
    baggyProblems.some((p) => p.includes("EIP-712") || p.includes("tableWhole") || p.includes("pagePriceAtomic")),
    baggyProblems.join("; "),
  );

  const hybrid400 = {
    x402Version: 1,
    paymentPayload: {
      ...v1Exact,
      resource: "https://ticks.bnm.farm/ticks",
      extensions: { bazaar: bazaarExtension("ticks") },
    },
    paymentRequirements: ticksReqs,
    paymentHeader: JSON.stringify(v1Exact),
  };
  const hybridProblems = cdpFacilitatorBodyProblems(hybrid400);
  assert.ok(hybridProblems.some((p) => p.includes("paymentHeader")), hybridProblems.join("; "));
  assert.ok(
    hybridProblems.some((p) => p.includes("resource") || p.includes("extensions") || p.includes("CAIP-2")),
    hybridProblems.join("; "),
  );

  const captured: { path: string; status: number; problems: string[] }[] = [];
  const mockFacilitator = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on("end", () => {
      let parsed: unknown = {};
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        parsed = {};
      }
      const problems = cdpFacilitatorBodyProblems(parsed);
      const path = req.url || "";
      const status = problems.length ? 400 : 200;
      captured.push({ path, status, problems });
      res.writeHead(status, { "Content-Type": "application/json" });
      if (status === 400) {
        res.end(JSON.stringify({ errorType: "invalid_request", errorMessage: problems[0] }));
        return;
      }
      if (path.endsWith("/verify")) {
        res.end(JSON.stringify({ isValid: true }));
        return;
      }
      res.end(JSON.stringify({ success: true, transaction: `0x${"cd".repeat(32)}` }));
    });
  });
  await new Promise<void>((resolve) => mockFacilitator.listen(0, "127.0.0.1", resolve));
  const mockPort = (mockFacilitator.address() as AddressInfo).port;
  const mockBase = `http://127.0.0.1:${mockPort}`;
  const hybridRes = await fetch(`${mockBase}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(hybrid400),
  });
  assert.equal(hybridRes.status, 400, "old persist hybrid is the live CDP 400");
  const wellRes = await fetch(`${mockBase}/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(wellFormed),
  });
  assert.equal(wellRes.status, 200, "well-formed v2 verify body is accepted");

  await withServer(
    {
      X402_FACILITATOR_URL: mockBase,
      X402_SKIP_SETTLE: undefined,
      TICKS_DIR: "",
      TICKS_PATH: "",
      CDP_API_KEY_ID: undefined,
      CDP_API_KEY_SECRET: undefined,
    },
    async (base) => {
      captured.length = 0;
      const paid = await fetch(`${base}${TICKS_PATH}`, {
        headers: { "X-PAYMENT": JSON.stringify(v1Exact) },
      });
      assert.equal(paid.status, 200, "door posts the well-formed body and serves after mock settle");
      assert.ok(captured.some((c) => c.path === "/verify" && c.status === 200));
      assert.ok(captured.some((c) => c.path === "/settle" && c.status === 200));
      assert.equal(captured.every((c) => c.problems.length === 0), true);
      const receiptHdr = paid.headers.get("payment-response");
      const receiptHdrV1 = paid.headers.get("x-payment-response");
      assert.ok(receiptHdr, "paid 200 sets PAYMENT-RESPONSE when settle returned txHash");
      assert.equal(receiptHdr, receiptHdrV1, "dual-expose PAYMENT-RESPONSE and X-PAYMENT-RESPONSE");
      const receipt = JSON.parse(Buffer.from(receiptHdr ?? "", "base64").toString("utf8")) as {
        success?: boolean;
        transaction?: string;
        network?: string;
        payer?: string;
      };
      assert.equal(receipt.success, true);
      assert.equal(receipt.transaction, `0x${"cd".repeat(32)}`);
      assert.match(receipt.transaction ?? "", /^0x[0-9a-fA-F]{64}$/);
      assert.equal(receipt.payer, "0x1111111111111111111111111111111111111111");
      assert.ok(receipt.network === NETWORK_V1 || receipt.network === NETWORK_V2);

      captured.length = 0;
      const bare = await fetch(`${base}${TICKS_PATH}`, {
        headers: { "X-PAYMENT": JSON.stringify({ x402Version: 2, scheme: "exact", network: NETWORK_V2 }) },
      });
      assert.equal(bare.status, 402, "header with no authorization stays 402");
      const bareBody = (await bare.json()) as { error?: string; accepts?: { payTo?: string }[] };
      assert.match(bareBody.error ?? "", /missing the signed authorization and signature/);
      assert.equal(bareBody.accepts?.[0]?.payTo, PAY_TO, "missing-authorization 402 keeps payment requirements");
      assert.equal(captured.length, 0, "missing authorization must not POST to the facilitator");

      captured.length = 0;
      const nested = Buffer.from(
        Buffer.from(JSON.stringify(v2Exact), "utf8").toString("base64"),
        "utf8",
      ).toString("base64");
      const nestedPaid = await fetch(`${base}${TICKS_PATH}`, {
        headers: { "PAYMENT-SIGNATURE": nested },
      });
      assert.equal(nestedPaid.status, 200, "base64-in-base64 v2 PAYMENT-SIGNATURE still settles");
      assert.ok(captured.some((c) => c.path === "/verify" && c.status === 200));
      assert.ok(captured.every((c) => c.problems.length === 0));
    },
  );
  await new Promise<void>((resolve, reject) =>
    mockFacilitator.close((err) => (err ? reject(err) : resolve())),
  );

  const failFacilitator = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on("end", () => {
      let parsed: unknown = {};
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        parsed = {};
      }
      const problems = cdpFacilitatorBodyProblems(parsed);
      const path = req.url || "";
      if (problems.length) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ errorType: "invalid_request", errorMessage: problems[0] }));
        return;
      }
      if (path.endsWith("/verify")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ isValid: true }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: false, errorReason: "invalid_exact_evm_extra_field", transaction: "" }));
    });
  });
  await new Promise<void>((resolve) => failFacilitator.listen(0, "127.0.0.1", resolve));
  const failPort = (failFacilitator.address() as AddressInfo).port;
  await withServer(
    {
      X402_FACILITATOR_URL: `http://127.0.0.1:${failPort}`,
      X402_SKIP_SETTLE: undefined,
      TICKS_DIR: "",
      TICKS_PATH: "",
      CDP_API_KEY_ID: undefined,
      CDP_API_KEY_SECRET: undefined,
    },
    async (base) => {
      const paid = await fetch(`${base}${TICKS_PATH}`, {
        headers: { "X-PAYMENT": JSON.stringify(v1Exact) },
      });
      assert.equal(paid.status, 402, "settle without a txHash stays 402");
      const failHdr = paid.headers.get("payment-response");
      assert.ok(failHdr, "settle-failed 402 still sets PAYMENT-RESPONSE");
      const failReceipt = JSON.parse(Buffer.from(failHdr ?? "", "base64").toString("utf8")) as {
        success?: boolean;
        errorReason?: string;
        transaction?: string;
      };
      assert.equal(failReceipt.success, false);
      assert.equal(failReceipt.errorReason, "settlement_failed");
      assert.equal(failReceipt.transaction, "");
      const unpaid = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(unpaid.status, 402);
      assert.equal(unpaid.headers.get("payment-response"), null, "unpaid 402 has no settlement receipt");
      const body402 = (await unpaid.json()) as { accepts: { extra?: { name?: string; tableWhole?: boolean }; payTo?: string }[] };
      assert.equal(body402.accepts[0]?.payTo, PAY_TO);
      assert.equal(body402.accepts[0]?.extra?.name, "USD Coin");
      assert.equal(body402.accepts[0]?.extra?.tableWhole, true);
    },
  );
  await new Promise<void>((resolve, reject) =>
    failFacilitator.close((err) => (err ? reject(err) : resolve())),
  );

  const habitWlDir = mkdtempSync(join(tmpdir(), "warning-letters-habit-"));
  writeFileSync(
    join(habitWlDir, "snapshot.json"),
    JSON.stringify({
      ok: true,
      product: "fda-warning-letter-bodies",
      status: "ok",
      fetchedAt: "2026-09-02T13:46:18.671Z",
      asOf: "2026-08-24",
      sources: {
        listing:
          "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters",
      },
      letters: [
        {
          id: "peak-performance-peptides-735127-08242026",
          firm: "Peak Performance Peptides",
          cms: "735127",
          issuedOn: "2026-08-24",
          subject: "Unapproved New Drugs/Misbranded",
          sourceUrl:
            "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/peak-performance-peptides-735127-08242026",
          body: "WARNING LETTER\nAugust 24, 2026\nRE: newer letter body.",
        },
        {
          id: "citra100mg-722606-03042026",
          firm: "Citra100mg",
          cms: "722606",
          issuedOn: "2026-03-04",
          subject: "Unapproved New Drugs/Misbranded",
          sourceUrl:
            "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
          body: "WARNING LETTER\nMarch 4, 2026\nRE: older letter body.",
        },
      ],
    }),
  );
  const habitTicksDir = mkdtempSync(join(tmpdir(), "ticks-habit-"));
  writeFileSync(
    join(habitTicksDir, "board.json"),
    JSON.stringify({
      fetchedAt: "2026-08-31T01:21:22.344Z",
      rows: [
        {
          id: "cattle-bf-feeder-steer",
          group: "cattle",
          commodity: "Feeder steers",
          market: "Blackfoot Livestock Auction",
          unit: "$/cwt",
          price: 376.57,
          asOf: "2026-08-14",
          source: "Blackfoot Livestock Auction representative sales",
          sourceUrl: "https://blackfootlivestockauction.com/representative-sales/",
        },
      ],
      failed: [],
      history: { points: [], emptyReports: [], series: [] },
    }),
  );

  await withServer(
    {
      WARNING_LETTERS_DIR: habitWlDir,
      WARNING_LETTERS_TTL_MS: String(24 * 3600 * 1000),
      TICKS_DIR: habitTicksDir,
      TICKS_AMS_DIR: join(habitTicksDir, "no-ams"),
      X402_SKIP_SETTLE: "1",
      FORM_483_DIR: join(tmpdir(), "form-483-absent-habit-"),
    },
    async (base) => {
      const unpaid = await fetch(`${base}${WARNING_LETTERS_PATH}`);
      assert.equal(unpaid.status, 402, "unpaid still 402");

      const paidNewest = await fetch(`${base}${WARNING_LETTERS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidNewest.status, 200);
      const newest = (await paidNewest.json()) as { ids?: string[]; records?: { id: string }[] };
      assert.deepEqual(newest.ids, ["peak-performance-peptides-735127-08242026", "citra100mg-722606-03042026"]);

      const paidId = await fetch(`${base}${WARNING_LETTERS_PATH}?id=citra100mg-722606-03042026`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(paidId.status, 200, "?id= still works");
      const one = (await paidId.json()) as { ids?: string[]; recordCount?: number };
      assert.deepEqual(one.ids, ["citra100mg-722606-03042026"]);

      const paidBefore = await fetch(`${base}${WARNING_LETTERS_PATH}?before=peak-performance-peptides-735127-08242026`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(paidBefore.status, 200, "?before= still works");
      const older = (await paidBefore.json()) as { ids?: string[] };
      assert.deepEqual(older.ids, ["citra100mg-722606-03042026"]);

      const sinceNewerUnpaid = await fetch(`${base}${WARNING_LETTERS_PATH}?since=citra100mg-722606-03042026`);
      assert.equal(sinceNewerUnpaid.status, 402, "since with new rows is still unpaid 402");
      const sinceNewer = await fetch(`${base}${WARNING_LETTERS_PATH}?since=citra100mg-722606-03042026`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(sinceNewer.status, 200);
      const delta = (await sinceNewer.json()) as { ids?: string[]; recordCount?: number; letters?: { publishedAt?: string }[] };
      assert.deepEqual(delta.ids, ["peak-performance-peptides-735127-08242026"], "since returns only newer ids");
      assert.equal(delta.recordCount, 1);
      assert.equal(delta.letters?.[0]?.publishedAt, "2026-08-24");

      const sinceEmpty = await fetch(`${base}${WARNING_LETTERS_PATH}?since=peak-performance-peptides-735127-08242026`);
      assert.equal(sinceEmpty.status, 304, "since with no new rows is 304 unpaid");
      assert.ok(sinceEmpty.headers.get("etag"));
      const sinceEmptyPaid = await fetch(`${base}${WARNING_LETTERS_PATH}?since=peak-performance-peptides-735127-08242026`, {
        headers: { "X-PAYMENT": "test" },
      });
      assert.equal(sinceEmptyPaid.status, 200, "paid empty since is recordCount 0, not a pretend letter");
      const emptyPage = (await sinceEmptyPaid.json()) as {
        recordCount?: number;
        ids?: string[];
        records?: unknown[];
        asOf?: string;
        fetchedAt?: string;
      };
      assert.equal(emptyPage.recordCount, 0);
      assert.deepEqual(emptyPage.ids, []);
      assert.deepEqual(emptyPage.records, []);
      assert.equal(emptyPage.asOf, "2026-08-24");
      assert.equal(emptyPage.fetchedAt, "2026-09-02T13:46:18.671Z");

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
        paths?: Record<string, { get?: { parameters?: { name?: string }[]; responses?: Record<string, { description?: string } | unknown> } }>;
        info?: { "x-guidance"?: string };
        "x-agentcash-guidance"?: { etag?: string; updateCadence?: string; http429?: string };
      };
      const wlParams = spec.paths?.[WARNING_LETTERS_PATH]?.get?.parameters?.map((p) => p.name) ?? [];
      assert.ok(wlParams.includes("since"));
      assert.ok(spec.paths?.[WARNING_LETTERS_PATH]?.get?.responses?.["304"]);
      assert.ok(spec.paths?.[TICKS_PATH]?.get?.responses?.["304"]);
      assert.ok(spec.paths?.[TICKS_PATH]?.get?.responses?.["429"]);
      const ticks402Desc = (spec.paths?.[TICKS_PATH]?.get?.responses?.["402"] as { description?: string } | undefined)
        ?.description ?? "";
      assert.match(ticks402Desc, /Unpaid 402 does not include ETag/);
      assert.ok((spec.info?.["x-guidance"] ?? "").includes("?since="));
      assert.ok(spec["x-agentcash-guidance"]?.etag?.includes("Paid 200"));
      assert.ok(spec["x-agentcash-guidance"]?.etag?.includes("Unpaid 402 does not"));
      const sampleHow = (await (await fetch(`${base}${SAMPLE_PATH}`)).json()) as { howToUse?: string[] };
      assert.ok(
        sampleHow.howToUse?.some((line) => line.includes("unpaid 402 has no ETag")),
        "sample Table rebuy must not claim unpaid 402 exposes ETag",
      );

      const buyerCadence =
        "Refreshed twice daily, about 07:45 and 19:45 America/Boise. An unchanged official asOf means there is no new data.";
      const opsLeaks = [
        "Walk every live well-known paid door",
        "Skip only the recrawl when official asOf is unchanged",
        "Imagine window",
        "Official collect may see upstream 429s",
      ];
      const shop = (await (await fetch(`${base}/`)).json()) as { note?: string };
      const wk = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as {
        instructions?: string;
        extra?: { since?: string; etag?: string; updateCadence?: string; http429?: string; resourceCount?: number };
        resources?: string[];
      };
      const llmsBody = await (await fetch(`${base}${LLMS_PATH}`)).text();
      const openApiText = JSON.stringify(spec);
      for (const surface of [shop.note ?? "", llmsBody, JSON.stringify(wk), openApiText]) {
        for (const leak of opsLeaks) {
          assert.equal(surface.includes(leak), false, `buyer surface still has ops copy: ${leak}`);
        }
        assert.ok(surface.includes(buyerCadence), "buyer cadence line is on every public surface");
      }
      assert.equal(shop.note, wk.instructions?.slice(wk.instructions.indexOf("Extracted-body doors"))?.split(" Free 3-row")[0]);
      assert.equal(wk.extra?.updateCadence, buyerCadence);
      assert.equal(spec["x-agentcash-guidance"]?.updateCadence, buyerCadence);
      assert.ok(shop.note?.includes("HTTP 429 is not a SKU"));
      assert.ok(shop.note?.includes("honor Retry-After"));
      assert.ok(shop.note?.includes("?id="));
      assert.ok(shop.note?.includes("If-None-Match"));
      assert.ok(wk.extra?.http429?.includes("HTTP 429 is not a SKU"));
      assert.ok(wk.extra?.http429?.includes("honor Retry-After"));
      assert.equal(wk.extra?.http429?.includes("Official collect"), false);
      assert.ok(wk.extra?.since?.includes("?since="));
      assert.ok(wk.extra?.etag?.includes("If-None-Match"));
      assert.ok(wk.extra?.updateCadence?.includes("America/Boise"));
      assert.ok(wk.extra?.http429?.includes("429"));
      assert.equal(wk.extra?.resourceCount, PUBLIC_BAZAAR_SKUS.length);
      assert.equal(wk.resources?.length, PUBLIC_BAZAAR_SKUS.length);

      assert.ok(llmsBody.includes("?since="));
      assert.ok(llmsBody.includes("If-None-Match"));
      assert.ok(llmsBody.includes("## Table rebuy"), "llms.txt must teach /ticks ETag rebuy");
      assert.ok(llmsBody.includes("paid 200"), "Table rebuy must say ETag arrives on the paid 200");
      assert.ok(llmsBody.includes("unpaid 402"), "Table rebuy must say unpaid 402 has no ETag");
      assert.ok(wk.extra?.etag?.includes("pay once"), "well-known etag copy must spell the rebuy habit");
      assert.ok(wk.extra?.etag?.includes("Paid 200"), "well-known etag copy must not claim unpaid 402 sends ETag");
      assert.ok(wk.extra?.etag?.includes("Unpaid 402 does not send ETag"));
      const ticksBazaar = bazaarExtension("ticks") as {
        info?: { input?: { headers?: Record<string, string>; queryParams?: Record<string, string> } };
      };
      assert.deepEqual(ticksBazaar.info?.input?.headers, { "If-None-Match": "" });
      assert.deepEqual(ticksBazaar.info?.input?.queryParams, { since: "" });
      const iaBazaar = bazaarExtension("import-alerts") as {
        info?: { input?: { headers?: Record<string, string> } };
      };
      assert.deepEqual(iaBazaar.info?.input?.headers, { "If-None-Match": "" });

      const unpaidTicks = await fetch(`${base}${TICKS_PATH}`);
      assert.equal(unpaidTicks.status, 402, "unpaid /ticks still 402");
      assert.equal(unpaidTicks.headers.get("etag"), null, "unpaid 402 does not include ETag");
      assert.match(
        unpaidTicks.headers.get("access-control-expose-headers") ?? "",
        /ETag/,
        "CORS may list ETag on 402 for the later paid 200",
      );
      const unpaidAlerts = await fetch(`${base}${IMPORT_ALERTS_PATH}`);
      assert.equal(unpaidAlerts.status, 402, "unpaid /import-alerts still 402");
      assert.equal(unpaidAlerts.headers.get("etag"), null, "unpaid import-alerts 402 does not include ETag");
      const paidTicks = await fetch(`${base}${TICKS_PATH}`, { headers: { "X-PAYMENT": "test" } });
      assert.equal(paidTicks.status, 200);
      const ticksEtag = paidTicks.headers.get("etag");
      assert.ok(ticksEtag, "paid /ticks sends ETag");
      const notModified = await fetch(`${base}${TICKS_PATH}`, { headers: { "If-None-Match": ticksEtag ?? "" } });
      assert.equal(notModified.status, 304, "ticks ETag 304 when unchanged");
      assert.equal(notModified.headers.get("etag"), ticksEtag);
      const staleMatch = await fetch(`${base}${TICKS_PATH}`, { headers: { "If-None-Match": '"nope"' } });
      assert.equal(staleMatch.status, 402, "stale If-None-Match still unpaid 402");
      const sinceTable = await fetch(`${base}${TICKS_PATH}?since=2026-08-31T01:21:22.344Z`);
      assert.equal(sinceTable.status, 304, "table ?since= matching fetchedAt is 304");
    },
  );

  console.log("ticks-door tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
