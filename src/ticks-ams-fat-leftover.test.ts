import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { AMS_NATIONAL_REPORTS, parseAmsReportText } from "./ticks-ams.js";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = here.endsWith("/build") || here.endsWith("\\build") || here.endsWith("/src") || here.endsWith("\\src")
  ? dirname(here)
  : here;

function fx(name: string): string {
  return readFileSync(join(repoRoot, "src/fixtures/ticks-ams", name), "utf-8");
}

function report(slug: string) {
  const found = AMS_NATIONAL_REPORTS.find((r) => r.slug === slug);
  assert.ok(found, slug);
  return found!;
}

const tnDtc = parseAmsReportText(
  fx("tn-dtc-beef-3927.txt"),
  report("3927"),
  "https://www.ams.usda.gov/mnreports/ams_3927.pdf",
);
assert.equal(tnDtc.length, 80, `AMS_3927 rows, got ${tnDtc.length}`);
assert.ok(tnDtc.every((row) => row.group === "cattle" && row.asOf === "2026-11-20" && row.source.includes("AMS_3927")));
const tnFilet = tnDtc.find((row) => /filet-mignon/i.test(row.id) && row.id.includes("conventional"));
assert.equal(tnFilet?.price, 26.94);
assert.equal(tnFilet?.lo, 22);
assert.equal(tnFilet?.hi, 32);
assert.equal(tnFilet?.unit, "$/lb");
const wholeEach = tnDtc.find((row) => row.id.includes("conventional") && /carcass-pricing.*whole/i.test(row.id) && row.unit === "$/each");
assert.equal(wholeEach?.price, 3769.71);
assert.equal(wholeEach?.lo, 3000);
assert.equal(wholeEach?.hi, 4795);
const gfRibeye = tnDtc.find((row) => row.id.includes("grass-fed") && /ribeye-steak-bone-in/i.test(row.id));
assert.equal(gfRibeye?.price, 32.23);
assert.ok(!tnDtc.some((row) => /eye-of-round-steak/i.test(row.id) && !/roast/i.test(row.id)), "unpriced Eye of Round Steak is not a tick");

const paDairy = parseAmsReportText(
  fx("organic-dairy-pn-da001.txt"),
  report("3800"),
  "https://www.ams.usda.gov/mnreports/pn_da001.pdf",
);
assert.ok(paDairy.length >= 9, `PN_DA001 rows, got ${paDairy.length}`);
assert.ok(paDairy.every((row) => row.group === "dairy" && row.asOf === "2026-11-13" && row.source.includes("AMS_3800") && row.source.includes("Center for Dairy Excellence")));
const paAug = paDairy.find((row) => row.id === "dairy.ams_3800.pennsylvania.2026-08.fluid_pay_wavg");
assert.equal(paAug?.price, 40.18);
assert.equal(paAug?.lo, 33.95);
assert.equal(paAug?.hi, 49.57);
const paJul = paDairy.find((row) => row.id === "dairy.ams_3800.pennsylvania.2026-07.fluid_pay_wavg");
assert.equal(paJul?.price, 41.62);
const paBf = paDairy.find((row) => row.id === "dairy.ams_3800.pennsylvania.2026-08.butterfat_pct");
assert.equal(paBf?.price, 3.98);

const vtDairy = parseAmsReportText(
  fx("organic-dairy-vt-da001.txt"),
  report("3727"),
  "https://www.ams.usda.gov/mnreports/vt_da001.pdf",
);
assert.ok(vtDairy.length >= 9, `VT_DA001 rows, got ${vtDairy.length}`);
assert.ok(vtDairy.every((row) => row.group === "dairy" && row.asOf === "2026-11-13" && row.source.includes("AMS_3727") && row.source.includes("VAAFM")));
const vtAug = vtDairy.find((row) => row.id === "dairy.ams_3727.vermont.2026-08.fluid_pay_wavg");
assert.equal(vtAug?.price, 37.88);
assert.equal(vtAug?.lo, 32.5);
assert.equal(vtAug?.hi, 39.94);
assert.equal(vtDairy.find((row) => row.id === "dairy.ams_3727.vermont.2026-08.daily_lb_per_cow")?.price, 51);

const pot = parseAmsReportText(
  fx("potato-onion-fvdidnop.txt"),
  report("fvdidnop"),
  "https://www.ams.usda.gov/mnreports/fvdidnop.pdf",
);
assert.equal(pot.length, 88, `FVDIDNOP rows, got ${pot.length}`);
assert.ok(pot.every((row) => row.group === "produce" && row.asOf === "2026-11-27" && row.source.includes("AMS_fvdidnop")));
assert.ok(pot.some((row) => /potato/i.test(row.id) && /idaho/i.test(row.market + row.id)));
assert.ok(pot.some((row) => /onion/i.test(row.id)));

assert.deepEqual(parseAmsReportText("", report("3927"), "https://www.ams.usda.gov/mnreports/ams_3927.pdf"), []);
assert.deepEqual(parseAmsReportText("junk", report("3800"), "https://www.ams.usda.gov/mnreports/pn_da001.pdf"), []);
assert.deepEqual(parseAmsReportText("junk", report("fvdidnop"), "https://www.ams.usda.gov/mnreports/fvdidnop.pdf"), []);
