/**
 * Official NIOSH Fire Fighter Fatality Investigation and Prevention Program
 * (FFFIPP) report TEXT.
 * Public-domain investigation reports on cdc.gov
 * (`/niosh/firefighters/programs/pdfs/…pdf`). Report slides (`*RS.pdf`) are
 * not this SKU. 17 USC 105.
 *
 * cdc.gov often returns HTTP 403 from cloud-VM egress (Akamai). Live collect
 * is written for media-box egress: a 403 is recorded as NIOSH_EGRESS_BLOCKED
 * and does not invent report text. Tests and cloud checks read
 * NIOSH_FFFIPP_HTML_DIR fixtures only.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { paidBodyCatalogNote } from "./paid-records.js";

export const NIOSH_FFFIPP_PATH = "/niosh-fffipp";
export const NIOSH_FFFIPP_MANIFEST_PATH = "/niosh-fffipp/manifest.json";
export const NIOSH_FFFIPP_AMOUNT_ATOMIC = "50000";
export const NIOSH_FFFIPP_ONE_AMOUNT_ATOMIC = "20000";
export const PRODUCT_ID = "niosh-fffipp-report-bodies";
export const PRODUCT_NAME = "NIOSH Fire Fighter Fatality Investigation report text";

export const INDEX_URL = "https://www.cdc.gov/niosh/firefighters/fffipp/";
export const PDF_ORIGIN = "https://www.cdc.gov";
export const LICENSE = "17 USC 105";
export const ATTRIBUTION =
  "National Institute for Occupational Safety and Health. Work of the United States Government; 17 U.S.C. § 105.";
export const PAY_TO = "0xf59621FC406D266e18f314Ae18eF0a33b8401004";
export const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const EGRESS_NOTE =
  "cdc.gov often returns HTTP 403 from cloud-VM egress. Collect /niosh-fffipp from media-box egress (the door host). Tests use fixtures and do not call cdc.gov.";

export const BODY_NEEDLE_F2024_04 = "hydroxocobalamin";
export const BODY_NEEDLE_F2025_04 = "coarctation of the aorta";
export const BODY_NEEDLE_F2025_12 = "aortic valve dysfunction";

const HTTP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const OFFICIAL_HOSTS = new Set(["www.cdc.gov", "cdc.gov"]);
const PEOPLE_ONLY =
  /\b(curriculum vitae|date of birth|home address|passport number|social security|private email)\b/i;
const MIN_BODY_CHARS = 800;
const MONTHS: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04", may: "05", june: "06",
  july: "07", august: "08", september: "09", october: "10", november: "11", december: "12",
};

export class NioshEgressError extends Error {
  readonly status: number;
  constructor(status: number, url: string) {
    super(`NIOSH_EGRESS_BLOCKED HTTP ${status} for ${url}. ${EGRESS_NOTE}`);
    this.name = "NioshEgressError";
    this.status = status;
  }
}

export function isNioshEgressStatus(status: number): boolean {
  return status === 403 || status === 401;
}

export type NioshListing = {
  id: string;
  title: string;
  state: string;
  date: string | null;
  reportNumber: string;
  pageUrl: string;
  sourceUrl: string;
};

export type NioshCard = NioshListing & { kind: string; body: string };

export type NioshSnapshot = {
  ok: true;
  product: typeof PRODUCT_ID;
  status: "ok" | "empty" | "stale";
  reason: string | null;
  fetchedAt: string;
  asOf: string | null;
  license: typeof LICENSE;
  attribution: typeof ATTRIBUTION;
  egress?: string | null;
  listedCount?: number;
  fetchedPdfs?: number;
  skippedNoText?: number;
  reused?: number;
  addedThisRun?: number;
  sources: { index: string; pdfHost: string };
  cards: NioshCard[];
};

export const SEED_LISTINGS: NioshListing[] = [
  seed("F2024-04", "27-Year-old Firefighter has Seizure then Dies of Cardiac Arrest while Responding to Residential Fire – Kansas", "Kansas", "2025-02-01", "face202404.pdf"),
  seed("F2025-04", "46-Year-Old Lieutenant Collapses While Serving as Driver/Engineer at Residential Fire – Maryland", "Maryland", "2026-03-01", "f202504_1.pdf"),
  seed("F2025-12", "53-Year-old Sergeant Dies from Cardiac Event While Asleep in Station During Duty Shift – Indiana", "Indiana", "2026-04-01", "f202512.pdf"),
];

function seed(id: string, title: string, state: string, date: string, file: string): NioshListing {
  const sourceUrl = `${PDF_ORIGIN}/niosh/firefighters/programs/pdfs/${file}`;
  return { id, title, state, date, reportNumber: id, pageUrl: INDEX_URL, sourceUrl };
}

function env(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}

export function nioshFffippDir(): string {
  if (env("NIOSH_FFFIPP_DIR")) return resolve(env("NIOSH_FFFIPP_DIR"));
  return resolve(join(homedir(), "projects/mcp-proxy/data/niosh-fffipp"));
}

export function snapshotPath(): string {
  return join(nioshFffippDir(), "snapshot.json");
}

export function bundledSeedPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "../src/fixtures/niosh-fffipp/seed-snapshot.json"),
    join(here, "fixtures/niosh-fffipp/seed-snapshot.json"),
  ];
  return candidates.find((p) => existsSync(p)) ?? candidates[0];
}

export function reportIdFromPdf(raw: string | undefined): string | null {
  const t = String(raw || "");
  if (/rs\.pdf(?:$|\?)/i.test(t)) return null;
  const m = t.match(/\/(?:face|f)(20\d{2})(\d{2})(?:_\d+)?\.pdf/i);
  if (!m) return null;
  return `F${m[1]}-${m[2]}`;
}

export function officialReportUrl(raw: string | undefined): string | null {
  const t = String(raw || "").trim();
  if (!t) return null;
  let u: URL;
  try {
    u = new URL(t, PDF_ORIGIN);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!OFFICIAL_HOSTS.has(u.hostname)) return null;
  if (!/^\/niosh\/firefighters\/programs\/pdfs\/[^/]+\.pdf$/i.test(u.pathname)) return null;
  if (/rs\.pdf$/i.test(u.pathname)) return null;
  if (!reportIdFromPdf(u.pathname)) return null;
  return `${PDF_ORIGIN}${u.pathname}`;
}

export function stateFromTitle(title: string): string {
  const m = title.match(/[–—-]\s*([A-Za-z][A-Za-z .]+)$/);
  return m ? m[1].trim() : "";
}

export function reportDateFromText(text: string): string | null {
  const m = text.match(/\bF20\d{2}-\d+\b[^\n]{0,40}?([A-Za-z]+)\s+(20\d{2})/);
  if (!m) return null;
  const mm = MONTHS[m[1].toLowerCase()];
  return mm ? `${m[2]}-${mm}-01` : null;
}

export function parseNioshListingHtml(html: string): NioshListing[] {
  const out: NioshListing[] = [];
  const seen = new Set<string>();
  for (const match of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const sourceUrl = officialReportUrl(match[1]);
    const id = sourceUrl ? reportIdFromPdf(sourceUrl) : null;
    if (!sourceUrl || !id || seen.has(id)) continue;
    const title = match[2].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (/report slides/i.test(title)) continue;
    seen.add(id);
    out.push({
      id,
      title,
      state: stateFromTitle(title),
      date: null,
      reportNumber: id,
      pageUrl: INDEX_URL,
      sourceUrl,
    });
  }
  return out;
}

export function isRealNioshBody(text: string): boolean {
  const compact = String(text || "").replace(/\s+/g, " ").trim();
  if (compact.length < MIN_BODY_CHARS) return false;
  if (PEOPLE_ONLY.test(compact) && !/\bfire fighter fatality investigation\b/i.test(compact)) return false;
  if (/\breport slides\b/i.test(compact)) return false;
  const program = /\bfire fighter fatality investigation and prevention program\b/i.test(compact);
  const summary = /\bexecutive summary\b/i.test(compact);
  const id = /\bF20\d{2}-\d+\b/.test(compact);
  return program && summary && id;
}

export function parseNioshText(text: string, meta: Partial<NioshListing> & { sourceUrl: string }): NioshCard {
  const body = text.replace(/\f/g, "\n").trim();
  const sourceUrl = officialReportUrl(meta.sourceUrl) || meta.sourceUrl;
  const id = meta.id || reportIdFromPdf(sourceUrl) || sourceUrl;
  const title = (meta.title || body.split("\n").map((line) => line.trim()).find((line) => line && !/^page\b/i.test(line)) || id).replace(/\s+/g, " ").trim();
  return {
    id,
    title,
    state: meta.state || stateFromTitle(title),
    date: meta.date ?? reportDateFromText(body),
    reportNumber: meta.reportNumber || id,
    pageUrl: meta.pageUrl || INDEX_URL,
    sourceUrl,
    kind: "investigation-report",
    body,
  };
}

export function emptyNioshSnapshot(reason: string): NioshSnapshot {
  return {
    ok: true,
    product: PRODUCT_ID,
    status: "empty",
    reason,
    fetchedAt: new Date().toISOString(),
    asOf: null,
    license: LICENSE,
    attribution: ATTRIBUTION,
    egress: null,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/niosh/firefighters/programs/pdfs/` },
    cards: [],
  };
}

export function assembleNioshSnapshot(cards: NioshCard[], fetchedAt = new Date().toISOString()): NioshSnapshot {
  const withBody = cards
    .filter((card) => isRealNioshBody(card.body) && officialReportUrl(card.sourceUrl))
    .sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
  const asOf = withBody.map((card) => card.date).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  return {
    ok: true,
    product: PRODUCT_ID,
    status: withBody.length > 0 ? "ok" : "empty",
    reason: withBody.length > 0 ? null : "Official FFFIPP report PDFs had no extractable investigation text.",
    fetchedAt,
    asOf,
    license: LICENSE,
    attribution: ATTRIBUTION,
    egress: null,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/niosh/firefighters/programs/pdfs/` },
    cards: withBody,
  };
}

function parseSnapshotFile(raw: unknown): NioshSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const snap = raw as NioshSnapshot;
  if (snap.product !== PRODUCT_ID || !Array.isArray(snap.cards)) return null;
  return snap;
}

export function readNioshSnapshot(): NioshSnapshot | null {
  const path = snapshotPath();
  if (existsSync(path)) {
    try {
      const parsed = parseSnapshotFile(JSON.parse(readFileSync(path, "utf-8")));
      if (parsed) return parsed;
    } catch {
      /* corrupt */
    }
  }
  if (env("NIOSH_FFFIPP_DIR")) return null;
  const seed = bundledSeedPath();
  if (!existsSync(seed)) return null;
  try {
    return parseSnapshotFile(JSON.parse(readFileSync(seed, "utf-8")));
  } catch {
    return null;
  }
}

