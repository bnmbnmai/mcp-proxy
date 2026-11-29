/**
 * Official FDA CBER biologics review TEXT door.
 * Twin of /cder-reviews: Summary Basis for Regulatory Action PDFs on fda.gov
 * (`/media/{id}/download`), not Drugs@FDA Integrated Review PDFs.
 * Does not sell the free approval index, approval letters, or CDER reviews.
 * Does not invent review text. 17 USC 105. Not people files.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { paidBodyCatalogNote } from "./paid-records.js";

export const CBER_REVIEWS_PATH = "/cber-reviews";
export const CBER_REVIEWS_MANIFEST_PATH = "/cber-reviews/manifest.json";
export const CBER_REVIEWS_AMOUNT_ATOMIC = "50000";
export const CBER_REVIEWS_ONE_AMOUNT_ATOMIC = "20000";
export const PRODUCT_ID = "fda-cber-review-bodies";
export const PRODUCT_NAME = "FDA CBER biologics review text";

export const INDEX_URL =
  "https://www.fda.gov/vaccines-blood-biologics/development-approval-process-cber/2025-biological-license-application-approvals";
export const PDF_ORIGIN = "https://www.fda.gov";
export const LICENSE = "17 USC 105";
export const ATTRIBUTION = "FDA CBER";
export const PAY_TO = "0xf59621FC406D266e18f314Ae18eF0a33b8401004";
export const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

/** Proper names stay off the free catalog, the way CDER keeps the INN off it. */
export const BODY_NEEDLE_WASKYRA = "etuvetidigene autotemcel";
export const BODY_NEEDLE_FESILTY = "Fibrinogen, human-chmt";
export const BODY_NEEDLE_ITVISMA = "onasemnogene abeparvovec-brve";
export const BODY_NEEDLE_QIVIGY = "human-kthm";

const HTTP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const OFFICIAL_HOSTS = new Set(["www.fda.gov", "fda.gov"]);
const PEOPLE_ONLY =
  /\b(curriculum vitae|date of birth|home address|passport number|social security|private email)\b/i;
const MIN_BODY_CHARS = 800;
const MONTHS: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04", may: "05", june: "06",
  july: "07", august: "08", september: "09", october: "10", november: "11", december: "12",
};

export type CberListing = {
  id: string;
  name: string;
  properName: string;
  application: string;
  date: string | null;
  sponsor: string;
  pageUrl: string;
  sourceUrl: string;
};

export type CberCard = CberListing & { kind: string; body: string };

export type CberSnapshot = {
  ok: true;
  product: typeof PRODUCT_ID;
  status: "ok" | "empty" | "stale";
  reason: string | null;
  fetchedAt: string;
  asOf: string | null;
  license: typeof LICENSE;
  attribution: typeof ATTRIBUTION;
  listedCount?: number;
  fetchedPdfs?: number;
  skippedNoText?: number;
  reused?: number;
  addedThisRun?: number;
  sources: { index: string; pdfHost: string };
  cards: CberCard[];
};

export const SEED_LISTINGS: CberListing[] = [
  seed("waskyra", "WASKYRA", "190281", "2025-12-09", "Fondazione Telethon ETS", "125846"),
  seed("fesilty", "FESILTY", "190590", "2025-12-16", "Grifols Therapeutics, LLC", "125833"),
  seed("itvisma", "ITVISMA", "190313", "2025-11-24", "Novartis Gene Therapies, Inc.", "125856"),
  seed("qivigy", "QIVIGY", "189260", "2025-09-26", "Kedrion S.p.A.", "125822"),
];

function seed(id: string, name: string, media: string, date: string, sponsor: string, application: string): CberListing {
  const sourceUrl = `${PDF_ORIGIN}/media/${media}/download`;
  return { id, name, properName: "", application, date, sponsor, pageUrl: sourceUrl, sourceUrl };
}

function env(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}

export function cberReviewsDir(): string {
  if (env("CBER_REVIEWS_DIR")) return resolve(env("CBER_REVIEWS_DIR"));
  return resolve(join(homedir(), "projects/mcp-proxy/data/cber-reviews"));
}

export function snapshotPath(): string {
  return join(cberReviewsDir(), "snapshot.json");
}

