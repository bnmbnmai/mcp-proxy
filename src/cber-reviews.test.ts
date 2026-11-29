import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { decorateExtractedBodyManifest } from "./paid-records.js";
import {
  ATTRIBUTION,
  BODY_NEEDLE_FESILTY,
  BODY_NEEDLE_ITVISMA,
  BODY_NEEDLE_QIVIGY,
  BODY_NEEDLE_WASKYRA,
  LICENSE,
  SEED_LISTINGS,
  buildCberManifest,
  collectCberReviews,
  isRealCberReviewBody,
  officialSbraUrl,
  parseCberListingHtml,
  parseCberReviewText,
} from "./cber-reviews.js";

const fixtures = join(dirname(fileURLToPath(import.meta.url)), "../src/fixtures/cber-reviews");

function readFx(name: string): string {
  return readFileSync(join(fixtures, name), "utf-8");
}

async function main(): Promise<void> {
  const listed = parseCberListingHtml(readFx("listing.html"));
  assert.deepEqual(listed.map((row) => row.id).sort(), ["fesilty", "itvisma", "qivigy", "waskyra"]);
  assert.ok(listed.every((row) => officialSbraUrl(row.sourceUrl)));
  assert.equal(officialSbraUrl("https://www.accessdata.fda.gov/drugsatfda_docs/nda/2024/217785Orig1s000IntegratedR.pdf"), null);
  assert.ok(SEED_LISTINGS.some((row) => row.id === "waskyra" && row.application === "125846"));

  const waskyra = parseCberReviewText(readFx("waskyra.txt"), SEED_LISTINGS.find((row) => row.id === "waskyra")!);
  assert.ok(isRealCberReviewBody(waskyra.body));
  assert.ok(waskyra.body.includes(BODY_NEEDLE_WASKYRA));
  assert.equal(waskyra.properName.toLowerCase(), BODY_NEEDLE_WASKYRA);
  assert.equal(waskyra.application, "125846");
  assert.equal(isRealCberReviewBody(readFx("integrated-review.txt")), false, "CDER Integrated Review is not this SKU");
  assert.equal(isRealCberReviewBody(readFx("people.txt")), false);
  assert.equal(isRealCberReviewBody(readFx("approval-letter.txt")), false);

  const cache = mkdtempSync(join(tmpdir(), "cber-reviews-"));
  const prev = process.env.CBER_REVIEWS_DIR;
  process.env.CBER_REVIEWS_DIR = cache;
  try {
    const snap = await collectCberReviews({ htmlDir: fixtures, limit: 8 });
    assert.equal(snap.status, "ok");
    assert.equal(snap.asOf, "2025-12-16");
    assert.equal(snap.fetchedPdfs, 0);
    assert.ok(snap.cards.some((card) => card.id === "waskyra" && card.body.includes(BODY_NEEDLE_WASKYRA)));
    assert.ok(snap.cards.some((card) => card.body.includes(BODY_NEEDLE_FESILTY)));
    assert.ok(snap.cards.some((card) => card.body.includes(BODY_NEEDLE_ITVISMA)));
    assert.ok(snap.cards.some((card) => card.body.includes(BODY_NEEDLE_QIVIGY)));
    assert.ok(!snap.cards.some((card) => /integrated review/i.test(card.id)));
    assert.equal(snap.license, LICENSE);
    assert.equal(snap.attribution, ATTRIBUTION);
    assert.ok(snap.cards.every((card) => officialSbraUrl(card.sourceUrl)));

    const manifest = buildCberManifest(snap);
    const free = decorateExtractedBodyManifest(manifest, { paidPath: "/cber-reviews" });
    const blob = JSON.stringify(free);
    assert.ok(!blob.includes(BODY_NEEDLE_WASKYRA));
    assert.ok(!blob.includes(BODY_NEEDLE_FESILTY));
    assert.ok(!blob.includes(BODY_NEEDLE_ITVISMA));
    assert.ok(!blob.includes(BODY_NEEDLE_QIVIGY));
    assert.ok(!blob.includes("/media/"));
    assert.ok(!blob.includes("sourceUrl"));
    assert.ok(blob.includes("WASKYRA"));
    assert.equal((free.cards as { body?: string; properName?: string }[])[0]?.body, undefined);
    assert.equal((free.cards as { properName?: string }[])[0]?.properName, undefined);
    const byName = decorateExtractedBodyManifest(manifest, { q: "WASKYRA", paidPath: "/cber-reviews" });
    assert.ok(Number(byName.matchCount) >= 1);
    const byBody = decorateExtractedBodyManifest(manifest, { q: BODY_NEEDLE_WASKYRA, paidPath: "/cber-reviews" });
    assert.equal(byBody.matchCount, 0, "free ?q= does not match the proper name in the review body");
    const byUrl = decorateExtractedBodyManifest(manifest, { q: "190281", paidPath: "/cber-reviews" });
    assert.equal(byUrl.matchCount, 0, "free ?q= does not match the media URL");
  } finally {
    if (prev === undefined) delete process.env.CBER_REVIEWS_DIR;
    else process.env.CBER_REVIEWS_DIR = prev;
  }
  console.log("cber-reviews parser tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
