import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  AMS_LEFTOVER_REPORTS,
  AMS_LEFTOVER_SLUGS,
  AMS_NATIONAL_REPORTS,
  SKIPPED_SOURCES,
  cattleReportIntentionalEmpty,
  latestEsmisPdfUrl,
  mergeAmsNationalTicks,
  mergeFailedAmsSlugs,
  mergePartialAmsSnapshot,
  freeTickSearchMatches,
  MDA_SLAUGHTER_URL,
  MDA_STOCKER_URL,
  officialPdfCandidateOrder,
  parseAmsReportText,
  parseMdaSlaughter,
  parseMdaStocker,
  parseProducersLivestockReport,
  parseReportDate,
  parseTreasureValleyReport,
  producerLatestPosts,
  producerMissingPostFailures,
  producerPdfUrl,
  treasureValleyPdfPosts,
  readAmsSnapshot,
  writeAmsSnapshot,
  publicTicksCatalog,
} from "./ticks-ams.js";
import { MO_DATA_POLICY_DISCLAIMER, MO_TICKS_ATTRIBUTION, TICKS_402_DESCRIPTION, SAMPLE_TABLE_SKU, TICKS_COMMODITY_SET, TICKS_MANIFEST_SAMPLE_IDS, selectTicksManifestSamples } from "./shop-sample.js";
import { buildTicksManifest, loadTicks, PRODUCT_ID, PRODUCT_NAME, PRODUCT_PUBLIC_ID } from "./ticks-door.js";
import { paidTicksBody } from "./paid-records.js";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = here.endsWith("/build") || here.endsWith("\\build") || here.endsWith("/src") || here.endsWith("\\src")
  ? dirname(here)
  : here;

assert.equal(SAMPLE_TABLE_SKU.ticks.length, 3, "free slice stays 3 rows");
assert.ok(!SAMPLE_TABLE_SKU.asOf.startsWith("2026-01"), "sample is not the January 2026 can");
assert.equal(SAMPLE_TABLE_SKU.fetchedAt, "2026-09-29T15:52:59.369Z", "envelope fetchedAt is the live bag manifest");
assert.equal(SAMPLE_TABLE_SKU.asOf, "2026-09-28", "envelope asOf is the newest tick in the live bag");
assert.ok(
  SAMPLE_TABLE_SKU.ticks.some((row) => row.id.includes("okc_west") && row.asOf === "2026-09-22" && row.price === 330.19),
  "OKC West row stays the printed sale",
);
assert.ok(
  SAMPLE_TABLE_SKU.ticks.some((row) => row.id === "cattle.ams_1245.joplin_feeder.feeder-steer.ml1.967lb" && row.asOf === "2026-09-28" && row.price === 304.09 && row.lo === 301 && row.hi === 308),
  "Joplin feeder row is the current heavy ML1 print",
);
assert.ok(
  SAMPLE_TABLE_SKU.ticks.some((row) => row.id.includes("superior_video") && row.asOf === "2026-09-17" && row.price === 489),
  "Superior row stays the printed sale",
);
assert.ok(SAMPLE_TABLE_SKU.ticks.every((row) => row.source && row.sourceUrl), "sample ticks keep source and sourceUrl");
assert.ok(SAMPLE_TABLE_SKU.markets.some((row) => row.id === "ams_1281"));
assert.equal(SAMPLE_TABLE_SKU.example, true);

function fx(name: string): string {
  return readFileSync(join(repoRoot, "src/fixtures/ticks-ams", name), "utf-8");
}

function report(slug: string) {
  const found = AMS_NATIONAL_REPORTS.find((r) => r.slug === slug);
  assert.ok(found, slug);
  return found;
}

assert.ok(TICKS_COMMODITY_SET.includes("sheep"));
assert.ok(!TICKS_COMMODITY_SET.includes("/sheep"));
const FAT_NEEDLES = ["eggs", "cold storage", "poultry", "cotton", "grocery retail", "by-products", "Missouri stocker", "actual slaughter"] as const;

const hayCa = parseAmsReportText(
  fx("hay-california-2904.txt"),
  report("2904"),
  "https://esmis.nal.usda.gov/sites/default/release-files/th83kz35x/h702s6021/br86d3252/AMS_2904.PDF",
);
assert.equal(parseReportDate(fx("hay-california-2904.txt")), "2025-09-26");
assert.ok(hayCa.length >= 4, `expected several CA hay prints, got ${hayCa.length}`);
assert.ok(hayCa.every((row) => row.group === "hay"));
assert.ok(hayCa.every((row) => row.id.startsWith("hay.ams_2904.")));
const caSupreme = hayCa.find((row) => row.id.includes("north_inter_mountains") && row.id.includes("supreme") && row.id.includes("large_square") && !row.id.includes("organic"));
assert.ok(caSupreme, "CA North Inter-Mountains supreme large square");
assert.equal(caSupreme.price, 220);
const caOrganic = hayCa.find((row) => row.id.includes("organic") && row.id.includes("supreme"));
assert.ok(caOrganic, "CA North Inter-Mountains organic supreme");
assert.equal(caOrganic.price, 300);
assert.match(caOrganic.classGrade, /organic/i);
assert.equal(caSupreme.unit, "$/ton");
assert.equal(caSupreme.asOf, "2025-09-26");
assert.match(caSupreme.source, /AMS_2904/);

const hayTx = parseAmsReportText(
  fx("hay-texas-2707.txt"),
  report("2707"),
  "https://www.ams.usda.gov/mnreports/AMS_2707.pdf",
);
assert.equal(parseReportDate(fx("hay-texas-2707.txt")), "2026-08-21");
assert.ok(hayTx.length >= 3, `expected TX hay prints, got ${hayTx.length}`);
assert.ok(hayTx.every((row) => row.id.startsWith("hay.ams_2707.")));
const txAlfalfa = hayTx.find((row) => /alfalfa/i.test(row.commodity) && /premium/i.test(row.classGrade) && /small_square$/.test(row.id));
assert.ok(txAlfalfa, "TX Panhandle alfalfa premium small square");
assert.ok(txAlfalfa.price >= 13 && txAlfalfa.price <= 16.5);
assert.equal(txAlfalfa.asOf, "2026-08-21");

const cattle = parseAmsReportText(
  fx("cattle-texas-2710.txt"),
  report("2710"),
  "https://esmis.nal.usda.gov/sites/default/release-files/1r66j115k/x346g461b/cr56q004z/AMS_2710.PDF",
);
assert.equal(parseReportDate(fx("cattle-texas-2710.txt")), "2025-09-26");
assert.ok(cattle.length >= 4, `expected TX cattle prints, got ${cattle.length}`);
assert.ok(cattle.every((row) => row.group === "cattle" && row.unit === "$/cwt"));
assert.ok(!cattle.some((row) => /nov fob/i.test(row.classGrade)), "forward Nov FOB is not the current cash print");
const steer750 = cattle.find((row) => row.id.includes("feeder-steer.ml1.750lb"));
assert.ok(steer750);
assert.equal(steer750.price, 378.74);
const headlineSteer = cattle.find((row) => row.id === "cattle.ams_2710.texas.feeder-steers-ml1");
assert.ok(headlineSteer, "headline Current FOB ML1 steers");
assert.ok(headlineSteer.price > 300 && headlineSteer.price < 400);

const hayCo = parseAmsReportText(
  fx("hay-colorado-2905.txt"),
  report("2905"),
  "https://www.ams.usda.gov/mnreports/ams_2905.pdf",
);
assert.equal(parseReportDate(fx("hay-colorado-2905.txt")), "2026-08-14");
assert.ok(hayCo.length >= 2, `expected CO hay prints, got ${hayCo.length}`);
assert.ok(hayCo.every((row) => row.id.startsWith("hay.ams_2905.")));
const coGrass = hayCo.find((row) => /grass/i.test(row.commodity) && /medium_square/.test(row.id));
assert.ok(coGrass, "CO Mountains/Northwest grass medium square");
assert.equal(coGrass.price, 300);
assert.equal(coGrass.unit, "$/ton");

const cattleSe = parseAmsReportText(
  fx("cattle-southeast-2709.txt"),
  report("2709"),
  "https://www.ams.usda.gov/mnreports/ams_2709.pdf",
);
assert.equal(parseReportDate(fx("cattle-southeast-2709.txt")), "2026-08-21");
assert.ok(cattleSe.length >= 4, `expected SE cattle prints including continuation rows, got ${cattleSe.length}`);
assert.ok(cattleSe.every((row) => row.group === "cattle" && row.unit === "$/cwt"));
assert.ok(!cattleSe.some((row) => /sep fob/i.test(row.classGrade)), "forward Sep FOB is not the current cash print");
const seSteer747 = cattleSe.find((row) => row.id.includes("feeder-steer.ml12.747lb"));
assert.ok(seSteer747, "SE continuation Current FOB steer 747 lb");
assert.equal(seSteer747.price, 333.36);

const cattleSw = parseAmsReportText(
  fx("cattle-southwest-2940.txt"),
  report("2940"),
  "https://www.ams.usda.gov/mnreports/ams_2940.pdf",
);
assert.ok(cattleSw.length >= 2, `expected SW Beef/Dairy Current FOB prints, got ${cattleSw.length}`);
assert.ok(!cattleSw.some((row) => /dec del|dairy/i.test(row.classGrade)), "forward Dec DEL dairy is not the current cash print");
const swSteer = cattleSw.find((row) => row.id.includes("feeder-steer.ml23.550lb"));
assert.ok(swSteer, "SW Beef/Dairy steer ML 2-3 Current FOB");
assert.equal(swSteer.price, 362);

const grainIl = parseAmsReportText(
  fx("grain-illinois-3192.txt"),
  report("3192"),
  "https://www.ams.usda.gov/mnreports/ams_3192.pdf",
);
assert.equal(parseReportDate(fx("grain-illinois-3192.txt")), "2026-08-24");
assert.ok(grainIl.length >= 2, `expected IL grain bids, got ${grainIl.length}`);
assert.ok(grainIl.every((row) => row.group === "grain" && row.unit === "$/bu"));
const ilCorn = grainIl.find((row) => /yellow_corn/i.test(row.id));
assert.ok(ilCorn, "Illinois yellow corn Current bid");
assert.ok(ilCorn.price >= 4.6 && ilCorn.price <= 5.2);
assert.ok(!grainIl.some((row) => row.id.includes("oct")), "forward Oct-Nov grain is not the current bid");

const grainKs = parseAmsReportText(
  fx("grain-kansas-2886.txt"),
  report("2886"),
  "https://www.ams.usda.gov/mnreports/ams_2886.pdf",
);
assert.equal(parseReportDate(fx("grain-kansas-2886.txt")), "2026-08-24");
assert.ok(grainKs.length >= 2, `expected KS grain bids, got ${grainKs.length}`);
assert.ok(grainKs.every((row) => row.group === "grain" && row.id.startsWith("grain.ams_2886.")));
const ksCorn = grainKs.find((row) => /yellow_corn/i.test(row.id));
assert.ok(ksCorn, "Kansas yellow corn Current bid");
assert.ok(ksCorn.price >= 4.5 && ksCorn.price <= 5.0);
assert.ok(!grainKs.some((row) => /oct/i.test(row.id)), "forward Oct-Nov KS grain is not the current bid");

const grain = parseAmsReportText(
  fx("grain-portland-3148.txt"),
  report("3148"),
  "https://esmis.nal.usda.gov/sites/default/release-files/pk02c977h/7d27bt03r/gq67mr67j/AMS_3148.PDF",
);
assert.equal(parseReportDate(fx("grain-portland-3148.txt")), "2025-09-26");
assert.ok(grain.length >= 3, `expected Portland grain bids, got ${grain.length}`);
assert.ok(grain.every((row) => row.group === "grain" && row.unit === "$/bu"));
const sww = grain.find((row) => /soft_white_wheat/i.test(row.id));
assert.ok(sww);
assert.equal(sww.price, 5.9);
const hrw = grain.find((row) => /hard_red_winter/i.test(row.id) && /ordinary/i.test(row.id));
assert.ok(hrw);
assert.ok(hrw.price >= 5.35 && hrw.price <= 5.45);

const wool = parseAmsReportText(
  fx("wool-national-2911.txt"),
  report("2911"),
  "https://www.ams.usda.gov/mnreports/ams_2911.pdf",
);
assert.equal(parseReportDate(fx("wool-national-2911.txt")), "2026-08-21");
assert.equal(wool.length, 12, `expected 11 micron prints + merino, got ${wool.length}`);
assert.ok(wool.every((row) => row.group === "wool" && row.unit === "$/lb"));
assert.ok(wool.every((row) => row.id.startsWith("wool.ams_2911.")));
assert.ok(wool.every((row) => row.asOf === "2026-08-21"));
assert.ok(wool.every((row) => row.sourceUrl.includes("ams_2911")));
const micron17 = wool.find((row) => row.id === "wool.ams_2911.awex.17_micron");
assert.ok(micron17, "AWEX 17 micron");
assert.equal(micron17.price, 8.09);
assert.equal(micron17.lo, 6.07);
assert.equal(micron17.hi, 6.88);
assert.match(micron17.label, /17 micron/i);
assert.match(micron17.market, /Charleston/i);
const micron23 = wool.find((row) => row.id.includes("23_micron"));
assert.equal(micron23, undefined, "empty 23 micron has no U.S.$ print");
assert.ok(!wool.some((row) => row.id.includes("24_micron")), "empty 24 micron has no U.S.$ print");
const merino = wool.find((row) => row.id === "wool.ams_2911.australia.merino_clippings");
assert.ok(merino, "Merino clippings");
assert.equal(merino.price, 3.71);
assert.equal(merino.lo, 2.78);
assert.equal(merino.hi, 3.15);
assert.ok(!wool.some((row) => /emi|exch|bales|greasy/i.test(row.id + row.label)));
assert.ok(!wool.some((row) => /domestic/i.test(row.id)), "no invented domestic wool when AMS printed no trades");

const hayAuction = parseAmsReportText(
  fx("hay-arthur-3652.txt"),
  report("3652"),
  "https://www.ams.usda.gov/mnreports/ams_3652.pdf",
);
assert.equal(parseReportDate(fx("hay-arthur-3652.txt")), "2026-08-17");
assert.ok(hayAuction.length >= 3, `expected Arthur hay-auction prints, got ${hayAuction.length}`);
assert.ok(hayAuction.every((row) => row.id.startsWith("hay.ams_3652.") && row.asOf === "2026-08-17"));
const arthurPrem = hayAuction.find((row) => row.id.includes("alfalfa.premium.small_square"));
assert.ok(arthurPrem, "Arthur alfalfa premium small square");
assert.equal(arthurPrem.unit, "$/bale");
assert.equal(arthurPrem.price, 6.5);
const arthurGoodMix = hayAuction.find((row) => /clover/i.test(row.commodity) && row.price > 2 && row.price < 3);
assert.ok(arthurGoodMix, "Arthur clover/grass mix good avg 2.32");
assert.equal(arthurGoodMix.price, 2.32);

const cattleAuction = parseAmsReportText(
  fx("cattle-montana-auction-1778.txt"),
  report("1778"),
  "https://www.ams.usda.gov/mnreports/ams_1778.pdf",
);
assert.equal(parseReportDate(fx("cattle-montana-auction-1778.txt")), "2026-08-22");
assert.ok(cattleAuction.length >= 5, `expected MT weekly auction feeder prints, got ${cattleAuction.length}`);
assert.ok(cattleAuction.every((row) => row.group === "cattle" && row.unit === "$/cwt"));
assert.ok(cattleAuction.every((row) => row.id.startsWith("cattle.ams_1778.")));
const mtSteer484 = cattleAuction.find((row) => row.id.includes("feeder-steer.ml1.484lb"));
assert.ok(mtSteer484, "MT weekly ML1 steer 484 lb");
assert.equal(mtSteer484.price, 456.82);
const mtHeifer625 = cattleAuction.find((row) => row.id.includes("feeder-heifer.ml1.625lb"));
assert.ok(mtHeifer625);
assert.equal(mtHeifer625.price, 380);
assert.ok(!cattleAuction.some((row) => row.price === 200 && /feeder-steer/.test(row.id)), "dairy steers are not the feeder print");
assert.ok(cattleAuction.some((row) => row.id.includes("dairy-steer") && row.price === 200), "MT dairy steers stay as dairy-steer");
assert.ok(!cattleAuction.some((row) => row.price === 169.49), "slaughter cows are not the feeder print");
const mtHeadline = cattleAuction.find((row) => row.id === "cattle.ams_1778.montana_weekly.feeder-steers-ml1");
assert.ok(mtHeadline, "MT weekly headline ML1 steers");

