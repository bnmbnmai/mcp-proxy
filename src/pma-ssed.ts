/**
 * Official FDA CDRH PMA Summary of Safety and Effectiveness ("B" PDFs)
 * plus approval order ("A" PDFs).
 * Official public PDFs on accessdata.fda.gov (`/cdrh_docs/pdfYY/P######A.pdf`
 * and `P######B.pdf`). Does not sell labeling ("C"/"D"), the PMA database
 * HTML, or openFDA catalog JSON. Does not invent order or SSED text.
 * 17 USC 105. Not De Novo orders. Not CDER/CBER reviews. Not people files.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { paidBodyCatalogNote } from "./paid-records.js";

export const PMA_SSED_PATH = "/pma-ssed";
export const PMA_SSED_MANIFEST_PATH = "/pma-ssed/manifest.json";
export const PMA_SSED_AMOUNT_ATOMIC = "50000";
export const PMA_SSED_ONE_AMOUNT_ATOMIC = "20000";
export const PRODUCT_ID = "fda-pma-ssed-bodies";
export const PRODUCT_NAME = "FDA CDRH PMA SSED and approval-order text";

export const INDEX_URL = "https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpma/pma.cfm";
export const PDF_ORIGIN = "https://www.accessdata.fda.gov";
export const LICENSE = "17 USC 105";
export const ATTRIBUTION = "FDA CDRH / Premarket Approval database";
export const PAY_TO = "0xf59621FC406D266e18f314Ae18eF0a33b8401004";
export const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

/** Body needles that stay off the free catalog. */
export const BODY_NEEDLE_P250015A = "ELITE ArteREAL Post-Approval Study";
export const BODY_NEEDLE_P250015B = "polydioxanone (PDO) polymer";

const HTTP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const OFFICIAL_HOSTS = new Set(["www.accessdata.fda.gov", "accessdata.fda.gov"]);
const PEOPLE_ONLY =
  /\b(curriculum vitae|date of birth|home address|passport number|social security|private email)\b/i;
const MIN_BODY_CHARS = 800;
const PDF_RE = /\/cdrh_docs\/pdf(\d{2})\/(P\d{6})([A-D])\.pdf/i;

export type PmaKind = "approval-order" | "ssed";

export type PmaListing = {
  id: string;
  pmaNumber: string;
  device: string;
  applicant: string;
  date: string | null;
  productCode: string;
  kind: PmaKind;
  pageUrl: string;
  sourceUrl: string;
};

export type PmaCard = PmaListing & { body: string };

export type PmaSnapshot = {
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
  cards: PmaCard[];
};

export const SEED_LISTINGS: PmaListing[] = [
  row("P250015", "PerQseal® Elite Vascular Closure Device", "Vivasure Medical , Ltd.", "2026-10-16", "MGB", "A"),
  row("P250015", "PerQseal® Elite Vascular Closure Device", "Vivasure Medical , Ltd.", "2026-10-16", "MGB", "B"),
  row("P260007", "Autus Size-Adjustable Valve", "Edwards Lifesciences, LLC", "2026-10-01", "SJL", "A"),
  row("P260007", "Autus Size-Adjustable Valve", "Edwards Lifesciences, LLC", "2026-10-01", "SJL", "B"),
  row("P250051", "Juveena Hydrogel System", "Rejoni, Inc.", "2026-09-28", "MCN", "A"),
  row("P250051", "Juveena Hydrogel System", "Rejoni, Inc.", "2026-09-28", "MCN", "B"),
];

function row(
  pmaNumber: string,
  device: string,
  applicant: string,
  date: string,
  productCode: string,
  letter: "A" | "B",
): PmaListing {
  const yy = pmaNumber.slice(1, 3);
  const kind: PmaKind = letter === "A" ? "approval-order" : "ssed";
  return {
    id: `${pmaNumber}${letter}`,
    pmaNumber,
    device,
    applicant,
    date,
    productCode,
    kind,
    pageUrl: `${INDEX_URL}?id=${pmaNumber}`,
    sourceUrl: `${PDF_ORIGIN}/cdrh_docs/pdf${yy}/${pmaNumber}${letter}.pdf`,
  };
}

