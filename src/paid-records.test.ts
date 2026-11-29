import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AIR_LETTER_TYPE,
  AWA_TYPE,
  BIS_ORDER_TYPE,
  CFPB_ORDER_TYPE,
  CFTC_ORDER_TYPE,
  CMA_CA98_TYPE,
  EMA_REFERRALS_TYPE,
  DENOVO_ORDER_TYPE,
  FDIC_ORDER_TYPE,
  FERC_ORDER_TYPE,
  FIFRA_ORDER_TYPE,
  FINCEN_ORDER_TYPE,
  FORM_483_TYPE,
  FRB_ORDER_TYPE,
  FTC_WL_TYPE,
  GMP_MD_TYPE,
  GMP_TYPE,
  ICO_MPN_TYPE,
  IMPORT_ALERT_TYPE,
  MARINERS_D11_TYPE,
  MARINERS_TYPE,
  NCUA_ORDER_TYPE,
  OCC_CD_TYPE,
  OFAC_ORDER_TYPE,
  PCAC_TYPE,
  PHMSA_ORDERS_TYPE,
  AAIB_REPORTS_TYPE,
  DEFAULT_PAID_BODY_WINDOW,
  EXTRACTED_BODY_SKUS,
  RECORD_FIELDS,
  SUPERFUND_ROD_TYPE,
  SWISSPAR_TYPE,
  TICKS_CACHE_SOURCE,
  TTB_OIC_TYPE,
  UNTITLED_LETTER_TYPE,
  WARNING_LETTER_TYPE,
  honestFetchedAt,
  isoFromOfficialDate,
  isPlausibleDate,
  decorateExtractedBodyManifest,
  UNKNOWN_CATALOG_ID_BEFORE_HINT,
  FREE_OFFICIAL_DEEP_LINK_KEYS,
  stripOfficialDeepLinksFromFreeCard,
  newestOfficialTextsCopy,
  olderChunkCopy,
  paidBodyCatalogNote,
  paidBodyOptsFromSearch,
  paidBodyQueryPath,
  paidBodyWindow,
  COLLECT_CADENCE,
  extractedIdMissing,
  HTTP_429_COPY,
  ifNoneMatchHits,
  newerSinceCopy,
  slicePaidCatalog,
  snapshotEtag,
  tableUnchangedSince,
  SINGLE_DOC_AMOUNT_ATOMIC,
  normalizeCardRecords,
  normalizeForm483Records,
  normalizeImportAlertRecords,
  normalizeMarinersRecords,
  normalizeTicksRecords,
  normalizeWarningLetterRecords,
  paidAirLettersBody,
  paidAwaBody,
  paidBisOrdersBody,
  paidCfpbOrdersBody,
  paidCftcOrdersBody,
  paidCmaCa98Body,
  paidEmaReferralsBody,
  paidDenovoOrdersBody,
  paidFdicOrdersBody,
  paidFercOrdersBody,
  paidFifraOrdersBody,
  paidFincenOrdersBody,
  paidForm483Body,
  paidFrbOrdersBody,
  paidFtcWlBody,
  paidGmpBody,
  paidGmpMdBody,
  paidIcoMpnBody,
  paidImportAlertsBody,
  paidMarinersBody,
  paidMarinersD11Body,
  paidNcuaOrdersBody,
  paidOccCdBody,
  paidOfacOrdersBody,
  paidPcacBody,
  paidPhmsaOrdersBody,
  paidAaibReportsBody,
  paidSuperfundRodsBody,
  paidSwissparBody,
  paidTicksBody,
  paidTtbOicBody,
  paidUntitledLettersBody,
  paidWarningLettersBody,
} from "./paid-records.js";

const fixturesRoot = join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures");

function letter(n: number, date: string, extra: Record<string, unknown> = {}) {
  return {
    id: `firm-${n}-${date.replaceAll("-", "")}`,
    firm: `Firm ${n}`,
    issuedOn: date,
    publishedOn: date,
    recordDate: date,
    sourceUrl: `https://www.fda.gov/media/${1000 + n}/download`,
    body: `This document lists observations.\nOBSERVATION 1\n${"x".repeat(200)}`,
    ...extra,
  };
}