const dairyWeekly = parseAmsReportText(
  fx("dairy-weekly-2998.txt"),
  report("2998"),
  "https://www.ams.usda.gov/mnreports/dywweeklyreport.pdf",
);
assert.equal(parseReportDate(fx("dairy-weekly-2998.txt")), "2026-08-21");
assert.ok(dairyWeekly.length >= 5, `expected dairy weekly prints, got ${dairyWeekly.length}`);
assert.ok(dairyWeekly.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_2998.")));
const butterWk = dairyWeekly.find((row) => row.id.includes("butter.grade_aa"));
assert.ok(butterWk);
assert.equal(butterWk.price, 1.451);
assert.equal(butterWk.unit, "$/lb");
const barrelWk = dairyWeekly.find((row) => row.id.includes("cheese.barrels"));
assert.ok(barrelWk);
assert.equal(barrelWk.price, 1.565);
const classI = dairyWeekly.find((row) => row.id.includes("class_i"));
assert.ok(classI);
assert.equal(classI.price, 17.04);
assert.equal(classI.unit, "$/cwt");
const weeklyWithTable = parseAmsReportText(
  `${fx("dairy-weekly-2998.txt")}\n${fx("dairy-weekly-2998-class-table.txt")}`,
  report("2998"),
  "https://www.ams.usda.gov/mnreports/dywweeklyreport.pdf",
);
assert.equal(weeklyWithTable.find((row) => row.id.includes("class_i"))?.price, 17.04);
assert.equal(weeklyWithTable.find((row) => row.id.endsWith(".class_ii"))?.price, 21.89);
assert.equal(weeklyWithTable.find((row) => row.id.endsWith(".class_iii"))?.price, 15.52);
assert.equal(weeklyWithTable.find((row) => row.id.endsWith(".class_iv"))?.price, 18.34);

const dairyDry = parseAmsReportText(
  fx("dairy-dry-1598.txt"),
  report("1598"),
  "https://www.ams.usda.gov/mnreports/ams_1598.pdf",
);
assert.equal(parseReportDate(fx("dairy-dry-1598.txt")), "2026-08-21");
assert.ok(dairyDry.length >= 4, `expected dry-product prints, got ${dairyDry.length}`);
const ndmEast = dairyDry.find((row) => /ndm|nonfat/i.test(row.id) && /central_and_east|low_medium/i.test(row.id));
assert.ok(ndmEast, "NDM Central and East");
assert.equal(ndmEast.lo, 1.6);
assert.equal(ndmEast.hi, 1.9);

const dairyFluid = parseAmsReportText(
  fx("dairy-fluid-west-1102.txt"),
  report("1102"),
  "https://www.ams.usda.gov/mnreports/ams_1102.pdf",
);
assert.equal(parseReportDate(fx("dairy-fluid-west-1102.txt")), "2026-08-28");
assert.ok(dairyFluid.length >= 2, `expected West cream butterfat prints, got ${dairyFluid.length}`);
const creamAll = dairyFluid.find((row) => row.id.includes("all_classes"));
assert.ok(creamAll);
assert.equal(creamAll.lo, 1.6686);
assert.equal(creamAll.hi, 1.8863);
assert.ok(!dairyFluid.some((row) => /multiple/i.test(row.classGrade)), "cream multiples are not $/lb butterfat");

const dairyOrg = parseAmsReportText(
  fx("dairy-organic-2997.txt"),
  report("2997"),
  "https://www.ams.usda.gov/mnreports/dybdairyorganic.pdf",
);
assert.equal(parseReportDate(fx("dairy-organic-2997.txt")), "2026-08-21");
assert.ok(dairyOrg.length >= 4, `expected organic advertised dairy, got ${dairyOrg.length}`);
const orgMilk = dairyOrg.find((row) => /half_gal|milk/i.test(row.id));
assert.ok(orgMilk, "organic half-gal milk ad");
assert.equal(orgMilk.price, 4.16);
assert.ok(!dairyOrg.some((row) => row.price === 9.41), "n.a. this-week butter 1 lb is not last-week's price");

const hogs = parseAmsReportText(
  fx("hog-summary-2872.txt"),
  report("2872"),
  "https://www.ams.usda.gov/mnreports/lsddhps.pdf",
);
assert.equal(parseReportDate(fx("hog-summary-2872.txt")), "2026-08-26");
assert.ok(hogs.length >= 8, `expected hog/pork summary prints, got ${hogs.length}`);
assert.ok(hogs.every((row) => row.group === "hogs" && row.unit === "$/cwt"));
const hogNat = hogs.find((row) => row.id === "hogs.ams_2872.national.negotiated.carcass");
assert.ok(hogNat);
assert.equal(hogNat.price, 90.75);
assert.equal(hogNat.lo, 83);
assert.equal(hogNat.hi, 91.5);
const cutout = hogs.find((row) => row.id.includes("pork.cutout"));
assert.ok(cutout);
assert.equal(cutout.price, 95.55);
assert.ok(!hogs.some((row) => row.price === 0 || Number.isNaN(row.price)), "confidential * is not a tick");

const ndpsr = parseAmsReportText(
  fx("dairy-ndpsr-2993.txt"),
  report("2993"),
  "https://www.ams.usda.gov/mnreports/dywdairyproductssales.pdf",
);
assert.equal(parseReportDate(fx("dairy-ndpsr-2993.txt")), "2026-08-29");
assert.ok(ndpsr.length >= 4, `expected NDPSR weighted prints, got ${ndpsr.length}`);
assert.ok(ndpsr.every((row) => row.group === "dairy" && row.unit === "$/lb"));
assert.equal(ndpsr.find((row) => row.id.includes("butter"))?.price, 1.5143);
assert.equal(ndpsr.find((row) => row.id.includes("cheese_blocks"))?.price, 1.614);
assert.equal(ndpsr.find((row) => row.id.includes("dry_whey"))?.price, 0.653);
assert.equal(ndpsr.find((row) => row.id.includes("ndm"))?.price, 1.676);

const retail = parseAmsReportText(
  fx("dairy-retail-2995.txt"),
  report("2995"),
  "https://www.ams.usda.gov/mnreports/dybretail.pdf",
);
assert.ok(retail.length >= 8, `expected national grocery dairy ads, got ${retail.length}`);
assert.ok(retail.every((row) => row.group === "dairy" && row.unit === "$/pkg"));
const convCheese = retail.find((row) => row.id.includes("conventional") && /shred/i.test(row.id) && /6_8/i.test(row.id));
assert.ok(convCheese, "conventional 6-8 oz shred");
assert.equal(convCheese.price, 2.55);
assert.ok(retail.some((row) => row.id.includes("organic")), "organic advertised dairy stays on the same table");

const chickenAds = parseAmsReportText(
  fx("retail-chicken-2756.txt"),
  report("2756"),
  "https://www.ams.usda.gov/mnreports/ams_2756.pdf",
);
assert.equal(parseReportDate(fx("retail-chicken-2756.txt")), "2026-09-18");
assert.ok(chickenAds.length >= 20, `expected national chicken grocery ads, got ${chickenAds.length}`);
assert.ok(chickenAds.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_2756.") && (row.unit === "$/lb" || row.unit === "$/each")));
assert.ok(chickenAds.every((row) => row.asOf === "2026-09-18"));
const fryer = chickenAds.find((row) => row.id === "dairy.ams_2756.whole.whole_bagged_fryer.conventional.fresh");
assert.ok(fryer, "national conventional whole bagged fryer");
assert.equal(fryer.price, 1.7);
assert.match(fryer.classGrade, /844/);
const breastAd = chickenAds.find((row) => row.id === "dairy.ams_2756.parts.breast_boneless_skinless_regular.conventional.fresh");
assert.ok(breastAd, "national conventional boneless/skinless breast");
assert.equal(breastAd.price, 2.46);
assert.ok(!chickenAds.some((row) => row.price === 1.4 && row.id.includes("whole_bagged_fryer.conventional")), "previous-week fryer reprint is not a tick");
assert.ok(!chickenAds.some((row) => /northeast|southeast|midwest/i.test(row.id)), "regional grocery pages are not ticks");
const chickenAdsMissing = parseAmsReportText(
  fx("retail-chicken-2756.txt").replace(/Whole Bagged Fryer\s+Conventional\s+Fresh\s+844[\s\S]*?\n/, ""),
  report("2756"),
  "https://www.ams.usda.gov/mnreports/ams_2756.pdf",
);
assert.equal(chickenAdsMissing.length, 0, "fail-closed when a required current-week chicken grocery print is missing");

const eggAds = parseAmsReportText(
  fx("retail-eggs-2757.txt"),
  report("2757"),
  "https://www.ams.usda.gov/mnreports/ams_2757.pdf",
);
assert.equal(parseReportDate(fx("retail-eggs-2757.txt")), "2026-09-18");
assert.ok(eggAds.length >= 10, `expected national egg grocery ads, got ${eggAds.length}`);
assert.ok(eggAds.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_2757.") && row.unit === "$/carton"));
const largeWhite = eggAds.find((row) => row.id === "dairy.ams_2757.shell_egg.large_white_12.conventional.fresh");
assert.ok(largeWhite, "national conventional large white 12");
assert.equal(largeWhite.price, 1.42);
const largeBrownCf = eggAds.find((row) => row.id === "dairy.ams_2757.shell_egg.large_brown_12.cage_free.fresh");
assert.ok(largeBrownCf, "national cage-free large brown 12");
assert.equal(largeBrownCf.price, 4.14);
assert.ok(!eggAds.some((row) => row.price === 0.97 && row.id.includes("large_white_12.conventional")), "previous-week egg reprint is not a tick");

const turkeyAds = parseAmsReportText(
  fx("retail-turkey-2867.txt"),
  report("2867"),
  "https://www.ams.usda.gov/mnreports/ams_2867.pdf",
);
assert.ok(turkeyAds.length >= 8, `expected national turkey grocery ads, got ${turkeyAds.length}`);
const groundTurkey = turkeyAds.find((row) => row.id === "dairy.ams_2867.ground.ground_turkey_93_1_2_lbs.conventional.fresh");
assert.ok(groundTurkey, "national conventional 93% ground turkey");
assert.equal(groundTurkey.price, 4.71);

const porkAds = parseAmsReportText(
  fx("retail-pork-2868.txt"),
  report("2868"),
  "https://www.ams.usda.gov/mnreports/ams_2868.pdf",
);
assert.ok(porkAds.length >= 20, `expected national pork grocery ads, got ${porkAds.length}`);
const hamSteak = porkAds.find((row) => row.id === "dairy.ams_2868.ham.ham_steak.conventional.fresh");
assert.ok(hamSteak, "national conventional ham steak");
assert.equal(hamSteak.price, 5.1);

const beefAds = parseAmsReportText(
  fx("retail-beef-3228.txt"),
  report("3228"),
  "https://www.ams.usda.gov/mnreports/ams_3228.pdf",
);
assert.ok(beefAds.length >= 20, `expected national beef grocery ads, got ${beefAds.length}`);
const chuckRoast = beefAds.find((row) => row.id === "dairy.ams_3228.chuck.chuck_roast_boneless_regular.conventional.fresh");
assert.ok(chuckRoast, "national conventional boneless chuck roast");
assert.equal(chuckRoast.price, 7.82);

const lambAds = parseAmsReportText(
  fx("retail-lamb-3229.txt"),
  report("3229"),
  "https://www.ams.usda.gov/mnreports/ams_3229.pdf",
);
assert.ok(lambAds.length >= 4, `expected national lamb grocery ads, got ${lambAds.length}`);
const loinChops = lambAds.find((row) => row.id === "dairy.ams_3229.loin.loin_chops_regular.antibiotic_free.fresh");
assert.ok(loinChops, "national antibiotic-free loin chops");
assert.equal(loinChops.price, 10.87);

const lambUrl = "https://www.ams.usda.gov/mnreports/ams_3229.pdf";
const lambWeek = parseAmsReportText(fx("retail-lamb-3229-20260925.txt"), report("3229"), lambUrl);
assert.equal(parseReportDate(fx("retail-lamb-3229-20260925.txt")), "2026-09-25");
assert.equal(lambWeek.length, 12, `expected Fri Sep 25 national lamb grocery ads, got ${lambWeek.length}`);
assert.ok(lambWeek.every((row) => row.group === "dairy" && row.unit === "$/lb" && row.asOf === "2026-09-25"));
assert.ok(lambWeek.every((row) => row.source.includes("AMS_3229") && row.sourceUrl === lambUrl));
assert.ok(!lambWeek.some((row) => /northeast|southeast|midwest|southwest|alaska/i.test(row.id)));
const lambWeekPrices: Record<string, number> = {
  "dairy.ams_3229.breast.breast_regular.conventional.fresh": 6.99,
  "dairy.ams_3229.leg.butterflied_leg_boneless_regular.antibiotic_free.fresh": 8.99,
  "dairy.ams_3229.leg.leg_steaks_regular.antibiotic_free.fresh": 8.99,
  "dairy.ams_3229.loin.loin_chops_regular.abf_grass_fed.fresh": 5,
  "dairy.ams_3229.loin.loin_chops_regular.conventional.fresh": 17.99,
  "dairy.ams_3229.loin.loin_chops_regular.halal.fresh": 19.99,
  "dairy.ams_3229.loin.loin_chops_value.conventional.frozen": 7.99,
  "dairy.ams_3229.rib.rib_chops_regular.halal.fresh": 29.99,
  "dairy.ams_3229.rib.rib_rack_regular.abf_grass_fed.fresh": 17.99,
  "dairy.ams_3229.shoulder.shoulder_blade_chops_regular.abf_grass_fed.fresh": 10.04,
  "dairy.ams_3229.shoulder.shoulder_blade_chops_regular.antibiotic_free.fresh": 8.99,
  "dairy.ams_3229.other_misc.stew_meat_mutton.conventional.fresh": 7.99,
};
assert.deepEqual(
  Object.fromEntries(lambWeek.map((row) => [row.id, row.price])),
  lambWeekPrices,
);
assert.ok(!lambWeek.some((row) => row.id.endsWith("loin.loin_chops_regular.antibiotic_free.fresh")), "previous-week antibiotic-free loin chops reprint is not a tick");
assert.ok(!lambWeek.some((row) => row.price === 10.87), "previous-week 10.87 loin-chop reprint is not a tick");
assert.ok(!lambWeek.some((row) => row.id.includes("ground_lamb")), "previous-week ground lamb reprint is not a tick");
const legSteaks = lambWeek.find((row) => row.id === "dairy.ams_3229.leg.leg_steaks_regular.antibiotic_free.fresh");
assert.match(legSteaks?.classGrade ?? "", /2,624/);
const lambNoHeader = parseAmsReportText(
  fx("retail-lamb-3229-20260925.txt").replace(/Section\s+.*Wtd Avg/g, "Section"),
  report("3229"),
  lambUrl,
);
assert.equal(lambNoHeader.length, 0, "fail-closed when the lamb grocery column header is missing");

const vealAds = parseAmsReportText(
  fx("retail-veal-3796.txt"),
  report("3796"),
  "https://www.ams.usda.gov/mnreports/ams_3796.pdf",
);
assert.equal(vealAds.length, 2, `expected lightly-tested veal grocery ads, got ${vealAds.length}`);
const vealBreast = vealAds.find((row) => row.id === "dairy.ams_3796.breast.breast_regular.conventional.fresh");
assert.ok(vealBreast, "national conventional veal breast");
assert.equal(vealBreast.price, 9.99);

const vealUrl = "https://www.ams.usda.gov/mnreports/ams_3796.pdf";
const vealWeek = parseAmsReportText(fx("retail-veal-3796-20260925.txt"), report("3796"), vealUrl);
assert.equal(parseReportDate(fx("retail-veal-3796-20260925.txt")), "2026-09-25");
assert.equal(vealWeek.length, 2, `expected Fri Sep 25 national veal grocery ads, got ${vealWeek.length}`);
assert.ok(vealWeek.every((row) => row.group === "dairy" && row.unit === "$/lb" && row.asOf === "2026-09-25"));
assert.ok(vealWeek.every((row) => row.source.includes("AMS_3796") && row.sourceUrl === vealUrl));
assert.equal(
  vealWeek.find((row) => row.id === "dairy.ams_3796.shoulder.shoulder_blade_chops_regular.conventional.fresh")?.price,
  10.99,
);
assert.equal(vealWeek.find((row) => row.id === "dairy.ams_3796.ground.ground_veal_1_2_lbs.conventional.fresh")?.price, 11.76);
assert.match(
  vealWeek.find((row) => row.id === "dairy.ams_3796.ground.ground_veal_1_2_lbs.conventional.fresh")?.classGrade ?? "",
  /222/,
);
assert.ok(!vealWeek.some((row) => row.id.includes("breast")), "previous-week veal breast reprint is not a tick");
assert.ok(!vealWeek.some((row) => row.price === 9.99 || row.price === 11.99), "previous-week and year-ago veal reprints are not ticks");
const vealPwOnly = parseAmsReportText(
  fx("retail-veal-3796-20260925.txt")
    .replace(/Fresh\s+17\s+10\.99/, "Fresh")
    .replace(/Fresh\s+222\s+11\.76/, "Fresh"),
  report("3796"),
  vealUrl,
);
assert.equal(vealPwOnly.length, 0, "fail-closed when veal current-week columns are blank");

const goatAds = parseAmsReportText(
  fx("retail-goat-3797.txt"),
  report("3797"),
  "https://www.ams.usda.gov/mnreports/ams_3797.pdf",
);
assert.equal(parseReportDate(fx("retail-goat-3797.txt")), "2026-09-25");
assert.equal(goatAds.length, 3, `expected national goat grocery ads, got ${goatAds.length}`);
assert.ok(goatAds.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_3797.") && row.unit === "$/lb"));
assert.ok(goatAds.every((row) => row.asOf === "2026-09-25"));
const goatLeg = goatAds.find((row) => row.id === "dairy.ams_3797.leg.leg_bone_in_regular.conventional.frozen");
assert.ok(goatLeg, "national conventional frozen bone-in goat leg");
assert.equal(goatLeg.price, 5.99);
assert.match(goatLeg.classGrade, /19/);
const goatStew = goatAds.find((row) => row.id === "dairy.ams_3797.other_misc.stew_meat_goat.conventional.fresh");
assert.ok(goatStew, "national conventional fresh goat stew");
assert.equal(goatStew.price, 5.99);
assert.equal(goatAds.find((row) => row.id === "dairy.ams_3797.other_misc.stew_meat_goat.conventional.frozen")?.price, 5.8);
assert.ok(!goatAds.some((row) => row.price === 5.89 || row.price === 5.33), "previous-week and year-ago goat reprints are not ticks");
assert.ok(!goatAds.some((row) => /northeast|southeast|midwest/i.test(row.id)), "regional goat grocery pages are not ticks");
const goatAdsMissing = parseAmsReportText(
  fx("retail-goat-3797.txt").replace(/Leg, Bone-In, Regular\s+Conventional\s+Frozen\s+19[\s\S]*?\n/, ""),
  report("3797"),
  "https://www.ams.usda.gov/mnreports/ams_3797.pdf",
);
assert.equal(goatAdsMissing.length, 0, "fail-closed when a required current-week goat grocery print is missing");

const directSheep = parseAmsReportText(
  fx("direct-sheep-2907.txt"),
  report("2907"),
  "https://www.ams.usda.gov/mnreports/ams_2907.pdf",
);
assert.equal(parseReportDate(fx("direct-sheep-2907.txt")), "2023-09-15");
assert.equal(directSheep.length, 1, `expected one current FOB direct sheep print, got ${directSheep.length}`);
const feederLamb = directSheep[0];
assert.equal(feederLamb.id, "sheep.ams_2907.national.feeder-lamb.ml12.112lb");
assert.equal(feederLamb.group, "sheep");
assert.equal(feederLamb.unit, "$/cwt");
assert.equal(feederLamb.price, 210.8);
assert.equal(feederLamb.lo, 210);
assert.equal(feederLamb.hi, 212);
assert.match(feederLamb.classGrade, /3000 head/);
assert.equal(feederLamb.asOf, "2023-09-15");
assert.ok(feederLamb.source.includes("AMS_2907") && feederLamb.sourceUrl.includes("2907"));
const directSheepEmpty = fx("direct-sheep-2907-empty.txt");
assert.equal(parseReportDate(directSheepEmpty), "2026-09-25");
assert.equal(cattleReportIntentionalEmpty(directSheepEmpty), true);
assert.equal(
  parseAmsReportText(directSheepEmpty, report("2907"), "https://www.ams.usda.gov/mnreports/ams_2907.pdf").length,
  0,
  "a live no-confirmed-sales direct sheep week stays empty",
);

const sheepAuction = parseAmsReportText(
  fx("auction-sheep-goat-1772.txt"),
  report("1772"),
  "https://www.ams.usda.gov/mnreports/ams_1772.pdf",
);
assert.equal(parseReportDate(fx("auction-sheep-goat-1772.txt")), "2026-09-21");
assert.ok(sheepAuction.length >= 40, `expected Billings sheep/goat $/cwt rows, got ${sheepAuction.length}`);
assert.ok(
  sheepAuction.every(
    (row) => row.group === "sheep" && row.id.startsWith("sheep.ams_1772.billings_pay.") && row.unit === "$/cwt" && row.asOf === "2026-09-21",
  ),
);
const billingsLamb = sheepAuction.find((row) => row.id === "sheep.ams_1772.billings_pay.feeder-lamb.ml12.43lb");
assert.ok(billingsLamb, "feeder lambs ML 1-2 43 lb");
assert.equal(billingsLamb.price, 430.77);
assert.equal(billingsLamb.lo, 430);
assert.equal(billingsLamb.hi, 435);
const billingsKid = sheepAuction.find((row) => row.id === "sheep.ams_1772.billings_pay.feeder-kid.sel1.35lb");
assert.ok(billingsKid, "feeder kids selection 1 35 lb");
assert.equal(billingsKid.price, 427.01);
const billingsEwe = sheepAuction.find((row) => row.id === "sheep.ams_1772.billings_pay.slaughter-ewe.good23.179lb");
assert.ok(billingsEwe, "slaughter ewes good 2-3 179 lb");
assert.equal(billingsEwe.price, 122.28);
assert.ok(!sheepAuction.some((row) => row.price === 147), "per-unit replacement hair ewes stay off the $/cwt table");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3797")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2907")?.group, "sheep");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1772")?.group, "sheep");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2907")?.esmisPublication, "national-direct-sheep-report");

function pricedHead(rows: { classGrade: string }[]): number {
  return rows.reduce((sum, row) => sum + Number(row.classGrade.match(/(\d+) head/)?.[1] ?? 0), 0);
}

const georgiaDaily = parseAmsReportText(
  fx("auction-1928.txt"),
  report("1928"),
  "https://www.ams.usda.gov/mnreports/AMS_1928.pdf",
);
assert.equal(parseReportDate(fx("auction-1928.txt")), "2026-10-21");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1928")?.region, "georgia_daily");
assert.equal(georgiaDaily.length, 115, "AMS_1928 priced lines, not the 1,693 receipt total");
assert.equal(pricedHead(georgiaDaily), 1564);
assert.ok(georgiaDaily.every((row) => row.group === "cattle" && row.id.startsWith("cattle.ams_1928.georgia_daily.") && row.asOf === "2026-10-21"));
assert.equal(georgiaDaily.filter((row) => row.unit === "$/cwt").length, 99);
assert.equal(georgiaDaily.filter((row) => row.unit === "$/head").length, 16);
const gaSteer = georgiaDaily.find((row) => row.id === "cattle.ams_1928.georgia_daily.feeder-steer.ml1.416lb");
assert.ok(gaSteer, "M&L1 steers 400-425 lb");
assert.equal(gaSteer.price, 421.11);
assert.equal(gaSteer.lo, 400);
assert.equal(gaSteer.hi, 450);
assert.equal(gaSteer.unit, "$/cwt");
const gaBred = georgiaDaily.find((row) => row.id === "cattle.ams_1928.georgia_daily.bred-cow.ml12.head.2_8.t1.1088lb");
assert.ok(gaBred, "bred cows $/head keep age and stage");
assert.equal(gaBred.price, 1603.22);
assert.equal(gaBred.unit, "$/head");
assert.equal(gaBred.lo, 1400);
assert.equal(gaBred.hi, 1800);
const gaPair = georgiaDaily.find((row) => row.id === "cattle.ams_1928.georgia_daily.cow-calf-pair.ml12_calf_under_150.head.2_8.o.895lb");
assert.ok(gaPair, "cow-calf pairs $/head");
assert.equal(gaPair.price, 3150);
assert.ok(!georgiaDaily.some((row) => row.price === 1693), "receipt total is not a tick");
assert.equal(new Set(georgiaDaily.map((row) => row.id)).size, georgiaDaily.length);

const missouriSheep = parseAmsReportText(
  fx("auction-1833.txt"),
  report("1833"),
  "https://www.ams.usda.gov/mnreports/AMS_1833.pdf",
);
assert.equal(parseReportDate(fx("auction-1833.txt")), "2026-10-17");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1833")?.region, "missouri_sheep_goat");
assert.equal(missouriSheep.length, 112, "AMS_1833 priced lines, including under-1 ages and $/head");
assert.equal(pricedHead(missouriSheep), 1281);
assert.ok(
  missouriSheep.every(
    (row) => row.group === "sheep" && row.id.startsWith("sheep.ams_1833.missouri_sheep_goat.") && row.asOf === "2026-10-17",
  ),
);
assert.equal(missouriSheep.filter((row) => row.unit === "$/cwt").length, 106);
assert.equal(missouriSheep.filter((row) => row.unit === "$/head").length, 6);
const moHair = missouriSheep.find((row) => row.id === "sheep.ams_1833.missouri_sheep_goat.feeder-hair-lamb.sm12.36lb");
assert.ok(moHair, "hair lambs 30-39 lb");
assert.equal(moHair.price, 381.18);
assert.equal(moHair.lo, 335);
assert.equal(moHair.hi, 430);
assert.equal(moHair.unit, "$/cwt");
const moNanny = missouriSheep.find((row) => row.id === "sheep.ams_1833.missouri_sheep_goat.replacement-nanny.sel12.head.under_1.e.72lb");
assert.ok(moNanny, "replacement nannies $/head with age <1");
assert.equal(moNanny.price, 600);
assert.equal(moNanny.unit, "$/head");
assert.ok(!missouriSheep.some((row) => row.price === 1439), "receipt total is not a tick");
assert.equal(new Set(missouriSheep.map((row) => row.id)).size, missouriSheep.length);

const sanAngelo = parseAmsReportText(
  fx("auction-2014.txt"),
  report("2014"),
  "https://www.ams.usda.gov/mnreports/ams_2014.pdf",
);
assert.equal(parseReportDate(fx("auction-2014.txt")), "2026-10-20");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2014")?.group, "sheep");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2014")?.region, "san_angelo_tx");
assert.equal(sanAngelo.length, 77, "AMS_2014 priced lines, not the 5,866 receipt total");
assert.equal(pricedHead(sanAngelo), 4513);
assert.ok(
  sanAngelo.every(
    (row) => row.group === "sheep" && row.unit === "$/cwt" && row.id.startsWith("sheep.ams_2014.san_angelo_tx.") && row.asOf === "2026-10-20",
  ),
);
const sanAngeloFeederKids = sanAngelo.filter((row) => row.id.includes(".feeder-kid."));
assert.equal(sanAngeloFeederKids.length, 8);
assert.equal(pricedHead(sanAngeloFeederKids), 717, "feeder goat head equals the feeder-goat receipt");
const sanAngeloWooled = sanAngelo.find((row) => row.id === "sheep.ams_2014.san_angelo_tx.slaughter-wooled.cp13.56lb.average");
assert.ok(sanAngeloWooled, "wooled Choice and Prime 1-3 56 lb");
assert.equal(sanAngeloWooled.price, 380);
assert.equal(sanAngeloWooled.unit, "$/cwt");
const sanAngeloWether = sanAngelo.find((row) => row.id === "sheep.ams_2014.san_angelo_tx.slaughter-wether.sel1.122lb.average");
assert.ok(sanAngeloWether, "selection 1 wethers 104-144 lb");
assert.equal(sanAngeloWether.price, 306.07);
assert.equal(sanAngeloWether.lo, 290);
assert.equal(sanAngeloWether.hi, 340);
assert.ok(!sanAngelo.some((row) => row.price === 5866), "receipt total is not a tick");
assert.equal(new Set(sanAngelo.map((row) => row.id)).size, sanAngelo.length);

const mountHope = parseAmsReportText(
  fx("auction-3918.txt"),
  report("3918"),
  "https://www.ams.usda.gov/mnreports/ams_3918.pdf",
);
assert.equal(parseReportDate(fx("auction-3918.txt")), "2026-10-21");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3918")?.group, "sheep");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3918")?.region, "mount_hope_oh");
assert.equal(mountHope.length, 77, "AMS_3918 priced lines, not the 2,300 receipt total");
assert.equal(pricedHead(mountHope), 2085);
assert.ok(
  mountHope.every(
    (row) => row.group === "sheep" && row.unit === "$/cwt" && row.id.startsWith("sheep.ams_3918.mount_hope_oh.") && row.asOf === "2026-10-21",
  ),
);
const mountHopeLamb = mountHope.find((row) => row.id === "sheep.ams_3918.mount_hope_oh.slaughter-wooled.cp13.46lb.average");
assert.ok(mountHopeLamb, "wooled lambs 41-49 lb");
assert.equal(mountHopeLamb.price, 441.78);
assert.equal(mountHopeLamb.lo, 410);
assert.equal(mountHopeLamb.hi, 470);
assert.equal(mountHopeLamb.unit, "$/cwt");
const mountHopeFancy = mountHope.find((row) => row.id === "sheep.ams_3918.mount_hope_oh.slaughter-wooled.cp13.43lb.average_fancy");
assert.ok(mountHopeFancy, "Average Fancy wooled lambs");
assert.equal(mountHopeFancy.price, 510);
assert.ok(!mountHope.some((row) => row.price === 2300), "receipt total is not a tick");
assert.equal(new Set(mountHope.map((row) => row.id)).size, mountHope.length);

const buckhannon = parseAmsReportText(
  fx("auction-1872.txt"),
  report("1872"),
  "https://www.ams.usda.gov/mnreports/ams_1872.pdf",
);
assert.equal(parseReportDate(fx("auction-1872.txt")), "2026-10-21");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1872")?.group, "cattle");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1872")?.region, "buckhannon_wv");
assert.equal(buckhannon.length, 32, "AMS_1872 priced lines, not the 105 receipt total");
assert.equal(pricedHead(buckhannon), 90);
assert.equal(buckhannon.filter((row) => row.group === "cattle").length, 29);
assert.equal(buckhannon.filter((row) => row.group === "sheep").length, 3);
assert.equal(buckhannon.filter((row) => row.unit === "$/cwt").length, 26);
assert.equal(buckhannon.filter((row) => row.unit === "$/head").length, 6);
assert.ok(
  buckhannon.every(
    (row) =>
      row.id.startsWith(`${row.group}.ams_1872.buckhannon_wv.`) &&
      row.asOf === "2026-10-21" &&
      (row.group === "cattle" || row.group === "sheep"),
  ),
);
const buckhannonFeeder = buckhannon.filter((row) => row.id.includes(".feeder-"));
assert.equal(buckhannonFeeder.length, 18);
assert.equal(pricedHead(buckhannonFeeder), 50, "priced feeder head, not the 64-head receipt");
const buckhannonSteer = buckhannon.find((row) => row.id === "cattle.ams_1872.buckhannon_wv.feeder-steer.ml1.475lb");
assert.ok(buckhannonSteer, "feeder steers 470-480 lb");
assert.equal(buckhannonSteer.price, 390);
assert.equal(buckhannonSteer.unit, "$/cwt");
const buckhannonPair = buckhannon.find((row) => row.id === "cattle.ams_1872.buckhannon_wv.cow-calf-pair.ml12_calf_150_300.head.5_8.o.1070lb");
assert.ok(buckhannonPair, "cow-calf pairs stay $/head");
assert.equal(buckhannonPair.price, 1870);
assert.equal(buckhannonPair.unit, "$/head");
const buckhannonRam = buckhannon.find((row) => row.id === "sheep.ams_1872.buckhannon_wv.slaughter-ram.12.215lb.average");
assert.ok(buckhannonRam, "the one slaughter ram stays on the sheep group");
assert.equal(buckhannonRam.price, 135);
assert.equal(buckhannonRam.group, "sheep");
const buckhannonKid = buckhannon.find((row) => row.id === "sheep.ams_1872.buckhannon_wv.slaughter-buck.sel2.head.60lb.average");
assert.ok(buckhannonKid, "60 lb slaughter buck stays $/head");
assert.equal(buckhannonKid.price, 155);
assert.equal(buckhannonKid.unit, "$/head");
assert.ok(!buckhannon.some((row) => row.price === 105 || row.price === 205 || row.price === 240), "receipt total and narrative heiferettes are not ticks");
assert.equal(new Set(buckhannon.map((row) => row.id)).size, buckhannon.length);

