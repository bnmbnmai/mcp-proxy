import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { decorateExtractedBodyManifest } from "./paid-records.js";
import {
  ATTRIBUTION,
  BODY_NEEDLE_P250015A,
  BODY_NEEDLE_P250015B,
  INDEX_URL,
  LICENSE,
  SEED_LISTINGS,
  buildPmaManifest,
  collectPmaSsed,
  isRealPmaBody,
  officialPmaPdfUrl,
  parsePmaPage,
  parsePmaText,
} from "./pma-ssed.js";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures/pma-ssed");

function readFx(name: string): string {
  return readFileSync(join(fixtures, name), "utf-8");
}

async function main(): Promise<void> {
  const page = parsePmaPage(readFx("listing-p250015.html"), `${INDEX_URL}?id=P250015`);
  assert.equal(page.length, 2, "A and B only; labeling C is not this SKU");
  assert.deepEqual(page.map((row) => row.id).sort(), ["P250015A", "P250015B"]);
  assert.equal(page.find((row) => row.id === "P250015B")?.kind, "ssed");
  assert.equal(page.find((row) => row.id === "P250015A")?.kind, "approval-order");
  assert.equal(page[0]?.device, "PerQseal® Elite Vascular Closure Device");
  assert.equal(page[0]?.applicant, "Vivasure Medical , Ltd.");
  assert.equal(page[0]?.date, "2026-10-16");
  assert.equal(page[0]?.productCode, "MGB");
  assert.equal(officialPmaPdfUrl("https://www.accessdata.fda.gov/cdrh_docs/pdf25/P250015C.pdf"), null);
  assert.equal(officialPmaPdfUrl("https://www.accessdata.fda.gov/cdrh_docs/pdf25/DEN250042.pdf"), null);
  assert.ok(SEED_LISTINGS.length >= 6);
  assert.ok(SEED_LISTINGS.every((row) => officialPmaPdfUrl(row.sourceUrl)));

  const order = parsePmaText(readFx("p250015a.txt"), SEED_LISTINGS.find((row) => row.id === "P250015A")!);
  const ssed = parsePmaText(readFx("p250015b.txt"), SEED_LISTINGS.find((row) => row.id === "P250015B")!);
  assert.ok(isRealPmaBody(order.body));
  assert.ok(isRealPmaBody(ssed.body));
  assert.ok(order.body.includes(BODY_NEEDLE_P250015A));
  assert.ok(ssed.body.includes(BODY_NEEDLE_P250015B));
  assert.equal(isRealPmaBody("This is device labeling only. Instructions for use. ".repeat(40)), false);

  const cache = mkdtempSync(join(tmpdir(), "pma-ssed-"));
  const prev = process.env.PMA_SSED_DIR;
  process.env.PMA_SSED_DIR = cache;
  try {
    const snap = await collectPmaSsed({ htmlDir: fixtures, limit: 12 });
    assert.equal(snap.status, "ok");
    assert.equal(snap.asOf, "2026-10-16");
    assert.equal(snap.fetchedPdfs, 0, "fixture collect does not download PDFs");
    assert.ok(snap.cards.some((card) => card.id === "P250015A" && card.body.includes(BODY_NEEDLE_P250015A)));
    assert.ok(snap.cards.some((card) => card.id === "P250015B" && card.body.includes(BODY_NEEDLE_P250015B)));
    assert.ok(snap.cards.every((card) => isRealPmaBody(card.body) && officialPmaPdfUrl(card.sourceUrl)));
    assert.equal(snap.license, LICENSE);
    assert.equal(snap.attribution, ATTRIBUTION);

    const manifest = buildPmaManifest(snap);
    const free = decorateExtractedBodyManifest(manifest, { paidPath: "/pma-ssed" });
    const blob = JSON.stringify(free);
    assert.ok(!blob.includes(BODY_NEEDLE_P250015A));
    assert.ok(!blob.includes(BODY_NEEDLE_P250015B));
    assert.ok(!blob.includes("cdrh_docs"));
    assert.ok(!blob.includes("sourceUrl"));
    assert.ok(blob.includes("paidUrl"));
    assert.equal((free.cards as { body?: string }[])[0]?.body, undefined);
    const byDevice = decorateExtractedBodyManifest(manifest, { q: "PerQseal", paidPath: "/pma-ssed" });
    assert.ok(Number(byDevice.matchCount) >= 1);
    const byBody = decorateExtractedBodyManifest(manifest, { q: BODY_NEEDLE_P250015B, paidPath: "/pma-ssed" });
    assert.equal(byBody.matchCount, 0, "free ?q= does not match SSED body text");
    const byUrl = decorateExtractedBodyManifest(manifest, { q: "cdrh_docs", paidPath: "/pma-ssed" });
    assert.equal(byUrl.matchCount, 0, "free ?q= does not match the official PDF URL");
  } finally {
    if (prev === undefined) delete process.env.PMA_SSED_DIR;
    else process.env.PMA_SSED_DIR = prev;
  }
  console.log("pma-ssed parser tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