export function writeNioshSnapshot(snap: NioshSnapshot): void {
  const path = snapshotPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(snap, null, 2) + "\n");
}

export async function fetchNioshBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url, { headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,*/*" } });
  if (isNioshEgressStatus(res.status)) throw new NioshEgressError(res.status, url);
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error(`${url} is not an official PDF`);
  return bytes;
}

export function pdfToText(pdfPath: string): string {
  const helper = env("NIOSH_FFFIPP_PDFTOTEXT") || "pdftotext";
  const result = spawnSync(helper, ["-layout", pdfPath, "-"], { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 });
  if (result.error || result.status !== 0) return "";
  return result.stdout || "";
}

function listingDir(): string {
  return env("NIOSH_FFFIPP_HTML_DIR") || env("NIOSH_FFFIPP_LISTING_DIR");
}

function readNamedFile(dir: string, names: string[]): string | null {
  if (!dir) return null;
  for (const name of names) {
    const path = join(dir, name);
    if (existsSync(path)) return readFileSync(path, "utf-8");
  }
  return null;
}

function loadListings(dir: string): NioshListing[] {
  const fromHtml = dir ? parseNioshListingHtml(readNamedFile(dir, ["listing.html", "listing-excerpt.html"]) || "") : [];
  const base = fromHtml.length > 0 ? fromHtml : SEED_LISTINGS;
  const seen = new Set<string>();
  const out: NioshListing[] = [];
  for (const row of base) {
    const sourceUrl = officialReportUrl(row.sourceUrl);
    if (!sourceUrl || seen.has(row.id)) continue;
    const seeded = SEED_LISTINGS.find((item) => item.id === row.id);
    seen.add(row.id);
    out.push({
      ...row,
      sourceUrl,
      title: row.title || seeded?.title || row.id,
      state: row.state || seeded?.state || stateFromTitle(row.title || ""),
      date: row.date || seeded?.date || null,
      reportNumber: row.reportNumber || row.id,
    });
  }
  return out.sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
}

export async function collectNioshFffipp(opts?: { htmlDir?: string; limit?: number }): Promise<NioshSnapshot> {
  const dir = opts?.htmlDir ?? listingDir();
  const listed = loadListings(dir);
  const target = opts?.limit ?? (Number(env("NIOSH_FFFIPP_LIMIT", "6")) || 6);
  const cacheDir = nioshFffippDir();
  mkdirSync(cacheDir, { recursive: true });
  const prior = new Map<string, NioshCard>();
  for (const card of readNioshSnapshot()?.cards ?? []) {
    if (isRealNioshBody(card.body)) prior.set(card.id, card);
  }
  const cards: NioshCard[] = [];
  const seen = new Set<string>();
  let fetchedPdfs = 0;
  let skippedNoText = 0;
  let reused = 0;
  let addedThisRun = 0;
  let egress: string | null = null;
  for (const row of listed) {
    if (egress) break;
    if (target > 0 && addedThisRun >= target && !prior.has(row.id)) break;
    const cached = prior.get(row.id);
    if (cached) {
      cards.push(cached);
      seen.add(row.id);
      reused += 1;
      continue;
    }
    try {
      const localName = `${row.id.toLowerCase()}.txt`;
      const localText = readNamedFile(dir, [localName, `${row.id}.txt`]);
      if (dir && !localText) {
        skippedNoText += 1;
        continue;
      }
      const text =
        localText ??
        (await (async () => {
          const pdfFile = join(cacheDir, `${row.id}.pdf`);
          if (!existsSync(pdfFile)) {
            writeFileSync(pdfFile, await fetchNioshBytes(row.sourceUrl));
            fetchedPdfs += 1;
          }
          return pdfToText(pdfFile);
        })());
      const parsed = parseNioshText(text, row);
      if (!isRealNioshBody(parsed.body)) {
        skippedNoText += 1;
        continue;
      }
      cards.push(parsed);
      seen.add(row.id);
      addedThisRun += 1;
    } catch (err) {
      if (err instanceof NioshEgressError) {
        egress = err.message;
        break;
      }
      skippedNoText += 1;
    }
  }
  for (const [id, card] of prior) if (!seen.has(id)) cards.push(card);
  const snap: NioshSnapshot = {
    ...assembleNioshSnapshot(cards),
    listedCount: listed.length,
    fetchedPdfs,
    skippedNoText,
    reused,
    addedThisRun,
    egress,
  };
  if (egress && snap.cards.length === 0) {
    snap.status = "empty";
    snap.reason = egress;
  } else if (egress) {
    snap.status = snap.cards.length > 0 ? "stale" : "empty";
    snap.reason = egress;
  }
  writeNioshSnapshot(snap);
  return snap;
}

export async function loadNioshFffipp(): Promise<NioshSnapshot> {
  const cached = readNioshSnapshot();
  if (cached && cached.cards.some((card) => isRealNioshBody(card.body))) return cached;
  try {
    return await collectNioshFffipp();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (cached) return { ...cached, status: "stale", reason: `Live FFFIPP fetch failed; showing last cache. ${message}`, egress: err instanceof NioshEgressError ? message : cached.egress ?? null };
    return emptyNioshSnapshot(`FFFIPP reports are not on this host and live fetch failed. ${message}`);
  }
}

export function buildNioshManifest(snap: NioshSnapshot | null): Record<string, unknown> {
  const cards = (snap?.cards ?? []).filter((card) => isRealNioshBody(card.body));
  return {
    product: PRODUCT_ID,
    name: PRODUCT_NAME,
    free: true,
    note: paidBodyCatalogNote(
      NIOSH_FFFIPP_PATH,
      "Count plus report id, title, state, and report month. Investigation narrative is the paid GET /niosh-fffipp payload. Report slides are not this SKU. The free catalog does not include the PDF URL.",
    ),
    license: LICENSE,
    attribution: ATTRIBUTION,
    payTo: PAY_TO,
    network: "base",
    asset: USDC,
    amountAtomic: NIOSH_FFFIPP_AMOUNT_ATOMIC,
    oneAmountAtomic: NIOSH_FFFIPP_ONE_AMOUNT_ATOMIC,
    priceUsdc: "0.05",
    fetchedAt: snap?.fetchedAt ?? null,
    asOf: snap?.asOf ?? null,
    cardCount: cards.length,
    egress: snap?.egress ?? null,
    cards: cards.map((card) => ({
      id: card.id,
      title: card.title,
      state: card.state,
      date: card.date,
      reportNumber: card.reportNumber,
      firm: "NIOSH",
      institution: "NIOSH",
      sourceUrl: card.sourceUrl,
    })),
    schema: { fields: ["id", "title", "state", "date", "reportNumber", "sourceUrl"] },
    sources: { index: INDEX_URL },
  };
}

export async function loadNioshManifest(): Promise<Record<string, unknown>> {
  return buildNioshManifest(readNioshSnapshot());
}

function isMain(): boolean {
  const entry = process.argv[1] ? resolve(process.argv[1]) : "";
  return Boolean(entry && import.meta.url === `file://${entry}`);
}

if (isMain()) {
  collectNioshFffipp()
    .then((snap) => {
      console.log(JSON.stringify({ status: snap.status, asOf: snap.asOf, cardCount: snap.cards.length, egress: snap.egress, reason: snap.reason, snapshot: snapshotPath() }, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