async function main(): Promise<void> {
  assert.equal(isPlausibleDate("2825-01-21"), false);
  assert.equal(isPlausibleDate("2026-08-12"), true);
  assert.equal(isPlausibleDate(""), false);
  assert.equal(honestFetchedAt("2825-01-21T00:00:00Z"), null);
  assert.equal(honestFetchedAt("2026-08-23T10:29:03Z"), "2026-08-23T10:29:03Z");

  const ticksCache = {
    ok: true as const,
    product: "idaho-hay-feeder-ticks" as const,
    sources: ["Twin Falls", "Blackfoot"],
    status: "ok" as const,
    reason: null,
    fetchedAt: "2026-08-23T10:29:03Z",
    ticks: [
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
      {
        id: "cattle-tf-feeder-steer",
        group: "cattle",
        commodity: "Feeder steers",
        market: "Twin Falls Livestock Commission (Wednesday auction)",
        unit: "$/cwt",
        price: 400.2,
        asOf: "2026-08-12",
        source: "Twin Falls Livestock Commission market report",
        sourceUrl: "http://www.twinfallslivestock.com/wed.pdf",
      },
      {
        id: "hay-id-poison",
        group: "hay",
        market: "Idaho Direct Hay",
        asOf: "2825-01-21",
        sourceUrl: "https://www.ams.usda.gov/mnreports/ams_3056.pdf",
      },
    ],
    failed: [],
    history: { points: [], emptyReports: [], series: [] },
  };

  const ticksA = paidTicksBody(ticksCache);
  const ticksB = paidTicksBody(structuredClone(ticksCache));
  assert.deepEqual(ticksA.records, ticksB.records, "ticks normalize is deterministic");
  assert.equal(JSON.stringify(ticksA.records), JSON.stringify(ticksB.records));
  assert.deepEqual(ticksA.ticks, ticksCache.ticks, "existing ticks[] keys stay");
  assert.deepEqual(ticksA.sources, ticksCache.sources);
  assert.equal(ticksA.product, "idaho-hay-feeder-ticks");
  assert.equal(ticksA.fetchedAt, "2026-08-23T10:29:03Z");
  assert.equal(ticksA.asOf, "2026-08-14");
  assert.equal(ticksA.source, TICKS_CACHE_SOURCE);
  assert.equal(ticksA.recordCount, 3);
  assert.equal(ticksA.records[0]?.id, "cattle-bf-feeder-steer");
  assert.equal(ticksA.records[0]?.date, "2026-08-14");
  assert.equal(ticksA.records[0]?.firm, "Blackfoot Livestock Auction");
  assert.equal(ticksA.records[0]?.type, "cattle");
  assert.equal(ticksA.records[2]?.id, "hay-id-poison");
  assert.equal(ticksA.records[2]?.date, null, "year-2825 is not sold as asOf");
  assert.deepEqual(Object.keys(ticksA.records[0] ?? {}).sort(), [...RECORD_FIELDS].sort());

  const letters = [
    letter(1, "2026-07-01"),
    letter(2, "2026-07-31"),
    letter(3, "2026-06-15"),
    letter(4, "2026-08-12"),
    letter(5, "2026-05-01"),
    letter(6, "2026-08-01"),
    letter(7, "2825-01-21", { issuedOn: "2825-01-21", publishedOn: "2026-02-03", recordDate: "2026-01-21" }),
    { id: "empty-body", firm: "No Text Inc", publishedOn: "2026-08-12", sourceUrl: "https://www.fda.gov/media/1/download", body: "" },
  ];

  const f483Snap = {
    ok: true as const,
    product: "fda-form-483-bodies" as const,
    status: "ok" as const,
    reason: null,
    fetchedAt: "2026-08-23T10:30:48.442Z",
    asOf: "2825-01-21",
    sources: {
      listing: "https://www.fda.gov/about-fda/office-inspections-and-investigations/oii-foia-electronic-reading-room",
    },
    letters,
  };
  const f483A = paidForm483Body(f483Snap);
  const f483B = paidForm483Body(structuredClone(f483Snap));
  assert.deepEqual(f483A.records, f483B.records, "483 normalize is deterministic");
  assert.deepEqual(f483A.records, normalizeForm483Records(f483Snap), "catalog under the default window stays complete");
  assert.equal(f483A.letters.length, 7, "paid letters[] are official extracted bodies only");
  assert.equal(f483A.letters[0]?.firm, "Firm 4", "paid letters[] are newest-first");
  assert.ok(f483A.recordCount > 5, "paid records grow past the old first-slice 5");
  assert.equal(f483A.recordCount, 7);
  assert.equal(f483A.catalogCount, 7);
  assert.equal(f483A.paidWindow, DEFAULT_PAID_BODY_WINDOW);
  assert.equal(f483A.asOf, "2026-08-12", "year-2825 snapshot asOf is replaced by latest plausible record date");
  assert.equal(f483A.records[0]?.id, "firm-4-20260812");
  assert.equal(f483A.records[0]?.type, FORM_483_TYPE);
  assert.equal(f483A.records.find((r) => r.id === "firm-7-28250121")?.date, "2026-02-03");
  assert.ok(!f483A.records.some((r) => r.id === "empty-body"));
  assert.ok(!f483A.letters.some((row) => row.id === "empty-body"));
  assert.equal(f483A.source.includes("oii-foia-electronic-reading-room"), true);

  const futureFetch = "2026-10-23T03:19:28.779Z";
  const futureBody = "This document lists observations.\nOBSERVATION 1\n" + "x".repeat(220);
  const futureLetters = [
    {
      id: "corerx-inc-195629",
      mediaId: "195629",
      firm: "CoreRX Inc.",
      fei: "3007209985",
      recordDate: "2025-03-20",
      publishedOn: "2026-10-20",
      issuedOn: "2028-03-20",
      sourceUrl: "https://www.fda.gov/media/195629/download",
      body: futureBody,
    },
    {
      id: "victory-medical-center-pharmacy-195803",
      firm: "Victory Medical Center Pharmacy",
      recordDate: "2026-09-10",
      publishedOn: "2026-10-21",
      issuedOn: "2026-09-10",
      sourceUrl: "https://www.fda.gov/media/195803/download",
      body: futureBody,
    },
  ];
  const futureManifest = decorateExtractedBodyManifest({
    fetchedAt: futureFetch,
    asOf: "2028-03-20",
    letters: futureLetters,
  });
  assert.equal(futureManifest.asOf, "2026-10-21", "future asOf falls back to the newest trusted field");
  assert.ok(String(futureManifest.asOf) <= futureFetch.slice(0, 10));
  const futureRows = futureManifest.letters as Array<Record<string, unknown>>;
  const corerx = futureRows.find((row) => row.id === "corerx-inc-195629");
  assert.equal(corerx?.issuedOn, "2028-03-20", "raw DATE ISSUED stays on issuedOn");
  assert.equal(corerx?.date, "2026-10-20", "trusted date skips 2028 and uses publishedOn");
  assert.equal(corerx?.publishedAt, "2026-10-20");
  assert.equal(corerx?.recordDate, "2025-03-20");
  assert.notEqual(futureRows[0]?.date, "2028-03-20");
  const futurePaid = paidForm483Body(
    { fetchedAt: futureFetch, asOf: "2028-03-20", letters: futureLetters },
    { since: "2028-03-20" },
  );
  assert.equal(futurePaid.asOf, "2026-10-21");
  assert.equal(futurePaid.since, null, "a 2028 since= watermark is not applied");
  assert.equal(futurePaid.recordCount, 2, "records newer than a bogus 2028 watermark are still sold");
  assert.equal(futurePaid.records.find((row) => row.id === "corerx-inc-195629")?.date, "2026-10-20");
  assert.ok(!futurePaid.records.some((row) => row.date === "2028-03-20"));
  const caughtUp = paidForm483Body(
    { fetchedAt: futureFetch, asOf: "2026-10-21", letters: futureLetters },
    { since: "2026-12-31" },
  );
  assert.equal(caughtUp.since, "2026-12-31", "a same-year future since= stays a caught-up cursor");
  assert.equal(caughtUp.recordCount, 0, "nothing newer than 2026-12-31 is an empty delta, not the newest page");
  const futureCard = paidPhmsaOrdersBody({
    fetchedAt: futureFetch,
    asOf: "2026-09-28",
    cards: [
      {
        id: "32026030NOPV-pco",
        institution: "BRIDGER PIPELINE LLC",
        date: "2028-03-20",
        publishedOn: "2026-09-28",
        body: "x".repeat(40),
        sourceUrl: "https://primis.phmsa.dot.gov/enforcement-documents/32026030NOPV/order.pdf",
      },
    ],
  });
  assert.equal(futureCard.records[0]?.date, "2026-09-28", "card doors skip a future date for the next sane field");
  assert.equal(futureCard.asOf, "2026-09-28");

  const wlLetters = letters.map((row, i) => ({
    ...row,
    cms: String(700000 + i),
    subject: "CGMP",
    sourceUrl: `https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/${row.id}`,
  }));
  const wlSnap = {
    ok: true as const,
    product: "fda-warning-letter-bodies" as const,
    status: "ok" as const,
    reason: null,
    fetchedAt: "2026-08-19T15:20:36.317Z",
    asOf: "2026-08-12",
    sources: {
      listing:
        "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/warning-letters",
    },
    letters: wlLetters,
  };
  const wlA = paidWarningLettersBody(wlSnap);
  const wlB = paidWarningLettersBody(structuredClone(wlSnap));
  assert.deepEqual(wlA.records, wlB.records, "warning-letter normalize is deterministic");
  assert.deepEqual(wlA.records, normalizeWarningLetterRecords(wlSnap));
  assert.equal(wlA.letters[0]?.cms, "700003", "paid letters[] are newest-first (firm-4)");
  assert.ok(wlA.recordCount > 5);
  assert.equal(wlA.recordCount, 7);
  assert.equal(wlA.catalogCount, 7);
  assert.equal(wlA.paidWindow, DEFAULT_PAID_BODY_WINDOW);
  assert.equal(wlA.asOf, "2026-08-12");
  assert.equal(wlA.records[0]?.type, WARNING_LETTER_TYPE);
  assert.equal(
    wlA.records.find((r) => r.id.startsWith("firm-7-"))?.date,
    "2026-02-03",
    "WL issuedOn 2825 is not the sold date; publishedOn is",
  );
  assert.equal(wlA.source.includes("warning-letters"), true);

  const shuffled = paidForm483Body({
    ...f483Snap,
    letters: [...letters].reverse(),
  });
  assert.deepEqual(
    shuffled.records.map((r) => r.id),
    f483A.records.map((r) => r.id),
    "record order is date-desc then id, not cache insertion order",
  );

  assert.equal(isoFromOfficialDate("06/08/2012"), "2012-06-08");
  assert.equal(isoFromOfficialDate("2026-08-17"), "2026-08-17");
  assert.equal(isoFromOfficialDate("2825-01-21"), null);

  function card(n: number, date: string, extra: Record<string, unknown> = {}) {
    return {
      id: `card-${n}`,
      docket: `docket-${n}`,
      institution: `Institution ${n}`,
      date,
      sourceUrl: `https://example.gov/doc/${n}.pdf`,
      body: `Official body ${n}\n${"x".repeat(80)}`,
      ...extra,
    };
  }

  const cards = [
    card(1, "2026-01-01"),
    card(2, "2026-07-31"),
    card(3, "2025-02-21"),
    card(4, "2026-08-12"),
    card(5, "2026-06-22"),
    { id: "empty-card", institution: "No Text Ltd", date: "2026-08-01", sourceUrl: "https://example.gov/empty.pdf", body: "" },
    card(6, "2825-01-21"),
  ];

  const cmaSnap = {
    ok: true as const,
    product: "cma-ca98-infringement-decision-bodies" as const,
    status: "ok" as const,
    reason: null,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-08-12",
    sources: {
      listing: "https://www.gov.uk/cma-cases/financial-services-sector-suspected-anti-competitive-practices",
    },
    cards,
  };
  const cmaA = paidCmaCa98Body(cmaSnap);
  const cmaB = paidCmaCa98Body(structuredClone(cmaSnap));
  assert.deepEqual(cmaA.records, cmaB.records, "cma-ca98 normalize is deterministic");
  assert.deepEqual(cmaA.records, normalizeCardRecords(cmaSnap, CMA_CA98_TYPE));
  assert.equal(cmaA.cards.length, 6, "paid cards[] are official extracted bodies only");
  assert.equal(cmaA.cards[0]?.institution, "Institution 4", "paid cards[] are newest-first");
  assert.ok(cmaA.recordCount > 0, "empty records[] is a fail");
  assert.equal(cmaA.recordCount, 6);
  assert.equal(cmaA.catalogCount, 6);
  assert.equal(cmaA.paidWindow, DEFAULT_PAID_BODY_WINDOW);
  assert.equal(cmaA.asOf, "2026-08-12");
  assert.equal(cmaA.records[0]?.id, "card-4");
  assert.equal(cmaA.records[0]?.firm, "Institution 4");
  assert.equal(cmaA.records[0]?.type, CMA_CA98_TYPE);
  assert.equal(cmaA.records.find((r) => r.id === "card-6")?.date, null, "year-2825 card date is dropped");
  assert.ok(!cmaA.records.some((r) => r.id === "empty-card"));
  assert.deepEqual(Object.keys(cmaA.records[0] ?? {}).sort(), [...RECORD_FIELDS].sort());

  const icoA = paidIcoMpnBody({ ...cmaSnap, product: "ico-institution-mpn-bodies" as const });
  assert.equal(icoA.records[0]?.type, ICO_MPN_TYPE);
  assert.equal(icoA.recordCount, 6);
  assert.equal(icoA.cards.length, 6);
  assert.ok(!icoA.cards.some((row) => row.id === "empty-card"));

  const ftcCards = cards.map((row, i) => ({
    ...row,
    firm: `Firm ${i + 1}`,
    institution: undefined,
  }));
  const ftcA = paidFtcWlBody({
    ok: true as const,
    product: "ftc-bcp-warning-letter-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-06",
    sources: { listing: "https://www.ftc.gov/legal-library/browse/warning-letters" },
    cards: ftcCards,
  });
  assert.equal(ftcA.records[0]?.type, FTC_WL_TYPE);
  assert.equal(ftcA.records[0]?.firm, "Firm 4");
  assert.ok(ftcA.recordCount > 0);

  const untitledA = paidUntitledLettersBody({
    ok: true as const,
    product: "fda-untitled-letter-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-19T22:20:31.840Z",
    asOf: "2026-07-15",
    sources: {
      hub: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/compliance-actions-and-activities/issuance-untitled-letters",
    },
    cards: [
      {
        id: "bayer-healthcare-pharmaceuticals-inc-192241",
        mediaId: "192241",
        firm: "Bayer HealthCare Pharmaceuticals, Inc.",
        date: "2026-04-28",
        sourceUrl: "https://www.fda.gov/media/192241/download",
        body: "The Office of Prescription Drug Promotion has reviewed the promotional communications.",
      },
      {
        mediaId: "193721",
        firm: "Sanofi Vaccines US Inc.",
        date: "2026-07-15",
        sourceUrl: "https://www.fda.gov/media/193721/download",
        body: "Untitled letter body for Beyfortus.",
      },
    ],
  });
  assert.equal(untitledA.records[0]?.type, UNTITLED_LETTER_TYPE);
  assert.equal(untitledA.records[0]?.id, "193721", "mediaId is a stable fallback when id is absent");
  assert.equal(untitledA.records[0]?.date, "2026-07-15");
  assert.equal(untitledA.records[1]?.id, "bayer-healthcare-pharmaceuticals-inc-192241");
  assert.equal(untitledA.source.includes("issuance-untitled-letters"), true);
  assert.ok(untitledA.recordCount > 0);

  const airA = paidAirLettersBody({
    ok: true as const,
    product: "aphis-air-confirmation-letter-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-06-22",
    sources: { listing: "https://www.aphis.usda.gov/confirmation-letters" },
    cards: [
      {
        id: "26-173-01air",
        institution: "KAGOME Co., LTD.",
        docket: "26-173-01air",
        date: "2026-06-22",
        sourceUrl: "https://direct.aphis.usda.gov/sites/default/files/26-173-01air-response.pdf",
        body: "Confirmation of the regulatory status\n26-173-01air\n7 CFR part 340",
      },
    ],
  });
  assert.equal(airA.records[0]?.type, AIR_LETTER_TYPE);
  assert.equal(airA.records[0]?.id, "26-173-01air");
  assert.equal(airA.records[0]?.firm, "KAGOME Co., LTD.");
  assert.ok(airA.recordCount > 0);

  const cftcA = paidCftcOrdersBody({
    ok: true as const,
    product: "cftc-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-31",
    sources: { listing: "https://www.cftc.gov/LawRegulation/EnforcementActions/index.htm" },
    cards: [
      {
        id: "26-04",
        institution: "UBS Financial Services Inc.",
        docket: "26-04",
        date: "2026-07-31",
        sourceUrl: "https://www.cftc.gov/media/14456/ENF_UBSFinancial%20ServicesOrder073126/download",
        body: "ORDER INSTITUTING PROCEEDINGS\nCFTC Docket No. 26-04",
      },
    ],
  });
  assert.equal(cftcA.records[0]?.type, CFTC_ORDER_TYPE);
  assert.equal(cftcA.records[0]?.id, "26-04");
  assert.ok(cftcA.recordCount > 0);

  const fifraA = paidFifraOrdersBody({
    ok: true as const,
    product: "fifra-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-29",
    sources: { listing: "https://yosemite.epa.gov/oa/rhc/epaadmin.nsf" },
    cards: [
      {
        id: "FIFRA-05-2026-0015",
        institution: "Travel Caddy, Inc. dba Travelon",
        docket: "FIFRA-05-2026-0015",
        date: "2026-07-29",
        sourceUrl:
          "https://yosemite.epa.gov/OA/RHC/EPAAdmin.nsf/Filings/F4CB3764E5AB61EA85258E43006880DC/$File/FIFRA-05-2026-0015_CAFO_TravelCaddyIncdbaTravelon_FranklinParkIllinois_14PGS.pdf",
        body: "Consent Agreement and Final Order\nFIFRA-05-2026-0015",
      },
    ],
  });
  assert.equal(fifraA.records[0]?.type, FIFRA_ORDER_TYPE);
  assert.equal(fifraA.records[0]?.id, "FIFRA-05-2026-0015");
  assert.ok(fifraA.recordCount > 0);

  const phmsaA = paidPhmsaOrdersBody({
    ok: true as const,
    product: "phmsa-enforcement-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-31T12:00:00.000Z",
    asOf: "2026-08-03",
    sources: { listing: "https://primis.phmsa.dot.gov/enforcement-documents/PHMSA%20Pipeline%20Enforcement%20Raw%20Data.txt" },
    cards: [
      {
        id: "32026023CAO-corrective-action-order",
        institution: "AMOCO OIL CO",
        docket: "3-2026-023-CAO",
        date: "2026-08-03",
        sourceUrl:
          "https://primis.phmsa.dot.gov/enforcement-documents/32026023CAO/32026023CAO_Corrective%20Action%20Order_08032026_(26-379109).pdf",
        body: "CORRECTIVE ACTION ORDER\nPipeline and Hazardous Materials Safety Administration\nCPF No. 3-2026-023-CAO",
      },
    ],
  });
  assert.equal(phmsaA.records[0]?.type, PHMSA_ORDERS_TYPE);
  assert.equal(phmsaA.records[0]?.id, "32026023CAO-corrective-action-order");
  assert.equal(phmsaA.records[0]?.firm, "AMOCO OIL CO");
  assert.ok(phmsaA.recordCount > 0);

  const aaibA = paidAaibReportsBody({
    ok: true as const,
    product: "aaib-investigation-report-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-31T12:00:00.000Z",
    asOf: "2026-08-20",
    sources: { index: "https://www.gov.uk/aaib-reports" },
    cards: [
      {
        id: "aaib-investigation-to-eurofox-2k-g-cmax",
        aircraft: "Eurofox 2K",
        registration: "G-CMAX",
        date: "2026-08-20",
        sourceUrl:
          "https://assets.publishing.service.gov.uk/media/6a730cd0de77e2943cd3bbe8/Eurofox_2K_G-CMAX_09-26.pdf",
        body: "AAIB Bulletin: G-CMAX AAIB-31440\nAircraft Type and Registration: Eurofox 2K, G-CMAX",
      },
    ],
  });
  assert.equal(aaibA.records[0]?.type, AAIB_REPORTS_TYPE);
  assert.equal(aaibA.records[0]?.id, "aaib-investigation-to-eurofox-2k-g-cmax");
  assert.equal(aaibA.records[0]?.firm, "Eurofox 2K G-CMAX");
  assert.ok(aaibA.recordCount > 0);

  const iaSnap = {
    ok: true as const,
    product: "fda-import-alerts" as const,
    status: "ok" as const,
    reason: null,
    fetchedAt: "2026-08-18T00:56:39.767Z",
    asOf: "2026-08-17",
    sources: {
      catalog: "https://www.accessdata.fda.gov/cms_ia/ialist.html",
    },
    ticks: [
      {
        alertNumber: "16-81",
        type: "DWPE",
        list: "red",
        firm: "Clover Valley Meat Co.",
        country: "AUSTRALIA",
        product: "Alligator & Crocodile, Other Aquatic Species — Crocodile",
        datePublished: "06/08/2012",
        sourceUrl: "https://www.accessdata.fda.gov/cms_ia/importalert_49.html",
        asOf: "2026-08-17",
      },
      {
        alertNumber: "99-05",
        type: "DWPE",
        list: "green",
        firm: "Example Produce Ltd",
        product: "Lettuce",
        datePublished: "08/17/2026",
        sourceUrl: "https://www.accessdata.fda.gov/cms_ia/importalert_258.html",
        asOf: "2026-08-17",
      },
    ],
  };
  const iaA = paidImportAlertsBody(iaSnap);
  const iaB = paidImportAlertsBody(structuredClone(iaSnap));
  assert.deepEqual(iaA.records, iaB.records, "import-alerts normalize is deterministic");
  assert.deepEqual(iaA.records, normalizeImportAlertRecords(iaSnap));
  assert.equal(iaA.ticks[0]?.firm, "Clover Valley Meat Co.", "existing ticks[] stay");
  assert.equal(iaA.recordCount, 2);
  assert.ok(iaA.recordCount > 0);
  assert.equal(iaA.records[0]?.date, "2026-08-17");
  assert.equal(iaA.records[0]?.type, IMPORT_ALERT_TYPE);
  assert.equal(iaA.records[1]?.id, "16-81:red:Clover Valley Meat Co.:Alligator & Crocodile, Other Aquatic Species — Crocodile");
  assert.equal(iaA.records[1]?.date, "2012-06-08", "cms_ia MM/DD/YYYY is mapped, not invented");
  assert.equal(iaA.source.includes("cms_ia/ialist.html"), true);

  const denovoA = paidDenovoOrdersBody({
    ok: true as const,
    product: "fda-denovo-classification-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-28",
    sources: { listing: "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpmn/denovo.cfm" },
    cards: [
      {
        id: "DEN250042",
        institution: "Caristo Diagnostics Ltd.",
        docket: "DEN250042",
        date: "2026-07-28",
        sourceUrl: "https://www.accessdata.fda.gov/cdrh_docs/pdf25/DEN250042.pdf",
        body: "De Novo classification order\nDEN250042\nCaRi-Heart",
      },
      {
        id: "empty-denovo",
        institution: "No Text Devices Ltd",
        date: "2026-07-01",
        sourceUrl: "https://www.accessdata.fda.gov/cdrh_docs/pdf25/empty.pdf",
        body: "",
      },
    ],
  });
  assert.deepEqual(denovoA.records, normalizeCardRecords(denovoA, DENOVO_ORDER_TYPE));
  assert.equal(denovoA.cards.length, 1, "paid cards[] drop empty-body rows");
  assert.ok(denovoA.recordCount > 0, "empty records[] is a fail");
  assert.equal(denovoA.recordCount, 1);
  assert.equal(denovoA.records[0]?.id, "DEN250042");
  assert.equal(denovoA.records[0]?.firm, "Caristo Diagnostics Ltd.");
  assert.equal(denovoA.records[0]?.type, DENOVO_ORDER_TYPE);
  assert.deepEqual(Object.keys(denovoA.records[0] ?? {}).sort(), [...RECORD_FIELDS].sort());
  assert.ok(!denovoA.records.some((r) => r.id === "empty-denovo"));

  const ttbA = paidTtbOicBody({
    ok: true as const,
    product: "ttb-institution-oic-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-06-30",
    sources: { listing: "https://www.ttb.gov/business-central/fo/administrative-cases" },
    cards: [
      {
        id: "21st-amendment",
        institution: "The 21st Amendment Brewery Cafe, LLC",
        docket: "21st-amendment",
        date: "2026-06-30",
        sourceUrl: "https://www.ttb.gov/system/files/2026-07/ABSTMT-21st_Amendment_Brewery_Cafe_Redacted.pdf",
        body: "ABSTRACT AND STATEMENT\nThe 21st Amendment Brewery Cafe, LLC\nOffer-in-Compromise",
      },
    ],
  });
  assert.equal(ttbA.records[0]?.type, TTB_OIC_TYPE);
  assert.equal(ttbA.records[0]?.id, "21st-amendment");
  assert.equal(ttbA.records[0]?.firm, "The 21st Amendment Brewery Cafe, LLC");
  assert.ok(ttbA.recordCount > 0);

  const rodA = paidSuperfundRodsBody({
    ok: true as const,
    product: "epa-superfund-rod-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-08-05",
    sources: {
      listing: "https://cumulis.epa.gov/supercpad/SiteProfiles/index.cfm?fuseaction=second.Cleanup&id=0501275",
    },
    cards: [
      {
        id: "05-711427",
        institution: "Federated Metals Corp. Whiting Superfund Site",
        docket: "05-711427",
        date: "2026-08-05",
        sourceUrl: "https://semspub.epa.gov/work/05/711427.pdf",
        body: "INTERIM RECORD OF DECISION\nFederated Metals Corp. Whiting Superfund Site",
      },
    ],
  });
  assert.equal(rodA.records[0]?.type, SUPERFUND_ROD_TYPE);
  assert.equal(rodA.records[0]?.id, "05-711427");
  assert.ok(rodA.recordCount > 0);

  const pcacA = paidPcacBody({
    ok: true as const,
    product: "fda-pcac-503a-memos" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-24",
    sources: {
      meeting:
        "https://www.fda.gov/advisory-committees/advisory-committee-calendar/july-23-24-2026-meeting-pharmacy-compounding-advisory-committee-07232026",
    },
    cards: [
      {
        id: "emideltide-193344",
        substance: "Emideltide",
        date: "2026-05-11",
        mediaId: "193344",
        sourceUrl: "https://www.fda.gov/media/193344/download",
        body: "FDA Evaluation of Emideltide-Related Bulk Drug Substances",
      },
    ],
  });
  assert.equal(pcacA.records[0]?.type, PCAC_TYPE);
  assert.equal(pcacA.records[0]?.firm, "Emideltide", "PCAC substance is the official subject");
  assert.equal(pcacA.source.includes("pharmacy-compounding-advisory-committee"), true);
  assert.ok(pcacA.recordCount > 0);

  const awaA = paidAwaBody({
    ok: true as const,
    product: "aphis-awa-inspection-observation-text" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-07-07",
    sources: { hub: "https://www.aphis.usda.gov/awa/public-search" },
    cards: [
      {
        id: "utah-state-university-068SJ00001KXrsj",
        firm: "Utah State University",
        date: "2026-07-07",
        sourceUrl:
          "https://aphis.file.force.com/sfc/dist/version/download/?oid=00Dt0000000GyZH&ids=068SJ00001KXrsj&asPdf=false",
        body: "Inspection Report\nUtah State University\n2.31(c)(7) Critical",
      },
    ],
  });
  assert.equal(awaA.records[0]?.type, AWA_TYPE);
  assert.equal(awaA.records[0]?.firm, "Utah State University");
  assert.equal(awaA.source.includes("awa/public-search"), true);
  assert.ok(awaA.recordCount > 0);

  const swissA = paidSwissparBody({
    ok: true as const,
    product: "swisspar-first-auth" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-08-18",
    sources: {
      index: "https://www.swissmedic.ch/swissmedic/en/home/humanarzneimittel/authorisations/swisspar.html",
    },
    cards: [
      {
        id: "rhapsido-70227",
        name: "Rhapsido",
        holder: "Novartis Pharma Schweiz AG",
        date: "2026-08-18",
        sourceUrl:
          "https://www.swissmedic.ch/dam/swissmedic/en/dokumente/zulassung/swisspar/70227-rhapsido-01-swisspar-20280818.pdf.download.pdf/SwissPAR_inkl.%20FI_Rhapsido.pdf",
        body: "Swiss Public Assessment Report\nRhapsido\nMarketing authorisation no.: 70227",
      },
    ],
  });
  assert.equal(swissA.records[0]?.type, SWISSPAR_TYPE);
  assert.equal(swissA.records[0]?.firm, "Novartis Pharma Schweiz AG", "SwissPAR holder is the official firm");
  assert.equal(swissA.source.includes("swisspar.html"), true);
  assert.ok(swissA.recordCount > 0);

  const emaA = paidEmaReferralsBody({
    ok: true as const,
    product: "ema-referral-procedure-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-25T12:00:00.000Z",
    asOf: "2026-08-13",
    sources: {
      index: "https://www.ema.europa.eu/en/documents/report/referrals-output-json-report_en.json",
    },
    cards: [
      {
        id: "tavneos",
        name: "Tavneos",
        date: "2026-08-13",
        sourceUrl:
          "https://www.ema.europa.eu/en/documents/referral/tavneos-article-20-procedure-assessment-report_en.pdf",
        body: "European Medicines Agency\nArticle 20 referral\nCHMP assessment report\nTavneos",
      },
    ],
  });
  assert.equal(emaA.records[0]?.type, EMA_REFERRALS_TYPE);
  assert.equal(emaA.records[0]?.firm, "Tavneos");
  assert.equal(emaA.source.includes("referrals-output-json-report_en.json"), true);
  assert.ok(emaA.recordCount > 0);

  const cfpbA = paidCfpbOrdersBody({
    ok: true as const,
    product: "cfpb-consent-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2025-01-17",
    sources: { listing: "https://www.consumerfinance.gov/enforcement/actions/" },
    cards: [
      {
        id: "american-honda-finance-corporation-2025",
        firm: "American Honda Finance Corporation",
        date: "2025-01-17",
        sourceUrl:
          "https://files.consumerfinance.gov/f/documents/cfpb_american-honda-finance-corp-consent-order_2025-01.pdf",
        body: "CONSENT ORDER\nAmerican Honda Finance Corp.",
      },
    ],
  });
  assert.equal(cfpbA.records[0]?.type, CFPB_ORDER_TYPE);
  assert.equal(cfpbA.records[0]?.firm, "American Honda Finance Corporation");
  assert.ok(cfpbA.recordCount > 0);

  const ofacA = paidOfacOrdersBody({
    ok: true as const,
    product: "ofac-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-08-12",
    sources: { listing: "https://ofac.treasury.gov/civil-penalties-and-enforcement-information" },
    cards: [
      {
        id: "936706",
        institution: "Rice Lake Weighing Systems, Inc.",
        docket: "936706",
        date: "2026-08-12",
        sourceUrl: "https://ofac.treasury.gov/media/936706/download",
        body: "Enforcement Release\nRice Lake Weighing Systems Settles with OFAC",
      },
    ],
  });
  assert.equal(ofacA.records[0]?.type, OFAC_ORDER_TYPE);
  assert.equal(ofacA.records[0]?.id, "936706");
  assert.equal(ofacA.records[0]?.firm, "Rice Lake Weighing Systems, Inc.");
  assert.ok(ofacA.recordCount > 0);

  const frbA = paidFrbOrdersBody({
    ok: true as const,
    product: "frb-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-04-14",
    sources: { listing: "https://www.federalreserve.gov/supervisionreg/enforcementactions.htm" },
    cards: [
      {
        id: "26-019-B-HC",
        institution: "Community Bankshares, Inc.",
        docket: "26-019-B-HC",
        date: "2026-04-14",
        sourceUrl: "https://www.federalreserve.gov/newsevents/pressreleases/files/enf20260416a1.pdf",
        body: "BOARD OF GOVERNORS OF THE FEDERAL RESERVE SYSTEM\nDocket No. 26-019-B-HC",
      },
      {
        id: "empty-frb",
        institution: "No Text Bank",
        date: "2026-04-01",
        sourceUrl: "https://www.federalreserve.gov/newsevents/pressreleases/files/empty.pdf",
        body: "",
      },
    ],
  });
  assert.equal(frbA.cards.length, 1, "paid cards[] drop empty-body rows");
  assert.equal(frbA.cards[0]?.institution, "Community Bankshares, Inc.");
  assert.ok(frbA.recordCount > 0, "empty records[] is a fail");
  assert.equal(frbA.recordCount, 1);
  assert.equal(frbA.records[0]?.type, FRB_ORDER_TYPE);
  assert.equal(frbA.records[0]?.id, "26-019-B-HC");
  assert.equal(frbA.records[0]?.firm, "Community Bankshares, Inc.");
  assert.ok(!frbA.records.some((r) => r.id === "empty-frb"));

  const fincenA = paidFincenOrdersBody({
    ok: true as const,
    product: "fincen-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-08-03",
    sources: { listing: "https://www.fincen.gov/news/enforcement-actions" },
    cards: [
      {
        id: "2026-02",
        institution: "UBS Financial Services Inc.",
        docket: "2026-02",
        date: "2026-08-03",
        sourceUrl: "https://www.fincen.gov/system/files/2026-07/UBS-Consent-Order.pdf",
        body: "FINANCIAL CRIMES ENFORCEMENT NETWORK\nNumber 2026-02\nCONSENT ORDER",
      },
    ],
  });
  assert.equal(fincenA.records[0]?.type, FINCEN_ORDER_TYPE);
  assert.equal(fincenA.records[0]?.id, "2026-02");
  assert.equal(fincenA.records[0]?.firm, "UBS Financial Services Inc.");
  assert.ok(fincenA.recordCount > 0);

  const fercA = paidFercOrdersBody({
    ok: true as const,
    product: "ferc-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-04-17",
    sources: { listing: "https://www.ferc.gov/civil-penalties/all-civil-penalty-actions-2026" },
    cards: [
      {
        id: "IN25-6-000",
        institution: "Interstate Power and Light Company",
        docket: "IN25-6-000",
        date: "2026-04-17",
        sourceUrl:
          "https://cms.ferc.gov/sites/default/files/2026-04/20260417-195FERC61048-IN25-6-000-Interstate%20Power%20and%20Light%20Co-Settlement%20Agreement.pdf",
        body: "FEDERAL ENERGY REGULATORY COMMISSION\nDocket No. IN25-6-000",
      },
    ],
  });
  assert.equal(fercA.records[0]?.type, FERC_ORDER_TYPE);
  assert.equal(fercA.records[0]?.id, "IN25-6-000");
  assert.ok(fercA.recordCount > 0);

  const bisA = paidBisOrdersBody({
    ok: true as const,
    product: "bis-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-04-13",
    sources: { listing: "https://www.bis.gov/enforcement/charging-letters" },
    cards: [
      {
        id: "E3050",
        institution: "Coastal PVA Technology, Inc.",
        docket: "E3050",
        date: "2026-04-13",
        sourceUrl: "https://www.bis.gov/media/documents/coastal-pva-technology-inc-4-13-2026-rev.pdf",
        body: "Bureau of Industry and Security\nPROPOSED CHARGING LETTER",
      },
    ],
  });
  assert.equal(bisA.records[0]?.type, BIS_ORDER_TYPE);
  assert.equal(bisA.records[0]?.id, "E3050");
  assert.ok(bisA.recordCount > 0);

  const occA = paidOccCdBody({
    ok: true as const,
    product: "occ-institution-cd-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-06-16",
    sources: { listing: "https://apps.occ.gov/EASearch" },
    cards: [
      {
        id: "AA-ENF-2026-29",
        bank: "United Texas Bank, National Association",
        docket: "AA-ENF-2026-29",
        date: "2026-06-16",
        sourceUrl: "https://www.occ.gov/static/enforcement-actions/eaAA-ENF-2026-29.pdf",
        body: "OFFICE OF THE COMPTROLLER OF THE CURRENCY\nAA-ENF-2026-29\nCONSENT ORDER",
      },
      {
        id: "empty-occ",
        bank: "No Text National Bank",
        date: "2026-06-01",
        sourceUrl: "https://www.occ.gov/static/enforcement-actions/empty.pdf",
        body: "",
      },
    ],
  });
  assert.deepEqual(occA.records, normalizeCardRecords(occA, OCC_CD_TYPE));
  assert.equal(occA.cards.length, 1, "paid cards[] drop empty-body rows");
  assert.equal(occA.cards[0]?.bank, "United Texas Bank, National Association");
  assert.ok(occA.recordCount > 0, "empty records[] is a fail");
  assert.equal(occA.recordCount, 1);
  assert.equal(occA.records[0]?.id, "AA-ENF-2026-29");
  assert.equal(occA.records[0]?.firm, "United Texas Bank, National Association", "OCC bank maps onto firm");
  assert.equal(occA.records[0]?.type, OCC_CD_TYPE);
  assert.deepEqual(Object.keys(occA.records[0] ?? {}).sort(), [...RECORD_FIELDS].sort());
  assert.ok(!occA.records.some((r) => r.id === "empty-occ"));

  const fdicA = paidFdicOrdersBody({
    ok: true as const,
    product: "fdic-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-01-13",
    sources: { listing: "https://orders.fdic.gov/s/" },
    cards: [
      {
        id: "FDIC-26-0001b",
        bank: "MutualOne Bank",
        docket: "FDIC-26-0001b",
        date: "2026-01-13",
        sourceUrl: "https://orders.fdic.gov/sfc/servlet.shepherd/document/download/069SJ000013gUnXYAU?operationContext=S1",
        body: "FEDERAL DEPOSIT INSURANCE CORPORATION\nCONSENT ORDER FDIC-26-0001b",
      },
    ],
  });
  assert.equal(fdicA.records[0]?.type, FDIC_ORDER_TYPE);
  assert.equal(fdicA.records[0]?.firm, "MutualOne Bank", "FDIC bank maps onto firm");
  assert.equal(fdicA.cards[0]?.bank, "MutualOne Bank", "official bank key stays");
  assert.ok(fdicA.recordCount > 0);

  const ncuaA = paidNcuaOrdersBody({
    ok: true as const,
    product: "ncua-institution-order-bodies" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2021-02-22",
    sources: { listing: "https://ncua.gov/news/enforcement-actions/administrative-orders" },
    cards: [
      {
        id: "21-0105-ER",
        creditUnion: "Live Life Federal Credit Union",
        docket: "21-0105-ER",
        date: "2021-02-22",
        sourceUrl:
          "https://ncua.gov/news/enforcement-actions/administrative-orders/2021/administrative-order-matter-live-life-federal-credit-union",
        body: "NATIONAL CREDIT UNION ADMINISTRATION\nDocket No. 21-0105-ER",
      },
    ],
  });
  assert.equal(ncuaA.records[0]?.type, NCUA_ORDER_TYPE);
  assert.equal(ncuaA.records[0]?.firm, "Live Life Federal Credit Union", "NCUA creditUnion maps onto firm");
  assert.equal(ncuaA.cards[0]?.creditUnion, "Live Life Federal Credit Union", "official creditUnion key stays");
  assert.ok(ncuaA.recordCount > 0);

  const gmpA = paidGmpBody({
    ok: true as const,
    product: "hc-gmp-report-cards" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-04-13",
    sources: { listing: "https://www.drug-inspections.canada.ca/gmp/index-en.html" },
    cards: [
      {
        id: "apotex-inc-88796",
        inspectionNumber: "88796",
        firm: "Apotex Inc",
        inspectedOn: "2026-04-13",
        sourceUrl: "https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=88796&lang=en",
        body: "Summary of observations\n1. C.02.011 - Manufacturing control",
      },
      {
        inspectionNumber: "80413",
        firm: "Apotex Inc older",
        inspectedOn: "2023-02-14",
        sourceUrl: "https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=80413&lang=en",
        body: "Summary of observations\n1. C.02.007",
      },
    ],
  });
  assert.equal(gmpA.records[0]?.type, GMP_TYPE);
  assert.equal(gmpA.records[0]?.id, "apotex-inc-88796");
  assert.equal(gmpA.records[0]?.date, "2026-04-13", "GMP inspectedOn maps onto date");
  assert.equal(gmpA.records[0]?.firm, "Apotex Inc");
  assert.equal(gmpA.records[1]?.id, "80413", "inspectionNumber is a stable fallback when id is absent");
  assert.ok(gmpA.recordCount > 0);

  const gmpMdA = paidGmpMdBody({
    ok: true as const,
    product: "hc-md-inspection-cards" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-23T12:00:00.000Z",
    asOf: "2026-05-25",
    sources: { listing: "https://www.drug-inspections.canada.ca/md/index-en.html" },
    cards: [
      {
        id: "can-med-healthcare-501",
        inspectionNumber: "501",
        firm: "CAN-MED HEALTHCARE",
        inspectedOn: "2026-05-25",
        sourceUrl: "https://www.drug-inspections.canada.ca/md/fullReportCard-en.html?insNumber=501&lang=en",
        body: "Summary of observations\n1. MDR s.58 (b) Recall procedure",
      },
    ],
  });
  assert.equal(gmpMdA.records[0]?.type, GMP_MD_TYPE);
  assert.equal(gmpMdA.records[0]?.date, "2026-05-25");
  assert.equal(gmpMdA.records[0]?.firm, "CAN-MED HEALTHCARE");
  assert.ok(gmpMdA.recordCount > 0);

  const occSnap = JSON.parse(readFileSync(join(fixturesRoot, "occ-cd/seed-snapshot.json"), "utf-8")) as {
    cards: { bank?: string; body?: string }[];
  };
  const occFromFx = paidOccCdBody(occSnap);
  assert.ok(occFromFx.recordCount > 0, "occ-cd fixture records[] is a fail if empty");
  assert.equal(occFromFx.cards.length, occFromFx.recordCount, "paid cards[] match the sold window");
  assert.equal(occFromFx.records[0]?.type, OCC_CD_TYPE);
  assert.equal(occFromFx.records[0]?.firm, "United Texas Bank, National Association");
  assert.equal(occFromFx.cards[0]?.bank, "United Texas Bank, National Association");
  assert.ok(occFromFx.records.every((r) => r.firm && r.id));

  const frbSnap = JSON.parse(readFileSync(join(fixturesRoot, "frb-orders/seed-snapshot.json"), "utf-8")) as {
    cards: { institution?: string }[];
  };
  const frbFromFx = paidFrbOrdersBody(frbSnap);
  assert.ok(frbFromFx.recordCount > 0, "frb-orders fixture records[] is a fail if empty");
  assert.equal(frbFromFx.cards.length, frbFromFx.recordCount);
  assert.equal(frbFromFx.records[0]?.type, FRB_ORDER_TYPE);
  // date-desc, then id-asc: 26-040-WA/RB-HC before 26-040-WA/RB-SM on 2026-07-15
  assert.equal(frbFromFx.records[0]?.firm, "Iuka Bancshares, Inc.");
  assert.equal(frbFromFx.cards[0]?.institution, "Iuka Bancshares, Inc.");

  const marinersSnap = {
    ok: true as const,
    product: "uscg-d13-lnm" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-18T00:00:00.000Z",
    asOf: "2026-08-12",
    week: "32-2026",
    sources: {
      listing: "https://www.navcen.uscg.gov/local-notices-to-mariners?district=13+0&subdistrict=n",
    },
    notices: [
      {
        week: "32-2026",
        section: "Federal Discrepancies",
        waterway: "Anacortes Harbor",
        text: "Anacortes Channel Light 4 LLNR 19055 TRLB/STRUCT MISSING/STRUCT DEST FD",
        sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
      {
        week: "32-2026",
        section: "Temporary Changes",
        waterway: "Anacortes Harbor",
        text: "Anacortes Channel Light 4 LLNR 19055 TRLB FD",
        sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
      {
        week: "32-2026",
        section: "Additional MSI Categories",
        waterway: "Astoria",
        text: "Tansy Point - Astoria/General/Marine Construction The M/V ESSAYONS will be conducting dredging.",
        sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
      {
        week: "32-2026",
        section: "Federal Discrepancies Corrected",
        waterway: "Bonneville Pool",
        text: "Wind Mountain Lower Range Rear Light LLNR 11845 WATCHING PROPERLY FD 2026-08-01",
        sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
      {
        week: "32-2026",
        section: "Federal Discrepancies",
        waterway: "Empty Harbor",
        text: "",
        sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
      },
    ],
  };
  const marinersA = paidMarinersBody(marinersSnap);
  const marinersB = paidMarinersBody(structuredClone(marinersSnap));
  assert.deepEqual(marinersA.records, marinersB.records, "mariners normalize is deterministic");
  assert.deepEqual(marinersA.records, normalizeMarinersRecords(marinersSnap, MARINERS_TYPE));
  assert.equal(marinersA.notices.length, 5, "raw notices[] stay, including empty-text rows");
  assert.equal(marinersA.notices[0]?.waterway, "Anacortes Harbor");
  assert.ok(marinersA.recordCount > 0, "empty records[] is a fail");
  assert.equal(marinersA.recordCount, 4);
  assert.equal(marinersA.asOf, "2026-08-12");
  assert.equal(marinersA.records.find((r) => r.id === "32-2026:Federal Discrepancies:19055")?.firm, "Anacortes Harbor");
  assert.equal(marinersA.records.find((r) => r.id === "32-2026:Temporary Changes:19055")?.firm, "Anacortes Harbor");
  assert.equal(
    marinersA.records.find((r) => r.id === "32-2026:Additional MSI Categories:Astoria")?.firm,
    "Astoria",
    "MSI firm is official waterway, not a company",
  );
  assert.equal(
    marinersA.records.find((r) => r.id === "32-2026:Federal Discrepancies Corrected:11845")?.date,
    "2026-08-01",
    "official correction date in text maps onto date",
  );
  assert.ok(marinersA.records.every((r) => r.type === MARINERS_TYPE));
  assert.ok(!marinersA.records.some((r) => r.firm === "Empty Harbor"));
  assert.deepEqual(Object.keys(marinersA.records[0] ?? {}).sort(), [...RECORD_FIELDS].sort());
  assert.equal(marinersA.source.includes("district=13"), true);

  const d13Fx = JSON.parse(readFileSync(join(fixturesRoot, "lnm-d13/seed-snapshot.json"), "utf-8")) as {
    notices: { waterway?: string; text?: string }[];
  };
  const d13FromFx = paidMarinersBody(d13Fx);
  assert.ok(d13FromFx.recordCount > 0, "/mariners fixture records[] is a fail if empty");
  assert.equal(d13FromFx.notices.length, d13Fx.notices.length, "fixture notices[] stay");
  assert.equal(d13FromFx.records[0]?.type, MARINERS_TYPE);
  assert.ok(d13FromFx.records.some((r) => r.firm === "Anacortes Harbor" && r.id.includes("19055")));
  assert.ok(d13FromFx.notices.some((n) => n.waterway === "Anacortes Harbor" && n.text?.includes("19055")));
  assert.ok(d13FromFx.records.every((r) => r.firm && r.id && r.url.includes("navcen.uscg.gov")));

  const d11Fx = JSON.parse(readFileSync(join(fixturesRoot, "lnm-d11/seed-snapshot.json"), "utf-8")) as {
    notices: { waterway?: string; text?: string }[];
  };
  const d11FromFx = paidMarinersD11Body(d11Fx);
  assert.ok(d11FromFx.recordCount > 0, "/mariners-d11 fixture records[] is a fail if empty");
  assert.equal(d11FromFx.notices.length, d11Fx.notices.length);
  assert.equal(d11FromFx.records[0]?.type, MARINERS_D11_TYPE);
  assert.ok(d11FromFx.records.some((r) => r.firm === "Berkeley" && r.id.includes("5430")));
  assert.ok(d11FromFx.notices.some((n) => n.waterway === "Berkeley" && n.text?.includes("5430")));
  assert.ok(d11FromFx.records.every((r) => r.firm && r.id));

  assert.equal(paidBodyWindow(), DEFAULT_PAID_BODY_WINDOW);
  assert.equal(paidBodyWindow(undefined, { PAID_BODY_WINDOW: "0" }), DEFAULT_PAID_BODY_WINDOW);
  assert.equal(paidBodyWindow(undefined, { PAID_BODY_WINDOW: "25" }), 25);
  assert.equal(paidBodyWindow(3), 3);
  assert.equal(newestOfficialTextsCopy(), "newest 10 official texts");
  assert.equal(newestOfficialTextsCopy(100), "newest 100 official texts");
  assert.ok(olderChunkCopy(10).includes("?before="));
  assert.equal(
    paidBodyCatalogNote("/gmp", "Full catalog: count + id + firm + date + url"),
    "Full catalog: count + id + firm + date + url. Free index/search (?q=, optional before=<catalog id or ISO date>) stays free and includes id, the ?id= URL ($0.02), and the page cursor ($0.05). GET /gmp?id= is one official text GET ?id= ($0.02). Plain paid GET /gmp is the newest 10 official texts; older chunk if they ask (?before=<id or date>, another $0.05); newer than a watermark ?since=<ISO timestamp or official catalog id> ($0.05; empty new set is 304 or recordCount 0).",
  );
  assert.equal(DEFAULT_PAID_BODY_WINDOW, 10);
  assert.ok(newerSinceCopy().includes("?since="));
  assert.deepEqual(paidBodyOptsFromSearch("before=gmp-0100"), { before: "gmp-0100" });
  assert.deepEqual(paidBodyOptsFromSearch("since=2026-08-24T15:20:36.317Z"), { since: "2026-08-24T15:20:36.317Z" });
  assert.deepEqual(paidBodyOptsFromSearch("page=2"), { page: 2 });
  assert.deepEqual(paidBodyOptsFromSearch("id=gmp-0001"), { id: "gmp-0001" });
  assert.equal(paidBodyQueryPath("/gmp", { id: "gmp-0001" }), "/gmp?id=gmp-0001");
  assert.equal(paidBodyQueryPath("/gmp", { since: "gmp-0001" }), "/gmp?since=gmp-0001");
  assert.equal(SINGLE_DOC_AMOUNT_ATOMIC, "20000");
  assert.equal(EXTRACTED_BODY_SKUS.includes("gmp"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("cder-reviews"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("npdes-permits"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ofsted-inspections"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ofwat-enforcement"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ofgem-enforcement"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("gain"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("orr-enforcement"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("phmsa-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("aaib-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("eis-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("fsis-humane"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("epa-cafo"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("fmshrc-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("bsee-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("oshrc-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("epa-alj"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("epa-eab"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("faa-civil-penalty"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("stb-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("oalj-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("fmc-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ftc-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("nlrb-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("flra-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ecab-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("fcc-eb-orders"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("nmb-determinations"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("eeoc-appellate"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ttab-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ibla-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ccb-determinations"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("uscg-alj-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("cbca-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("mspb-decisions"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ferc-issuances"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("cftc-reparations"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("msha-fatals"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("pma-ssed"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("cber-reviews"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("niosh-fffipp"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("dhs-oig-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("dot-oig-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("doj-oig-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("treasury-oig-reports"), true);
  assert.equal(EXTRACTED_BODY_SKUS.includes("ntsb-orders"), true);
  assert.equal((EXTRACTED_BODY_SKUS as readonly string[]).includes("ticks"), false);

  const fatGmpCards = Array.from({ length: 120 }, (_, i) => {
    const n = i + 1;
    const day = String((n % 28) + 1).padStart(2, "0");
    const month = String((Math.floor(n / 28) % 12) + 1).padStart(2, "0");
    return {
      id: `gmp-${String(n).padStart(4, "0")}`,
      inspectionNumber: String(80000 + n),
      firm: `Firm ${n}`,
      inspectedOn: `2024-${month}-${day}`,
      sourceUrl: `https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=${80000 + n}&lang=en`,
      body: `Summary of observations\n1. C.02.011 card ${n}`,
    };
  });
  fatGmpCards.push({
    id: "gmp-empty",
    inspectionNumber: "79999",
    firm: "Empty Ltd",
    inspectedOn: "2026-08-11",
    sourceUrl: "https://www.drug-inspections.canada.ca/gmp/fullReportCard-en.html?insNumber=79999&lang=en",
    body: "",
  });
  const fatGmp = paidGmpBody({
    ok: true as const,
    product: "hc-gmp-report-cards" as const,
    status: "ok" as const,
    fetchedAt: "2026-08-25T12:00:00.000Z",
    asOf: "2026-08-11",
    sources: { listing: "https://www.drug-inspections.canada.ca/gmp/index-en.html" },
    cards: fatGmpCards,
  });
  assert.equal(fatGmp.catalogCount, 120, "empty-body rows are not official extracted bodies");
  assert.equal(fatGmp.paidWindow, 10);
  assert.equal(fatGmp.recordCount, 10);
  assert.equal(fatGmp.cards.length, 10);
  assert.equal(fatGmp.records.length, 10);
  assert.deepEqual(fatGmp.ids, fatGmp.records.map((r) => r.id));
  assert.equal(fatGmp.ids.length, 10);
  assert.ok(fatGmp.cards.every((row) => String(row.body ?? "").length > 0));
  assert.equal(fatGmp.records[0]?.id, fatGmp.cards[0]?.id);
  const windowedIds = new Set(fatGmp.records.map((r) => r.id));
  assert.equal(windowedIds.has("gmp-empty"), false);
  const sliced = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { window: 3 },
  );
  assert.equal(sliced.paidWindow, 3);
  assert.equal(sliced.recordCount, 3);
  assert.equal(sliced.cards.length, 3);
  assert.equal(sliced.catalogCount, 120);
  assert.equal(sliced.asOf, sliced.records[0]?.date);
  assert.equal(fatGmp.page, 1);
  assert.equal(fatGmp.pageCount, 12);
  assert.equal(fatGmp.before, null);
  assert.ok(fatGmp.nextBefore);
  const olderGmp = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { before: fatGmp.nextBefore ?? undefined },
  );
  assert.equal(olderGmp.page, 2);
  assert.equal(olderGmp.recordCount, 10);
  assert.equal(olderGmp.cards.length, 10);
  assert.equal(olderGmp.catalogCount, 120);
  assert.ok(olderGmp.nextBefore);
  const newestIds = new Set(fatGmp.records.map((r) => r.id));
  assert.ok(olderGmp.records.every((r) => !newestIds.has(r.id)), "older page does not repeat the newest chunk");
  const page2 = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { page: 2 },
  );
  assert.deepEqual(page2.records.map((r) => r.id), olderGmp.records.map((r) => r.id));
  assert.deepEqual(olderGmp.ids, olderGmp.records.map((r) => r.id));

  const fatIndex = decorateExtractedBodyManifest({
    cards: fatGmpCards.map((c) => ({
      id: c.id,
      firm: c.firm,
      inspectedOn: c.inspectedOn,
      sourceUrl: c.sourceUrl,
    })),
  });
  const indexCards = fatIndex.cards as { id?: string; date?: string; publishedAt?: string; page?: number; before?: string | null; firm?: string }[];
  assert.equal(indexCards.length, 121);
  assert.ok(indexCards.every((row) => row.id && row.page && "before" in row && row.date && row.publishedAt));
  const page2Index = indexCards.find((row) => row.page === 2);
  assert.ok(page2Index?.before);
  const foundFirm = decorateExtractedBodyManifest(
    { cards: fatGmpCards.map((c) => ({ id: c.id, firm: c.firm, inspectedOn: c.inspectedOn })) },
    { q: "Firm 1" },
  );
  const firm1 = (foundFirm.cards as { firm?: string; page?: number }[]).find((row) => row.firm === "Firm 1");
  assert.equal(foundFirm.matchCount, (foundFirm.cards as unknown[]).length);
  assert.ok(firm1);
  assert.equal(firm1?.page, 13);
  const byDate = decorateExtractedBodyManifest(
    { cards: fatGmpCards.map((c) => ({ id: c.id, firm: c.firm, inspectedOn: c.inspectedOn })) },
    { date: page2Index?.date?.slice(0, 7) ?? "2024-01" },
  );
  assert.ok((byDate.matchCount as number) >= 1);
  assert.ok((byDate.cards as { date?: string }[]).every((row) => String(row.date ?? "").startsWith(String(byDate.date))));
  const gmpIndexCards = fatGmpCards.map((c) => ({ id: c.id, firm: c.firm, inspectedOn: c.inspectedOn }));
  const byCursor = decorateExtractedBodyManifest(
    { cards: gmpIndexCards },
    { before: page2Index?.before, paidPath: "/gmp" },
  );
  const newestFirstIds = [...indexCards]
    .sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")) || String(a.id ?? "").localeCompare(String(b.id ?? "")))
    .map((row) => row.id);
  const cursorAt = newestFirstIds.indexOf(String(page2Index?.before ?? ""));
  assert.ok(cursorAt > 0, "page cursor id sits in the newest-first catalog");
  const olderIds = newestFirstIds.slice(cursorAt + 1);
  assert.deepEqual((byCursor.cards as { id?: string }[]).map((row) => row.id), olderIds);
  assert.ok(olderIds.length > 10, "catalog id cursor returns the older tail, not one paid page");
  assert.equal(byCursor.before, page2Index?.before);
  assert.equal(byCursor.beforeHint, undefined);
  assert.ok((byCursor.cards as { paidUrl?: string; id?: string }[]).every((row) => row.paidUrl === `/gmp?id=${row.id}`));
  const page1Id = newestFirstIds[0] ?? "";
  assert.ok(page1Id);
  assert.notEqual(page1Id, page2Index?.before, "page 1 id under test is not the old page-boundary cursor");
  const byPage1Id = decorateExtractedBodyManifest({ cards: gmpIndexCards }, { before: page1Id, paidPath: "/gmp" });
  assert.ok((byPage1Id.cards as unknown[]).length > 0, "before=<page 1 catalog id> is not empty");
  assert.ok(!(byPage1Id.cards as { id?: string }[]).some((row) => row.id === page1Id));
  const byBeforeDate = decorateExtractedBodyManifest({ cards: gmpIndexCards }, { before: "2024-06-01", paidPath: "/gmp" });
  assert.ok((byBeforeDate.matchCount as number) >= 1);
  assert.ok((byBeforeDate.cards as { date?: string }[]).every((row) => String(row.date ?? "") < "2024-06-01"));
  assert.equal(byBeforeDate.beforeHint, undefined);
  const byIso = decorateExtractedBodyManifest(
    { cards: gmpIndexCards },
    { before: "2024-06-01T15:00:00.000Z", paidPath: "/gmp" },
  );
  assert.deepEqual(
    (byIso.cards as { id?: string }[]).map((row) => row.id),
    (byBeforeDate.cards as { id?: string }[]).map((row) => row.id),
    "full ISO before= matches the YYYY-MM-DD day",
  );
  const unknownBefore = decorateExtractedBodyManifest(
    { cards: gmpIndexCards },
    { before: "not-a-catalog-id", paidPath: "/gmp" },
  );
  assert.equal((unknownBefore.cards as unknown[]).length, 0);
  assert.equal(unknownBefore.matchCount, 0);
  assert.equal(unknownBefore.beforeHint, UNKNOWN_CATALOG_ID_BEFORE_HINT);
  const doorCursor = (
    door: string,
    cards: { id: string; date: string }[],
  ) => {
    const full = decorateExtractedBodyManifest({ cards }, { paidPath: `/${door}` });
    const rows = full.cards as { id: string; date: string }[];
    const newest = [...rows].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
    const byId = decorateExtractedBodyManifest({ cards }, { before: newest[0]?.id, paidPath: `/${door}` });
    assert.deepEqual(
      (byId.cards as { id: string }[]).map((row) => row.id),
      newest.slice(1).map((row) => row.id),
      `${door} before=<id> returns older rows in newest-first order`,
    );
    const day = newest[0]?.date ?? "";
    const byDate = decorateExtractedBodyManifest({ cards }, { before: day, paidPath: `/${door}` });
    assert.ok((byDate.cards as { date: string }[]).length >= 1, `${door} date form still returns older rows`);
    assert.ok((byDate.cards as { date: string }[]).every((row) => row.date < day), `${door} date form is older-than`);
    const missing = decorateExtractedBodyManifest({ cards }, { before: `${door}-missing`, paidPath: `/${door}` });
    assert.equal((missing.cards as unknown[]).length, 0, `${door} unknown id is empty`);
    assert.equal(missing.beforeHint, UNKNOWN_CATALOG_ID_BEFORE_HINT);
  };
  doorCursor("eeoc-appellate", [
    { id: "eeoc-2026-002", date: "2026-08-15" },
    { id: "eeoc-2026-001", date: "2026-09-01" },
    { id: "eeoc-2025-014", date: "2025-11-02" },
  ]);
  doorCursor("ttab-decisions", [
    { id: "92081421-can-45", date: "2026-09-11" },
    { id: "91272167-opp-88", date: "2026-09-10" },
    { id: "97811850-exa-28", date: "2026-09-11" },
  ]);
  doorCursor("ibla-decisions", [
    { id: "201-ibla-53", date: "2026-06-16" },
    { id: "201-ibla-18", date: "2026-02-02" },
    { id: "201-ibla-1", date: "2026-01-15" },
  ]);
  doorCursor("ccb-determinations", [
    { id: "24-ccb-0180", date: "2026-09-22" },
    { id: "23-ccb-0332", date: "2026-09-22" },
    { id: "24-ccb-0405", date: "2026-09-14" },
    { id: "25-ccb-0121", date: "2026-08-18" },
  ]);
  doorCursor("uscg-alj-decisions", [
    { id: "2026-0155", date: "2026-07-09" },
    { id: "2026-0152", date: "2026-07-01" },
    { id: "2026-0157", date: "2026-06-01" },
  ]);
  doorCursor("cbca-decisions", [
    { id: "cbca-8825-2026-09-23-decision", date: "2026-09-23" },
    { id: "cbca-8875-2026-09-21-dismissal", date: "2026-09-21" },
    { id: "cbca-8974-fema-2026-09-21-decision", date: "2026-09-21" },
    { id: "cbca-8350-fema-2026-08-12-order", date: "2026-08-12" },
  ]);
  doorCursor("mspb-decisions", [
    { id: "mspb-np-dc-3443-25-2251-i-1-2026-09-28", date: "2026-09-28" },
    { id: "mspb-np-ph-0752-24-0241-i-1-2026-09-17", date: "2026-09-17" },
    { id: "mspb-np-ph-3443-25-1805-i-1-2026-09-17", date: "2026-09-17" },
    { id: "mspb-p-da-0752-25-0110-i-1-2026-09-01", date: "2026-09-01" },
  ]);
  doorCursor("ferc-issuances", [
    { id: "ferc-commission-20260928-3137", date: "2026-09-28" },
    { id: "ferc-commission-20260925-3063", date: "2026-09-25" },
    { id: "ferc-alj-20260505-3058", date: "2026-05-05" },
    { id: "ferc-alj-20251125-3026", date: "2025-11-25" },
  ]);
  doorCursor("cftc-reparations", [
    { id: "cftc-disposition-26-r021-2026-09-29", date: "2026-09-29" },
    { id: "cftc-disposition-26-r032-2026-09-18", date: "2026-09-18" },
    { id: "cftc-disposition-26-r030-2026-09-18", date: "2026-09-18" },
    { id: "cftc-opinion-23-r001-2025-12-12", date: "2025-12-12" },
  ]);
  doorCursor("msha-fatals", [
    { id: "FAI-F012928-1", date: "2026-08-28" },
    { id: "FAI-F00BE1D-1", date: "2026-08-11" },
    { id: "FAI-6322887-1", date: "2026-07-24" },
    { id: "FAI-F0143E4-1", date: "2026-06-30" },
  ]);
  doorCursor("nmb-determinations", [
    { id: "nmb-53-31", date: "2026-07-12" },
    { id: "nmb-53-34", date: "2026-09-17" },
    { id: "nmb-53-33", date: "2026-08-01" },
  ]);
  const laborCards = [
    {
      id: "53-nmb-no-34",
      institution: "California Northern Railroad Company",
      citation: "53 NMB No. 34",
      caseNo: "R-7687",
      docket: "R-7687",
      kind: "Certification",
      title: "representation row",
      date: "2026-09-17",
      body: "SECRET NMB DETERMINATION BODY",
      text: "SECRET ORDER TEXT",
    },
    {
      id: "375-nlrb-no-43",
      institution: "Via 313 Pizza",
      citation: "375 NLRB No. 43",
      caseNo: "16-CA-370467",
      kind: "Board Decision",
      title: "board row",
      date: "2026-09-23",
      body: "SECRET NLRB BODY",
    },
    {
      id: "74-flra-555",
      institution: "Social Security Administration",
      citation: "74 FLRA 555",
      caseNo: "0-AR-5931",
      kind: "Order Dismissing Exceptions",
      title: "authority row",
      date: "2026-09-25",
      narrative: "SECRET FLRA NARRATIVE",
    },
    {
      id: "DA-26-1006",
      institution: "Vazquez Broadcasting Corporation",
      citation: "DA 26-1006",
      docket: "EB-FIELDNER-24-00037648",
      kind: "Notice of Violation",
      title: "enforcement row",
      date: "2026-09-18",
      letter: "SECRET FCC LETTER",
    },
    {
      id: "53-nmb-no-31",
      institution: "Union Pacific Railroad",
      citation: "53 NMB No. 31",
      kind: "Dismissal",
      documentId: "R-7689-Dismissal-WDI.pdf",
      title: "dismissal row",
      date: "2026-09-03",
    },
    {
      id: "53-nmb-no-20",
      institution: "Alaska Airlines",
      citation: "53 NMB No. 20",
      kind: "Findings Upon Investigation",
      documentId: "R-7672-FUI-Dismissal.pdf",
      title: "findings row",
      date: "2026-07-23",
    },
  ];
  const byKind = decorateExtractedBodyManifest(
    { cards: laborCards },
    { q: "Certification", paidPath: "/nmb-determinations" },
  );
  assert.equal(byKind.matchCount, 1);
  assert.equal((byKind.cards as { id?: string }[])[0]?.id, "53-nmb-no-34");
  const kindCard = (byKind.cards as Record<string, unknown>[])[0];
  assert.equal(kindCard?.kind, "Certification");
  assert.equal(kindCard?.citation, "53 NMB No. 34");
  assert.ok(!("body" in (kindCard ?? {})));
  assert.ok(!("text" in (kindCard ?? {})));
  assert.ok(!JSON.stringify(byKind).includes("SECRET"));
  const byCitation = decorateExtractedBodyManifest({ cards: laborCards }, { q: "53 NMB No. 34", paidPath: "/nmb-determinations" });
  assert.equal((byCitation.cards as { id?: string }[])[0]?.id, "53-nmb-no-34");
  const byCase = decorateExtractedBodyManifest({ cards: laborCards }, { q: "16-CA-370467", paidPath: "/nlrb-decisions" });
  assert.equal((byCase.cards as { id?: string }[])[0]?.id, "375-nlrb-no-43");
  const byBoard = decorateExtractedBodyManifest({ cards: laborCards }, { q: "Board Decision", paidPath: "/nlrb-decisions" });
  assert.equal((byBoard.cards as { id?: string }[])[0]?.id, "375-nlrb-no-43");
  const byFlraKind = decorateExtractedBodyManifest({ cards: laborCards }, { q: "Order Dismissing Exceptions", paidPath: "/flra-decisions" });
  assert.equal((byFlraKind.cards as { id?: string }[])[0]?.id, "74-flra-555");
  assert.ok(!("narrative" in ((byFlraKind.cards as Record<string, unknown>[])[0] ?? {})));
  const byFlraCite = decorateExtractedBodyManifest({ cards: laborCards }, { q: "74 FLRA 555", paidPath: "/flra-decisions" });
  assert.equal((byFlraCite.cards as { id?: string }[])[0]?.id, "74-flra-555");
  const byFlraCase = decorateExtractedBodyManifest({ cards: laborCards }, { q: "0-AR-5931", paidPath: "/flra-decisions" });
  assert.equal((byFlraCase.cards as { id?: string }[])[0]?.id, "74-flra-555");
  const byFccKind = decorateExtractedBodyManifest({ cards: laborCards }, { q: "Notice of Violation", paidPath: "/fcc-eb-orders" });
  assert.equal((byFccKind.cards as { id?: string }[])[0]?.id, "DA-26-1006");
  assert.ok(!("letter" in ((byFccKind.cards as Record<string, unknown>[])[0] ?? {})));
  const byFccCite = decorateExtractedBodyManifest({ cards: laborCards }, { q: "DA 26-1006", paidPath: "/fcc-eb-orders" });
  assert.equal((byFccCite.cards as { id?: string }[])[0]?.id, "DA-26-1006");
  const byDismissal = decorateExtractedBodyManifest({ cards: laborCards }, { q: "Dismissal", paidPath: "/nmb-determinations" });
  assert.deepEqual(
    (byDismissal.cards as { id?: string }[]).map((row) => row.id).sort(),
    ["53-nmb-no-20", "53-nmb-no-31"],
  );
  const bodyQuery = decorateExtractedBodyManifest({ cards: laborCards }, { q: "SECRET NMB DETERMINATION BODY" });
  assert.equal(bodyQuery.matchCount, 0);
  assert.equal((bodyQuery.cards as unknown[]).length, 0);
  const leakIndex = decorateExtractedBodyManifest(
    {
      cards: [
        {
          id: "citra100mg-722606-03042026",
          firm: "Citra100mg",
          issuedOn: "2026-03-04",
          subject: "Unapproved New Drugs/Misbranded",
          issuingOffice: "CDER",
          sourceUrl: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
          officialUrl: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
          pdfUrl: "https://www.fda.gov/media/999/download",
          htmlUrl: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
          pageUrl: "https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/citra100mg-722606-03042026",
        },
      ],
      schema: { fields: ["id", "firm", "issuedOn", "subject", "issuingOffice", "sourceUrl", "body"] },
    },
    { paidPath: "/warning-letters" },
  );
  const leakCard = (leakIndex.cards as Record<string, unknown>[])[0];
  assert.equal(leakCard?.id, "citra100mg-722606-03042026");
  assert.equal(leakCard?.firm, "Citra100mg");
  assert.equal(leakCard?.subject, "Unapproved New Drugs/Misbranded");
  assert.equal(leakCard?.issuingOffice, "CDER");
  assert.equal(leakCard?.paidUrl, "/warning-letters?id=citra100mg-722606-03042026");
  for (const key of FREE_OFFICIAL_DEEP_LINK_KEYS) {
    assert.ok(!(key in (leakCard ?? {})), `free catalog card must drop ${key}`);
  }
  assert.ok(!JSON.stringify(leakIndex.cards).includes("fda.gov"), "free cards must not leak official hosts");
  assert.deepEqual(
    (leakIndex.schema as { fields?: string[] }).fields,
    ["id", "firm", "issuedOn", "subject", "issuingOffice", "body"],
  );
  const paidAttribution = stripOfficialDeepLinksFromFreeCard({
    id: "keep-me",
    paidUrl: "/warning-letters?id=keep-me",
    sourceUrl: "https://www.fda.gov/x",
  });
  assert.equal(paidAttribution.paidUrl, "/warning-letters?id=keep-me");
  assert.ok(!("sourceUrl" in paidAttribution));
  const oneGmp = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { id: "gmp-0001" },
  );
  assert.equal(oneGmp.paidWindow, 1);
  assert.equal(oneGmp.recordCount, 1);
  assert.deepEqual(oneGmp.ids, ["gmp-0001"]);
  assert.equal(oneGmp.id, "gmp-0001");
  assert.equal(oneGmp.cards.length, 1);
  assert.equal(oneGmp.cards[0]?.id, "gmp-0001");
  assert.ok(String(oneGmp.cards[0]?.body ?? "").length > 0);
  const smallGmp = paidGmpBody({
    ok: true as const,
    product: "hc-gmp-report-cards" as const,
    cards: fatGmpCards.slice(0, 5),
  });
  assert.equal(smallGmp.catalogCount, 5);
  assert.equal(smallGmp.recordCount, 5, "fewer than 10 collected records sells the whole current set");
  assert.equal(smallGmp.paidWindow, 10);
  assert.equal(smallGmp.pageCount, 1);
  assert.equal(smallGmp.nextBefore, null);
  assert.equal(smallGmp.cards.length, 5);

  const fatTicks = {
    ticks: Array.from({ length: 120 }, (_, i) => ({
      id: `tick-${i}`,
      group: "hay",
      market: `Market ${i}`,
      asOf: "2026-08-01",
      sourceUrl: "https://www.ams.usda.gov/mnreports/ams_3056.pdf",
    })),
    fetchedAt: "2026-08-25T12:00:00.000Z",
  };
  const uncappedTicks = paidTicksBody(fatTicks);
  assert.equal(uncappedTicks.recordCount, 120, "/ticks is not windowed");
  assert.equal(uncappedTicks.ticks.length, 120);
  assert.equal("paidWindow" in uncappedTicks, false);

  const fatIa = paidImportAlertsBody({
    ticks: Array.from({ length: 120 }, (_, i) => ({
      alertNumber: "16-81",
      list: "red",
      firm: `Firm ${i}`,
      product: "Lettuce",
      datePublished: "08/17/2026",
      sourceUrl: "https://www.accessdata.fda.gov/cms_ia/importalert_49.html",
    })),
    fetchedAt: "2026-08-25T12:00:00.000Z",
    asOf: "2026-08-17",
  });
  assert.equal(fatIa.recordCount, 120, "/import-alerts is not windowed");
  assert.equal(fatIa.ticks.length, 120);

  const fatNotices = paidMarinersBody({
    asOf: "2026-08-12",
    week: "32-2026",
    fetchedAt: "2026-08-18T00:00:00.000Z",
    notices: Array.from({ length: 120 }, (_, i) => ({
      week: "32-2026",
      section: "Federal Discrepancies",
      waterway: `Harbor ${i}`,
      text: `Harbor ${i} Light ${i} LLNR ${10000 + i} TRLB FD`,
      sourceUrl: "https://www.navcen.uscg.gov/sites/default/files/pdf/lnms/lnm13322026.pdf",
    })),
  });
  assert.equal(fatNotices.recordCount, 120, "Mariners weekly edition is not a 10-notice slice");
  assert.equal(fatNotices.notices.length, 120);

  const newestGmpId = fatGmp.records[0]?.id ?? "";
  const olderGmpId = olderGmp.records[0]?.id ?? "";
  const sinceNewer = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      fetchedAt: "2026-08-25T12:00:00.000Z",
      cards: fatGmpCards,
    },
    { since: olderGmpId },
  );
  assert.ok(sinceNewer.recordCount > 0, "since an older id returns newer ids");
  assert.ok(sinceNewer.ids.every((id) => id !== olderGmpId), "since excludes the watermark id");
  assert.ok(sinceNewer.ids.includes(newestGmpId), "since includes the newest id");
  assert.equal(sinceNewer.since, olderGmpId);
  assert.equal(sinceNewer.asOf, fatGmp.asOf, "since keeps the catalog-tip asOf");
  assert.equal(sinceNewer.fetchedAt, "2026-08-25T12:00:00.000Z");
  const sinceEmpty = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      fetchedAt: "2026-08-25T12:00:00.000Z",
      cards: fatGmpCards,
    },
    { since: newestGmpId },
  );
  assert.equal(sinceEmpty.recordCount, 0, "since the newest id is an empty new set");
  assert.deepEqual(sinceEmpty.ids, []);
  assert.deepEqual(sinceEmpty.records, []);
  assert.equal(sinceEmpty.cards.length, 0);
  assert.equal(sinceEmpty.asOf, fatGmp.asOf, "empty since keeps a stable asOf");
  assert.equal(sinceEmpty.fetchedAt, "2026-08-25T12:00:00.000Z");
  const sinceDate = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      fetchedAt: "2026-08-25T12:00:00.000Z",
      cards: fatGmpCards,
    },
    { since: fatGmp.asOf ?? "2026-08-11" },
  );
  assert.equal(sinceDate.recordCount, 0, "since the catalog asOf date is empty");
  const sinceIso = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      fetchedAt: "2026-08-25T12:00:00.000Z",
      cards: fatGmpCards,
    },
    { since: "2026-08-25T12:00:00.000Z" },
  );
  assert.equal(sinceIso.recordCount, 0, "since a later ISO timestamp is empty");
  const stillNewest = paidGmpBody({
    ok: true as const,
    product: "hc-gmp-report-cards" as const,
    cards: fatGmpCards,
  });
  assert.deepEqual(stillNewest.ids, fatGmp.ids, "plain GET newest-10 still works");
  const stillOne = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { id: "gmp-0001" },
  );
  assert.deepEqual(stillOne.ids, ["gmp-0001"], "?id= still wins");
  const stillBefore = paidGmpBody(
    {
      ok: true as const,
      product: "hc-gmp-report-cards" as const,
      cards: fatGmpCards,
    },
    { before: fatGmp.nextBefore ?? undefined },
  );
  assert.deepEqual(stillBefore.ids, olderGmp.ids, "?before= still walks older");

  const slicedSince = slicePaidCatalog(
    [
      { id: "new", date: "2026-08-20", firm: "A", url: "https://example.gov/a", type: "x" },
      { id: "old", date: "2026-08-01", firm: "B", url: "https://example.gov/b", type: "x" },
    ],
    10,
    { since: "old" },
  );
  assert.deepEqual(slicedSince.records.map((r) => r.id), ["new"]);

  const etagA = snapshotEtag({ sku: "ticks", fetchedAt: "2026-08-25T12:00:00.000Z", asOf: "2026-08-21", ids: ["a", "b"] });
  const etagB = snapshotEtag({ sku: "ticks", fetchedAt: "2026-08-25T12:00:00.000Z", asOf: "2026-08-21", ids: ["a", "b"] });
  const etagC = snapshotEtag({ sku: "ticks", fetchedAt: "2026-08-26T12:00:00.000Z", asOf: "2026-08-21", ids: ["a", "b"] });
  assert.equal(etagA, etagB);
  assert.notEqual(etagA, etagC);
  assert.equal(ifNoneMatchHits(etagA, etagA), true);
  assert.equal(ifNoneMatchHits(`W/${etagA}`, etagA), true);
  assert.equal(ifNoneMatchHits(etagC, etagA), false);
  assert.equal(ifNoneMatchHits("*", etagA), true);
  assert.equal(tableUnchangedSince({ fetchedAt: "2026-08-25T12:00:00.000Z", asOf: "2026-08-21" }, "2026-08-25T12:00:00.000Z"), true);
  assert.equal(tableUnchangedSince({ fetchedAt: "2026-08-26T00:00:00.000Z", asOf: "2026-08-21" }, "2026-08-25T12:00:00.000Z"), false);

  const buyerCadence =
    "Refreshed twice daily, about 07:45 and 19:45 America/Boise. An unchanged official asOf means there is no new data.";
  assert.equal(COLLECT_CADENCE, buyerCadence);
  assert.equal(HTTP_429_COPY.includes("HTTP 429 is not a SKU"), true);
  assert.equal(HTTP_429_COPY.includes("honor Retry-After"), true);
  assert.equal(HTTP_429_COPY.includes("Official collect may see upstream 429s"), false);
  assert.equal(COLLECT_CADENCE.includes("Imagine window"), false);
  assert.equal(COLLECT_CADENCE.includes("Walk every live well-known paid door"), false);
  const knownOne = paidWarningLettersBody(
    {
      letters: [
        {
          id: "citra100mg-722606-03042026",
          firm: "Citra100mg",
          issuedOn: "2026-03-04",
          body: "WARNING LETTER",
          sourceUrl: "https://www.fda.gov/example",
        },
      ],
    },
    { id: "citra100mg-722606-03042026" },
  );
  assert.equal(extractedIdMissing(knownOne, "citra100mg-722606-03042026"), false);
  const missingOne = paidWarningLettersBody(
    {
      letters: [
        {
          id: "citra100mg-722606-03042026",
          firm: "Citra100mg",
          issuedOn: "2026-03-04",
          body: "WARNING LETTER",
          sourceUrl: "https://www.fda.gov/example",
        },
      ],
    },
    { id: "__nope__" },
  );
  assert.equal(extractedIdMissing(missingOne, "__nope__"), true);
  assert.equal(extractedIdMissing(knownOne, "__nope__"), false, "a different id on a hit window fails open");

  console.log("paid-records normalize tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