export function bundledSeedPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "../src/fixtures/cber-reviews/seed-snapshot.json"),
    join(here, "fixtures/cber-reviews/seed-snapshot.json"),
  ];
  return candidates.find((p) => existsSync(p)) ?? candidates[0];
}

export function slugFromName(name: string): string {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function namedDateToIso(raw: string | undefined): string | null {
  const t = String(raw || "").trim();
  const named = t.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (named) {
    const mm = MONTHS[named[1].toLowerCase()];
    if (mm) return `${named[3]}-${mm}-${named[2].padStart(2, "0")}`;
  }
  const iso = t.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null;
}

export function officialSbraUrl(raw: string | undefined): string | null {
  const t = String(raw || "").trim();
  if (!t) return null;
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!OFFICIAL_HOSTS.has(u.hostname)) return null;
  const media = u.pathname.match(/^\/media\/(\d+)\/download$/i);
  if (!media) return null;
  if (/drugsatfda_docs|integratedr\.pdf|appletter/i.test(u.pathname)) return null;
  return `${PDF_ORIGIN}/media/${media[1]}/download`;
}

function fieldAfter(text: string, label: string): string {
  const re = new RegExp(`${label}\\s*:?\\s*([^\\n]+)`, "i");
  const m = text.match(re);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
}

export function parseCberListingHtml(html: string): CberListing[] {
  const out: CberListing[] = [];
  const seen = new Set<string>();
  for (const match of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const sourceUrl = officialSbraUrl(match[1]);
    if (!sourceUrl || seen.has(sourceUrl)) continue;
    const title = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!/summary basis for regulatory action/i.test(title) && !/summary basis/i.test(title)) continue;
    const name = (title.split(" - ").pop() || title).replace(/[^A-Za-z0-9].*$/, "").trim();
    const id = slugFromName(name);
    if (!id) continue;
    seen.add(sourceUrl);
    const dated = title.match(/([A-Za-z]+\s+\d{1,2},\s*\d{4})/);
    out.push({
      id,
      name,
      properName: "",
      application: "",
      date: namedDateToIso(dated?.[1]),
      sponsor: "",
      pageUrl: sourceUrl,
      sourceUrl,
    });
  }
  return out;
}

export function isRealCberReviewBody(text: string): boolean {
  const compact = String(text || "").replace(/\s+/g, " ").trim();
  if (compact.length < MIN_BODY_CHARS) return false;
  if (PEOPLE_ONLY.test(compact) && !/\bsummary basis for regulatory action\b/i.test(compact)) return false;
  if (/\bthis is the approval letter only\b/i.test(compact)) return false;
  if (/\bcenter for drug evaluation and research\b/i.test(compact) && /\bintegrated review\b/i.test(compact)) return false;
  if (/\bintegrated review\b/i.test(compact) && !/\bsummary basis for regulatory action\b/i.test(compact)) return false;
  const sbra = /\bsummary basis for regulatory action\b/i.test(compact);
  const bla = /\bbla stn\b/i.test(compact) || /\bcenter for biologics evaluation and research\b/i.test(compact);
  const action = /\brecommended action\b/i.test(compact);
  return sbra && bla && action;
}

export function parseCberReviewText(text: string, meta: Partial<CberListing> & { sourceUrl: string }): CberCard {
  const body = text.replace(/\f/g, "\n").trim();
  const sourceUrl = officialSbraUrl(meta.sourceUrl) || meta.sourceUrl;
  const name = (meta.name || fieldAfter(body, "Proprietary Name")).replace(/\s+/g, " ").trim();
  const properName = (meta.properName || fieldAfter(body, "Proper Name")).replace(/\s+/g, " ").trim();
  const application = (meta.application || fieldAfter(body, "BLA STN")).replace(/\D/g, "").slice(0, 6);
  const date = meta.date ?? namedDateToIso(fieldAfter(body, "Date"));
  const sponsor = (meta.sponsor || fieldAfter(body, "Applicant")).replace(/\s+/g, " ").trim();
  const id = meta.id || slugFromName(name) || sourceUrl;
  return {
    id,
    name: name || id,
    properName,
    application,
    date,
    sponsor,
    pageUrl: meta.pageUrl || sourceUrl,
    sourceUrl,
    kind: "sbra",
    body,
  };
}