const produceAds = parseAmsReportText(
  fx("retail-specialty-crops-3324.txt"),
  report("3324"),
  "https://www.ams.usda.gov/mnreports/fvwretail.pdf",
);
assert.equal(parseReportDate(fx("retail-specialty-crops-3324.txt")), "2026-09-18");
assert.ok(produceAds.length >= 40, `expected national specialty-crops grocery ads, got ${produceAds.length}`);
assert.ok(produceAds.every((row) => row.group === "produce" && row.id.startsWith("produce.ams_3324.")));
const honeycrisp = produceAds.find((row) => row.id === "produce.ams_3324.conventional.apples.honeycrisp.per_lb");
assert.ok(honeycrisp, "national conventional Honeycrisp per lb");
assert.equal(honeycrisp.price, 2.26);
const bananas = produceAds.find((row) => row.id === "produce.ams_3324.conventional.bananas.per_lb");
assert.ok(bananas, "national conventional bananas per lb");
assert.equal(bananas.price, 0.65);
assert.ok(produceAds.some((row) => row.id.includes("organic")), "organic advertised produce stays on the same table");
assert.ok(!produceAds.some((row) => row.price === 2.12 && row.id.includes("honeycrisp")), "last-week Honeycrisp reprint is not a tick");
const produceAdsMissing = parseAmsReportText(
  fx("retail-specialty-crops-3324.txt").replace(/Apples\s+Honeycrisp\s+per lb\s+5,195[\s\S]*?\n/, ""),
  report("3324"),
  "https://www.ams.usda.gov/mnreports/fvwretail.pdf",
);
assert.equal(produceAdsMissing.length, 0, "fail-closed when a required current-week produce grocery print is missing");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2756")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3324")?.group, "produce");
assert.deepEqual(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3324")?.pdfNames, ["fvwretail"]);

const cotton = parseAmsReportText(
  fx("cotton-weekly-3024.txt"),
  report("3024"),
  "https://www.ams.usda.gov/mnreports/cnwwcmr.pdf",
);
assert.equal(parseReportDate(fx("cotton-weekly-3024.txt")), "2026-09-18");
assert.ok(cotton.length >= 8, `expected current-week cotton prints, got ${cotton.length}`);
assert.ok(cotton.every((row) => row.group === "grain" && row.id.startsWith("grain.ams_3024.cotton.") && row.unit === "cents/lb"));
assert.ok(cotton.every((row) => row.asOf === "2026-09-18"), "asOf is the weekly issue date, not NASS crop-progress reprints");
assert.ok(cotton.every((row) => /ams_.*cotton/.test(row.id)), "row ids stay *.ams_*cotton*");
const sevenMkt = cotton.find((row) => row.id === "grain.ams_3024.cotton.seven_market.spot_41_4_34");
assert.ok(sevenMkt, "7-market weekly avg spot 41-4-34");
assert.equal(sevenMkt.price, 76.17);
assert.equal(sevenMkt.lo, 76.99);
assert.equal(sevenMkt.hi, 77.2);
assert.equal(sevenMkt.commodity, "Upland cotton");
const awp = cotton.find((row) => row.id === "grain.ams_3024.cotton.fsa.adjusted_world_price");
assert.ok(awp, "FSA Adjusted World Price");
assert.equal(awp.price, 68.92);
const iceDec = cotton.find((row) => row.id === "grain.ams_3024.cotton.ice.dec_week_ending");
assert.ok(iceDec, "ICE DEC week-ending settlement");
assert.equal(iceDec.price, 82.17);
const aIndex = cotton.find((row) => row.id === "grain.ams_3024.cotton.aindex.far_eastern_week_ending");
assert.ok(aIndex, "Far Eastern A Index week-ending");
assert.equal(aIndex.price, 94.35);
const ldp = cotton.find((row) => row.id === "grain.ams_3024.cotton.fsa.ldp");
assert.ok(ldp, "FSA Loan Deficiency Payment is an official 0.00 print");
assert.equal(ldp.price, 0);
const eastTx = cotton.find((row) => row.id === "grain.ams_3024.cotton.east_texas.new_crop.color_21_32");
assert.ok(eastTx, "East Texas new-crop spot trade");
assert.equal(eastTx.price, 81.5);
const eastTxLight = cotton.find((row) => row.id === "grain.ams_3024.cotton.east_texas.new_crop.color_21_31");
assert.ok(eastTxLight, "East Texas light new-crop lot");
assert.equal(eastTxLight.price, 80);
const eastTxOld = cotton.find((row) => row.id === "grain.ams_3024.cotton.east_texas.crop_2022_2023.color_12");
assert.ok(eastTxOld, "East Texas 2022/2023-crop lot still traded this week");
assert.equal(eastTxOld.price, 55);
const westTx = cotton.find((row) => row.id === "grain.ams_3024.cotton.west_texas.crop_2025.color_21_31");
assert.ok(westTx, "West Texas 2025-crop spot trade");
assert.equal(westTx.price, 76);
const westTxOld = cotton.find((row) => row.id === "grain.ams_3024.cotton.west_texas.crop_2024.color_22_43");
assert.ok(westTxOld, "West Texas 2024-crop lot still traded this week");
assert.equal(westTxOld.price, 70.25);
const dsw = cotton.find((row) => row.id === "grain.ams_3024.cotton.desert_southwest.crop_2025.color_21_31");
assert.ok(dsw, "Desert Southwest 2025-crop spot trade");
assert.equal(dsw.price, 80);
assert.ok(!cotton.some((row) => row.price === 62.98), "year-ago 7-market reprint is not a tick");
assert.ok(!cotton.some((row) => row.price === 88.22), "last-week ICE DEC reprint is not a tick");
assert.ok(!cotton.some((row) => row.price === 435588 || row.price === 2304 || row.price === 142100), "classing/export volumes are not ticks");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3024")?.group, "grain");
assert.deepEqual(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3024")?.pdfNames, ["cnwwcmr"]);
assert.ok(!AMS_NATIONAL_REPORTS.some((r) => r.slug === "3804"), "daily AMS_3804 spot quotations stay leftover");
const cottonMissingSpot = parseAmsReportText(
  fx("cotton-weekly-3024.txt").replace(/7-Market Weekly Avg\.?\s+Spot Price[\s\S]*?76\.17 cents\/pound/, ""),
  report("3024"),
  "https://www.ams.usda.gov/mnreports/cnwwcmr.pdf",
);
assert.equal(cottonMissingSpot.length, 0, "fail-closed when the required 7-market spot print is missing");
const cottonMissingAwp = parseAmsReportText(
  fx("cotton-weekly-3024.txt").replace(/Adjusted World price 1\/\s+68\.92/, "Adjusted World price 1/"),
  report("3024"),
  "https://www.ams.usda.gov/mnreports/cnwwcmr.pdf",
);
assert.equal(cottonMissingAwp.length, 0, "fail-closed when the required FSA AWP print is missing");
const cottonClassic = parseAmsReportText(
  [
    "Weekly Cotton Market Review",
    "week ending Thursday, August 27, 2026",
    "Quotations for the base quality of cotton in the seven designated markets, averaged 82.88 cents per pound for the week ending Thursday, August 27, 2026.",
    "Adjusted World Price (AWP) 71.10",
    "ICE Oct settlement price ended the week at 91.06 cents, compared to 87.02 cents last week.",
  ].join("\n"),
  report("3024"),
  "https://www.ams.usda.gov/mnreports/cnwwcmr.pdf",
);
assert.equal(cottonClassic.find((row) => row.id.endsWith("spot_41_4_34"))?.price, 82.88);
assert.equal(cottonClassic.find((row) => row.id.endsWith("adjusted_world_price"))?.price, 71.1);
assert.equal(cottonClassic.find((row) => row.id.endsWith("dec_week_ending"))?.price, 91.06);
assert.ok(!cottonClassic.some((row) => row.price === 87.02), "classic last-week ICE reprint is not a tick");

const grass = parseAmsReportText(
  fx("grassfed-beef-2811.txt"),
  report("2811"),
  "https://www.ams.usda.gov/mnreports/lsmngfbeef.pdf",
);
assert.ok(grass.length >= 70, `expected Q3 grass-fed DTC prints, got ${grass.length}`);
assert.ok(grass.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_2811.grassfed.")));
assert.ok(grass.every((row) => row.asOf === "2026-09-25"), "asOf is the Friday release date, not quarter-end");
assert.equal(new Set(grass.map((row) => row.id)).size, grass.length, "grass-fed ids are unique");
const filet = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.steaks.filet_mignon");
assert.ok(filet, "filet mignon avg");
assert.equal(filet.price, 41.3);
assert.equal(filet.lo, 22);
assert.equal(filet.hi, 79.99);
assert.equal(filet.unit, "$/lb");
assert.equal(filet.commodity, "Grass-fed beef");
const ribeyeRoast = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.roasts.ribeye_roast");
assert.equal(ribeyeRoast?.price, 28.72);
const brisket = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.other.brisket");
assert.equal(brisket?.price, 13.05);
const ground90 = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.ground.ground_beef_90_or_more");
assert.equal(ground90?.price, 13.76);
assert.equal(ground90?.lo, 10);
assert.equal(ground90?.hi, 20);
const jerky = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.processed.jerky");
assert.equal(jerky?.price, 45.21);
const broth = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.variety.bone_broth");
assert.equal(broth?.price, 14.84);
assert.equal(broth?.unit, "$/quart");
const tallow = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.variety.tallow_rendered");
assert.equal(tallow?.price, 15.72);
assert.equal(tallow?.unit, "$/pint");
const tongue = grass.find((row) => row.id === "dairy.ams_2811.grassfed.retail.variety.tounge");
assert.equal(tongue?.label, "Tounge");
assert.equal(tongue?.price, 9.47);
const hanging = grass.find((row) => row.id === "dairy.ams_2811.grassfed.carcass.hanging_excludes.whole");
assert.equal(hanging?.price, 5.9);
assert.equal(hanging?.unit, "$/lb");
const hangingIn = grass.find((row) => row.id === "dairy.ams_2811.grassfed.carcass.hanging_includes.whole");
assert.equal(hangingIn?.price, 7.36);
const netEighth = grass.find((row) => row.id === "dairy.ams_2811.grassfed.carcass.net.eighth");
assert.equal(netEighth?.price, 13.47);
const deposit = grass.find((row) => row.id === "dairy.ams_2811.grassfed.fees.deposit.whole");
assert.equal(deposit?.price, 734.72);
assert.equal(deposit?.unit, "$/each");
assert.equal(deposit?.lo, 100);
assert.equal(deposit?.hi, 2000);
const depositEighth = grass.find((row) => row.id === "dairy.ams_2811.grassfed.fees.deposit.eighth");
assert.equal(depositEighth?.price, 133.33);
const processing = grass.find((row) => row.id === "dairy.ams_2811.grassfed.fees.processing_hanging");
assert.equal(processing?.price, 0.94);
assert.equal(processing?.unit, "$/lb");
const slaughter = grass.find((row) => row.id === "dairy.ams_2811.grassfed.fees.slaughter");
assert.equal(slaughter?.price, 125);
assert.equal(slaughter?.unit, "$/head");
assert.ok(!grass.some((row) => row.price === 84 || row.price === 2), "producer count is not a tick");
assert.ok(!grass.some((row) => row.asOf === "2026-09-30" || row.asOf === "2026-12-18"), "quarter-end and next release are not asOf");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2811")?.group, "dairy");
assert.deepEqual(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2811")?.pdfNames, ["lsmngfbeef"]);
assert.ok(TICKS_COMMODITY_SET.includes("grass-fed DTC"));
assert.equal(PRODUCT_PUBLIC_ID, "us-hay-cattle-grain-ticks");
assert.ok(TICKS_MANIFEST_SAMPLE_IDS.includes("dairy.ams_2811.grassfed.retail.steaks.filet_mignon"));
const grassSamples = selectTicksManifestSamples(grass);
const filetSample = grassSamples.find((row) => row.id === "dairy.ams_2811.grassfed.retail.steaks.filet_mignon");
assert.ok(filetSample, "manifest samples[] include the grass-fed filet when the cache has it");
assert.equal(filetSample.price, 41.3);
assert.equal(filetSample.unit, "$/lb");
const grassMissingFilet = parseAmsReportText(
  fx("grassfed-beef-2811.txt").replace(/Filet Mignon[\s\S]*?41\.30/, ""),
  report("2811"),
  "https://www.ams.usda.gov/mnreports/lsmngfbeef.pdf",
);
assert.equal(grassMissingFilet.length, 0, "fail-closed when the required filet mignon avg is missing");

const ndmWest = parseAmsReportText(
  fx("dairy-ndm-west-1048.txt"),
  report("1048"),
  "https://www.ams.usda.gov/mnreports/ams_1048.pdf",
);
assert.ok(ndmWest.length >= 2, `expected West NDM ranges, got ${ndmWest.length}`);
const ndmLow = ndmWest.find((row) => /low/i.test(row.id) && /medium/i.test(row.id));
assert.ok(ndmLow);
assert.equal(ndmLow.lo, 1.79);
assert.equal(ndmLow.hi, 1.88);

const wheyCentral = parseAmsReportText(
  fx("dairy-whey-central-1045.txt"),
  report("1045"),
  "https://www.ams.usda.gov/mnreports/ams_1045.pdf",
);
assert.ok(wheyCentral.some((row) => row.lo === 0.63 && row.hi === 0.7), "prefer Mostly over Price Range");
assert.ok(!wheyCentral.some((row) => row.lo === 0.62 && row.hi === 0.73), "Price Range is not the print when Mostly exists");

const casein = parseAmsReportText(
  fx("dairy-casein-1051.txt"),
  report("1051"),
  "https://www.ams.usda.gov/mnreports/ams_1051.pdf",
);
assert.equal(casein.find((row) => /acid/i.test(row.id))?.price, 4.75);
assert.equal(casein.find((row) => /rennet/i.test(row.id))?.lo, 4.4);

const lactose = parseAmsReportText(
  fx("dairy-lactose-1052.txt"),
  report("1052"),
  "https://www.ams.usda.gov/mnreports/ams_1052.pdf",
);
assert.ok(lactose.some((row) => row.lo === 0.62 && row.hi === 0.72));

const eggs = parseAmsReportText(
  fx("eggs-shell-index-2843.txt"),
  report("2843"),
  "https://www.ams.usda.gov/mnreports/ams_2843.pdf",
);
assert.equal(parseReportDate(fx("eggs-shell-index-2843.txt")), "2026-09-18");
assert.ok(eggs.length >= 14, `expected current shell-egg prints, got ${eggs.length}`);
assert.ok(eggs.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_2843.") && row.unit === "cents/dozen"));
assert.ok(eggs.every((row) => row.asOf === "2026-09-18"));
const cagedLarge = eggs.find((row) => row.id === "dairy.ams_2843.national.caged.graded_loose.white.large");
assert.ok(cagedLarge, "national caged white Large");
assert.equal(cagedLarge.price, 35.12);
assert.equal(cagedLarge.lo, 23);
assert.equal(cagedLarge.hi, 55);
const cagedJumbo = eggs.find((row) => row.id.endsWith(".caged.graded_loose.white.jumbo"));
assert.ok(cagedJumbo);
assert.equal(cagedJumbo.price, 39);
const cageFreeXl = eggs.find((row) => row.id.includes("cage_free") && row.id.includes("extra_large"));
assert.ok(cageFreeXl);
assert.equal(cageFreeXl.price, 41.88);
const organicNest = eggs.find((row) => row.id.includes("usda_organic") && row.id.includes("nest_run"));
assert.ok(organicNest, "organic nest-run brown 1");
assert.equal(organicNest.price, 180);
const caLarge = eggs.find((row) => row.id === "dairy.ams_2843.california.cage_free.graded_loose.white.large");
assert.ok(caLarge);
assert.equal(caLarge.price, 52.17);
assert.match(caLarge.classGrade, /Delivered/);
assert.ok(!eggs.some((row) => row.price === 163.95 || row.price === 186.7 || row.price === 128.97), "year-ago is not the print");
assert.ok(!eggs.some((row) => row.price === 96 || row.price === 147 || row.price === 159.22), "empty current book is not last-week/year-ago");
assert.ok(!eggs.some((row) => /free_range/.test(row.id)), "free-range had no current volume+wtd print");
assert.ok(!eggs.some((row) => row.id.includes("volume") || /51,?024|83,?108/.test(String(row.price))), "regional volume matrix is not a tick");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2843")?.group, "dairy");

const chicken = parseAmsReportText(
  fx("weekly-national-chicken-3646.txt"),
  report("3646"),
  "https://www.ams.usda.gov/mnreports/ams_3646.pdf",
);
assert.equal(parseReportDate(fx("weekly-national-chicken-3646.txt")), "2026-09-18");
assert.equal(chicken.length, 34, `expected current-week whole/parts/export prints, got ${chicken.length}`);
assert.ok(chicken.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_3646.") && row.unit === "cents/lb"));
assert.ok(chicken.every((row) => row.asOf === "2026-09-18"), "asOf is the Report For through-date / Friday print");
const wholeBird = chicken.find((row) => row.id === "dairy.ams_3646.whole.delivered.national_composite_whole_bird");
assert.ok(wholeBird, "national composite whole bird");
assert.equal(wholeBird.price, 116.81);
assert.equal(wholeBird.lo, 81);
assert.equal(wholeBird.hi, 149);
assert.equal(wholeBird.commodity, "Whole chicken");
const wogs = chicken.find((row) => row.id === "dairy.ams_3646.whole.delivered.wogs.national_composite_wogs");
assert.ok(wogs);
assert.equal(wogs.price, 115.9);
const breastBs = chicken.find((row) => row.id === "dairy.ams_3646.parts.fob.breast_b_s");
assert.ok(breastBs);
assert.equal(breastBs.price, 121.6);
assert.equal(breastBs.commodity, "Chicken parts");
const legQ = chicken.find((row) => row.id === "dairy.ams_3646.parts.fob.leg_quarters_bulk");
assert.ok(legQ);
assert.equal(legQ.price, 54.57);
const exportFrozen = chicken.find((row) => row.id === "dairy.ams_3646.export_frozen.fob.msc_15_20_fat_content");
assert.ok(exportFrozen);
assert.equal(exportFrozen.price, 49.36);
const ribs = chicken.find((row) => row.id.endsWith(".breast_with_ribs"));
assert.ok(ribs, "parts row with no printed change still has current wtd + volume");
assert.equal(ribs.price, 109.41);
assert.ok(!chicken.some((row) => row.price === 116.08 || row.price === 115.13 || row.price === 25.17), "previous-week reprint is not a tick");
assert.ok(!chicken.some((row) => row.id.includes("volume") || row.price === 7306 || row.price === 8107), "1,000 lb volume is not a tick");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3646")?.group, "dairy");
assert.ok(!AMS_NATIONAL_REPORTS.some((r) => r.slug === "3725"), "AMS_3725 Egg Markets Overview stays leftover");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3647")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3647")?.title, "Weekly National Turkey");
const chickenMissingBreast = parseAmsReportText(
  fx("weekly-national-chicken-3646.txt").replace(/Breast - B\/S:.*\n/, ""),
  report("3646"),
  "https://www.ams.usda.gov/mnreports/ams_3646.pdf",
);
assert.equal(chickenMissingBreast.length, 0, "fail-closed when a required current-week chicken print is missing");

const turkey = parseAmsReportText(
  fx("weekly-national-turkey-3647.txt"),
  report("3647"),
  "https://www.ams.usda.gov/mnreports/ams_3647.pdf",
);
assert.equal(parseReportDate(fx("weekly-national-turkey-3647.txt")), "2026-09-18");
assert.ok(turkey.length >= 10, `expected current-week whole/parts/export turkey prints, got ${turkey.length}`);
assert.ok(turkey.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_3647.") && row.unit === "cents/lb"));
assert.ok(turkey.every((row) => row.asOf === "2026-09-18"), "asOf is the Report For through-date / Friday print");
const henFresh = turkey.find((row) => row.id === "dairy.ams_3647.whole.fresh.fob.whole_young_hen_basted_8_16_lb_us_grade_a");
assert.ok(henFresh, "current-week fresh whole young hen");
assert.equal(henFresh.price, 184.11);
assert.equal(henFresh.lo, 183);
assert.equal(henFresh.hi, 187);
assert.equal(henFresh.commodity, "Whole turkey");
const henFrozen = turkey.find((row) => row.id === "dairy.ams_3647.whole.frozen.fob.whole_young_hen_basted_8_16_lb_us_grade_a");
assert.ok(henFrozen, "current-week frozen whole young hen");
assert.equal(henFrozen.price, 179.53);
const tomFrozen = turkey.find((row) => row.id === "dairy.ams_3647.whole.frozen.fob.whole_young_tom_basted_16_24_lb_us_grade_a");
assert.ok(tomFrozen);
assert.equal(tomFrozen.price, 183.67);
const turkeyBreast = turkey.find((row) => row.id === "dairy.ams_3647.parts.fresh.delivered.breasts_boneless_skinless_tom");
assert.ok(turkeyBreast, "fresh delivered boneless/skinless tom breast");
assert.equal(turkeyBreast.price, 304.28);
assert.equal(turkeyBreast.commodity, "Turkey parts");
const turkeyDrum = turkey.find((row) => row.id === "dairy.ams_3647.parts.fresh.delivered.drumsticks_tom");
assert.ok(turkeyDrum);
assert.equal(turkeyDrum.price, 75);
const turkeyThigh = turkey.find((row) => row.id === "dairy.ams_3647.parts.fresh.fob.thigh_meat_boneless_skinless");
assert.ok(turkeyThigh, "page-2 thigh meat stays on the open fresh FOB parts book");
assert.equal(turkeyThigh.price, 121);
const turkeyExport = turkey.find((row) => row.id === "dairy.ams_3647.export.frozen.delivered.gizzards_defatted");
assert.ok(turkeyExport);
assert.equal(turkeyExport.price, 90);
assert.ok(!turkey.some((row) => row.price === 180 || row.price === 185.5 || row.price === 294.45), "previous-week reprint is not a tick");
assert.ok(!turkey.some((row) => row.price === 440 || row.price === 133 || (row.price === 80 && row.id.includes("whole_young_tom"))), "previous-week volume is not a tick");
assert.ok(!turkey.some((row) => /2867|grocery|feature/i.test(row.source)), "grocery turkey ads are not a substitute");
const turkeyMissingBreast = parseAmsReportText(
  fx("weekly-national-turkey-3647.txt").replace(/Breasts,Boneless\/Skinless,[\s\S]*?\n\s*Tom\n/g, ""),
  report("3647"),
  "https://www.ams.usda.gov/mnreports/ams_3647.pdf",
);
assert.equal(turkeyMissingBreast.length, 0, "fail-closed when a required current-week turkey print is missing");
const turkeyYearAgo = parseAmsReportText(
  [
    fx("weekly-national-turkey-3647.txt"),
    "Year ago whole young hen 162.40 cents per pound",
    "Last year reprint 177.40",
  ].join("\n"),
  report("3647"),
  "https://www.ams.usda.gov/mnreports/ams_3647.pdf",
);
assert.ok(!turkeyYearAgo.some((row) => row.price === 162.4 || row.price === 177.4), "year-ago reprint is not a tick");

const cold = parseAmsReportText(
  fx("cold-storage-1095.txt"),
  report("1095"),
  "https://www.ams.usda.gov/mnreports/ams_1095.pdf",
);
assert.equal(cold.length, 4, `expected current butter/cheese holdings + MTD change, got ${cold.length}`);
assert.ok(cold.every((row) => row.group === "dairy" && row.id.startsWith("dairy.ams_1095.") && row.unit === "1,000 lb"));
assert.ok(cold.every((row) => row.asOf === "2026-09-14"), "asOf is the Monday holdings date, not the Wednesday publish header");
const butterHold = cold.find((row) => row.id === "dairy.ams_1095.national.butter.holdings");
assert.ok(butterHold, "national selected-center butter holdings");
assert.equal(butterHold.price, 61168);
assert.equal(butterHold.lo, 63138);
assert.equal(butterHold.commodity, "Cold storage butter");
const cheeseHold = cold.find((row) => row.id === "dairy.ams_1095.national.cheese.holdings");
assert.ok(cheeseHold, "national selected-center cheese holdings");
assert.equal(cheeseHold.price, 84553);
assert.equal(cheeseHold.lo, 85729);
assert.equal(cheeseHold.commodity, "Cold storage cheese");
const butterChg = cold.find((row) => row.id === "dairy.ams_1095.national.butter.mtd_change");
assert.ok(butterChg);
assert.equal(butterChg.price, -1970);
const cheeseChg = cold.find((row) => row.id === "dairy.ams_1095.national.cheese.mtd_change");
assert.ok(cheeseChg);
assert.equal(cheeseChg.price, -1176);
assert.ok(!cold.some((row) => row.price === 1.451 || row.price === 1.5143), "do not map holdings onto CME/NDPSR butter $/lb");
assert.ok(!cold.some((row) => row.id.includes("grade_aa") || row.id.includes("barrels") || row.id.includes("blocks")));
assert.ok(!cold.some((row) => row.price === -3 || row.price === -1), "% change is not a tick");
assert.ok(!cold.some((row) => row.asOf === "2026-09-01"), "first-of-month reference is not its own asOf series");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1095")?.group, "dairy");
assert.deepEqual(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1095")?.pdfNames, ["md_da953"]);
const coldMissingCheese = parseAmsReportText(
  "Weekly Cold Storage Holding - U.S.\n09/14/2026:                       61,168\nChange:                      (1,970)\n",
  report("1095"),
  "https://www.ams.usda.gov/mnreports/ams_1095.pdf",
);
assert.equal(coldMissingCheese.length, 0, "fail-closed when a required butter/cheese column is missing");

assert.ok(TICKS_MANIFEST_SAMPLE_IDS.includes("dairy.ams_2843.national.caged.graded_loose.white.large"));
assert.ok(TICKS_MANIFEST_SAMPLE_IDS.includes("grain.ams_3024.cotton.seven_market.spot_41_4_34"));
assert.ok(TICKS_MANIFEST_SAMPLE_IDS.includes("dairy.ams_3646.whole.delivered.national_composite_whole_bird"));
assert.ok(TICKS_MANIFEST_SAMPLE_IDS.includes("dairy.ams_1095.national.butter.holdings"));
assert.equal(PRODUCT_PUBLIC_ID, "us-hay-cattle-grain-ticks");
const fatSampleTicks = [...eggs, ...cold, ...chicken, ...cotton];
const fatSamples = selectTicksManifestSamples(
  fatSampleTicks,
  new Map([
    ["dairy.ams_2843.national.caged.graded_loose.white.large", "National caged White Large"],
    ["grain.ams_3024.cotton.seven_market.spot_41_4_34", "7-market weekly avg spot 41-4-34"],
    ["dairy.ams_3646.whole.delivered.national_composite_whole_bird", "National composite whole bird"],
    ["dairy.ams_1095.national.butter.holdings", "US selected-center butter holdings"],
  ]),
);
const eggSample = fatSamples.find((row) => row.id === "dairy.ams_2843.national.caged.graded_loose.white.large");
const cottonSample = fatSamples.find((row) => row.id === "grain.ams_3024.cotton.seven_market.spot_41_4_34");
const chickenSample = fatSamples.find((row) => row.id === "dairy.ams_3646.whole.delivered.national_composite_whole_bird");
const coldSample = fatSamples.find((row) => row.id === "dairy.ams_1095.national.butter.holdings");
assert.ok(eggSample, "manifest samples[] still prefer the live eggs White Large row");
assert.equal(eggSample.sample, true);
assert.equal(eggSample.price, cagedLarge.price);
assert.equal(eggSample.unit, "cents/dozen");
assert.ok(cottonSample, "manifest samples[] include a live-shaped cotton row");
assert.equal(cottonSample.sample, true);
assert.equal(cottonSample.price, sevenMkt.price);
assert.equal(cottonSample.group, "grain");
assert.equal(cottonSample.unit, "cents/lb");
assert.ok(chickenSample, "manifest samples[] include a live-shaped AMS_3646 chicken row");
assert.equal(chickenSample.sample, true);
assert.equal(chickenSample.price, wholeBird.price);
assert.equal(chickenSample.unit, "cents/lb");
assert.ok(coldSample, "manifest samples[] include a live-shaped AMS_1095 cold-storage row");
assert.equal(coldSample.sample, true);
assert.equal(coldSample.price, butterHold.price);
assert.equal(coldSample.unit, "1,000 lb");
assert.ok(!fatSamples.some((row) => row.id.includes("ams_2867")), "grocery turkey ads are not a fat sample substitute");
const withoutCotton = selectTicksManifestSamples(fatSampleTicks.filter((row) => !String(row.id).includes("ams_3024")));
assert.ok(!withoutCotton.some((row) => String(row.id).includes("ams_3024")), "missing preferred ids are skipped — no invented cotton price");
assert.ok(withoutCotton.some((row) => row.id === "dairy.ams_2843.national.caged.graded_loose.white.large"));

const feederPigs = parseAmsReportText(
  fx("hog-feeder-2810.txt"),
  report("2810"),
  "https://www.ams.usda.gov/mnreports/ams_2810.pdf",
);
assert.ok(feederPigs.length >= 5, `expected feeder-pig composites, got ${feederPigs.length}`);
assert.ok(feederPigs.every((row) => row.group === "hogs" && row.unit === "$/head"));
assert.equal(feederPigs.find((row) => row.id.endsWith("early_weaned_10_12lb.cash"))?.price, 43.37);
assert.equal(feederPigs.find((row) => row.id.endsWith("feeder_40lb.cash"))?.price, 59.44);
assert.ok(!feederPigs.some((row) => /barn|auction/i.test(row.id)), "no sale-barn mill on feeder-pig report");

const dairySteers = parseAmsReportText(
  fx("cattle-colorado-weekly-1907.txt"),
  report("1907"),
  "https://www.ams.usda.gov/mnreports/ams_1907.pdf",
);
assert.ok(dairySteers.length >= 2, `expected CO dairy-steer prints, got ${dairySteers.length}`);
assert.ok(dairySteers.every((row) => row.id.includes("dairy-steer") || row.id.includes("dairy-heifer")));
assert.equal(dairySteers.find((row) => row.id.includes("419lb"))?.price, 541.93);

const orgGrain = parseAmsReportText(
  fx("organic-grain-3802.txt"),
  report("3802"),
  "https://www.ams.usda.gov/mnreports/ams_3802.pdf",
);
assert.equal(parseReportDate(fx("organic-grain-3802.txt")), "2026-08-14");
const orgCorn = orgGrain.find((row) => row.group === "grain" && /yellow_corn/i.test(row.id) && /national/i.test(row.id));
assert.ok(orgCorn, "organic national spot corn");
assert.equal(orgCorn.price, 13.85);
assert.equal(orgCorn.unit, "$/bu");
const orgHay = orgGrain.find((row) => row.group === "hay" && /alfalfa/i.test(row.id));
assert.ok(orgHay, "organic alfalfa when the same 3802 family prints hay");
assert.equal(orgHay.price, 300);
assert.ok(!orgGrain.some((row) => row.price === 920), "forward-contract meal is not a spot tick");

const nyFruit = parseAmsReportText(
  fx("produce-ny-fruit-2314.txt"),
  report("2314"),
  "https://www.ams.usda.gov/mnreports/nx_fv010.pdf",
);
assert.equal(parseReportDate(fx("produce-ny-fruit-2314.txt")), "2026-08-27");
assert.ok(nyFruit.length >= 4, `expected NY terminal fruit prints, got ${nyFruit.length}`);
assert.ok(nyFruit.every((row) => row.group === "produce" && row.id.startsWith("produce.ams_2314.")));
const bbCa = nyFruit.find((row) => /blackberr/i.test(row.commodity) && /california/i.test(row.id));
assert.ok(bbCa);
assert.equal(bbCa.lo, 36);
assert.equal(bbCa.hi, 38);
const straw = nyFruit.find((row) => /strawberr/i.test(row.commodity));
assert.ok(straw);
assert.equal(straw.price, 24, "use mostly 24.00, not holdovers 12-14");
assert.ok(!nyFruit.some((row) => row.price === 13 || (row.lo === 12 && row.hi === 14)), "holdovers are not the print");

const liveFirst = officialPdfCandidateOrder("2904", [
  "https://esmis.nal.usda.gov/sites/default/release-files/th83kz35x/h702s6021/br86d3252/AMS_2904.PDF",
]);
assert.equal(liveFirst[0], "https://www.ams.usda.gov/mnreports/ams_2904.pdf");
assert.ok(liveFirst.some((u) => u.includes("esmis.nal.usda.gov")));
assert.ok(liveFirst.findIndex((u) => u.includes("esmis")) > liveFirst.findIndex((u) => u.includes("ams.usda.gov/mnreports")));
const dairyPdfs = officialPdfCandidateOrder("2998", [], ["dywweeklyreport"]);
assert.ok(dairyPdfs.some((u) => /dywweeklyreport\.pdf/i.test(u)), "weekly dairy uses official dywweeklyreport stem");
assert.ok(dairyPdfs[0].includes("www.ams.usda.gov/mnreports"));
const coldPdfs = officialPdfCandidateOrder("1095", [], ["md_da953"]);
assert.ok(coldPdfs[0].includes("www.ams.usda.gov/mnreports/ams_1095.pdf"));
assert.ok(coldPdfs.some((u) => /md_da953\.pdf/i.test(u)), "weekly cold storage also tries official MD_DA953 stem");
const groceryPdfs = officialPdfCandidateOrder("3324", [], ["fvwretail"]);
assert.ok(groceryPdfs[0].includes("www.ams.usda.gov/mnreports/ams_3324.pdf"));
assert.ok(groceryPdfs.some((u) => /fvwretail\.pdf/i.test(u)), "specialty-crops grocery ads use official fvwretail stem");
const cottonPdfs = officialPdfCandidateOrder("3024", [], ["cnwwcmr"]);
assert.ok(cottonPdfs[0].includes("www.ams.usda.gov/mnreports/ams_3024.pdf"));
assert.ok(cottonPdfs.some((u) => /cnwwcmr\.pdf/i.test(u)), "weekly cotton uses official cnwwcmr stem (ams_3024.pdf is 404)");
const grassPdfs = officialPdfCandidateOrder("2811", [], ["lsmngfbeef"]);
assert.ok(grassPdfs[0].includes("www.ams.usda.gov/mnreports/ams_2811.pdf"));
const grassLsm = grassPdfs.findIndex((u) => /www\.ams\.usda\.gov\/mnreports\/lsmngfbeef\.pdf/i.test(u));
const grassSearch = grassPdfs.findIndex((u) => u.includes("search.ams.usda.gov"));
assert.ok(grassLsm >= 0 && grassSearch > grassLsm, "lsmngfbeef on www.ams is tried before search.ams");

const agEnergy = parseAmsReportText(
  fx("ag-energy-2805.txt"),
  report("2805"),
  "https://www.ams.usda.gov/mnreports/lswagenergy.pdf",
);
assert.equal(parseReportDate(fx("ag-energy-2805.txt")), "2026-09-25");
assert.equal(agEnergy.length, 14, `expected current-week ag-energy cash rows, got ${agEnergy.length}`);
assert.ok(agEnergy.every((row) => row.group === "grain" && row.id.startsWith("grain.ams_2805.") && row.asOf === "2026-09-25"));
assert.ok(agEnergy.every((row) => row.source.includes("AMS_2805") && row.sourceUrl.includes("lswagenergy")));
const energyById = new Map(agEnergy.map((row) => [row.id, row]));
const energyExpect: Array<[string, number, number, number, string]> = [
  ["grain.ams_2805.ethanol.iowa", 1.96, 1.96, 1.96, "$/gal"],
  ["grain.ams_2805.ethanol.eastern_cornbelt", 2.125, 2.07, 2.18, "$/gal"],
  ["grain.ams_2805.soybean_oil.illinois", 69.68, 66.43, 72.93, "cents/lb"],
  ["grain.ams_2805.soybean_oil.indiana_ohio", 68.18, 66.43, 69.93, "cents/lb"],
  ["grain.ams_2805.soybean_oil.iowa", 67.955, 66.93, 68.98, "cents/lb"],
  ["grain.ams_2805.soybean_oil.minnesota", 68.955, 68.93, 68.98, "cents/lb"],
  ["grain.ams_2805.inedible_tallow.chicago", 70.5, 70, 71, "$/cwt"],
  ["grain.ams_2805.edible_tallow.chicago", 74, 74, 74, "$/cwt"],
  ["grain.ams_2805.choice_white_grease.central_u_s", 61.5, 61.5, 61.5, "$/cwt"],
  ["grain.ams_2805.choice_white_grease.minneapolis", 61, 60, 62, "$/cwt"],
  ["grain.ams_2805.yellow_grease.minneapolis", 55, 51, 59, "$/cwt"],
  ["grain.ams_2805.yellow_grease.san_joaquin_valley", 60.25, 53.5, 67, "$/cwt"],
  ["grain.ams_2805.yellow_grease.san_francisco", 54.5, 53.5, 55.5, "$/cwt"],
  ["grain.ams_2805.yellow_grease.los_angeles", 56.5, 55.5, 57.5, "$/cwt"],
];
for (const [id, price, lo, hi, unit] of energyExpect) {
  const row = energyById.get(id);
  assert.ok(row, id);
  assert.equal(row.price, price, id);
  assert.equal(row.lo, lo, id);
  assert.equal(row.hi, hi, id);
  assert.equal(row.unit, unit, id);
}
assert.ok(!agEnergy.some((row) => /minnesota|nebraska|wisconsin|south_dakota|biodiesel|biomass|cornstalks|corn_oil|central_u_s/.test(row.id) && row.id.includes("ethanol")), "unquoted ethanol cells are not ticks");
assert.ok(!agEnergy.some((row) => row.id.includes("biodiesel") || row.id.includes("biomass") || row.id.includes("corn_oil")));
assert.ok(!agEnergy.some((row) => row.id === "grain.ams_2805.yellow_grease.central_u_s"), "unquoted Central U.S. yellow grease is not a tick");
assert.ok(!agEnergy.some((row) => row.price === 2.4 || row.price === 2.2 || row.price === 85 || row.price === 1.9), "chart axes and year-ago ethanol are not ticks");
assert.ok(!agEnergy.some((row) => row.price === 49.49 || row.price === 2.055), "year-ago soybean oil and last-week Eastern Cornbelt are not ticks");
assert.ok(!agEnergy.some((row) => row.price === 2.12 || row.price === 94.61 || row.price === 3.5646 || row.price === 3.297 || row.price === 4.7303), "Nearby Futures are not ticks");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2805")?.group, "grain");
assert.deepEqual(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2805")?.pdfNames, ["lswagenergy"]);
const energyPdfs = officialPdfCandidateOrder("2805", [], ["lswagenergy"]);
assert.ok(energyPdfs[0].includes("www.ams.usda.gov/mnreports/ams_2805.pdf"));
const liveEnergy = energyPdfs.indexOf("https://www.ams.usda.gov/mnreports/lswagenergy.pdf");
const searchEnergy = energyPdfs.findIndex((u) => u.startsWith("https://search.ams.usda.gov/"));
assert.ok(liveEnergy > 0 && (searchEnergy === -1 || liveEnergy < searchEnergy), "lswagenergy on www.ams.usda.gov is tried before search.ams.usda.gov (ams_2805.pdf is 404)");
const energyIowaUnq = parseAmsReportText(
  fx("ag-energy-2805.txt").replace(/Iowa\s+1\.96\s+1\.96/, "Iowa                                        unq               unq"),
  report("2805"),
  "https://www.ams.usda.gov/mnreports/lswagenergy.pdf",
);
assert.equal(energyIowaUnq.length, 0, "fail-closed when the Iowa ethanol cash print is missing");
const energyIllinoisUnq = parseAmsReportText(
  fx("ag-energy-2805.txt").replace(/Illinois\s+66\.43 - 72\.93/, "Illinois                                    unq"),
  report("2805"),
  "https://www.ams.usda.gov/mnreports/lswagenergy.pdf",
);
assert.equal(energyIllinoisUnq.length, 0, "fail-closed when the Illinois crude soybean oil cash print is missing");
const energySplit = parseAmsReportText(
  fx("ag-energy-2805.txt").replace(
    /Illinois\s+66\.43 - 72\.93\s+68\.43 - 73\.68\s+49\.49\s+Illinois Soybean Processor/,
    "Illinois                                          Illinois Soybean Processor\n                                               66.43 - 72.93     68.43 - 73.68            49.49",
  ),
  report("2805"),
  "https://www.ams.usda.gov/mnreports/lswagenergy.pdf",
);
assert.equal(energySplit.find((row) => row.id.endsWith("soybean_oil.illinois"))?.price, 69.68, "price wrapped onto the next line stays the current-week Illinois quote");
const energyFuturesOnly = parseAmsReportText(
  [
    "National Weekly Ag Energy Round-Up",
    "Fri, Sep 25, 2026",
    "W/E 09/25/26",
    "Nearby Futures",
    "   CMEGroup Ethanol (Platts)($/gal)            2.1200           2.1350            1.9825          CME Group",
    "   NYMEX Crude Oil ($/barrel)                  94.61           101.91             64.98          CME Group",
  ].join("\n"),
  report("2805"),
  "https://www.ams.usda.gov/mnreports/lswagenergy.pdf",
);
assert.equal(energyFuturesOnly.length, 0, "futures-only text is not a cash tick");

const listing = latestEsmisPdfUrl(fx("esmis-california-listing.html"), "2904");
assert.equal(
  listing,
  "https://esmis.nal.usda.gov/sites/default/release-files/th83kz35x/h702s6021/br86d3252/AMS_2904.PDF",
);
const torrington = parseAmsReportText(
  fx("auction-torrington-2101.txt"),
  report("2101"),
  "https://www.ams.usda.gov/mnreports/ams_2101.pdf",
);
assert.equal(parseReportDate(fx("auction-torrington-2101.txt")), "2026-09-18");
assert.equal(
  parseReportDate("Fri Sep 19, 2026\nLivestock Weighted Average Report for 9/18/2026 - Final\n"),
  "2026-09-18",
  "single-day auction sale date beats the header weekday",
);
assert.equal(torrington.length, 4, `expected boner, lean, bulls, and stock cows, got ${torrington.length}`);
assert.ok(torrington.every((row) => row.group === "cattle" && row.unit === "$/cwt" && row.asOf === "2026-09-18"));
assert.ok(torrington.every((row) => row.id.startsWith("cattle.ams_2101.torrington_wy_fri.")));
const boner = torrington.find((row) => row.id === "cattle.ams_2101.torrington_wy_fri.slaughter-cow.boner.1394lb");
assert.ok(boner, "slaughter cows Boner 80-85%");
assert.equal(boner.price, 158.66);
assert.equal(boner.lo, 153);
assert.equal(boner.hi, 166);
assert.equal(boner.commodity, "Slaughter cows");
assert.match(boner.classGrade, /354 head/);
assert.match(boner.classGrade, /Average Return to Feed/);
const lean = torrington.find((row) => row.id === "cattle.ams_2101.torrington_wy_fri.slaughter-cow.lean.1157lb");
assert.ok(lean, "slaughter cows Lean 85-90%");
assert.equal(lean.price, 157.37);
assert.equal(lean.lo, 152);
assert.equal(lean.hi, 162);
const bulls = torrington.find((row) => row.id === "cattle.ams_2101.torrington_wy_fri.slaughter-bull.12.1709lb");
assert.ok(bulls, "slaughter bulls 1-2");
assert.equal(bulls.price, 183.64);
assert.equal(bulls.lo, 180);
assert.equal(bulls.hi, 198);
assert.equal(bulls.commodity, "Slaughter bulls");
assert.match(bulls.classGrade, /34 head/);
const stock = torrington.find((row) => row.id === "cattle.ams_2101.torrington_wy_fri.replacement-stock-cow.ml1.2_4.o.997lb");
assert.ok(stock, "replacement stock cows");
assert.equal(stock.price, 270.28);
assert.equal(stock.lo, 260);
assert.equal(stock.hi, 281);
assert.equal(stock.commodity, "Stock cows");
assert.match(stock.classGrade, /112 head/);
assert.match(stock.classGrade, /age 2-4/);
assert.match(stock.classGrade, /stage O/);
assert.ok(!torrington.some((row) => row.price === 2447.08 || row.price === 2250 || row.price === 2600), "per-unit bred cows are $/head, not a $/cwt tick");
assert.ok(!torrington.some((row) => row.price === 1285 || row.price === 1010 || row.price === 275), "receipt counts are not ticks");
assert.ok(!torrington.some((row) => /feeder-steer|feeder-heifer/.test(row.id)));
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2101")?.group, "cattle");

const feederWithCows = parseAmsReportText(
  readFileSync(join(repoRoot, "src/fixtures/ams-leftover-cattle-auction.txt"), "utf8"),
  report("2132"),
  "https://www.ams.usda.gov/mnreports/ams_2132.pdf",
);
assert.ok(feederWithCows.some((row) => row.id.includes("feeder-steer")));
assert.ok(feederWithCows.some((row) => row.id.includes("feeder-heifer")));
assert.ok(!feederWithCows.some((row) => /slaughter|cow/.test(row.id)), "feeder auctions keep steer/heifer rows and skip the slaughter block");
assert.ok(!feederWithCows.some((row) => row.price === 144));

const missouriDirect = parseAmsReportText(
  fx("direct-missouri-2808-empty.txt"),
  report("2808"),
  "https://www.ams.usda.gov/mnreports/ams_2808.pdf",
);
assert.equal(missouriDirect.length, 0, "Missouri Direct 'not established' stays empty");
const montanaDirect = parseAmsReportText(
  fx("direct-montana-2770-empty.txt"),
  report("2770"),
  "https://www.ams.usda.gov/mnreports/ams_2770.pdf",
);
assert.equal(montanaDirect.length, 0, "Montana Direct 'No trades this week' stays empty");
assert.equal(cattleReportIntentionalEmpty(fx("direct-montana-2770-empty.txt")), true);
assert.equal(cattleReportIntentionalEmpty(fx("direct-montana-2770-trades.txt")), false, "last week has no trades is not this week's empty");

const montanaTrades = parseAmsReportText(
  fx("direct-montana-2770-trades.txt"),
  report("2770"),
  "https://esmis.nal.usda.gov/sites/default/release-files/AMS_2770.PDF",
);
assert.equal(montanaTrades.length, 4, `Montana Oct FOB trades should fill, got ${montanaTrades.map((r) => r.id).join(",")}`);
assert.ok(montanaTrades.every((row) => row.asOf === "2025-07-11" && row.unit === "$/cwt" && row.source.includes("AMS_2770") && row.sourceUrl.includes("2770")));
const mtSteer = montanaTrades.find((row) => row.id === "cattle.ams_2770.montana.feeder-steer.ml1.oct_fob.500lb");
assert.ok(mtSteer, "Oct FOB steer 500 lb");
assert.equal(mtSteer.price, 425);
assert.equal(mtSteer.lo, 425);
assert.match(mtSteer.classGrade, /Unweaned/);
const mtHeifer = montanaTrades.find((row) => row.id === "cattle.ams_2770.montana.feeder-heifer.ml1.oct_fob.535lb");
assert.ok(mtHeifer);
assert.equal(mtHeifer.price, 390);
assert.ok(!montanaTrades.some((row) => row.id.includes("feeder-steers-ml1")), "forward-only prints are not the Current FOB headline");

const kansasDirect = parseAmsReportText(
  fx("direct-kansas-3097.txt"),
  report("3097"),
  "https://www.ams.usda.gov/mnreports/ams_3097.pdf",
);
const ksHeifer = kansasDirect.find((row) => row.id === "cattle.ams_3097.kansas.feeder-heifer.ml1.840lb");
assert.ok(ksHeifer, "Kansas Current FOB heifers stay on the old id");
assert.equal(ksHeifer.price, 296);
assert.ok(kansasDirect.some((row) => row.id === "cattle.ams_3097.kansas.feeder-steer.ml12.925lb"), "Beef/Dairy Current FOB still lands as feeder-steer ml12");
assert.ok(!kansasDirect.some((row) => row.price === 351.5 || row.price === 308 || row.price === 320 || row.price === 312.71), "DEL and forward FOB stay off when Current FOB exists");
assert.ok(kansasDirect.some((row) => row.id === "cattle.ams_3097.kansas.feeder-heifers-ml1"));
assert.equal(
  kansasDirect.find((row) => row.id === "cattle.ams_3097.kansas.feeder-steer.ml12.925lb")?.commodity,
  "Steers",
  "Beef/Dairy Current FOB stays commodity Steers",
);

const cornbelt = parseAmsReportText(
  fx("direct-cornbelt-3096.txt"),
  report("3096"),
  "https://www.ams.usda.gov/mnreports/ams_3096.pdf",
);
assert.equal(parseReportDate(fx("direct-cornbelt-3096.txt")), "2026-09-25");
assert.equal(cornbelt.length, 5, `Eastern Cornbelt forward FOB should fill, got ${cornbelt.map((r) => r.id).join(",")}`);
assert.ok(
  cornbelt.every(
    (row) =>
      row.asOf === "2026-09-25" &&
      row.unit === "$/cwt" &&
      row.group === "cattle" &&
      row.source.includes("AMS_3096") &&
      row.sourceUrl.includes("3096"),
  ),
);
const cbSteer = cornbelt.find((row) => row.id === "cattle.ams_3096.eastern_cornbelt.feeder-steer.ml12.oct_fob.850lb");
assert.ok(cbSteer, "Oct FOB ML1-2 steers");
assert.equal(cbSteer.price, 306);
assert.equal(cbSteer.lo, 306);
assert.equal(cbSteer.hi, 306);
assert.match(cbSteer.classGrade, /175 head/);
const cbDairy = cornbelt.find((row) => row.id === "cattle.ams_3096.eastern_cornbelt.dairy-steer.l3.oct_fob.350lb");
assert.ok(cbDairy, "Dairy Steers Large 3 stay off the beef feeder-steer id");
assert.equal(cbDairy.price, 434);
assert.equal(cbDairy.commodity, "Dairy steers");
assert.match(cbDairy.classGrade, /135 head/);
assert.equal(cornbelt.find((row) => row.id === "cattle.ams_3096.eastern_cornbelt.feeder-heifer.ml12.oct_fob.750lb")?.price, 304);
assert.equal(cornbelt.find((row) => row.id === "cattle.ams_3096.eastern_cornbelt.feeder-heifer.ml12.nov_fob.700lb")?.price, 293.5);
assert.equal(cornbelt.find((row) => row.id === "cattle.ams_3096.eastern_cornbelt.feeder-heifer.ml12.nov_fob.750lb")?.price, 302);
assert.ok(!cornbelt.some((row) => row.id.includes("feeder-steers-ml1") || row.id.includes("feeder-heifers-ml1")), "forward-only prints are not the Current FOB headline");
assert.ok(!cornbelt.some((row) => row.id.includes("dairy-steer") && row.price === 302), "heifer continuation row is not a dairy steer");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3096")?.group, "cattle");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3096")?.region, "eastern_cornbelt");

const okc = parseAmsReportText(fx("auction-1281.txt"), report("1281"), "https://www.ams.usda.gov/mnreports/ams_1281.pdf");
assert.ok(okc.length > 40, `OKC West should fill, got ${okc.length}`);
assert.ok(okc.every((row) => row.sourceUrl.includes("1281") && row.group === "cattle" && row.unit === "$/cwt"));
assert.equal(okc.find((row) => row.id === "cattle.ams_1281.okc_west_el_reno.feeder-steer.ml1.1139lb")?.price, 266.44);
assert.ok(!okc.some((row) => row.price === 7474), "receipt counts are not ticks");
assert.equal(parseReportDate(fx("auction-1281.txt")), "2026-09-22");

const okNational = parseAmsReportText(fx("auction-1280.txt"), report("1280"), "https://www.ams.usda.gov/mnreports/ams_1280.pdf");
assert.ok(okNational.length > 30, `Oklahoma National should fill, got ${okNational.length}`);
assert.equal(okNational.find((row) => row.id === "cattle.ams_1280.oklahoma_national.feeder-steer.ml1.731lb")?.price, 354.16);
assert.equal(parseReportDate(fx("auction-1280.txt")), "2026-09-21");

const joplinFeeder = parseAmsReportText(fx("auction-1245.txt"), report("1245"), "https://www.ams.usda.gov/mnreports/ams_1245.pdf");
assert.ok(joplinFeeder.length > 20, `Joplin feeder should fill, got ${joplinFeeder.length}`);
assert.equal(joplinFeeder.find((row) => row.id === "cattle.ams_1245.joplin_feeder.feeder-steer.ml1.1060lb")?.price, 291.42);
assert.ok(joplinFeeder.some((row) => row.id.includes("value_added") || row.classGrade.includes("Value Added")));
assert.equal(parseReportDate(fx("auction-1245.txt")), "2026-09-21");

const joplinCow = parseAmsReportText(fx("auction-1797.txt"), report("1797"), "https://www.ams.usda.gov/mnreports/ams_1797.pdf");
assert.ok(joplinCow.some((row) => row.price === 128.95), "Joplin lean average");
assert.ok(joplinCow.some((row) => row.price === 114.8), "Joplin lean low is not dropped when avg wt collides");
assert.ok(joplinCow.some((row) => row.id.includes("replacement-open-heifer") && row.price === 266.26));
assert.ok(!joplinCow.some((row) => row.price === 3476.26 || row.price === 4600), "per-head bred cows and pairs are not $/cwt ticks");
assert.equal(parseReportDate(fx("auction-1797.txt")), "2026-09-23");

const superior = parseAmsReportText(fx("auction-2713.txt"), report("2713"), "https://www.ams.usda.gov/mnreports/ams_2713.pdf");
assert.ok(superior.length > 20, `Superior video should fill, got ${superior.length}`);
const supCurrent = superior.find((row) => row.id === "cattle.ams_2713.superior_video.north_central.feeder-steer.ml1.current.450lb.unweaned");
assert.ok(supCurrent, "North Central current steer");
assert.equal(supCurrent.price, 489);
assert.equal(supCurrent.sourceUrl.includes("2713") && supCurrent.source.includes("AMS_2713"), true);
assert.ok(superior.some((row) => row.id.includes("north_central") && row.id.includes("sep_oct")));
assert.ok(superior.some((row) => row.id.includes("south_central")));
assert.ok(!superior.some((row) => row.price > 900), "replacement per-head prints stay off");
assert.equal(parseReportDate(fx("auction-2713.txt")), "2026-09-17");

const dodge = parseAmsReportText(fx("auction-1889.txt"), report("1889"), "https://www.ams.usda.gov/mnreports/ams_1889.pdf");
assert.ok(dodge.length > 15, `Dodge City should fill, got ${dodge.length}`);
assert.ok(dodge.some((row) => row.id.startsWith("cattle.ams_1889.dodge_city_ks.feeder-steer.")));
assert.ok(dodge.some((row) => row.id.includes(".l1.")), "Large 1 is not folded into ml1");
assert.equal(parseReportDate(fx("auction-1889.txt")), "2026-09-23");

const salinaKs = parseAmsReportText(fx("auction-1892.txt"), report("1892"), "https://www.ams.usda.gov/mnreports/ams_1892.pdf");
assert.ok(salinaKs.length > 15, `Salina KS should fill, got ${salinaKs.length}`);
assert.equal(salinaKs.find((row) => row.id === "cattle.ams_1892.salina_ks.feeder-heifer.l1.1123lb")?.price, 249);
assert.equal(parseReportDate(fx("auction-1892.txt")), "2026-09-24");

const ozarks = parseAmsReportText(fx("auction-1651.txt"), report("1651"), "https://www.ams.usda.gov/mnreports/ams_1651.pdf");
assert.ok(ozarks.length > 10, `Ozarks West Plains should fill, got ${ozarks.length}`);
assert.equal(ozarks.find((row) => row.id === "cattle.ams_1651.ozarks_west_plains.slaughter-cow.breaker.1463lb")?.price, 142.43);
assert.equal(ozarks.find((row) => row.id === "cattle.ams_1651.ozarks_west_plains.slaughter-cow.lean.997lb")?.price, 105.61);
assert.equal(ozarks.find((row) => row.id === "cattle.ams_1651.ozarks_west_plains.replacement-open-heifer.ml12.2_4.1230lb")?.price, 206.31);
assert.equal(ozarks.find((row) => row.id === "cattle.ams_1651.ozarks_west_plains.replacement-stock-cow.ml12.2_8.o.1189lb")?.price, 159.24);
assert.ok(ozarks.every((row) => row.source.includes("AMS_1651") && row.sourceUrl.endsWith("ams_1651.pdf") && row.unit === "$/cwt"));
assert.ok(!ozarks.some((row) => row.price === 3125.22 || row.price === 4850), "per-head bred cows and pairs are not $/cwt ticks");
assert.equal(parseReportDate(fx("auction-1651.txt")), "2026-09-23");

const springfield = parseAmsReportText(fx("auction-1255.txt"), report("1255"), "https://www.ams.usda.gov/mnreports/ams_1255.pdf");
assert.ok(springfield.length > 30, `Springfield should fill, got ${springfield.length}`);
assert.equal(springfield.find((row) => row.id === "cattle.ams_1255.springfield_mo.feeder-steer.ml1.417lb")?.price, 493.3);
assert.equal(springfield.find((row) => row.id === "cattle.ams_1255.springfield_mo.feeder-steer.l1.1138lb")?.price, 269);
assert.equal(springfield.find((row) => row.id === "cattle.ams_1255.springfield_mo.dairy-steer.l3.711lb")?.price, 250);
assert.ok(springfield.every((row) => row.sourceUrl.includes("1255") && row.group === "cattle"));
assert.ok(!springfield.some((row) => row.id.includes("bull")), "feeder bulls stay off this $/cwt steer/heifer parse");
assert.equal(parseReportDate(fx("auction-1255.txt")), "2026-09-23");

const ada = parseAmsReportText(fx("auction-1830.txt"), report("1830"), "https://www.ams.usda.gov/mnreports/ams_1830.pdf");
assert.ok(ada.length > 40, `Ada should fill, got ${ada.length}`);
assert.equal(ada.find((row) => row.id === "cattle.ams_1830.ada_ok.feeder-steer.ml1.342lb")?.price, 535);
assert.ok(ada.find((row) => row.id === "cattle.ams_1830.ada_ok.feeder-steer.ml1.342lb")?.classGrade.includes("Unweaned"));
assert.equal(ada.find((row) => row.id === "cattle.ams_1830.ada_ok.feeder-heifer.ml1.509lb")?.price, 391);
assert.ok(ada.every((row) => row.source.includes("AMS_1830") && row.sourceUrl.endsWith("ams_1830.pdf")));
assert.ok(!ada.some((row) => row.id.includes(".230lb") || row.id.includes(".240lb") || row.id.includes(".245lb")), "under-250 lb calves stay off");
assert.equal(parseReportDate(fx("auction-1830.txt")), "2026-09-23");

const adaSlaughter = parseAmsReportText(fx("auction-1843.txt"), report("1843"), "https://www.ams.usda.gov/mnreports/ams_1843.pdf");
assert.equal(parseReportDate(fx("auction-1843.txt")), "2026-10-01");
assert.equal(adaSlaughter.length, 26, `Ada slaughter/replacement rows, got ${adaSlaughter.length}`);
assert.equal(adaSlaughter.find((row) => row.id === "cattle.ams_1843.ada_ok_slaughter.slaughter-cow.breaker.1562lb")?.price, 148.57);
assert.equal(adaSlaughter.find((row) => row.id === "cattle.ams_1843.ada_ok_slaughter.slaughter-bull.12.1678lb")?.price, 182.45);
assert.equal(adaSlaughter.find((row) => row.id === "cattle.ams_1843.ada_ok_slaughter.replacement-stock-cow.ml12.2_4.o.993lb")?.price, 235.62);
assert.ok(adaSlaughter.every((row) => row.source.includes("AMS_1843") && row.sourceUrl.endsWith("ams_1843.pdf") && row.unit === "$/cwt" && row.asOf === "2026-10-01"));
assert.ok(!adaSlaughter.some((row) => row.price === 2676.47 || row.price === 4000 || row.price === 2750), "per-unit bred cows, pairs, and bulls stay off");

const woodward = parseAmsReportText(fx("auction-1828.txt"), report("1828"), "https://www.ams.usda.gov/mnreports/ams_1828.pdf");
assert.equal(parseReportDate(fx("auction-1828.txt")), "2026-10-01");
assert.equal(woodward.length, 38, `Woodward feeder rows, got ${woodward.length}`);
assert.equal(woodward.find((row) => row.id === "cattle.ams_1828.woodward_ok.feeder-steer.ml1.341lb")?.price, 541.96);
assert.equal(woodward.find((row) => row.id === "cattle.ams_1828.woodward_ok.feeder-steer.ml1.619lb.1")?.price, 341);
assert.equal(woodward.find((row) => row.id === "cattle.ams_1828.woodward_ok.feeder-steer.ml1.619lb.unweaned")?.price, 344.53);
assert.equal(woodward.find((row) => row.id === "cattle.ams_1828.woodward_ok.feeder-steer.ml1.600lb")?.price, 407);
assert.ok(woodward.find((row) => row.id === "cattle.ams_1828.woodward_ok.feeder-steer.ml1.600lb")?.classGrade.includes("Fancy"));
assert.ok(woodward.every((row) => row.source.includes("AMS_1828") && row.sourceUrl.endsWith("ams_1828.pdf") && row.asOf === "2026-10-01"));
assert.ok(!woodward.some((row) => row.id.includes("bull")), "feeder bulls stay off this steer/heifer parse");

const dickinson = parseAmsReportText(fx("auction-2099.txt"), report("2099"), "https://www.ams.usda.gov/mnreports/ams_2099.pdf");
assert.equal(parseReportDate(fx("auction-2099.txt")), "2026-10-01");
assert.equal(dickinson.length, 38, `Dickinson feeder rows, got ${dickinson.length}`);
assert.equal(dickinson.find((row) => row.id === "cattle.ams_2099.dickinson_nd.feeder-steer.ml1.322lb")?.price, 596.26);
assert.equal(dickinson.find((row) => row.id === "cattle.ams_2099.dickinson_nd.feeder-steer.l1.1066lb")?.price, 281);
assert.equal(dickinson.find((row) => row.id === "cattle.ams_2099.dickinson_nd.feeder-heifer.l1.1122lb")?.price, 264.5);
assert.ok(dickinson.every((row) => row.source.includes("AMS_2099") && row.sourceUrl.endsWith("ams_2099.pdf") && row.unit === "$/cwt" && row.asOf === "2026-10-01"));

const valentine = parseAmsReportText(fx("auction-1856.txt"), report("1856"), "https://www.ams.usda.gov/mnreports/ams_1856.pdf");
assert.equal(parseReportDate(fx("auction-1856.txt")), "2026-10-01");
assert.equal(valentine.length, 27, `Valentine feeder rows, got ${valentine.length}`);
assert.equal(valentine.find((row) => row.id === "cattle.ams_1856.valentine_ne.feeder-steer.ml1.368lb")?.price, 552.5);
assert.equal(valentine.find((row) => row.id === "cattle.ams_1856.valentine_ne.feeder-steer.ml1.553lb")?.price, 473);
assert.ok(valentine.find((row) => row.id === "cattle.ams_1856.valentine_ne.feeder-steer.ml1.553lb")?.classGrade.includes("Fancy"));
assert.equal(valentine.find((row) => row.id === "cattle.ams_1856.valentine_ne.feeder-heifer.ml1.399lb")?.price, 465);
assert.ok(valentine.every((row) => row.source.includes("AMS_1856") && row.sourceUrl.endsWith("ams_1856.pdf") && row.asOf === "2026-10-01"));

const newHolland = parseAmsReportText(fx("auction-1909.txt"), report("1909"), "https://www.ams.usda.gov/mnreports/ams_1909.pdf");
assert.equal(parseReportDate(fx("auction-1909.txt")), "2026-10-01");
assert.equal(newHolland.length, 66, `New Holland Thursday cash rows, got ${newHolland.length}`);
assert.equal(newHolland.find((row) => row.id === "cattle.ams_1909.new_holland_pa_thu.slaughter-steer.choice_2_3.1262lb")?.price, 220.92);
assert.equal(newHolland.find((row) => row.id === "cattle.ams_1909.new_holland_pa_thu.slaughter-dairy-cow.breaker.1737lb")?.price, 130.72);
assert.ok(!newHolland.some((row) => row.id.includes("slaughter-cow.boner.1737lb")), "dairy cows are not filed as beef boner");
assert.equal(newHolland.find((row) => row.id === "cattle.ams_1909.new_holland_pa_thu.feeder-dairy-bull.number_1.102lb.beef_cross")?.price, 1321.35);
assert.equal(newHolland.find((row) => row.id === "cattle.ams_1909.new_holland_pa_thu.feeder-dairy-bull.number_1.102lb.1")?.price, 940.73);
assert.ok(newHolland.every((row) => row.source.includes("AMS_1909") && row.sourceUrl.endsWith("ams_1909.pdf") && row.unit === "$/cwt" && row.asOf === "2026-10-01" && row.price <= 2000));
assert.ok(!newHolland.some((row) => row.id.includes("sheep") || row.id.includes("goat")));

const western = parseAmsReportText(fx("auction-3242.txt"), report("3242"), "https://www.ams.usda.gov/mnreports/ams_3242.pdf");
assert.ok(western.length > 40, `Western Video should fill, got ${western.length}`);
const westCurrent = western.find((row) => row.id === "cattle.ams_3242.western_video.north_central.feeder-steer.ml1.current.415lb");
assert.ok(westCurrent, "North Central current steer");
assert.equal(westCurrent.price, 544);
assert.equal(western.find((row) => row.id === "cattle.ams_3242.western_video.north_central.feeder-steer.l1.current.1000lb")?.price, 336.5);
assert.ok(western.some((row) => row.id.includes("south_central") && row.id.includes("beef-dairy-steer")));
assert.ok(western.some((row) => row.id.includes(".west.") && row.id.includes("split_loads")));
assert.ok(western.every((row) => row.source.includes("AMS_3242") && row.sourceUrl.endsWith("ams_3242.pdf") && row.price <= 900));
assert.ok(!western.some((row) => row.price === 220 || row.price === 4410), "slaughter choice and per-head bred cattle stay off");
assert.equal(parseReportDate(fx("auction-3242.txt")), "2026-09-15");

const jerome = parseProducersLivestockReport(
  fx("private-jerome.txt"),
  "jerome",
  "https://www.producerslivestock.com/wp-content/uploads/2026/09/Jerome-Market-Template-7-28-26.pdf",
);
assert.equal(jerome.find((row) => row.id === "cattle.private_producers_jerome.feeder-steer.300_400")?.price, 451.25);
assert.ok(jerome.some((row) => row.id.includes("dairy-heifer") && row.price === 181));
assert.ok(!jerome.some((row) => row.price === 1525 || row.price >= 1750), "per-head calves and stock cows stay off");
assert.ok(jerome.every((row) => row.internalSourceOnly === true && row.source.includes("Jerome") && row.sourceUrl.endsWith(".pdf")));
assert.equal(jerome[0]?.asOf, "2026-09-15");

const vale = parseProducersLivestockReport(
  fx("private-vale.txt"),
  "vale",
  "https://www.producerslivestock.com/wp-content/uploads/2026/09/VALE9-23-26.pdf",
);
const valeFat = vale.find((row) => row.id === "cattle.private_producers_vale.cow.fat_cows");
assert.ok(valeFat, "Vale fat cows");
assert.equal(valeFat.price, 154.5);
assert.equal(valeFat.lo, 152);
assert.equal(valeFat.hi, 157);
assert.match(valeFat.classGrade, /top 159/);
assert.equal(vale.find((row) => row.id === "cattle.private_producers_vale.feeder-steer.400_500")?.price, 470);
assert.equal(vale.find((row) => row.id === "cattle.private_producers_vale.feeder-heifer.300_400")?.price, 480);
assert.ok(!vale.some((row) => row.price >= 2000), "bred cows $/head stay off");
assert.ok(vale.every((row) => row.internalSourceOnly === true && row.sourceUrl.includes("VALE") && row.source.includes("Vale")));
assert.equal(vale[0]?.asOf, "2026-09-23");

const producerHtml = `<h3>Jerome, ID</h3><a href="https://www.producerslivestock.com/2026/09/15/9-15-26/">9-15-26</a><h3>Salina, UT</h3><a href="https://www.producerslivestock.com/2026/09/22/9-22-26/">9-22-26</a><h3>Vale, OR</h3><a href="https://www.producerslivestock.com/2026/09/23/9-23-26/">9-23-26</a>`;
const producerPosts = producerLatestPosts(producerHtml);
assert.deepEqual(producerPosts.map((p) => p.barn), ["jerome", "vale"]);
assert.equal(producerPdfUrl(`<a href="https://www.producerslivestock.com/wp-content/uploads/2026/09/VALE9-23-26.pdf">pdf</a>`), "https://www.producerslivestock.com/wp-content/uploads/2026/09/VALE9-23-26.pdf");

const producerWpPosts = producerLatestPosts(fx("producers-market-reports.html"));
assert.deepEqual(producerWpPosts, [
  { barn: "jerome", postUrl: "https://www.producerslivestock.com/2026/10/20/10-20-26-2/" },
  { barn: "vale", postUrl: "https://www.producerslivestock.com/2026/10/21/10-21-26/" },
]);
assert.deepEqual(producerMissingPostFailures(producerWpPosts), []);
assert.deepEqual(
  producerMissingPostFailures(producerWpPosts.filter((post) => post.barn === "jerome")).map((row) => row.id),
  ["private_producers_vale"],
);
const producerSpacedHtml = `<h3 class="wp-block-heading" id="jerome">\n  Jerome, ID\n</h3><a href="https://www.producerslivestock.com/2026/10/20/10-20-26-2/">10-20-26</a><h3 data-loc="vale" class="wp-block-heading">Vale, OR </h3><a href="https://www.producerslivestock.com/2026/10/21/10-21-26/">10-21-26</a>`;
assert.deepEqual(producerLatestPosts(producerSpacedHtml).map((p) => p.barn), ["jerome", "vale"]);
assert.deepEqual(producerMissingPostFailures([]), [
  {
    id: "private_producers_jerome",
    source: "Producers Livestock Jerome",
    sourceUrl: "https://www.producerslivestock.com/market-reports/",
    reason: "no latest post for Jerome, ID",
  },
  {
    id: "private_producers_vale",
    source: "Producers Livestock Vale",
    sourceUrl: "https://www.producerslivestock.com/market-reports/",
    reason: "no latest post for Vale, OR",
  },
]);


const arkansas = parseAmsReportText(
  fx("auction-2056.txt"),
  report("2056"),
  "https://www.ams.usda.gov/mnreports/ams_2056.pdf",
);
assert.equal(parseReportDate(fx("auction-2056.txt")), "2026-09-26");
assert.equal(arkansas.find((row) => row.id === "cattle.ams_2056.arkansas_weekly.feeder-steer.ml1.275lb")?.price, 500);
assert.equal(arkansas.length, 138, `Arkansas weekly feeder rows, got ${arkansas.length}`);
assert.ok(!arkansas.some((row) => row.price === 247.5), "Small and Medium steers stay off the ML grade");
assert.ok(!arkansas.some((row) => row.id.includes("540lb") && row.price === 235), "Medium and Large 3 heifers are not filed as ML2");
assert.ok(!arkansas.some((row) => row.price === 516.98), "feeder bulls are not steer rows");
assert.ok(arkansas.every((row) => row.source.includes("AMS_2056") && row.sourceUrl.endsWith("ams_2056.pdf") && row.asOf === "2026-09-26"));

const byproduct = parseAmsReportText(
  fx("feed-3510.txt"),
  report("3510"),
  "https://www.ams.usda.gov/mnreports/ams_3510.pdf",
);
assert.equal(parseReportDate(fx("feed-3510.txt")), "2026-09-25");
assert.equal(byproduct.length, 18, `AMS_3510 rows, got ${byproduct.length}`);
const grease = byproduct.find((row) => row.id === "grain.ams_3510.national.choice_white_grease.central_us.trade.fob_t");
assert.ok(grease, "choice white grease");
assert.equal(grease.price, 61.5);
assert.equal(grease.unit, "cents/lb");
assert.equal(grease.asOf, "2026-09-25");
assert.equal(byproduct.find((row) => row.id === "grain.ams_3510.national.blood_meal_ruminant.central_us.trade.fob_t")?.price, 1620);
assert.equal(byproduct.find((row) => row.id === "grain.ams_3510.national.blood_meal_ruminant.minnesota.ask.fob_t")?.price, 1462.5);
assert.equal(
  byproduct.filter((row) => row.id.includes("yellow_grease.ca_south")).map((row) => row.id).sort().join(","),
  "grain.ams_3510.national.yellow_grease.ca_south.ask.dlvd_t,grain.ams_3510.national.yellow_grease.ca_south.ask.fob_t_r",
);
assert.ok(!byproduct.some((row) => row.price === 57), "year-ago grease is not a tick");
assert.ok(byproduct.every((row) => row.source.includes("AMS_3510") && row.sourceUrl.endsWith("ams_3510.pdf") && row.group === "grain"));

const millfeed = parseAmsReportText(
  fx("feed-3512.txt"),
  report("3512"),
  "https://www.ams.usda.gov/mnreports/ams_3512.pdf",
);
assert.equal(millfeed.length, 16, `AMS_3512 rows, got ${millfeed.length}`);
assert.equal(millfeed.find((row) => row.id === "grain.ams_3512.national.wheat_middlings.kc_region.ask.fob_t")?.price, 256.67);
assert.equal(millfeed.find((row) => row.id === "grain.ams_3512.national.wheat_middlings.kc_region.ask.fob_r")?.price, 166.67);
assert.equal(millfeed.find((row) => row.id === "hay.ams_3512.national.alfalfa_meal_dehydrated.kc_region.ask.dlvd_t")?.price, 435);
assert.equal(millfeed.find((row) => row.id === "hay.ams_3512.national.alfalfa_pellets_dehydrated_17.nebraska.ask.fob_t")?.price, 375);
assert.equal(millfeed.find((row) => row.id === "grain.ams_3512.national.almond_hulls.ca_san_joaquin_valley.ask.dlvd_t")?.price, 136);
assert.equal(millfeed.filter((row) => row.group === "hay").length, 3);
assert.ok(millfeed.every((row) => row.source.includes("AMS_3512") && row.sourceUrl.endsWith("ams_3512.pdf") && row.asOf === "2026-09-25"));
assert.ok(!millfeed.some((row) => row.price === 200 && row.id.includes("wheat_middlings.kc_region.ask.fob_t")), "year-ago midds stay off");

const tvBeefUrl = "https://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Fridays-Market-Report-Beef.pdf-9-25.pdf";
const tvDairyUrl = "https://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Fridays-Market-Report-Dairy.pdf-9-25.pdf";
const tvFeederUrl = "https://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Feeder-Special-Market-Report.pdf-9-21.pdf";
const tvSatUrl = "https://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Saturdays-Market-Report.pdf-9-26.pdf";
const tvBeef = parseTreasureValleyReport(fx("private-tv-beef.txt"), "friday-beef", tvBeefUrl);
const tvDairy = parseTreasureValleyReport(fx("private-tv-dairy.txt"), "friday-dairy", tvDairyUrl);
const tvFeeder = parseTreasureValleyReport(fx("private-tv-feeder.txt"), "feeder-special", tvFeederUrl);
const tvSat = parseTreasureValleyReport(fx("private-tv-saturday.txt"), "saturday", tvSatUrl);
assert.equal(tvBeef.length, 48, `Treasure Valley Friday beef, got ${tvBeef.length}`);
assert.equal(tvDairy.length, 26, `Treasure Valley Friday dairy, got ${tvDairy.length}`);
assert.equal(tvFeeder.length, 20, `Treasure Valley feeder special, got ${tvFeeder.length}`);
assert.equal(tvSat.length, 13, `Treasure Valley Saturday sheep, got ${tvSat.length}`);
assert.equal(tvBeef.find((row) => row.id === "cattle.private_treasure_valley_caldwell.friday_beef.feeder-steer.520_585")?.price, 316.88);
assert.equal(tvBeef[0]?.asOf, "2026-09-25");
assert.ok(!tvBeef.some((row) => row.price >= 1175 || row.price === 4350 || row.price === 1975), "per-head pairs, stock cows, and mixed tops stay off");
assert.equal(tvDairy.find((row) => row.id === "cattle.private_treasure_valley_caldwell.friday_dairy.dairy-steer.555_595")?.price, 206.83);
assert.equal(tvDairy[0]?.asOf, "2026-09-25");
assert.ok(!tvDairy.some((row) => row.price === 425 || row.price === 444.23), "per-head dairy calves stay off");
assert.equal(tvFeeder.find((row) => row.id === "cattle.private_treasure_valley_caldwell.feeder_special.feeder-steer.536_595")?.price, 371.97);
assert.equal(tvFeeder[0]?.asOf, "2026-09-21");
assert.ok(!tvFeeder.some((row) => row.price === 750), "per-head feeder-special calf stays off");
assert.equal(tvSat.find((row) => row.id === "sheep.private_treasure_valley_caldwell.saturday.lamb.60_77")?.price, 284.43);
assert.equal(tvSat[0]?.asOf, "2026-09-26");
assert.ok(tvSat.every((row) => row.group === "sheep"));
assert.ok(!tvSat.some((row) => /goat/i.test(row.commodity) || row.price === 2.79), "Saturday goats and per-head feeders stay off");
for (const rows of [tvBeef, tvDairy, tvFeeder, tvSat]) {
  assert.ok(rows.every((row) => row.internalSourceOnly === true && row.source === "Treasure Valley / Caldwell ID" && row.sourceUrl.startsWith("https://www.treasurevalleylivestock.com/") && row.market.includes("Caldwell ID")));
  assert.ok(!rows.some((row) => /caldwelllivestock\.com/i.test(row.sourceUrl)));
}
const tvHub = `<h2>Full Market Reports:</h2><a href="http://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Saturdays-Market-Report.pdf-9-26.pdf" title="http://www.treasurevalleylivestock.com/wp-content/uploads/2025/07/Saturdays-Market-Report-7-12.pdf">Saturday Sale - 9/26/26</a><a href="http://www.caldwelllivestock.com/market.pdf">Caldwell TX</a><a href="http://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Feeder-Special-Market-Report.pdf-9-21.pdf" title="http://www.treasurevalleylivestock.com/wp-content/uploads/2021/02/Feeder-Special-Market-Report.pdf">feeder sale -09/21/2026</a><a href="http://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Fridays-Market-Report-Beef.pdf-9-25.pdf">Friday Market Report - Beef 9/25/26</a><a href="http://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/Fridays-Market-Report-Dairy.pdf-9-25.pdf">Friday Market Report - Dairy 9/25/26</a><h2>Latest Updates:</h2><a href="http://www.treasurevalleylivestock.com/wp-content/uploads/2020/01/old.pdf">old</a>`;
const tvPosts = treasureValleyPdfPosts(tvHub);
assert.deepEqual(tvPosts.map((p) => p.sheet), ["friday-beef", "friday-dairy", "feeder-special", "saturday"]);
assert.ok(tvPosts.every((p) => p.pdfUrl.startsWith("https://www.treasurevalleylivestock.com/wp-content/uploads/2026/09/")));
assert.ok(!tvPosts.some((p) => /2025|2021|2020|caldwelllivestock/i.test(p.pdfUrl)));
assert.ok(SAMPLE_TABLE_SKU.markets.some((row) => row.id === "private_treasure_valley_caldwell"));
assert.ok(SAMPLE_TABLE_SKU.markets.some((row) => row.id === "ams_2056"));
assert.ok(SAMPLE_TABLE_SKU.markets.some((row) => row.id === "ams_3510"));
assert.ok(SAMPLE_TABLE_SKU.markets.some((row) => row.id === "ams_3512"));
assert.equal(SAMPLE_TABLE_SKU.ticks.length, 3, "free slice stays the OKC/Joplin/Superior rows");

const illinoisWeekly = parseAmsReportText(
  fx("weekly-illinois-2041.txt"),
  report("2041"),
  "https://www.ams.usda.gov/mnreports/AMS_2041.pdf",
);
assert.equal(parseReportDate(fx("weekly-illinois-2041.txt")), "2026-09-26");
assert.equal(illinoisWeekly.length, 30, `Illinois weekly cash rows, got ${illinoisWeekly.length}`);
assert.ok(
  illinoisWeekly.every(
    (row) =>
      row.asOf === "2026-09-26" &&
      row.unit === "$/cwt" &&
      row.group === "cattle" &&
      row.price >= 20 &&
      row.price <= 900 &&
      row.source.includes("AMS_2041") &&
      row.sourceUrl.includes("2041"),
  ),
);
const ilSteer = illinoisWeekly.find((row) => row.id === "cattle.ams_2041.illinois_weekly.slaughter-steer.choice_2_4.1461lb");
assert.ok(ilSteer, "IL Choice 2-4 steers");
assert.equal(ilSteer.price, 216.75);
assert.equal(ilSteer.lo, 212);
assert.equal(ilSteer.hi, 223);
assert.match(ilSteer.classGrade, /270 head/);
assert.equal(
  illinoisWeekly.find((row) => row.id === "cattle.ams_2041.illinois_weekly.slaughter-heifer.choice_2_4.1289lb")?.price,
  216.52,
);
assert.equal(
  illinoisWeekly.find((row) => row.id === "cattle.ams_2041.illinois_weekly.slaughter-cow.breaker.1451lb")?.price,
  155.21,
);
assert.equal(
  illinoisWeekly.find((row) => row.id === "cattle.ams_2041.illinois_weekly.slaughter-bull.12.1739lb")?.price,
  186.03,
);
assert.equal(
  illinoisWeekly.find((row) => row.id === "cattle.ams_2041.illinois_weekly.slaughter-beef-dairy-steer.choice_2_3.1460lb")?.price,
  210,
);
assert.ok(!illinoisWeekly.some((row) => row.id.includes("feeder-") || row.price === 774), "IL had no feeder cattle; receipt total is not a tick");
assert.ok(!illinoisWeekly.some((row) => /sheep|goat|please note/i.test(row.id + row.commodity)));

const indianaWeekly = parseAmsReportText(
  fx("weekly-indiana-1976.txt"),
  report("1976"),
  "https://www.ams.usda.gov/mnreports/ams_1976.pdf",
);
assert.equal(parseReportDate(fx("weekly-indiana-1976.txt")), "2026-09-26");
assert.equal(indianaWeekly.length, 64, `Indiana weekly cash rows, got ${indianaWeekly.length}`);
assert.ok(indianaWeekly.every((row) => row.asOf === "2026-09-26" && row.unit === "$/cwt" && row.group === "cattle" && row.source.includes("AMS_1976")));
assert.equal(
  indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.feeder-steer.ml1.489lb")?.price,
  366.61,
);
assert.equal(
  indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.dairy-steer.l3.460lb")?.price,
  170,
);
assert.equal(
  indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.slaughter-steer.choice_2_3.1368lb")?.price,
  209.39,
);
assert.equal(
  indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.feeder-dairy-bull.number_1.95lb")?.price,
  1000,
);
assert.match(
  indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.feeder-dairy-bull.number_1.95lb")?.classGrade ?? "",
  /Guernsey/,
);
const inBeefCross = indianaWeekly.find((row) => row.id === "cattle.ams_1976.indiana_weekly.feeder-dairy-bull.non_graded.85lb");
assert.ok(inBeefCross, "IN beef-cross dairy bull calf");
assert.equal(inBeefCross.price, 1457.4);
assert.match(inBeefCross.classGrade, /Beef Cross/);
assert.ok(!indianaWeekly.some((row) => row.price === 775 || row.id.endsWith(".260lb") || row.id.endsWith(".655lb")), "per-head dairy heifers stay off");
assert.ok(!indianaWeekly.some((row) => row.price === 347.83 || row.price === 440 || row.price === 590), "sheep and goat prints stay off");
assert.ok(!indianaWeekly.some((row) => row.price === 2648), "receipt count is not a tick");

const pennsylvaniaWeekly = parseAmsReportText(
  fx("weekly-pennsylvania-1919.txt"),
  report("1919"),
  "https://www.ams.usda.gov/mnreports/ams_1919.pdf",
);
assert.equal(parseReportDate(fx("weekly-pennsylvania-1919.txt")), "2026-09-26");
assert.equal(pennsylvaniaWeekly.length, 124, `Pennsylvania weekly cash rows, got ${pennsylvaniaWeekly.length}`);
assert.ok(
  pennsylvaniaWeekly.every(
    (row) => row.asOf === "2026-09-26" && row.unit === "$/cwt" && row.group === "cattle" && row.source.includes("AMS_1919") && row.sourceUrl.includes("1919"),
  ),
);
assert.equal(
  pennsylvaniaWeekly.find((row) => row.id === "cattle.ams_1919.pennsylvania_weekly.slaughter-steer.choice_and_prime_3_4.1565lb")?.price,
  223.79,
);
assert.equal(
  pennsylvaniaWeekly.find((row) => row.id === "cattle.ams_1919.pennsylvania_weekly.slaughter-heifer.choice_2_3.1387lb")?.price,
  209.8,
);
assert.equal(
  pennsylvaniaWeekly.find((row) => row.id === "cattle.ams_1919.pennsylvania_weekly.slaughter-dairy-cow.boner.1485lb")?.price,
  129.18,
);
assert.equal(
  pennsylvaniaWeekly.find((row) => row.id === "cattle.ams_1919.pennsylvania_weekly.slaughter-bull.12.1585lb")?.price,
  191.56,
);
assert.equal(
  pennsylvaniaWeekly.find((row) => row.id === "cattle.ams_1919.pennsylvania_weekly.feeder-dairy-bull.number_1.93lb.beef_cross")?.price,
  1355.99,
);
assert.ok(!pennsylvaniaWeekly.some((row) => row.price === 4510), "receipt count is not a tick");
assert.ok(!pennsylvaniaWeekly.some((row) => /please note|basis|del\b/i.test(row.id)));

for (const slug of ["1281", "1280", "1245", "1797", "1651", "1255", "1830", "1843", "1828", "1909", "2099", "1856", "2713", "3242", "1889", "1892", "2041", "1976", "1919", "1872"]) {
  assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === slug)?.group, "cattle", slug);
}
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2041")?.region, "illinois_weekly");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1976")?.region, "indiana_weekly");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1919")?.region, "pennsylvania_weekly");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2056")?.region, "arkansas_weekly");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1843")?.region, "ada_ok_slaughter");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1828")?.region, "woodward_ok");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1909")?.region, "new_holland_pa_thu");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2099")?.region, "dickinson_nd");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1856")?.region, "valentine_ne");
assert.ok(!AMS_NATIONAL_REPORTS.some((r) => r.slug === "3798"), "AMS_3798 stays off this pass");

