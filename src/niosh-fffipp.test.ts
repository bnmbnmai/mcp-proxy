import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { decorateExtractedBodyManifest } from "./paid-records.js";
import {
  ATTRIBUTION,
  BODY_NEEDLE_F2024_04,
  BODY_NEEDLE_F2025_04,
  BODY_NEEDLE_F2025_12,
  EGRESS_NOTE,
  LICENSE,
  NioshEgressError,
  SEED_LISTINGS,
  buildNioshManifest,
  collectNioshFffipp,
  isNioshEgressStatus,
  isRealNioshBody,
  officialReportUrl,
  parseNioshListingHtml,
  parseNioshText,
  reportIdFromPdf,
} from "./niosh-fffipp.js";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures/niosh-fffipp");

function readFx(name: string): string {
  return readFileSync(join(fixtures, name), "utf-8");
}

async function main(): Promise<void> {
  assert.equal(reportIdFromPdf("https://www.cdc.gov/niosh/firefighters/programs/pdfs/face202404.pdf"), "F2024-04");
  assert.equal(reportIdFromPdf("https://www.cdc.gov/niosh/firefighters/programs/pdfs/f202504_1.pdf"), "F2025-04");
  assert.equal(reportIdFromPdf("https://www.cdc.gov/niosh/firefighters/programs/pdfs/face202406RS.pdf"), null);
  assert.equal(officialReportUrl("https://www.cdc.gov/niosh/firefighters/programs/pdfs/face202406RS.pdf"), null);
  assert.equal(isNioshEgressStatus(403), true);
  assert.ok(new NioshEgressError(403, "https://www.cdc.gov/niosh/firefighters/fffipp/").message.includes("NIOSH_EGRESS_BLOCKED"));
  assert.ok(EGRESS_NOTE.includes("media-box"));

  const listed = parseNioshListingHtml(readFx("listing.html"));
  assert.deepEqual(listed.map((row) => row.id).sort(), ["F2024-04", "F2025-04", "F2025-12"]);
  assert.equal(listed.find((row) => row.id === "F2024-04")?.state, "Kansas");
  assert.ok(SEED_LISTINGS.every((row) => officialReportUrl(row.sourceUrl)));

  const kansas = parseNioshText(readFx("f2024-04.txt"), SEED_LISTINGS.find((row) => row.id === "F2024-04")!);
  assert.ok(isRealNioshBody(kansas.body));
  assert.ok(kansas.body.includes(BODY_NEEDLE_F2024_04));
  assert.equal(kansas.date, "2025-02-01");
  assert.equal(isRealNioshBody(readFx("report-slides.txt")), false, "report slides are not this SKU");
  assert.equal(isRealNioshBody(readFx("people.txt")), false);

  const cache = mkdtempSync(join(tmpdir(), "niosh-fffipp-"));
  const prev = process.env.NIOSH_FFFIPP_DIR;
  process.env.NIOSH_FFFIPP_DIR = cache;
  try {
    const snap = await collectNioshFffipp({ htmlDir: fixtures, limit: 8 });
    assert.equal(snap.status, "ok");
    assert.equal(snap.asOf, "2026-04-01");
    assert.equal(snap.fetchedPdfs, 0, "fixture collect does not call cdc.gov");
    assert.equal(snap.egress ?? null, null);
    assert.ok(snap.cards.some((card) => card.id === "F2024-04" && card.body.includes(BODY_NEEDLE_F2024_04)));
    assert.ok(snap.cards.some((card) => card.body.includes(BODY_NEEDLE_F2025_04)));
    assert.ok(snap.cards.some((card) => card.body.includes(BODY_NEEDLE_F2025_12)));
    assert.ok(snap.cards.every((card) => isRealNioshBody(card.body) && officialReportUrl(card.sourceUrl)));
    assert.equal(snap.license, LICENSE);
    assert.equal(snap.attribution, ATTRIBUTION);

    const manifest = buildNioshManifest(snap);
    const free = decorateExtractedBodyManifest(manifest, { paidPath: "/niosh-fffipp" });
    const blob = JSON.stringify(free);
    assert.ok(!blob.includes(BODY_NEEDLE_F2024_04));
    assert.ok(!blob.includes(BODY_NEEDLE_F2025_04));
    assert.ok(!blob.includes(BODY_NEEDLE_F2025_12));
    assert.ok(!blob.includes("programs/pdfs"));
    assert.ok(!blob.includes("sourceUrl"));
    assert.ok(!blob.includes("face202404"));
    assert.ok(blob.includes("fffipp"), "free catalog may name the program index");
    assert.ok(blob.includes("paidUrl"));
    const byState = decorateExtractedBodyManifest(manifest, { q: "Kansas", paidPath: "/niosh-fffipp" });
    assert.ok(Number(byState.matchCount) >= 1);
    const byBody = decorateExtractedBodyManifest(manifest, { q: BODY_NEEDLE_F2024_04, paidPath: "/niosh-fffipp" });
    assert.equal(byBody.matchCount, 0, "free ?q= does not match report body text");
    const byUrl = decorateExtractedBodyManifest(manifest, { q: "face202404", paidPath: "/niosh-fffipp" });
    assert.equal(byUrl.matchCount, 0, "free ?q= does not match the PDF URL");
  } finally {
    if (prev === undefined) delete process.env.NIOSH_FFFIPP_DIR;
    else process.env.NIOSH_FFFIPP_DIR = prev;
  }
  console.log("niosh-fffipp parser tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