export function emptyCberSnapshot(reason: string): CberSnapshot {
  return {
    ok: true,
    product: PRODUCT_ID,
    status: "empty",
    reason,
    fetchedAt: new Date().toISOString(),
    asOf: null,
    license: LICENSE,
    attribution: ATTRIBUTION,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/media/` },
    cards: [],
  };
}

export function assembleCberSnapshot(cards: CberCard[], fetchedAt = new Date().toISOString()): CberSnapshot {
  const withBody = cards
    .filter((card) => isRealCberReviewBody(card.body) && officialSbraUrl(card.sourceUrl))
    .sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
  const asOf = withBody.map((card) => card.date).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  return {
    ok: true,
    product: PRODUCT_ID,
    status: withBody.length > 0 ? "ok" : "empty",
    reason: withBody.length > 0 ? null : "Official CBER SBRA PDFs had no extractable review text.",
    fetchedAt,
    asOf,
    license: LICENSE,
    attribution: ATTRIBUTION,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/media/` },
    cards: withBody,
  };
}

function parseSnapshotFile(raw: unknown): CberSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const snap = raw as CberSnapshot;
  if (snap.product !== PRODUCT_ID || !Array.isArray(snap.cards)) return null;
  return snap;
}

export function readCberSnapshot(): CberSnapshot | null {
  const path = snapshotPath();
  if (existsSync(path)) {
    try {
      const parsed = parseSnapshotFile(JSON.parse(readFileSync(path, "utf-8")));
      if (parsed) return parsed;
    } catch {
      /* corrupt */
    }
  }
  if (env("CBER_REVIEWS_DIR")) return null;
  const seed = bundledSeedPath();
  if (!existsSync(seed)) return null;
  try {
    return parseSnapshotFile(JSON.parse(readFileSync(seed, "utf-8")));
  } catch {
    return null;
  }
}

export function writeCberSnapshot(snap: CberSnapshot): void {
  const path = snapshotPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(snap, null, 2) + "\n");
}