const dir = mkdtempSync(join(tmpdir(), "ticks-ams-"));
const snap = writeAmsSnapshot(
  {
    ok: true,
    product: "idaho-hay-feeder-ticks",
    fetchedAt: "2026-08-24T16:00:00Z",
    asOf: "2026-08-21",
    tickCount: hayTx.length,
    rows: hayTx,
    failed: [],
    sources: ["AMS_2707 Texas Direct Hay"],
  },
  dir,
);
assert.equal(readAmsSnapshot(dir)?.tickCount, hayTx.length);
assert.ok(snap.endsWith("snapshot.json"));

const idaho = {
  ok: true as const,
  product: "idaho-hay-feeder-ticks" as const,
  sources: ["Twin Falls", "Blackfoot", "AMS_3056 hay", "AMS_3059 NW Direct"],
  status: "ok" as const,
  reason: null,
  fetchedAt: "2026-08-12T00:00:00Z",
  ticks: [
    {
      id: "cattle-tf-feeder-steer",
      group: "cattle",
      market: "Twin Falls Livestock Commission (Wednesday auction)",
      price: 400.2,
      asOf: "2026-08-12",
      source: "Twin Falls Livestock Commission market report",
      sourceUrl: "https://example.invalid/tf",
    },
  ],
  failed: [],
  history: { points: [], emptyReports: [], series: [] },
};
const merged = mergeAmsNationalTicks(idaho, readAmsSnapshot(dir));
assert.equal(merged.product, "idaho-hay-feeder-ticks");
assert.equal(merged.ticks[0]?.id, "cattle-tf-feeder-steer");
assert.equal((merged.ticks[0] as { price?: number }).price, 400.2);
assert.ok(merged.ticks.some((row) => String((row as { id?: string }).id ?? "").startsWith("hay.ams_2707.")));
assert.ok(merged.sources.includes("Twin Falls"));
assert.ok(merged.sources.includes("AMS_3056 hay"));
assert.ok(merged.sources.includes("AMS_2707 Texas Direct Hay"));
assert.equal(merged.status, "ok");
assert.equal(merged.fetchedAt, "2026-08-24T16:00:00Z");
assert.ok(merged.ticks.length > idaho.ticks.length);