function env(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}

export function pmaSsedDir(): string {
  if (env("PMA_SSED_DIR")) return resolve(env("PMA_SSED_DIR"));
  return resolve(join(homedir(), "projects/mcp-proxy/data/pma-ssed"));
}

export function snapshotPath(): string {
  return join(pmaSsedDir(), "snapshot.json");
}

export function bundledSeedPath(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, "../src/fixtures/pma-ssed/seed-snapshot.json"),
    join(here, "fixtures/pma-ssed/seed-snapshot.json"),
  ];
  return candidates.find((p) => existsSync(p)) ?? candidates[0];
}

export function decodeEntities(raw: string): string {
  return String(raw || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&reg;|&#174;/gi, "®")
    .replace(/&trade;|&#8482;/gi, "™")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');
}

export function stripTags(raw: string): string {
  return decodeEntities(String(raw || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function mdyToIso(raw: string | undefined): string | null {
  const t = String(raw || "").trim();
  const mdy = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (mdy) return `${mdy[3]}-${mdy[1].padStart(2, "0")}-${mdy[2].padStart(2, "0")}`;
  const iso = t.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : null;
}

export function officialPmaPageUrl(raw: string | undefined): string | null {
  const t = String(raw || "").trim();
  if (!t) return null;
  let u: URL;
  try {
    u = new URL(t, INDEX_URL);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!OFFICIAL_HOSTS.has(u.hostname)) return null;
  if (!/\/cfpma\/pma\.cfm$/i.test(u.pathname)) return null;
  const id = (u.searchParams.get("id") || "").toUpperCase();
  if (!/^P\d{6}$/.test(id)) return null;
  return `${INDEX_URL}?id=${id}`;
}

/** Approval order ("A") and SSED ("B") only. Labeling and other letters are not this SKU. */
export function officialPmaPdfUrl(raw: string | undefined): string | null {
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
  const m = u.pathname.match(PDF_RE);
  if (!m) return null;
  const letter = m[3].toUpperCase();
  if (letter !== "A" && letter !== "B") return null;
  return `${PDF_ORIGIN}/cdrh_docs/pdf${m[1]}/${m[2].toUpperCase()}${letter}.pdf`;
}

export function kindFromUrl(url: string): PmaKind | null {
  const official = officialPmaPdfUrl(url);
  if (!official) return null;
  return official.endsWith("A.pdf") ? "approval-order" : "ssed";
}

function labeledCell(html: string, label: string): string {
  const re = new RegExp(`<th[^>]*>\\s*${label}\\s*</th>\\s*<td[^>]*>([\\s\\S]*?)</td>`, "i");
  const m = html.match(re);
  if (!m) return "";
  const first = m[1].split(/<br\s*\/?>/i)[0] ?? m[1];
  return stripTags(first);
}

export function parsePmaPage(html: string, pageUrl: string): PmaListing[] {
  const canonical = officialPmaPageUrl(pageUrl);
  const pmaNumber =
    labeledCell(html, "PMA Number").toUpperCase().match(/P\d{6}/)?.[0] ||
    canonical?.match(/P\d{6}/)?.[0] ||
    "";
  if (!/^P\d{6}$/.test(pmaNumber)) return [];
  const device = labeledCell(html, "Device");
  const applicant = labeledCell(html, "Applicant");
  const date = mdyToIso(labeledCell(html, "Decision Date"));
  const productCode = (labeledCell(html, "Product Code").match(/[A-Z0-9]{3}/) || [])[0] || "";
  const page = canonical || `${INDEX_URL}?id=${pmaNumber}`;
  const out: PmaListing[] = [];
  const seen = new Set<string>();
  for (const match of html.matchAll(/https?:\/\/[^"'\s>]+\/cdrh_docs\/pdf\d{2}\/P\d{6}[A-D]\.pdf/gi)) {
    const sourceUrl = officialPmaPdfUrl(match[0]);
    const kind = sourceUrl ? kindFromUrl(sourceUrl) : null;
    if (!sourceUrl || !kind) continue;
    const id = sourceUrl.match(/(P\d{6}[AB])\.pdf$/i)?.[1]?.toUpperCase();
    if (!id || seen.has(id) || !id.startsWith(pmaNumber)) continue;
    seen.add(id);
    out.push({ id, pmaNumber, device, applicant, date, productCode, kind, pageUrl: page, sourceUrl });
  }
  return out.sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
}

export function isRealPmaBody(text: string): boolean {
  const raw = String(text || "");
  const compact = raw.replace(/\s+/g, " ").trim();
  if (compact.length < MIN_BODY_CHARS) return false;
  if (PEOPLE_ONLY.test(compact) && !/\b(pma|cdrh|ssed)\b/i.test(compact)) return false;
  if (/\bthis is (?:device )?labeling only\b/i.test(compact)) return false;
  if (/\bde novo classification\b/i.test(compact) && !/\bsummary of safety and effectiveness\b/i.test(compact)) return false;
  const ssed =
    /summary of safety and effectiveness data/i.test(compact) &&
    /premarket approval application/i.test(compact) &&
    /\bP\d{6}\b/.test(raw);
  const order =
    /center for devices and radiological health/i.test(compact) &&
    /premarket approval application\s*\(pma\)/i.test(compact) &&
    /the pma is approved/i.test(compact);
  return ssed || order;
}

export function parsePmaText(text: string, meta: Partial<PmaListing> & { sourceUrl: string }): PmaCard {
  const sourceUrl = officialPmaPdfUrl(meta.sourceUrl) || meta.sourceUrl;
  const id = (meta.id || sourceUrl.match(/(P\d{6}[AB])\.pdf$/i)?.[1] || sourceUrl).toUpperCase();
  const pmaNumber = meta.pmaNumber || id.slice(0, 7);
  return {
    id,
    pmaNumber,
    device: (meta.device || "").replace(/\s+/g, " ").trim(),
    applicant: (meta.applicant || "").replace(/\s+/g, " ").trim(),
    date: meta.date ?? null,
    productCode: meta.productCode || "",
    kind: meta.kind || kindFromUrl(sourceUrl) || "ssed",
    pageUrl: meta.pageUrl || `${INDEX_URL}?id=${pmaNumber}`,
    sourceUrl,
    body: text.replace(/\f/g, "\n").trim(),
  };
}

export function emptyPmaSnapshot(reason: string): PmaSnapshot {
  return {
    ok: true,
    product: PRODUCT_ID,
    status: "empty",
    reason,
    fetchedAt: new Date().toISOString(),
    asOf: null,
    license: LICENSE,
    attribution: ATTRIBUTION,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/cdrh_docs/` },
    cards: [],
  };
}

export function assemblePmaSnapshot(cards: PmaCard[], fetchedAt = new Date().toISOString()): PmaSnapshot {
  const withBody = cards
    .filter((card) => isRealPmaBody(card.body) && officialPmaPdfUrl(card.sourceUrl))
    .sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
  const asOf = withBody.map((card) => card.date).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  return {
    ok: true,
    product: PRODUCT_ID,
    status: withBody.length > 0 ? "ok" : "empty",
    reason: withBody.length > 0 ? null : "Official PMA A/B PDFs had no extractable approval-order or SSED text.",
    fetchedAt,
    asOf,
    license: LICENSE,
    attribution: ATTRIBUTION,
    sources: { index: INDEX_URL, pdfHost: `${PDF_ORIGIN}/cdrh_docs/` },
    cards: withBody,
  };
}

function parseSnapshotFile(raw: unknown): PmaSnapshot | null {
  if (!raw || typeof raw !== "object") return null;
  const snap = raw as PmaSnapshot;
  if (snap.product !== PRODUCT_ID || !Array.isArray(snap.cards)) return null;
  return snap;
}

export function readPmaSnapshot(): PmaSnapshot | null {
  const path = snapshotPath();
  if (existsSync(path)) {
    try {
      const parsed = parseSnapshotFile(JSON.parse(readFileSync(path, "utf-8")));
      if (parsed) return parsed;
    } catch {
      /* corrupt */
    }
  }
  if (env("PMA_SSED_DIR")) return null;
  const seed = bundledSeedPath();
  if (!existsSync(seed)) return null;
  try {
    return parseSnapshotFile(JSON.parse(readFileSync(seed, "utf-8")));
  } catch {
    return null;
  }
}

export function writePmaSnapshot(snap: PmaSnapshot): void {
  const path = snapshotPath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(snap, null, 2) + "\n");
}

export async function fetchPmaBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url, { headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,*/*" } });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") throw new Error(`${url} is not an official PDF`);
  return bytes;
}

export function pdfToText(pdfPath: string): string {
  const helper = env("PMA_SSED_PDFTOTEXT") || "pdftotext";
  const result = spawnSync(helper, ["-layout", pdfPath, "-"], { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 });
  if (result.error || result.status !== 0) return "";
  return result.stdout || "";
}

function listingDir(): string {
  return env("PMA_SSED_HTML_DIR") || env("PMA_SSED_LISTING_DIR");
}

function firstSliceLimit(): number {
  const n = Number(env("PMA_SSED_LIMIT", "6"));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 6;
}

function readNamedFile(dir: string, names: string[]): string | null {
  if (!dir) return null;
  for (const name of names) {
    const path = join(dir, name);
    if (existsSync(path)) return readFileSync(path, "utf-8");
  }
  return null;
}

function loadListings(dir: string): PmaListing[] {
  const found: PmaListing[] = [];
  if (dir && existsSync(dir)) {
    for (const name of readdirSync(dir)) {
      if (!name.endsWith(".html")) continue;
      const html = readFileSync(join(dir, name), "utf-8");
      const page = `${INDEX_URL}?id=P250015`;
      found.push(...parsePmaPage(html, page));
    }
  }
  const extra = SEED_LISTINGS.filter((row) => !dir || existsSync(join(dir, `${row.id.toLowerCase()}.txt`)));
  return parseListingRows([...found, ...extra]);
}

export function parseListingRows(rows: PmaListing[]): PmaListing[] {
  const out: PmaListing[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const sourceUrl = officialPmaPdfUrl(row.sourceUrl);
    if (!sourceUrl) continue;
    const id = sourceUrl.match(/(P\d{6}[AB])\.pdf$/i)?.[1]?.toUpperCase();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ ...row, id, sourceUrl, kind: kindFromUrl(sourceUrl) || row.kind, date: mdyToIso(row.date ?? undefined) ?? row.date });
  }
  return out.sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
}

export async function collectPmaSsed(opts?: { htmlDir?: string; limit?: number; pauseMs?: number }): Promise<PmaSnapshot> {
  const dir = opts?.htmlDir ?? listingDir();
  const listed = loadListings(dir);
  const target = opts?.limit ?? firstSliceLimit();
  const cacheDir = pmaSsedDir();
  mkdirSync(cacheDir, { recursive: true });
  const prior = new Map<string, PmaCard>();
  for (const card of readPmaSnapshot()?.cards ?? []) {
    if (isRealPmaBody(card.body)) prior.set(card.id, card);
  }
  const cards: PmaCard[] = [];
  const seen = new Set<string>();
  let fetchedPdfs = 0;
  let skippedNoText = 0;
  let reused = 0;
  let addedThisRun = 0;
  for (const row of listed) {
    if (target > 0 && addedThisRun >= target && !prior.has(row.id)) break;
    const cached = prior.get(row.id);
    if (cached) {
      cards.push({ ...cached, ...row, id: cached.id, body: cached.body, sourceUrl: cached.sourceUrl || row.sourceUrl });
      seen.add(row.id);
      reused += 1;
      continue;
    }
    try {
      const localText = readNamedFile(dir, [`${row.id}.txt`, `${row.id.toLowerCase()}.txt`]);
      if (dir && !localText) {
        skippedNoText += 1;
        continue;
      }
      const text =
        localText ??
        (await (async () => {
          const pdfFile = join(cacheDir, `${row.id}.pdf`);
          if (!existsSync(pdfFile)) {
            writeFileSync(pdfFile, await fetchPmaBytes(row.sourceUrl));
            fetchedPdfs += 1;
          }
          return pdfToText(pdfFile);
        })());
      const parsed = parsePmaText(text, row);
      if (!isRealPmaBody(parsed.body)) {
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
  for (const [id, card] of prior) {
    if (!seen.has(id)) cards.push(card);
  }
  const snap: PmaSnapshot = { ...assemblePmaSnapshot(cards), listedCount: listed.length, fetchedPdfs, skippedNoText, reused, addedThisRun };
  writePmaSnapshot(snap);
  return snap;
}

export async function loadPmaSsed(): Promise<PmaSnapshot> {
  const cached = readPmaSnapshot();
  if (cached && cached.cards.some((card) => isRealPmaBody(card.body))) return cached;
  try {
    return await collectPmaSsed();
  } catch (err) {
    if (cached) {
      return { ...cached, status: "stale", reason: `Live PMA fetch failed; showing last cache. ${err instanceof Error ? err.message : String(err)}` };
    }
    return emptyPmaSnapshot(`PMA A/B PDFs are not on this host and live fetch failed. ${err instanceof Error ? err.message : String(err)}`);
  }
}

export function buildPmaManifest(snap: PmaSnapshot | null): Record<string, unknown> {
  const cards = (snap?.cards ?? []).filter((card) => isRealPmaBody(card.body));
  return {
    product: PRODUCT_ID,
    name: PRODUCT_NAME,
    free: true,
    note: paidBodyCatalogNote(
      PMA_SSED_PATH,
      "Count plus id, PMA number, device, applicant, decision date, product code, and kind (approval-order or ssed). SSED and approval-order text are the paid GET /pma-ssed payload. Labeling PDFs are not this SKU.",
    ),
    license: LICENSE,
    attribution: ATTRIBUTION,
    payTo: PAY_TO,
    network: "base",
    asset: USDC,
    amountAtomic: PMA_SSED_AMOUNT_ATOMIC,
    oneAmountAtomic: PMA_SSED_ONE_AMOUNT_ATOMIC,
    priceUsdc: "0.05",
    fetchedAt: snap?.fetchedAt ?? null,
    asOf: snap?.asOf ?? null,
    cardCount: cards.length,
    cards: cards.map((card) => ({
      id: card.id,
      pmaNumber: card.pmaNumber,
      device: card.device,
      applicant: card.applicant,
      firm: card.applicant,
      institution: card.applicant,
      date: card.date,
      productCode: card.productCode,
      kind: card.kind,
      sourceUrl: card.sourceUrl,
    })),
    schema: { fields: ["id", "pmaNumber", "device", "applicant", "date", "productCode", "kind", "sourceUrl"] },
    sources: { index: INDEX_URL },
  };
}

export async function loadPmaManifest(): Promise<Record<string, unknown>> {
  return buildPmaManifest(readPmaSnapshot());
}

function isMain(): boolean {
  const entry = process.argv[1] ? resolve(process.argv[1]) : "";
  return Boolean(entry && import.meta.url === `file://${entry}`);
}

if (isMain()) {
  collectPmaSsed()
    .then((snap) => {
      console.log(JSON.stringify({ status: snap.status, asOf: snap.asOf, cardCount: snap.cards.length, snapshot: snapshotPath() }, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