export async function fetchCberBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url, { headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,*/*" } });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error(`${url} is not an official PDF`);
  return bytes;
}

export function pdfToText(pdfPath: string): string {
  const helper = env("CBER_REVIEWS_PDFTOTEXT") || "pdftotext";
  const result = spawnSync(helper, ["-layout", pdfPath, "-"], { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 });
  if (result.error || result.status !== 0) return "";
  return result.stdout || "";
}

function listingDir(): string {
  return env("CBER_REVIEWS_HTML_DIR") || env("CBER_REVIEWS_LISTING_DIR");
}

function readNamedFile(dir: string, names: string[]): string | null {
  if (!dir) return null;
  for (const name of names) {
    const path = join(dir, name);
    if (existsSync(path)) return readFileSync(path, "utf-8");
  }
  return null;
}

function loadListings(dir: string): CberListing[] {
  const fromHtml = dir ? parseCberListingHtml(readNamedFile(dir, ["listing.html", "listing-excerpt.html"]) || "") : [];
  const extra = (fromHtml.length > 0 ? fromHtml : SEED_LISTINGS).map((row) => {
    const seeded = SEED_LISTINGS.find((item) => item.id === row.id);
    return seeded ? { ...row, sponsor: row.sponsor || seeded.sponsor, application: row.application || seeded.application, date: row.date || seeded.date, name: row.name || seeded.name } : row;
  });
  const seen = new Set<string>();
  const out: CberListing[] = [];
  for (const row of extra) {
    const sourceUrl = officialSbraUrl(row.sourceUrl);
    if (!sourceUrl || seen.has(row.id)) continue;
    seen.add(row.id);
    out.push({ ...row, sourceUrl });
  }
  return out.sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
}

export async function collectCberReviews(opts?: { htmlDir?: string; limit?: number }): Promise<CberSnapshot> {
  const dir = opts?.htmlDir ?? listingDir();
  const listed = loadListings(dir);
  const target = opts?.limit ?? (Number(env("CBER_REVIEWS_LIMIT", "8")) || 8);
  const cacheDir = cberReviewsDir();
  mkdirSync(cacheDir, { recursive: true });
  const prior = new Map<string, CberCard>();
  for (const card of readCberSnapshot()?.cards ?? []) {
    if (isRealCberReviewBody(card.body)) prior.set(card.id, card);
  }
  const cards: CberCard[] = [];
  const seen = new Set<string>();
  let fetchedPdfs = 0;
  let skippedNoText = 0;
  let reused = 0;
  let addedThisRun = 0;
  for (const row of listed) {
    if (target > 0 && addedThisRun >= target && !prior.has(row.id)) break;
    const cached = prior.get(row.id);
    if (cached) {
      cards.push(cached);
      seen.add(row.id);
      reused += 1;
      continue;
    }
    try {
      const localText = readNamedFile(dir, [`${row.id}.txt`]);
      if (dir && !localText) {
        skippedNoText += 1;
        continue;
      }
      const text =
        localText ??
        (await (async () => {
          const pdfFile = join(cacheDir, `${row.id}.pdf`);
          if (!existsSync(pdfFile)) {
            writeFileSync(pdfFile, await fetchCberBytes(row.sourceUrl));
            fetchedPdfs += 1;
          }
          return pdfToText(pdfFile);
        })());
      const parsed = parseCberReviewText(text, row);
      if (!isRealCberReviewBody(parsed.body)) {
        skippedNoText += 1;
        continue;
      }
      cards.push(parsed);
      seen.add(row.id);
      addedThisRun += 1;
    } catch {
      skippedNoText += 1;
    }
  }
  for (const [id, card] of prior) if (!seen.has(id)) cards.push(card);
  const snap: CberSnapshot = { ...assembleCberSnapshot(cards), listedCount: listed.length, fetchedPdfs, skippedNoText, reused, addedThisRun };
  writeCberSnapshot(snap);
  return snap;
}

export async function loadCberReviews(): Promise<CberSnapshot> {
  const cached = readCberSnapshot();
  if (cached && cached.cards.some((card) => isRealCberReviewBody(card.body))) return cached;
  try {
    return await collectCberReviews();
  } catch (err) {
    if (cached) return { ...cached, status: "stale", reason: `Live CBER SBRA fetch failed; showing last cache. ${err instanceof Error ? err.message : String(err)}` };
    return emptyCberSnapshot(`CBER review PDFs are not on this host and live fetch failed. ${err instanceof Error ? err.message : String(err)}`);
  }
}

export function buildCberManifest(snap: CberSnapshot | null): Record<string, unknown> {
  const cards = (snap?.cards ?? []).filter((card) => isRealCberReviewBody(card.body));
  return {
    product: PRODUCT_ID,
    name: PRODUCT_NAME,
    free: true,
    note: paidBodyCatalogNote(
      CBER_REVIEWS_PATH,
      "Count plus id, proprietary name, BLA application, and action date. Proper name and review text are the paid GET /cber-reviews payload. This is the CBER twin of /cder-reviews, not CDER Integrated Reviews.",
    ),
    license: LICENSE,
    attribution: ATTRIBUTION,
    payTo: PAY_TO,
    network: "base",
    asset: USDC,
    amountAtomic: CBER_REVIEWS_AMOUNT_ATOMIC,
    oneAmountAtomic: CBER_REVIEWS_ONE_AMOUNT_ATOMIC,
    priceUsdc: "0.05",
    fetchedAt: snap?.fetchedAt ?? null,
    asOf: snap?.asOf ?? null,
    cardCount: cards.length,
    cards: cards.map((card) => ({
      id: card.id,
      name: card.name,
      application: card.application,
      date: card.date,
      sponsor: card.sponsor,
      firm: card.sponsor,
      institution: card.sponsor,
      sourceUrl: card.sourceUrl,
    })),
    schema: { fields: ["id", "name", "application", "date", "sponsor", "sourceUrl"] },
    sources: { index: INDEX_URL },
  };
}

export async function loadCberManifest(): Promise<Record<string, unknown>> {
  return buildCberManifest(readCberSnapshot());
}

function isMain(): boolean {
  const entry = process.argv[1] ? resolve(process.argv[1]) : "";
  return Boolean(entry && import.meta.url === `file://${entry}`);
}

if (isMain()) {
  collectCberReviews()
    .then((snap) => {
      console.log(JSON.stringify({ status: snap.status, asOf: snap.asOf, cardCount: snap.cards.length, snapshot: snapshotPath() }, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
