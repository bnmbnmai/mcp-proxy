/**
 * Parse fixtures for the five wired Inkling doors, the DOJ /reports/ skip,
 * and the Treasury Non-508 placeholder filter.
 */

import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseIndex as parseDhs } from "./collects/dhs-oig-reports.js";
import { parseIndex as parseDot } from "./collects/dot-oig-reports.js";
import { parseIndex as parseDoj } from "./collects/doj-oig-reports.js";
import { parseIndex as parseTreasury } from "./collects/treasury-oig-reports.js";
import { parseIndex as parseNtsb } from "./collects/ntsb-orders.js";
import { parseIndex as parseDoi } from "./collects/doi-oig-reports.js";
import { parseIndex as parseDol } from "./collects/dol-oig-reports.js";
import { parseIndex as parseDoe } from "./collects/doe-oha-psh.js";
import { parseIndex as parseOsc } from "./collects/osc-disclosures.js";
import { parseIndex as parseJtsb } from "./collects/jtsb-reports.js";
import { parseIndex as parseUsda } from "./collects/usda-oig-reports.js";
import { parseIndex as parseNsia } from "./collects/nsia-reports.js";
import { parseIndex as parseTaic } from "./collects/taic-reports.js";
import { isDojReportPath } from "./doj-oig-reports.js";
import { collectTreasuryOigReports, isTreasuryNon508Placeholder, TREASURY_PLACEHOLDER_BYTES } from "./treasury-oig-reports.js";
import type { Listing } from "./collects/collect-kit.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures/inkling-collects");

type Oracle = { count: number; rows: { id: string; title?: string; date?: string | null; pdfUrl?: string | null; pageUrl?: string | null }[] };

function fixture(door: string, file: string): string {
  return readFileSync(join(root, door, file), "utf-8");
}

function expectRows(door: string): Oracle {
  return JSON.parse(fixture(door, "expected.json")) as Oracle;
}

function assertParse(door: string, file: string, parse: (body: string) => Listing[]): void {
  const want = expectRows(door);
  const got = parse(fixture(door, file));
  assert.equal(got.length, want.count, `${door} fixture count`);
  const sample = want.rows[0];
  const row = got.find((item) => item.id === sample.id);
  assert.ok(row, `${door} keeps ${sample.id}`);
  assert.equal(row?.title, sample.title);
  assert.equal(row?.date, sample.date ?? null);
  assert.equal(row?.pdfUrl, sample.pdfUrl ?? null);
  assert.equal(row?.pageUrl, sample.pageUrl ?? null);
  assert.deepEqual(parse(""), []);
}

async function main(): Promise<void> {
  assertParse("dhs-oig-reports", "index.html", parseDhs);
  assertParse("dot-oig-reports", "index.html", parseDot);
  assertParse("doj-oig-reports", "index.html", parseDoj);
  assertParse("treasury-oig-reports", "index.html", parseTreasury);
  assertParse("ntsb-orders", "index.json", parseNtsb);
  assertParse("doi-oig-reports", "index.html", parseDoi);
  assertParse("dol-oig-reports", "index.html", parseDol);
  assertParse("doe-oha-psh", "index.html", parseDoe);
  assertParse("osc-disclosures", "index.html", parseOsc);
  assertParse("jtsb-reports", "index.html", parseJtsb);
  assertParse("usda-oig-reports", "index.html", parseUsda);
  assertParse("nsia-reports", "index.html", parseNsia);
  assertParse("taic-reports", "index.html", parseTaic);

  const doj = parseDoj(fixture("doj-oig-reports", "index.html"));
  assert.ok(doj.every((row) => isDojReportPath(row.pageUrl)), "DOJ rows stay on /reports/<slug>");
  assert.equal(doj.some((row) => /semiannual/i.test(row.id) || /semiannual/i.test(row.pageUrl || "")), false);
  assert.equal(isDojReportPath("https://oig.justice.gov/reports/audit-federal-prison-industries-inc-annual-financial-statements-fiscal-year-2026"), true);
  assert.equal(isDojReportPath("https://oig.justice.gov/semiannual-report-congress-april-1-2026-september-30-2026"), false, "DOJ skip: semiannual report is not a report card");

  const treasury = parseTreasury(fixture("treasury-oig-reports", "index.html"));
  const placeholders = treasury.filter((row) => isTreasuryNon508Placeholder(row.pdfUrl));
  assert.equal(placeholders.length, 1);
  assert.equal(placeholders[0]?.id, "oig-27-028");
  assert.equal(isTreasuryNon508Placeholder(placeholders[0]?.pdfUrl, TREASURY_PLACEHOLDER_BYTES), true, "~16 KB Non-508 Page.pdf is a placeholder");
  assert.equal(isTreasuryNon508Placeholder(placeholders[0]?.pdfUrl, TREASURY_PLACEHOLDER_BYTES - 512), true);
  assert.equal(isTreasuryNon508Placeholder("https://oig.treasury.gov/sites/default/files/100/OIG-27-031%20locked.pdf", TREASURY_PLACEHOLDER_BYTES), false);
  assert.equal(isTreasuryNon508Placeholder(placeholders[0]?.pdfUrl, 200 * 1024), false, "a much larger file with that basename is not the known placeholder");

  const htmlDir = mkdtempSync(join(tmpdir(), "treasury-placeholder-"));
  const body = "A".repeat(900);
  writeFileSync(join(htmlDir, "index.html"), `<table>
<tr><td class="field-agency">FRB</td><td><a href="/sites/default/files/100/OIG-27-031 locked.pdf">OIG-27-031 FINANCIAL MANAGEMENT: Audit of gold reserves</a></td><td><time datetime="2026-11-20">November 20, 2026</time></td></tr>
<tr><td class="field-agency">DO</td><td><a href="/sites/default/files/100/Non-508 Page.pdf">OIG-27-028 FINANCIAL MANAGEMENT: Audit of the placeholder</a></td><td><time datetime="2026-11-19">November 19, 2026</time></td></tr>
</table>`);
  writeFileSync(join(htmlDir, "oig-27-031.txt"), `Treasury OIG audit text ${body}`);
  writeFileSync(join(htmlDir, "oig-27-028.txt"), `Non-508 Page placeholder text that must not be cached. ${body}`);
  const cache = mkdtempSync(join(tmpdir(), "treasury-cache-"));
  const prev = process.env.TREASURY_OIG_REPORTS_DIR;
  process.env.TREASURY_OIG_REPORTS_DIR = cache;
  try {
    const snap = await collectTreasuryOigReports({ htmlDir, limit: 8 });
    assert.ok(snap.cards.some((card) => card.id === "oig-27-031"));
    assert.equal(snap.cards.some((card) => card.id === "oig-27-028"), false, "placeholder link is not cached");
    assert.equal(JSON.stringify(snap).includes("Non-508"), false);
    assert.equal(snap.fetchedPdfs, 0, "fixture collect does not download the placeholder");
  } finally {
    if (prev === undefined) delete process.env.TREASURY_OIG_REPORTS_DIR;
    else process.env.TREASURY_OIG_REPORTS_DIR = prev;
  }

  console.log("inkling doors parser tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