const emptyMerged = mergeAmsNationalTicks(
  { ...idaho, ticks: [], status: "stale" as const, reason: "empty" },
  readAmsSnapshot(dir),
);
assert.equal(emptyMerged.status, "ok");
assert.equal(emptyMerged.reason, null);

const slugs = AMS_NATIONAL_REPORTS.map((r) => r.slug);
assert.equal(new Set(slugs).size, slugs.length);
{
  const manifestRoot = mkdtempSync(join(tmpdir(), "ticks-ams-manifest-"));
  const amsDir = join(manifestRoot, "ams");
  const ticksDir = join(manifestRoot, "ticks");
  mkdirSync(amsDir, { recursive: true });
  mkdirSync(ticksDir, { recursive: true });
  const catalogRows = [...georgiaDaily, ...missouriSheep];
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-10-22T12:00:00.000Z",
      asOf: "2026-10-21",
      tickCount: catalogRows.length,
      rows: catalogRows,
      failed: [],
      sources: [georgiaDaily[0].source, missouriSheep[0].source],
    },
    amsDir,
  );
  writeFileSync(
    join(ticksDir, "board.json"),
    JSON.stringify({
      ok: true,
      fetchedAt: "2026-10-21T00:00:00.000Z",
      rows: [
        {
          id: "hay-id-alfalfa",
          group: "hay",
          market: "Twin Falls",
          price: 180,
          asOf: "2026-10-01",
          source: "Twin Falls",
          sourceUrl: "https://example.invalid/hay",
        },
      ],
    }),
  );
  const prevAms = process.env.TICKS_AMS_DIR;
  const prevTicks = process.env.TICKS_DIR;
  const prevPath = process.env.TICKS_PATH;
  process.env.TICKS_AMS_DIR = amsDir;
  process.env.TICKS_DIR = ticksDir;
  delete process.env.TICKS_PATH;
  const manifest = buildTicksManifest("https://ticks.bnm.farm/ticks") as {
    tickCount?: number;
    latestAsOfBySource?: Record<string, string>;
    groups?: { id?: string; tickCount?: number; sources?: { name?: string; tickCount?: number; cadence?: string | null }[] }[];
  };
  if (prevAms === undefined) delete process.env.TICKS_AMS_DIR;
  else process.env.TICKS_AMS_DIR = prevAms;
  if (prevTicks === undefined) delete process.env.TICKS_DIR;
  else process.env.TICKS_DIR = prevTicks;
  if (prevPath === undefined) delete process.env.TICKS_PATH;
  else process.env.TICKS_PATH = prevPath;
  assert.equal(manifest.tickCount, 1 + georgiaDaily.length + missouriSheep.length);
  assert.equal(manifest.latestAsOfBySource?.[georgiaDaily[0].source], "2026-10-21");
  assert.equal(manifest.latestAsOfBySource?.[missouriSheep[0].source], "2026-10-17");
  const cattleGroup = manifest.groups?.find((group) => group.id === "cattle");
  const sheepGroup = manifest.groups?.find((group) => group.id === "sheep");
  const gaSource = cattleGroup?.sources?.find((source) => source.name === georgiaDaily[0].source);
  const moSource = sheepGroup?.sources?.find((source) => source.name === missouriSheep[0].source);
  assert.equal(gaSource?.tickCount, 115);
  assert.equal(gaSource?.cadence, "daily");
  assert.equal(moSource?.tickCount, 112);
  assert.equal(moSource?.cadence, "weekly");
  assert.equal(cattleGroup?.tickCount, 115);
  assert.equal(sheepGroup?.tickCount, 112);
}
assert.ok(slugs.length > 10, `expected leftover nationwide slice, got ${slugs.length}`);
assert.ok(
  ["2904", "2707", "2885", "2935", "2710", "3097", "3098", "3148", "3046", "3223"].every((s) => slugs.includes(s)),
  "keep first nationwide slice",
);
assert.ok(
  ["2843", "1095", "3646", "2756", "2757", "2867", "2868", "3228", "3229", "3796", "3797", "2907", "1772", "1928", "1833", "2014", "3918", "1872", "3324", "3024", "3616", "3617", "3883", "3511", "2920", "2842", "1655", "2829", "2834", "2835", "2838", "3641", "3927", "3727", "3800", "fvdidnop"].every((s) => slugs.includes(s)),
  "fat AMS slugs are on the nationwide /ticks walk",
);
assert.ok(!slugs.includes("2830"), "AMS_2830 hides stay parked");
assert.ok(!slugs.includes("3458"), "AMS_3458 stays killed");
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "ams_2830_parked"));
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "ams_3458_killed"));
assert.ok(
  ["2905", "2769", "3236", "3183", "2807", "2929", "3905", "2906", "2709", "2912", "3192", "3225", "2932"].every((s) =>
    slugs.includes(s),
  ),
  "leftover Direct Hay / Direct Cattle / Grain POS slugs",
);
assert.ok(
  ["2960", "2886", "2711", "2851", "3147", "3878", "2771", "2887"].every((s) => slugs.includes(s)),
  "leftover official Grain POS slugs from AMS state-grain listing",
);
assert.ok(!slugs.includes("3045"), "Minneapolis Daily Basis is not POS");
assert.ok(slugs.includes("2911"), "National Wool Review leftover");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2911")?.group, "wool");
assert.ok(
  ["3652", "2245", "2246", "1716", "1650", "2132", "1778", "2039", "2106", "1775"].every((s) => slugs.includes(s)),
  "official AMS hay-auction barns + PNW/mountain cattle auctions",
);
assert.deepEqual(
  [...AMS_LEFTOVER_SLUGS],
  ["2006", "1704", "1933", "2193", "2063", "2187", "2091", "2115", "1963", "1988", "1946", "1995", "1419", "1997"],
);
assert.equal(AMS_LEFTOVER_REPORTS.length, 14);
assert.ok(
  AMS_LEFTOVER_SLUGS.every((s) => slugs.includes(s)),
  "leftover official SE weeklies + five SE barns fold into AMS_NATIONAL_REPORTS",
);
assert.ok(AMS_LEFTOVER_REPORTS.every((r) => r.group === "cattle" && r.esmisPublication === ""));
assert.equal(AMS_LEFTOVER_REPORTS.filter((r) => r.kind === "se-weekly").length, 9);
assert.equal(AMS_LEFTOVER_REPORTS.filter((r) => r.kind === "se-barn").length, 5);
{
  const prev = {
    ok: true as const,
    product: "idaho-hay-feeder-ticks" as const,
    fetchedAt: "2026-08-30T13:51:52.772Z",
    asOf: "2026-08-29",
    tickCount: 2,
    rows: [
      { id: "cattle.ams_1778.montana_weekly.feeder-steer.ml1.550lb", group: "cattle" as const, commodity: "Steers", label: "keep", market: "MT", classGrade: "x", unit: "$/cwt", price: 1, asOf: "2026-08-22", source: "old", sourceUrl: "https://example.invalid/1778", reportDate: "2026-08-22", series: "keep" },
      { id: "cattle.ams_2006.alabama_weekly.feeder-steer.ml1.550lb", group: "cattle" as const, commodity: "Steers", label: "stale leftover", market: "AL", classGrade: "x", unit: "$/cwt", price: 1, asOf: "2026-08-01", source: "old", sourceUrl: "https://example.invalid/2006", reportDate: "2026-08-01", series: "stale" },
    ],
    failed: [{ id: "ams_2006", source: "AMS_2006 old", sourceUrl: "https://example.invalid/2006", reason: "stale" }],
    sources: ["AMS_1778 Montana Weekly Cattle Auction Summary", "AMS_2006 Alabama Weekly Cattle Auction Summary"],
  };
  const next = {
    ok: true as const,
    product: "idaho-hay-feeder-ticks" as const,
    fetchedAt: "2026-08-31T01:00:00.000Z",
    asOf: "2026-08-29",
    tickCount: 1,
    rows: [
      { id: "cattle.ams_2006.alabama_weekly.feeder-steer.ml1.550lb", group: "cattle" as const, commodity: "Steers", label: "fresh leftover", market: "AL", classGrade: "x", unit: "$/cwt", price: 2, asOf: "2026-08-29", source: "new", sourceUrl: "https://example.invalid/2006", reportDate: "2026-08-29", series: "fresh" },
    ],
    failed: [],
    sources: ["AMS_2006 Alabama Weekly Cattle Auction Summary"],
  };
  const folded = mergePartialAmsSnapshot(prev, next, ["2006"]);
  assert.equal(folded.tickCount, 2);
  assert.ok(folded.rows.some((r) => r.id.startsWith("cattle.ams_1778.") && r.label === "keep"));
  assert.equal(folded.rows.find((r) => r.id.includes("ams_2006"))?.label, "fresh leftover");
  assert.equal(folded.failed.length, 0);
  assert.ok(folded.sources.includes("AMS_1778 Montana Weekly Cattle Auction Summary"));
}
{
  const prev = {
    ok: true as const,
    product: "idaho-hay-feeder-ticks" as const,
    fetchedAt: "2026-09-17T14:01:06.948Z",
    asOf: "2026-09-16",
    tickCount: 2,
    rows: [
      { id: "produce.ams_na_fv010.atlanta.tomatoes.georgia", group: "produce" as const, commodity: "Tomatoes", label: "keep produce", market: "ATL", classGrade: "x", unit: "$/cwt", price: 1, asOf: "2026-09-16", source: "old", sourceUrl: "https://example.invalid/na_fv010", reportDate: "2026-09-16", series: "keep" },
      { id: "hay.ams_2904.california.alfalfa.premium", group: "hay" as const, commodity: "Alfalfa", label: "ok hay", market: "CA", classGrade: "x", unit: "$/ton", price: 2, asOf: "2026-09-16", source: "old", sourceUrl: "https://example.invalid/2904", reportDate: "2026-09-16", series: "ok" },
    ],
    failed: [],
    sources: ["AMS_na_fv010 Atlanta Fruit and Vegetable", "AMS_2904 California Direct Hay"],
  };
  const next = {
    ok: true as const,
    product: "idaho-hay-feeder-ticks" as const,
    fetchedAt: "2026-09-18T01:58:57.430Z",
    asOf: "2026-09-17",
    tickCount: 1,
    rows: [
      { id: "hay.ams_2904.california.alfalfa.premium", group: "hay" as const, commodity: "Alfalfa", label: "fresh hay", market: "CA", classGrade: "x", unit: "$/ton", price: 3, asOf: "2026-09-17", source: "new", sourceUrl: "https://example.invalid/2904", reportDate: "2026-09-17", series: "fresh" },
    ],
    failed: [{ id: "ams_na_fv010", source: "AMS_na_fv010 Atlanta Fruit and Vegetable", sourceUrl: "https://example.invalid/na_fv010", reason: "fetch failed" }],
    sources: ["AMS_2904 California Direct Hay"],
  };
  const held = mergeFailedAmsSlugs(prev, next);
  assert.equal(held.tickCount, 2);
  assert.equal(held.rows.find((r) => r.id.includes("ams_na_fv010"))?.label, "keep produce");
  assert.equal(held.rows.find((r) => r.id.includes("ams_2904"))?.label, "fresh hay");
  assert.equal(held.failed.length, 1);
  assert.equal(held.failed[0]?.id, "ams_na_fv010");
  assert.ok(held.sources.includes("AMS_na_fv010 Atlanta Fruit and Vegetable"));
  assert.ok(held.sources.includes("AMS_2904 California Direct Hay"));
}
assert.ok(
  ["2998", "2993", "2995", "2756", "2757", "2867", "2868", "3228", "3229", "3796", "1598", "1048", "1045", "1051", "1052", "1102", "2997", "2843", "1095", "3646", "2811", "2872", "2810", "3802", "3024", "2314", "2315", "2306", "2290", "3324"].every((s) => slugs.includes(s)),
  "official AMS dairy / hog / shell-egg / cold-storage / weekly-chicken / grass-fed DTC / grocery-retail / organic grain / cotton weekly / national terminal-market slugs",
);
assert.ok(slugs.includes("3096"), "Eastern Cornbelt Direct AMS_3096 is on the hay/cattle table");
assert.ok(["2056", "3510", "3512"].every((s) => slugs.includes(s)), "Arkansas weekly and feed 3510/3512 are on the nationwide walk");
assert.ok(["3051", "3195", "2863", "3159", "3621", "3657", "3726", "2789"].every((s) => slugs.includes(s)), "production-cost PDFs are on the nationwide walk");
assert.ok(slugs.includes("2805"), "AMS_2805 ag energy is on the nationwide /ticks walk");
assert.ok(!slugs.includes("3798"), "AMS_3798 stays off this pass");
assert.ok(!slugs.includes("3458") && !slugs.includes("2498"), "LMR hog/pork PDFs stay off the allowlist");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2998")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2993")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2843")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "1095")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3646")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2756")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2757")?.group, "dairy");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3324")?.group, "produce");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "3024")?.group, "grain");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2872")?.group, "hogs");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2810")?.group, "hogs");
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2314")?.group, "produce");
assert.ok(AMS_NATIONAL_REPORTS.every((r) => !["3056", "3057", "3058", "3059", "2914"].includes(r.slug)));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "marsapi"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "nass-quick-stats"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "nass-monthly-cold-storage"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "wasde-psd-esr"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "SJ_LS850"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "no-il-ga-direct-hay"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "ams_3045_minneapolis_basis"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "se-individual-cattle-barns"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "facebook-private-barns"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "gis-echo-family-herd"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "new-x402-door"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "ams_2911_marsapi"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "lmr-hog-pdfs"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "cme-cash-trading-doors"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "dairy-waf-empty"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "se-swine-auction-barns"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "sheep-goats"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "poultry-eggs"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "ams-3725-egg-overview"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "cotton-rice"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "if_fv130_already"));
assert.ok(SKIPPED_SOURCES.some((s) => s.id === "mx_fv010_discontinued"));
const PRODUCTION_COST = [
  { slug: "3051", file: "production-cost-3051.txt", n: 10, asOf: "2026-09-25", region: "alabama" },
  { slug: "3195", file: "production-cost-3195.txt", n: 9, asOf: "2026-09-18", region: "illinois" },
  { slug: "2863", file: "production-cost-2863.txt", n: 6, asOf: "2026-09-18", region: "iowa" },
  { slug: "3159", file: "production-cost-3159.txt", n: 10, asOf: "2026-09-18", region: "north_carolina" },
  { slug: "3621", file: "production-cost-3621.txt", n: 16, asOf: "2026-09-18", region: "oklahoma" },
  { slug: "3657", file: "production-cost-3657.txt", n: 12, asOf: "2026-09-18", region: "pacific_northwest" },
  { slug: "3726", file: "production-cost-3726.txt", n: 10, asOf: "2026-09-18", region: "pennsylvania" },
] as const;

const productionBySlug: Record<string, ReturnType<typeof parseAmsReportText>> = {};
for (const spec of PRODUCTION_COST) {
  const body = fx(spec.file);
  assert.ok(!body.trim().startsWith("{") && !body.trim().startsWith("["), `${spec.slug} fixture is the ugly PDF text`);
  assert.ok(!/marsapi/i.test(body), `${spec.slug} fixture is not a MARS body`);
  assert.ok(body.includes("Report for week ending"), `${spec.slug} fixture is the official report`);
  assert.equal(parseReportDate(body), spec.asOf, spec.slug);
  assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === spec.slug)?.group, "inputs", spec.slug);
  const rows = parseAmsReportText(body, report(spec.slug), `https://www.ams.usda.gov/mnreports/ams_${spec.slug}.pdf`);
  assert.equal(rows.length, spec.n, `AMS_${spec.slug} current-week rows`);
  assert.ok(rows.every((row) => row.group === "inputs" && row.unit !== "$/cwt"), spec.slug);
  assert.ok(rows.every((row) => row.id.startsWith(`inputs.ams_${spec.slug}.${spec.region}.`)), spec.slug);
  assert.ok(rows.every((row) => row.unit === "$/ton" || row.unit === "$/gal"), spec.slug);
  assert.ok(rows.every((row) => row.asOf === spec.asOf && row.reportDate === spec.asOf), spec.slug);
  assert.ok(rows.every((row) => row.source.includes(`AMS_${spec.slug}`) && row.sourceUrl.endsWith(`/ams_${spec.slug}.pdf`)), spec.slug);
  assert.ok(rows.every((row) => row.classGrade.includes("Current") && row.classGrade.includes("Ask") && row.price >= (row.lo ?? row.price) && row.price <= (row.hi ?? row.price)), spec.slug);
  assert.ok(!rows.some((row) => row.internalSourceOnly), spec.slug);
  assert.ok(!rows.some((row) => /interest|fsa|weather/i.test(row.id)), spec.slug);
  productionBySlug[spec.slug] = rows;
}

const al = productionBySlug["3051"];
assert.equal(al.find((row) => row.id.endsWith(".urea_46_0_0.ask.fob.ton"))?.price, 778.4);
assert.equal(al.find((row) => row.id.endsWith(".dap_diammonium_phosphate_18_46_0.ask.fob.ton"))?.price, 961.83);
assert.equal(al.filter((row) => row.id.includes("manure_solid_poultry")).length, 2);
assert.equal(al.find((row) => row.id.endsWith(".manure_solid_poultry.ask.fob.ton"))?.price, 20);
assert.equal(al.find((row) => row.id.endsWith(".manure_solid_poultry.ask.dlvd.ton"))?.price, 82.5);
assert.equal(al.find((row) => row.id.includes("no_2_diesel_farm"))?.price, 5.49);
assert.equal(al.find((row) => row.id.includes("no_2_diesel_farm"))?.unit, "$/gal");

const il = productionBySlug["3195"];
assert.equal(il.find((row) => row.id.includes("liquid_nitrogen_32_0_0"))?.price, 525);
assert.equal(il.find((row) => row.id.includes("biodiesel_farm"))?.price, 5.35);
assert.ok(!il.some((row) => row.id.includes(".organic.")));

const ia = productionBySlug["2863"];
assert.equal(ia.find((row) => row.id.includes("anhydrous_ammonia"))?.price, 823.4);
assert.ok(!ia.some((row) => row.price === 201.6 || row.price === 160.05), "Iowa change column is not the print");
assert.equal(ia.find((row) => row.id.includes(".propane."))?.price, 1.48);

const nc = productionBySlug["3159"];
assert.equal(nc.find((row) => row.id.endsWith(".urea_46_0_0.ask.fob.ton"))?.price, 767.5);
assert.equal(nc.find((row) => row.id.includes("calcium_nitrate"))?.price, 753.33);
assert.ok(!nc.some((row) => row.price === 130 || row.price === 6 || row.price === 0.29), "NC narrative dollars are not ticks");

const ok = productionBySlug["3621"];
assert.equal(ok.find((row) => row.id.includes("ammonium_polyphosphate_10_34_0"))?.price, 690);
assert.equal(ok.find((row) => row.id.includes("blend_16_16_16"))?.price, 598);
assert.equal(ok.find((row) => row.id.includes("no_2_diesel_farm"))?.lo, 4.59);
assert.equal(ok.find((row) => row.id.includes("no_2_diesel_farm"))?.hi, 5.92);

const pnw = productionBySlug["3657"];
const pnwLn = pnw.filter((row) => row.id.includes("liquid_nitrogen_32_0_0"));
assert.equal(pnwLn.length, 2, "PNW liquid nitrogen is both $/ton and $/gal");
assert.equal(pnwLn.find((row) => row.unit === "$/ton")?.price, 822.05);
assert.equal(pnwLn.find((row) => row.unit === "$/gal")?.price, 4.36);
assert.equal(pnw.find((row) => row.id.includes("calcium_nitrate"))?.price, 31);

const pa = productionBySlug["3726"];
assert.equal(pa.find((row) => row.id.includes(".organic.farm.manure_solid_poultry"))?.price, 10.5);
assert.equal(pa.find((row) => row.id.includes(".lime."))?.price, 15.3);
assert.equal(pa.find((row) => row.id.includes("no_2_diesel_farm"))?.unit, "$/gal");
assert.ok(pa.find((row) => row.id.includes("no_2_diesel_farm"))?.classGrade.includes("DLVD"));

for (const killed of ["3776", "3798"]) {
  assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === killed), undefined, `AMS_${killed} stays off /ticks`);
  assert.ok(SKIPPED_SOURCES.some((row) => row.why.includes(killed)), `SKIPPED_SOURCES names AMS_${killed}`);
}
assert.ok(TICKS_COMMODITY_SET.includes("production cost"));
assert.ok(TICKS_COMMODITY_SET.includes("ag energy"));

assert.ok(!slugs.includes("mx_fv010") && !slugs.includes("mx_fv020"), "discontinued Mexico City terminal is not a slug");
assert.ok(!slugs.includes("2513") && !slugs.includes("2675"), "LMR hog PDFs are not catalog slugs");
assert.ok(slugs.includes("bh_fv020") && slugs.includes("na_fv020"), "Boston/Philadelphia terminal vegetables");
assert.equal(PRODUCT_ID, "idaho-hay-feeder-ticks");
assert.equal(PRODUCT_NAME, "USDA farm market prices");

mkdirSync(join(dir, "empty"), { recursive: true });
assert.equal(mergeAmsNationalTicks(idaho, null).ticks.length, 1);

const prevEnv = {
  TICKS_DIR: process.env.TICKS_DIR,
  TICKS_PATH: process.env.TICKS_PATH,
  TICKS_AMS_DIR: process.env.TICKS_AMS_DIR,
  FARM_DATA_DIR: process.env.FARM_DATA_DIR,
};
const isolatedBoard = mkdtempSync(join(tmpdir(), "ticks-ams-board-"));
writeFileSync(
  join(isolatedBoard, "board.json"),
  JSON.stringify({
    fetchedAt: "2026-08-12T00:00:00Z",
    rows: idaho.ticks,
    failed: [],
    history: { points: [], emptyReports: [], series: [] },
  }),
);
process.env.TICKS_DIR = isolatedBoard;
process.env.TICKS_AMS_DIR = dir;
delete process.env.TICKS_PATH;
delete process.env.FARM_DATA_DIR;
try {
  const loaded = loadTicks();
  assert.equal(loaded.product, "idaho-hay-feeder-ticks");
  assert.ok(loaded.ticks.some((row) => (row as { id?: string }).id === "cattle-tf-feeder-steer"));
  assert.ok(loaded.ticks.some((row) => String((row as { id?: string }).id ?? "").startsWith("hay.ams_2707.")));
  const paid = paidTicksBody(loaded);
  assert.ok(paid.records.some((row) => row.id === "cattle-tf-feeder-steer"));
  assert.ok(paid.records.some((row) => row.id.startsWith("hay.ams_2707.")));
  assert.equal(paid.records.find((row) => row.id.startsWith("hay.ams_2707."))?.type, "hay");
  const woolSnap = writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-08-25T16:00:00Z",
      asOf: "2026-08-21",
      tickCount: hayTx.length + wool.length,
      rows: [...hayTx, ...wool],
      failed: [],
      sources: ["AMS_2707 Texas Direct Hay", "AMS_2911 National Wool Review"],
    },
    dir,
  );
  assert.ok(woolSnap.endsWith("snapshot.json"));
  process.env.TICKS_AMS_DIR = dir;
  const loadedWool = loadTicks();
  const paidWool = paidTicksBody(loadedWool);
  assert.ok(paidWool.records.some((row) => row.id.startsWith("hay.ams_2707.")));
  assert.equal(paidWool.records.find((row) => row.id.startsWith("hay.ams_2707."))?.type, "hay");
  const woolRec = paidWool.records.find((row) => row.id === "wool.ams_2911.awex.17_micron");
  assert.ok(woolRec, "paid records include AMS_2911 wool");
  assert.equal(woolRec.type, "wool");
  assert.ok(paid.asOf);
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-08-27T16:00:00Z",
      asOf: "2026-08-26",
      tickCount: hayCa.length + dairyOrg.length + orgGrain.length,
      rows: [...hayCa, ...dairyOrg, ...orgGrain],
      failed: [],
      sources: ["AMS_2904 California Direct Hay", "AMS_2997 Organic Dairy Market News", "AMS_3802 National Organic Grain"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const loadedOrg = loadTicks();
  const paidOrg = paidTicksBody(loadedOrg);
  assert.ok(paidOrg.records.some((row) => row.id.includes("organic") && row.id.startsWith("hay.ams_2904.")));
  assert.ok(paidOrg.records.some((row) => row.id.startsWith("dairy.ams_2997.")));
  assert.ok(paidOrg.records.some((row) => row.id.startsWith("grain.ams_3802.")));
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-09-19T16:00:00Z",
      asOf: "2026-09-18",
      tickCount: eggs.length,
      rows: eggs,
      failed: [],
      sources: ["AMS_2843 Daily National Shell Egg Index"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidEggs = paidTicksBody(loadTicks());
  const eggRec = paidEggs.records.find((row) => row.id === "dairy.ams_2843.national.caged.graded_loose.white.large");
  assert.ok(eggRec, "paid records include AMS_2843 shell eggs");
  assert.equal(eggRec.type, "dairy");
  const eggMan = buildTicksManifest("https://ticks.bnm.farm/ticks") as {
    product?: { id?: string };
    samples?: { id?: string; group?: string; unit?: string; sample?: boolean }[];
  };
  assert.equal(eggMan.product?.id, PRODUCT_PUBLIC_ID);
  const eggSample = eggMan.samples?.find((row) => row.id === "dairy.ams_2843.national.caged.graded_loose.white.large");
  assert.ok(eggSample, "manifest samples[] includes AMS_2843 shell eggs");
  assert.equal(eggSample.sample, true);
  assert.equal(eggSample.group, "dairy");
  assert.equal(eggSample.unit, "cents/dozen");
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-09-20T16:00:00Z",
      asOf: "2026-09-14",
      tickCount: cold.length,
      rows: cold,
      failed: [],
      sources: ["AMS_1095 National Weekly Cold Storage"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidCold = paidTicksBody(loadTicks());
  const coldRec = paidCold.records.find((row) => row.id === "dairy.ams_1095.national.butter.holdings");
  assert.ok(coldRec, "paid records include AMS_1095 cold-storage butter holdings");
  assert.equal(coldRec.type, "dairy");
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-09-20T18:00:00Z",
      asOf: "2026-09-18",
      tickCount: chicken.length,
      rows: chicken,
      failed: [],
      sources: ["AMS_3646 Weekly National Chicken"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidChicken = paidTicksBody(loadTicks());
  const chickenRec = paidChicken.records.find((row) => row.id === "dairy.ams_3646.whole.delivered.national_composite_whole_bird");
  assert.ok(chickenRec, "paid records include AMS_3646 weekly national chicken");
  assert.equal(chickenRec.type, "dairy");
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-09-20T20:00:00Z",
      asOf: "2026-09-18",
      tickCount: chickenAds.length + produceAds.length,
      rows: [...chickenAds, ...produceAds],
      failed: [],
      sources: ["AMS_2756 Grocery Store Chicken Feature", "AMS_3324 Grocery Store Specialty Crops Feature"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidRetail = paidTicksBody(loadTicks());
  const fryerRec = paidRetail.records.find((row) => row.id === "dairy.ams_2756.whole.whole_bagged_fryer.conventional.fresh");
  assert.ok(fryerRec, "paid records include AMS_2756 grocery chicken ads");
  assert.equal(fryerRec.type, "dairy");
  const honeyRec = paidRetail.records.find((row) => row.id === "produce.ams_3324.conventional.apples.honeycrisp.per_lb");
  assert.ok(honeyRec, "paid records include AMS_3324 grocery produce ads");
  assert.equal(honeyRec.type, "produce");
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-09-20T22:00:00Z",
      asOf: "2026-09-18",
      tickCount: cotton.length,
      rows: cotton,
      failed: [],
      sources: ["AMS_3024 Weekly Cotton Market Review"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidCotton = paidTicksBody(loadTicks());
  const cottonRec = paidCotton.records.find((row) => row.id === "grain.ams_3024.cotton.seven_market.spot_41_4_34");
  assert.ok(cottonRec, "paid records include AMS_3024 weekly cotton 7-market spot");
  assert.equal(cottonRec.type, "grain");
  writeAmsSnapshot(
    {
      ok: true,
      product: "idaho-hay-feeder-ticks",
      fetchedAt: "2026-08-27T18:00:00Z",
      asOf: "2026-08-26",
      tickCount: dairyWeekly.length + hogs.length + 1,
      rows: [
        ...dairyWeekly,
        ...hogs,
        {
          id: "hay.ams_3056.idaho.alfalfa.premium.large_square",
          group: "hay",
          commodity: "Alfalfa",
          label: "Idaho alfalfa premium large square",
          market: "Idaho Direct Hay",
          classGrade: "Premium, Large Square",
          unit: "$/ton",
          price: 210,
          asOf: "2026-08-21",
          source: "AMS_3056 hay",
          sourceUrl: "https://www.ams.usda.gov/mnreports/ams_3056.pdf",
          reportDate: "2026-08-21",
          series: "hay.ams_3056.idaho.alfalfa.premium.large_square",
        },
      ],
      failed: [],
      sources: ["AMS_2998 Dairy Market News weekly", "AMS_2872 National hog/pork summary", "AMS_3056 hay"],
    },
    dir,
  );
  process.env.TICKS_AMS_DIR = dir;
  const paidComp = paidTicksBody(loadTicks());
  const comps = paidComp.composites ?? [];
  assert.ok(comps.some((row) => row.id === "composite.pnw.alfalfa.ton" && row.price === 210 && row.sourceCount === 1));
  assert.ok(comps.some((row) => row.id === "composite.us.feeder_steer.cwt"));
  assert.ok(comps.some((row) => row.id === "composite.us.dairy.class_i.cwt" && row.price === 17.04));
  const hogCarcass = comps.find((row) => row.id === "composite.us.hogs.negotiated_carcass.cwt");
  assert.ok(hogCarcass);
  assert.equal(hogCarcass.sourceCount, 2);
  assert.equal(hogCarcass.price, 90.735);
} finally {
  for (const [k, v] of Object.entries(prevEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

const ethanolWeekly = parseAmsReportText(
  fx("ethanol-weekly-3616.txt"),
  report("3616"),
  "https://www.ams.usda.gov/mnreports/ams_3616.pdf",
);
assert.equal(parseReportDate(fx("ethanol-weekly-3616.txt")), "2026-10-02");
assert.equal(ethanolWeekly.length, 51, `AMS_3616 rows, got ${ethanolWeekly.length}`);
const ilEthanol = ethanolWeekly.find((row) => row.id === "inputs.ams_3616.national.ethanol.illinois.trade.fob_r");
assert.ok(ilEthanol, "Illinois FOB-R ethanol");
assert.equal(ilEthanol.price, 2.03);
assert.equal(ilEthanol.lo, 2.03);
assert.equal(ilEthanol.hi, 2.03);
assert.equal(ilEthanol.unit, "$/gal");
assert.equal(ilEthanol.group, "inputs");
assert.equal(ilEthanol.asOf, "2026-10-02");
assert.equal(ethanolWeekly.find((row) => row.id === "inputs.ams_3616.national.ethanol.illinois.trade.fob_t")?.price, 2.15);
assert.equal(ethanolWeekly.find((row) => row.id === "inputs.ams_3616.national.ethanol.iowa.trade.fob_r")?.price, 2.07);
assert.equal(
  ethanolWeekly.find((row) => row.id === "grain.ams_3616.national.distillers_corn_oil_feed_grade.illinois.ask.fob_t")?.price,
  67.67,
);
assert.equal(
  ethanolWeekly.find((row) => row.id === "grain.ams_3616.national.distillers_corn_oil_feed_grade.illinois.ask.fob_t")?.unit,
  "cents/lb",
);
assert.equal(
  ethanolWeekly.find((row) => row.id === "grain.ams_3616.national.distillers_grain_dried_10.illinois.ask.fob_t")?.price,
  202.5,
);
assert.equal(ethanolWeekly.filter((row) => row.group === "inputs").length, 10, "ethanol $/gal rows");
assert.ok(!ethanolWeekly.some((row) => row.price === 502.25 || row.price === 3.4026), "CBOT/NYMEX settlements stay off");
assert.ok(!ethanolWeekly.some((row) => /lethbridge|new_orleans|chicago_beyond/i.test(row.id)), "export point stays off");
assert.ok(ethanolWeekly.every((row) => row.source.includes("AMS_3616") && row.sourceUrl.endsWith("ams_3616.pdf") && row.asOf === "2026-10-02"));

const ethanolDaily = parseAmsReportText(
  fx("ethanol-daily-3617.txt"),
  report("3617"),
  "https://www.ams.usda.gov/mnreports/ams_3617.pdf",
);
assert.equal(parseReportDate(fx("ethanol-daily-3617.txt")), "2026-10-06");
assert.equal(ethanolDaily.length, 12, `AMS_3617 rows, got ${ethanolDaily.length}`);
const ilEthanolCorn = ethanolDaily.find((row) => row.id === "grain.ams_3617.national.us_2_yellow_corn.illinois.bid.dlvd_t");
assert.ok(ilEthanolCorn, "Illinois ethanol corn bid");
assert.equal(ilEthanolCorn.price, 4.7868);
assert.equal(ilEthanolCorn.lo, 4.6725);
assert.equal(ilEthanolCorn.hi, 4.8925);
assert.equal(ilEthanolCorn.unit, "$/bu");
assert.equal(ilEthanolCorn.group, "grain");
assert.equal(ilEthanolCorn.asOf, "2026-10-06");
assert.match(ilEthanolCorn.classGrade, /-30\.00Z to -8\.00Z/);
assert.equal(ethanolDaily.find((row) => row.id === "grain.ams_3617.national.us_2_yellow_corn.iowa_west.bid.dlvd_t")?.price, 4.7101);
assert.ok(!ethanolDaily.some((row) => row.price === 497.25 || row.price === 3.2462), "futures stay off the daily ethanol corn bids");
assert.ok(ethanolDaily.every((row) => row.source.includes("AMS_3617") && row.sourceUrl.endsWith("ams_3617.pdf")));

const intermountain = parseAmsReportText(
  fx("production-cost-3883.txt"),
  report("3883"),
  "https://www.ams.usda.gov/mnreports/ams_3883.pdf",
);
assert.equal(parseReportDate(fx("production-cost-3883.txt")), "2026-10-02");
assert.equal(intermountain.length, 7, `AMS_3883 rows, got ${intermountain.length}`);
const urea = intermountain.find((row) => row.id === "inputs.ams_3883.intermountain_west.synthetic.distributor.urea_46_0_0.ask.fob.ton");
assert.ok(urea, "urea");
assert.equal(urea.price, 888.75);
assert.equal(urea.unit, "$/ton");
assert.equal(urea.lo, 780);
assert.equal(urea.hi, 1000);
const diesel = intermountain.find((row) => row.id === "inputs.ams_3883.intermountain_west.fuel.fuel_distributor.no_2_diesel_farm.ask.dlvd.gal");
assert.ok(diesel, "diesel");
assert.equal(diesel.price, 5.75);
assert.equal(diesel.unit, "$/gal");
assert.equal(diesel.lo, 5.55);
assert.equal(diesel.hi, 5.83);
const map = intermountain.find((row) => row.commodity.includes("Phosphate 11-52-0"));
assert.ok(map, "wrapped MAP row");
assert.equal(map.price, 1196);
assert.ok(intermountain.every((row) => row.group === "inputs" && row.asOf === "2026-10-02" && row.source.includes("AMS_3883") && row.sourceUrl.endsWith("ams_3883.pdf")));

const scCost = parseAmsReportText(
  fx("production-cost-2789.txt"),
  report("2789"),
  "https://www.ams.usda.gov/mnreports/ams_2789.pdf",
);
assert.ok(scCost.length >= 6, `AMS_2789 rows, got ${scCost.length}`);
assert.ok(scCost.every((row) => row.group === "inputs" && row.source.includes("AMS_2789") && row.sourceUrl.endsWith("ams_2789.pdf")));
const scUrea = scCost.find((row) => /urea/i.test(row.id) || /urea/i.test(row.label) || /urea/i.test(row.commodity));
assert.ok(scUrea, "AMS_2789 urea row");
assert.equal(scUrea?.price, 581.67);
const scDap = scCost.find((row) => /dap/i.test(row.id) || /diammonium/i.test(row.label) || /dap/i.test(row.commodity));
assert.ok(scDap, "AMS_2789 DAP row");
assert.equal(scDap?.price, 918.33);
assert.equal(scDap?.lo, 700);
assert.equal(scDap?.hi, 1055);

assert.ok(!intermountain.some((row) => /interest|fsa/i.test(row.commodity)), "FSA interest link is not a tick");

const processorFeed = parseAmsReportText(
  fx("feed-3511.txt"),
  report("3511"),
  "https://www.ams.usda.gov/mnreports/ams_3511.pdf",
);
assert.equal(parseReportDate(fx("feed-3511.txt")), "2026-10-02");
assert.equal(processorFeed.length, 56, `AMS_3511 rows, got ${processorFeed.length}`);
assert.equal(
  processorFeed.find((row) => row.id === "grain.ams_3511.national.canola_meal_36.ca_san_joaquin_valley.ask.fob_t_r")?.price,
  352.5,
);
assert.equal(
  processorFeed.find((row) => row.id === "grain.ams_3511.national.corn_distillers_dried_grain_10.illinois.ask.fob_t")?.price,
  202.5,
);
const soyOil = processorFeed.find((row) => row.id === "grain.ams_3511.national.soybean_oil.illinois.ask.fob_t_r");
assert.ok(soyOil, "soybean oil");
assert.equal(soyOil.price, 69.72);
assert.equal(soyOil.unit, "cents/lb");
assert.equal(soyOil.lo, 66.47);
assert.equal(soyOil.hi, 72.97);
assert.ok(processorFeed.every((row) => row.group === "grain" && row.asOf === "2026-10-02" && row.source.includes("AMS_3511") && row.sourceUrl.endsWith("ams_3511.pdf")));
assert.ok(!processorFeed.some((row) => row.price === 195 && row.id.includes("canola_meal")), "year-ago canola stays off");

const nonGmo = parseAmsReportText(
  fx("nongmo-2920.txt"),
  report("2920"),
  "https://www.ams.usda.gov/mnreports/ams_2920.pdf",
);
assert.equal(parseReportDate(fx("nongmo-2920.txt")), "2026-10-02");
assert.equal(nonGmo.length, 5, `AMS_2920 rows, got ${nonGmo.length}`);
assert.equal(nonGmo.find((row) => row.id === "grain.ams_2920.national.us_2_yellow_corn_feed_grade.west.bid.dlvd_t")?.price, 4.7275);
assert.equal(nonGmo.find((row) => row.id === "grain.ams_2920.national.us_2_yellow_corn_food_grade.west.bid.dlvd_t")?.price, 5.4775);
assert.equal(nonGmo.find((row) => row.id === "grain.ams_2920.national.us_1_soybeans_food_grade.east.bid.dlvd_t")?.price, 15.5825);
const whiteCorn = nonGmo.find((row) => row.id === "grain.ams_2920.national.us_2_white_corn_food_grade.west.bid.dlvd_t");
assert.ok(whiteCorn, "white corn");
assert.equal(whiteCorn.price, 5.8275);
assert.equal(whiteCorn.unit, "$/bu");
assert.match(whiteCorn.classGrade, /70\.00Z to 100\.00Z/);
assert.ok(!nonGmo.some((row) => row.price === 497.75 || row.price === 1278.25), "CBOT settlements stay off");
assert.ok(nonGmo.every((row) => row.group === "grain" && row.asOf === "2026-10-02" && row.source.includes("AMS_2920") && row.sourceUrl.endsWith("ams_2920.pdf")));

const eggProducts = parseAmsReportText(
  fx("egg-products-2842.txt"),
  report("2842"),
  "https://www.ams.usda.gov/mnreports/ams_2842.pdf",
);
assert.equal(parseReportDate(fx("egg-products-2842.txt")), "2026-10-03");
assert.equal(eggProducts.length, 3, `AMS_2842 rows, got ${eggProducts.length}`);
const liquidWhole = eggProducts.find((row) => row.id === "dairy.ams_2842.liquid.caged.liquid_whole");
assert.ok(liquidWhole, "caged liquid whole");
assert.equal(liquidWhole.price, 10.57);
assert.equal(liquidWhole.lo, 8);
assert.equal(liquidWhole.hi, 12);
assert.equal(liquidWhole.unit, "cents/lb");
assert.equal(liquidWhole.group, "dairy");
assert.equal(liquidWhole.asOf, "2026-10-03");
assert.equal(eggProducts.find((row) => row.id === "dairy.ams_2842.liquid.caged.liquid_yolk")?.price, 64.29);
assert.equal(eggProducts.find((row) => row.id === "dairy.ams_2842.liquid.cage_free.liquid_whites")?.price, 15);
assert.ok(!eggProducts.some((row) => row.price === 12.71), "last-reported caged whites reprint is not a tick");
assert.ok(eggProducts.every((row) => row.source.includes("AMS_2842") && row.sourceUrl.endsWith("ams_2842.pdf")));
assert.equal(AMS_NATIONAL_REPORTS.find((r) => r.slug === "2842")?.group, "dairy");

const rice = parseAmsReportText(
  fx("rice-1655.txt"),
  report("1655"),
  "https://www.ams.usda.gov/mnreports/ams_1655.pdf",
);
assert.equal(parseReportDate(fx("rice-1655.txt")), "2026-10-06");
assert.equal(rice.length, 23, `AMS_1655 rows, got ${rice.length}`);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.long_white.texas")?.price, 34);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.long_white.texas")?.unit, "$/cwt");
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.long_white.arkansas")?.price, 34.5);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.medium_white.california")?.price, 37);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.medium_white.california")?.lo, 36);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.milled.medium_white.california")?.hi, 38);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.byproduct.bran.arkansas")?.price, 100);
assert.equal(rice.find((row) => row.id === "grain.ams_1655.byproduct.bran.arkansas")?.unit, "$/ton");
assert.equal(rice.find((row) => row.id === "grain.ams_1655.byproduct.hulls_whole.california")?.price, 7.5);
assert.ok(!rice.some((row) => row.id === "grain.ams_1655.milled.long_white.california"), "blank California long white stays off");
assert.ok(!rice.some((row) => row.price === 16.235 || row.price === 29), "CME rough rice and year-ago Arkansas long white stay off");
assert.ok(rice.every((row) => row.group === "grain" && row.asOf === "2026-10-06" && row.source.includes("AMS_1655") && row.sourceUrl.endsWith("ams_1655.pdf")));

const fatRowCount = ethanolWeekly.length + ethanolDaily.length + intermountain.length + processorFeed.length + nonGmo.length + eggProducts.length + rice.length;

const drop2829 = parseAmsReportText(fx("dropvalue-2829.txt"), report("2829"), "https://www.ams.usda.gov/mnreports/ams_2829.pdf");
assert.equal(drop2829.length, 36, `AMS_2829 rows, got ${drop2829.length}`);
assert.ok(drop2829.every((row) => row.group === "byproduct" && row.asOf === "2026-10-30" && row.source.includes("AMS_2829") && row.sourceUrl.endsWith("ams_2829.pdf")));
const steerHide = drop2829.find((row) => row.id === "byproduct.ams_2829.steer.steer-hides-branded-butt");
assert.ok(steerHide, "steer branded butt hide");
assert.equal(steerHide.yieldLb, 4.87);
assert.equal(steerHide.price, 24);
assert.equal(steerHide.change, undefined);
assert.equal(steerHide.valuePerCwtLive, 1.71);
const steerTallow = drop2829.find((row) => row.id === "byproduct.ams_2829.steer.tallow");
assert.ok(steerTallow, "footnote stripped from tallow");
assert.equal(steerTallow.price, 66.69);
assert.equal(steerTallow.yieldLb, 1.2);
assert.equal(steerTallow.valuePerCwtLive, 0.8);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.meat-and-bone-meal-50-protein")?.price, 382.88);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.meat-and-bone-meal-50-protein")?.valuePerCwtLive, 0.71);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.blood-meal-85-protein")?.price, 1446.67);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.blood-meal-85-protein")?.yieldLb, 0.6);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.blood-meal-85-protein")?.valuePerCwtLive, 0.43);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.tripe-scalded-bleached")?.change, 0.25);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.cattle-hides")?.price, 19.49);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.cattle-hides")?.yieldLb, 4.87);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.cattle-hides")?.valuePerCwtLive, 1.46);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.total")?.price, 14.69);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.total")?.unit, "$/cwt live");
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.total")?.price, 14.44);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.dressed")?.price, 23.32);
assert.match(drop2829.find((row) => row.id === "byproduct.ams_2829.steer.dressed")?.classGrade ?? "", /63\.0%/);
assert.equal(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.dressed")?.price, 22.96);
assert.match(drop2829.find((row) => row.id === "byproduct.ams_2829.cattle.dressed")?.classGrade ?? "", /62\.9%/);
assert.equal(drop2829.filter((row) => row.id === "byproduct.ams_2829.cattle.livers-selected-2-box").length, 1, "page-break repeat is one row");
const dropHand = parseAmsReportText(fx("dropvalue-2829-handcheck.txt"), report("2829"), "https://www.ams.usda.gov/mnreports/ams_2829.pdf");
assert.equal(dropHand.find((row) => row.id.endsWith(".steer.tallow"))?.change, -0.66);
assert.equal(dropHand.find((row) => row.id.endsWith(".steer.tallow"))?.valuePerCwtLive, 0.8);
assert.equal(dropHand.find((row) => row.id.endsWith(".meat-and-bone-meal-50-protein"))?.change, -80.45);
assert.equal(dropHand.find((row) => row.id.endsWith(".blood-meal-85-protein"))?.change, -52.33);
assert.equal(dropHand.find((row) => row.id.endsWith(".blood-meal-85-protein"))?.price, 1446.67);
assert.equal(dropHand.find((row) => row.id === "byproduct.ams_2829.steer.total")?.price, 14.69);
assert.equal(dropHand.find((row) => row.id === "byproduct.ams_2829.cattle.total")?.price, 14.44);
assert.equal(dropHand.find((row) => row.id === "byproduct.ams_2829.steer.dressed")?.price, 23.32);
assert.equal(dropHand.find((row) => row.id === "byproduct.ams_2829.cattle.dressed")?.price, 22.96);
assert.equal(dropHand[0]?.asOf, "2026-10-29");

const drop2834 = parseAmsReportText(fx("dropvalue-2834.txt"), report("2834"), "https://www.ams.usda.gov/mnreports/ams_2834.pdf");
assert.equal(drop2834.length, 17, `AMS_2834 rows, got ${drop2834.length}`);
assert.equal(drop2834.find((row) => row.id === "byproduct.ams_2834.cow.total")?.price, 16);
assert.equal(drop2834.find((row) => row.id === "byproduct.ams_2834.cow.dressed")?.price, 34.04);
assert.equal(drop2834.find((row) => row.id === "byproduct.ams_2834.cow.meat-and-bone-meal-50-protein")?.change, -80.45);
assert.equal(drop2834.find((row) => row.id === "byproduct.ams_2834.cow.cow-hides-branded")?.price, 4.88);
assert.ok(drop2834.every((row) => row.group === "byproduct" && row.asOf === "2026-10-30" && row.source.includes("AMS_2834")));

const drop2835 = parseAmsReportText(fx("dropvalue-2835.txt"), report("2835"), "https://www.ams.usda.gov/mnreports/ams_2835.pdf");
assert.equal(drop2835.length, 19, `AMS_2835 rows, got ${drop2835.length}`);
assert.equal(drop2835.find((row) => row.id === "byproduct.ams_2835.hog.total")?.price, 5.01);
assert.equal(drop2835.find((row) => row.id === "byproduct.ams_2835.hog.dressed")?.price, 6.77);
assert.equal(drop2835.find((row) => row.id === "byproduct.ams_2835.hog.choice-white-grease")?.change, -0.25);
assert.equal(drop2835.find((row) => row.id === "byproduct.ams_2835.hog.choice-white-grease")?.price, 49.75);
assert.ok(drop2835.every((row) => row.group === "byproduct" && row.asOf === "2026-10-30" && row.source.includes("AMS_2835")));
assert.equal(parseAmsReportText("not a drop value report\n", report("2829"), "https://www.ams.usda.gov/mnreports/ams_2829.pdf").length, 0);

const variety = parseAmsReportText(fx("variety-2838.txt"), report("2838"), "https://www.ams.usda.gov/mnreports/ams_2838.pdf");
assert.equal(variety.length, 20, `AMS_2838 rows, got ${variety.length}`);
assert.ok(variety.every((row) => row.group === "byproduct" && row.asOf === "2026-10-23" && row.unit === "$/cwt" && row.source.includes("AMS_2838")));
const beefLips = variety.find((row) => row.id === "byproduct.ams_2838.beef.steers-heifers.lips.unscalded.export");
assert.ok(beefLips, "steer/heifer export lips keep their class");
assert.equal(beefLips.price, 430);
assert.equal(beefLips.loads, 1);
const beefLivers = variety.find((row) => row.id === "byproduct.ams_2838.beef.steers-heifers.livers.selected-2-box.domestic");
assert.ok(beefLivers, "steer/heifer selected livers");
assert.equal(beefLivers.price, 85);
const cowKidneys = variety.find((row) => row.id === "byproduct.ams_2838.beef.cows.kidneys.std.export");
assert.ok(cowKidneys, "cow export kidneys");
assert.equal(cowKidneys.price, 51.33);
assert.equal(cowKidneys.lo, 51);
assert.equal(cowKidneys.hi, 52);
assert.equal(variety.find((row) => row.id === "byproduct.ams_2838.beef.cows.cheek-meat.trimmed.domestic")?.price, 394.49);
assert.equal(variety.find((row) => row.id === "byproduct.ams_2838.beef.cows.tripe.honeycomb-bleached.domestic")?.price, 596.97);
const porkLine = parseAmsReportText(
  "Mon Oct 26, 2026\nReport for 10-19-26 thru 10-23-26 - Final\nPORK Variety Meats (F.O.B. Frozen - $ Per CWT)\nBarrows & Gilts\nLivers                                   selected          2.00     40.00 - 42.00     41.00\n",
  report("2838"),
  "https://www.ams.usda.gov/mnreports/ams_2838.pdf",
);
assert.equal(porkLine.length, 1);
assert.equal(porkLine[0]?.id, "byproduct.ams_2838.pork.barrows-gilts.livers.selected.domestic");
assert.equal(porkLine[0]?.price, 41);
assert.throws(
  () =>
    parseAmsReportText(
      "Mon Oct 26, 2026\nReport for 10-19-26 thru 10-23-26 - Final\nBEEF Variety Meats (F.O.B. Frozen - $ Per CWT)\nCows\nLips                                   unscalded          1.00                430.00              430.00\nLips                                   unscalded          1.00                430.00              430.00\n",
      report("2838"),
      "https://www.ams.usda.gov/mnreports/ams_2838.pdf",
    ),
  /duplicate by-product id/,
);

const hides = parseAmsReportText(fx("hides-3641.txt"), report("3641"), "https://www.ams.usda.gov/mnreports/ams_3641.pdf");
assert.equal(hides.length, 7, `AMS_3641 rows, got ${hides.length}`);
assert.ok(hides.every((row) => row.group === "byproduct" && row.unit === "$/hide" && row.asOf === "2026-10-23" && row.source.includes("AMS_3641")));
const buttHide = hides.find((row) => row.id === "byproduct.ams_3641.hides.steers.branded-butt.64-66-lbs.domestic");
assert.ok(buttHide, "weekly steer branded butt hide");
assert.equal(buttHide.price, 24);
assert.equal(buttHide.loads, 2);
assert.equal(buttHide.note, "F.O.B.");
assert.equal(hides.find((row) => row.id === "byproduct.ams_3641.hides.cows.branded-northern.50-52-lbs.domestic")?.price, 2);
assert.equal(hides.find((row) => row.id === "byproduct.ams_3641.hides.cows.dairy-southwest.50-52-lbs.domestic")?.price, 7.75);
assert.equal(AMS_NATIONAL_REPORTS.find((row) => row.slug === "2829")?.group, "byproduct");
assert.equal(AMS_NATIONAL_REPORTS.find((row) => row.slug === "3641")?.group, "byproduct");

const stocker = parseMdaStocker(fx("mda-stocker.html"));
assert.equal(stocker.length, 2);
const stockerSteer = stocker.find((row) => row.id === "cattle.mda_mo.stocker_formula.steer.400-649lb");
const stockerHeifer = stocker.find((row) => row.id === "cattle.mda_mo.stocker_formula.heifer.400-649lb");
assert.ok(stockerSteer && stockerHeifer);
assert.equal(stockerSteer.head, 5061);
assert.equal(stockerSteer.avgWt, 548.1);
assert.equal(stockerSteer.price, 419.46);
assert.equal(stockerSteer.change, 1.1);
assert.match(stockerSteer.classGrade, /548\.10 lb, 1\.10 higher/);
assert.equal(stockerHeifer.head, 4361);
assert.equal(stockerHeifer.avgWt, 536.35);
assert.equal(stockerHeifer.price, 376.98);
assert.equal(stockerHeifer.change, -0.21);
assert.match(stockerHeifer.classGrade, /536\.35 lb, 0\.21 lower/);
assert.equal(stockerSteer.asOf, "2026-10-30");
assert.equal(stockerSteer.group, "cattle");
assert.equal(stockerSteer.unit, "$/cwt");
assert.equal(stockerSteer.sourceUrl, MDA_STOCKER_URL);
assert.ok(stocker.every((row) => row.source.includes(MO_DATA_POLICY_DISCLAIMER) && row.source.includes("Missouri Stocker Formula")));
const unchanged = parseMdaStocker(fx("mda-stocker-unchanged.html"));
assert.equal(unchanged.find((row) => row.id.endsWith(".steer.400-649lb"))?.head, 4046);
assert.equal(unchanged.find((row) => row.id.endsWith(".heifer.400-649lb"))?.head, 3554);
assert.equal(unchanged.find((row) => row.id.endsWith(".steer.400-649lb"))?.avgWt, 406.58);
assert.equal(unchanged.find((row) => row.id.endsWith(".heifer.400-649lb"))?.avgWt, 368.51);
assert.equal(unchanged.find((row) => row.id.endsWith(".steer.400-649lb"))?.change, 0);
assert.equal(unchanged.find((row) => row.id.endsWith(".heifer.400-649lb"))?.change, -0.4);
assert.equal(unchanged[0]?.asOf, "2026-10-26");
assert.match(unchanged[0]?.classGrade ?? "", /unchanged/);
const sepDot = parseMdaStocker(fx("mda-stocker-sep-dot.html"));
assert.equal(sepDot[0]?.asOf, "2026-09-22");
assert.equal(sepDot.find((row) => row.id.endsWith(".steer.400-649lb"))?.price, 390.5);
assert.equal(sepDot.find((row) => row.id.endsWith(".heifer.400-649lb"))?.change, -1.25);
const septComma = parseMdaStocker(fx("mda-stocker-sept-comma.html"));
assert.equal(septComma[0]?.asOf, "2026-09-18");
assert.equal(septComma.find((row) => row.id.endsWith(".steer.400-649lb"))?.head, 5061);
assert.equal(septComma.find((row) => row.id.endsWith(".steer.400-649lb"))?.price, 419.46);
assert.throws(() => parseMdaStocker(fx("mda-stocker-drift.html")), /stocker: layout miss/);

const mdaSlaughterRows = parseMdaSlaughter(fx("mda-slaughter.html"));
assert.equal(mdaSlaughterRows.length, 2, "live No Sales is not a row");
assert.ok(!mdaSlaughterRows.some((row) => row.id.endsWith(".live")));
const flat = mdaSlaughterRows.find((row) => row.id === "cattle.mda_mo.direct_slaughter.dressed_flat");
const grid = mdaSlaughterRows.find((row) => row.id === "cattle.mda_mo.direct_slaughter.dressed_grid");
assert.ok(flat && grid);
assert.equal(flat.price, 352);
assert.equal(flat.loads, 3);
assert.equal(flat.receipts, 200);
assert.equal(grid.price, 355);
assert.equal(grid.loads, 2);
assert.equal(flat.asOf, "2026-10-30");
assert.equal(flat.sourceUrl, MDA_SLAUGHTER_URL);
assert.ok(mdaSlaughterRows.every((row) => row.source.includes(MO_DATA_POLICY_DISCLAIMER)));
assert.ok(!mdaSlaughterRows.some((row) => row.price === 14.69 || row.price === 367.28 || row.price === 223 || row.price === 226), "narrative prices stay off");
assert.throws(() => parseMdaSlaughter(fx("mda-slaughter-drift.html")), /slaughter: layout miss/);

const slaughter3658 = parseAmsReportText(
  fx("actual-slaughter-3658.txt"),
  report("3658"),
  "https://www.ams.usda.gov/mnreports/ams_3658.pdf",
);
assert.equal(report("3658").group, "livestock");
assert.equal(report("3658").title, "Actual Slaughter Under Federal Inspection");
assert.ok(slaughter3658.length > 40, `expected the weekly actual-slaughter tables, got ${slaughter3658.length}`);
assert.ok(slaughter3658.every((row) => row.group === "livestock" && row.id.startsWith("livestock.ams_3658.")));
assert.ok(slaughter3658.every((row) => row.source.includes("AMS_3658") && row.sourceUrl.endsWith("/ams_3658.pdf")));
assert.ok(slaughter3658.every((row) => row.price !== 0), "a withheld dash is not a zero");
const fi = (id: string) => slaughter3658.find((row) => row.id === id);
const fiCattle = fi("livestock.ams_3658.head.cattle.week");
const fiMonday = fi("livestock.ams_3658.head.cattle.monday");
const fiCalves = fi("livestock.ams_3658.head.calves.week");
const fiHogs = fi("livestock.ams_3658.head.hogs.week");
const fiSheep = fi("livestock.ams_3658.head.sheep.week");
const fiGoats = fi("livestock.ams_3658.head.goats.week");
const fiBison = fi("livestock.ams_3658.head.bison.week");
const fiMeat = fi("livestock.ams_3658.meat_million_lb.total");
assert.ok(fiCattle && fiMonday && fiCalves && fiHogs && fiSheep && fiGoats && fiBison && fiMeat);
assert.equal(fiCattle.asOf, "2026-10-31");
assert.equal(fiCattle.price, 546558);
assert.equal(fiCattle.head, 546558);
assert.equal(fiCattle.unit, "head");
assert.match(fiCattle.classGrade, /2026-10-25 through 2026-10-31, Final/);
assert.equal(fiMonday.asOf, "2026-10-26");
assert.equal(fiMonday.price, 105636);
assert.equal(fiCalves.price, 1716);
assert.equal(fiHogs.price, 2610866);
assert.equal(fiSheep.price, 36173);
assert.equal(fiGoats.price, 11131);
assert.equal(fiBison.price, 853);
assert.match(fiBison.classGrade, /not a required inspection/);
assert.equal(fiMeat.price, 1062.6);
assert.equal(fiMeat.unit, "million lb");
assert.equal(fi("livestock.ams_3658.meat_million_lb.beef.cattle")?.price, 491.8);
assert.equal(fi("livestock.ams_3658.meat_million_lb.pork.hogs")?.price, 568.3);
assert.equal(fi("livestock.ams_3658.meat_million_lb.lamb.sheep")?.price, 2.1);
assert.equal(fi("livestock.ams_3658.meat_million_lb.veal.calves")?.price, 0.4);
assert.equal(fi("livestock.ams_3658.live_lb.beef.cattle")?.price, 1474);
assert.equal(fi("livestock.ams_3658.dressed_lb.beef.steers")?.price, 995);
assert.equal(fi("livestock.ams_3658.head.cattle.steers.week")?.price, 276662);
assert.equal(fi("livestock.ams_3658.pct.cattle.steers.week")?.price, 50.6);
assert.equal(fi("livestock.ams_3658.pct.cattle.steer_heifer.monday")?.price, 82.8);
assert.equal(fi("livestock.ams_3658.head.cattle.dairy_cows.week")?.price, 51880);
assert.equal(fi("livestock.ams_3658.thousand_head.cattle.r7.total")?.price, 253.9);
assert.equal(fi("livestock.ams_3658.thousand_head.cattle.r7.steers")?.price, 145.4);
assert.equal(fi("livestock.ams_3658.thousand_head.hogs.us.total")?.price, 2610.9);
assert.equal(fi("livestock.ams_3658.thousand_head.sheep.r10.total")?.price, 1.2);
assert.equal(fi("livestock.ams_3658.head.bison.monday"), undefined, "Monday bison is withheld");
assert.equal(fi("livestock.ams_3658.head.calves.saturday"), undefined, "Saturday calves are withheld");
assert.equal(fi("livestock.ams_3658.thousand_head.cattle.r1.bulls"), undefined, "Region 1 bulls are withheld");
assert.equal(fi("livestock.ams_3658.thousand_head.cattle.us.total")?.unit, "thousand head");
assert.ok(!slaughter3658.some((row) => /546,558|105,636|1,062\.6/.test(`${row.label} ${row.classGrade} ${row.id}`)));
assert.equal(parseAmsReportText("no week header", report("3658"), "https://www.ams.usda.gov/mnreports/ams_3658.pdf").length, 0);
const fiCatalog = publicTicksCatalog(slaughter3658);
assert.equal(fiCatalog.tickCount, slaughter3658.length);
assert.equal(fiCatalog.sourceCount, 1);
assert.equal(fiCatalog.sources[0]?.latestAsOf, "2026-10-31");
assert.match(fiCatalog.sources[0]?.name ?? "", /AMS_3658/);
assert.equal(fiCatalog.sources[0]?.group, "livestock");
const fiCatalogBlob = JSON.stringify(fiCatalog);
assert.ok(!fiCatalogBlob.includes("546558"));
assert.ok(!fiCatalogBlob.includes("1062.6"));
assert.ok(!fiCatalogBlob.includes("sourceUrl"));
assert.ok(!fiCatalogBlob.includes("mnreports"));
assert.equal(freeTickSearchMatches(fiCattle, "Actual Slaughter"), true);
assert.equal(freeTickSearchMatches(fiCattle, "AMS_3658"), true);
assert.equal(freeTickSearchMatches(fiCattle, "546558"), false);
assert.equal(freeTickSearchMatches(fiCattle, "105636"), false);
assert.equal(freeTickSearchMatches(fiMonday, "105,636"), false);
assert.equal(freeTickSearchMatches(fiCattle, "https://www.ams.usda.gov/mnreports/ams_3658.pdf"), false);
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "ams_3208_estimated_slaughter"));
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "nass-monthly-livestock-slaughter"));
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "sj_ls711_stale"));
assert.ok(SKIPPED_SOURCES.some((row) => row.id === "viewreport_3658"));

const addedRows = [...drop2829, ...drop2834, ...drop2835, ...variety, ...hides, ...stocker, ...mdaSlaughterRows];
const addedCatalog = publicTicksCatalog(addedRows);
assert.equal(addedCatalog.tickCount, addedRows.length);
assert.equal(addedCatalog.sourceCount, 7);
assert.equal(addedCatalog.tickCount, 103);
const catalogBlob = JSON.stringify(addedCatalog);
assert.ok(!catalogBlob.includes("419.46"));
assert.ok(!catalogBlob.includes("14.69"));
assert.ok(!catalogBlob.includes("agmarketnews.mo.gov"));
assert.ok(!catalogBlob.includes("sourceUrl"));
assert.ok(catalogBlob.includes("Missouri Stocker Formula"));
assert.equal(freeTickSearchMatches(stockerSteer, "Missouri Stocker Formula"), true);
assert.equal(freeTickSearchMatches(stockerSteer, "State of Missouri"), true);
assert.equal(freeTickSearchMatches(stockerSteer, "419.46"), false);
assert.equal(freeTickSearchMatches(stockerSteer, "agmarketnews.mo.gov"), false);
assert.equal(freeTickSearchMatches(stockerSteer, MDA_STOCKER_URL), false);
assert.equal(freeTickSearchMatches(steerHide, "24"), false);
assert.equal(freeTickSearchMatches(steerHide, "Steer Hides, Branded (Butt)"), true);
const sampleBlob = JSON.stringify(SAMPLE_TABLE_SKU);
assert.ok(!sampleBlob.includes("419.46") && !sampleBlob.includes("14.69") && !sampleBlob.includes("agmarketnews.mo.gov"));
assert.ok(TICKS_402_DESCRIPTION.includes("$0.05 = entire current table."));

// Serving lineage: README / SHOP-INDEX / openapi.json are not the shop copy here.
// The 402, openapi and llms copy are generated from shop-sample constants.
assert.ok(TICKS_402_DESCRIPTION.length <= 500, `402 description ${TICKS_402_DESCRIPTION.length} chars`);
assert.ok(MO_TICKS_ATTRIBUTION.includes(MO_DATA_POLICY_DISCLAIMER));
for (const needle of FAT_NEEDLES) {
  assert.ok(TICKS_COMMODITY_SET.includes(needle), `commodity set names ${needle}`);
  assert.ok(TICKS_402_DESCRIPTION.includes(needle), `402 description names ${needle}`);
}

console.log("ticks-ams parse+merge tests ok");
console.log(
  JSON.stringify({
    hayCalifornia: hayCa.length,
    hayTexas: hayTx.length,
    hayColorado: hayCo.length,
    cattleTexas: cattle.length,
    cattleSoutheast: cattleSe.length,
    grainPortland: grain.length,
    grainIllinois: grainIl.length,
    grainKansas: grainKs.length,
    woolNational: wool.length,
    hayArthurAuction: hayAuction.length,
    cattleMontanaAuction: cattleAuction.length,
    dairyWeekly: dairyWeekly.length,
    dairyNdpsr: ndpsr.length,
    dairyRetailAds: retail.length,
    dairyNdmWest: ndmWest.length,
    dairyWheyCentral: wheyCentral.length,
    dairyCasein: casein.length,
    dairyLactose: lactose.length,
    dairyDry: dairyDry.length,
    dairyFluidWest: dairyFluid.length,
    dairyOrganicAds: dairyOrg.length,
    shellEggs2843: eggs.length,
    coldStorage1095: cold.length,
    weeklyChicken3646: chicken.length,
    weeklyTurkey3647: turkey.length,
    groceryChicken2756: chickenAds.length,
    groceryEggs2757: eggAds.length,
    groceryTurkey2867: turkeyAds.length,
    groceryPork2868: porkAds.length,
    groceryBeef3228: beefAds.length,
    groceryLamb3229: lambAds.length,
    groceryLamb3229Week: lambWeek.length,
    groceryVeal3796: vealAds.length,
    groceryVeal3796Week: vealWeek.length,
    groceryGoat3797: goatAds.length,
    directSheep2907: directSheep.length,
    billingsSheepGoat1772: sheepAuction.length,
    groceryProduce3324: produceAds.length,
    weeklyCotton3024: cotton.length,
    agEnergy2805: agEnergy.length,
    grassFed2811: grass.length,
    hogsSummary: hogs.length,
    feederPigs: feederPigs.length,
    dairySteers1907: dairySteers.length,
    organicGrain: orgGrain.length,
    nyTerminalFruit: nyFruit.length,
    hayCaliforniaOrganic: hayCa.filter((row) => row.id.includes("organic")).length,
    mergedTickCount: merged.ticks.length,
    keptTwinFalls: true,
    torrington2101: torrington.length,
    illinoisWeekly2041: illinoisWeekly.length,
    indianaWeekly1976: indianaWeekly.length,
    pennsylvaniaWeekly1919: pennsylvaniaWeekly.length,
    arkansas2056: arkansas.length,
    feed3510: byproduct.length,
    feed3512: millfeed.length,
    ethanolWeekly3616: ethanolWeekly.length,
    ethanolDaily3617: ethanolDaily.length,
    productionCost3883: intermountain.length,
    processorFeed3511: processorFeed.length,
    nonGmo2920: nonGmo.length,
    eggProducts2842: eggProducts.length,
    rice1655: rice.length,
    fatRowCount,
    treasureValleyBeef: tvBeef.length,
    treasureValleyDairy: tvDairy.length,
    treasureValleyFeeder: tvFeeder.length,
    treasureValleySaturday: tvSat.length,
    dropValue2829: drop2829.length,
    dropValue2834: drop2834.length,
    dropValue2835: drop2835.length,
    variety2838: variety.length,
    hides3641: hides.length,
    mdaStocker: stocker.length,
    mdaSlaughter: mdaSlaughterRows.length,
    actualSlaughter3658: slaughter3658.length,
    addedTickCount: addedCatalog.tickCount,
    addedSourceCount: addedCatalog.sourceCount,
  }),
);
