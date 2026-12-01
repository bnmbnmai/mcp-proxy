/**
 * Shared PDF/text cache for Inkling index doors.
 * Listing parse stays in src/collects. This module fetches the official PDF,
 * caches the file, extracts text, and serves the same $0.05 / $0.02 shape as
 * /pma-ssed, /cber-reviews, and /niosh-fffipp. No network when a fixture dir is set.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE_AMOUNT_ATOMIC, SINGLE_DOC_AMOUNT_ATOMIC, paidBodyCatalogNote } from "./paid-records.js";
import { absUrl, isOfficialUrl, type DoorMeta, type Listing } from "./collects/collect-kit.js";

const HTTP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";
const MIN_BODY_CHARS = 800;
const PEOPLE_ONLY =
  /\b(curriculum vitae|date of birth|home address|passport number|social security|private email)\b/i;
const SKIP_PDF = /semiannual|highlights|work[ _%20-]*plan|non-508(?:%20|\s)page\.pdf/i;

export type OfficialReportCard = {
  id: string;
  reportNumber: string | null;
  kind: string | null;
  date: string | null;
  title: string;
  pageUrl: string | null;
  sourceUrl: string;
  firm: string;
  institution: string;
  agency?: string;
  body: string;
};

export type OfficialReportSnapshot = {
  ok: true;
  product: string;
  status: "ok" | "empty" | "stale";
  reason: string | null;
  fetchedAt: string;
  asOf: string | null;
  license: string;
  attribution: string;
  disclaimer: string | null;
  listedCount?: number;
  fetchedPdfs?: number;
  skippedNoText?: number;
  reused?: number;
  addedThisRun?: number;
  sources: { index: string; pdfHost: string };
  cards: OfficialReportCard[];
};

export type OfficialIndexDoorSpec = {
  meta: DoorMeta;
  parseIndex: (body: string) => Listing[];
  payTo: string;
  asset: string;
  firm: string;
  catalogLead: string;
  /** Extra listing gate. DOJ keeps the parser /reports/<slug> skip here. */
  acceptListing?: (row: Listing) => boolean;
  /** Drop a URL before it is written into the PDF cache. Treasury Non-508 pages. */
  rejectUrl?: (url: string, bytes?: number | null) => boolean;
};

export type OfficialIndexDoor = {
  path: string;
  manifestPath: string;
  amountAtomic: string;
  oneAmountAtomic: string;
  productId: string;
  productName: string;
  collect: (opts?: { htmlDir?: string; limit?: number }) => Promise<OfficialReportSnapshot>;
  load: () => Promise<OfficialReportSnapshot>;
  loadManifest: () => Promise<Record<string, unknown>>;
  buildManifest: (snap: OfficialReportSnapshot | null) => Record<string, unknown>;
  readSnapshot: () => OfficialReportSnapshot | null;
  isMain: (moduleUrl: string) => boolean;
  runCli: () => void;
};

function env(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}

export function envPrefix(sku: string): string {
  return sku.replace(/^\//, "").toUpperCase().replace(/-/g, "_");
}

export function isRealReportBody(text: string): boolean {
  const compact = String(text || "").replace(/\s+/g, " ").trim();
  if (compact.length < MIN_BODY_CHARS) return false;
  if (PEOPLE_ONLY.test(compact) && !/\b(report|audit|inspection|evaluation|order|opinion)\b/i.test(compact)) return false;
  if (/\bnon-508 page\b/i.test(compact) && compact.length < 2500) return false;
  return true;
}

function pdfHost(indexUrl: string): string {
  try {
    return new URL(indexUrl).origin;
  } catch {
    return indexUrl;
  }
}

function sortListings(rows: Listing[]): Listing[] {
  return [...rows].sort((a, b) => {
    const dateCmp = (b.date ?? "").localeCompare(a.date ?? "");
    if (dateCmp !== 0) return dateCmp;
    return a.id.localeCompare(b.id);
  });
}

function readNamedFile(dir: string, names: string[]): string | null {
  if (!dir) return null;
  for (const name of names) {
    const path = join(dir, name);
    if (existsSync(path)) return readFileSync(path, "utf-8");
  }
  return null;
}

function safeFileId(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9._-]/g, "_");
}

function decodeHref(raw: string): string {
  return raw.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
}

export function isPdfMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
}

export function isPdfContentType(value: string | null | undefined): boolean {
  const ct = String(value ?? "").split(";")[0].trim().toLowerCase();
  return ct === "application/pdf";
}

export function looksLikePdfUrl(url: string): boolean {
  try {
    return /\.pdf$/i.test(decodeURIComponent(new URL(url).pathname));
  } catch {
    try {
      return /\.pdf(?:$|[?#])/i.test(decodeURIComponent(url));
    } catch {
      return /\.pdf(?:$|[?#])/i.test(url);
    }
  }
}

function hrefsOf(html: string): string[] {
  const out: string[] = [];
  for (const match of html.matchAll(/href\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
    const raw = match[1] ?? match[2] ?? "";
    if (raw) out.push(decodeHref(raw));
  }
  return out;
}

const SKIP_DOC_PATH = /\.(css|js|mjs|map|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|eot)(?:$|[?#])/i;
const SKIP_DOC_DIR = /\/(?:css|js|inline-images|styles|themes)\//i;

export function firstOfficialPdf(html: string, pageUrl: string, hosts: string[], rejectUrl?: OfficialIndexDoorSpec["rejectUrl"]): string | null {
  for (const href of hrefsOf(html)) {
    const url = absUrl(href, pageUrl);
    if (!url || !looksLikePdfUrl(url) || !isOfficialUrl(url, hosts)) continue;
    if (SKIP_PDF.test(url) || rejectUrl?.(url)) continue;
    return url;
  }
  // Unquoted href=file.pdf leftovers, same as the original scanner, so existing pages stay covered.
  for (const match of html.matchAll(/href=["']?([^"'\s>]+\.pdf)(?:[?#][^"'\s>]*)?["']?/gi)) {
    const url = absUrl(decodeHref(match[1]), pageUrl);
    if (!url || !isOfficialUrl(url, hosts)) continue;
    if (SKIP_PDF.test(url) || rejectUrl?.(url)) continue;
    return url;
  }
  return null;
}

export function officialDocumentCandidates(
  html: string,
  pageUrl: string,
  hosts: string[],
  rejectUrl?: OfficialIndexDoorSpec["rejectUrl"],
): string[] {
  const scored: { url: string; score: number }[] = [];
  const seen = new Set<string>();
  for (const href of hrefsOf(html)) {
    const url = absUrl(href, pageUrl);
    if (!url || seen.has(url)) continue;
    if (!isOfficialUrl(url, hosts)) continue;
    if (looksLikePdfUrl(url)) continue;
    if (SKIP_PDF.test(url) || rejectUrl?.(url)) continue;
    if (SKIP_DOC_PATH.test(url) || SKIP_DOC_DIR.test(url)) continue;
    if (/Native-InnerFile-File/i.test(url) || /[?&]pid=SH-ControlPanel-Logo\b/i.test(url)) continue;
    let score = 0;
    if (/[?&]pid=SHT-Report-ReportFile\b/i.test(url)) score += 80;
    if (/[?&]attach=1\b/i.test(url)) score += 40;
    if (/[?&]pid=[^&#]*ReportFile/i.test(url)) score += 30;
    if (/[?&](download|file|document|attach)=/i.test(url)) score += 15;
    if (/\/(?:download|document|reports|files|media|publications)\b/i.test(url)) score += 10;
    if (score <= 0) continue;
    seen.add(url);
    scored.push({ url, score });
  }
  scored.sort((a, b) => b.score - a.score || a.url.localeCompare(b.url));
  return scored.map((row) => row.url);
}

export function createOfficialIndexDoor(spec: OfficialIndexDoorSpec): OfficialIndexDoor {
  const sku = spec.meta.path.replace(/^\//, "");
  const prefix = envPrefix(sku);
  const path = spec.meta.path;
  const manifestPath = `${path}/manifest.json`;
  const hosts = spec.meta.officialHosts;
  const host = pdfHost(spec.meta.indexUrl);

  function dir(): string {
    if (env(`${prefix}_DIR`)) return resolve(env(`${prefix}_DIR`));
    return resolve(join(homedir(), "projects/mcp-proxy/data", sku));
  }

  function snapPath(): string {
    return join(dir(), "snapshot.json");
  }

  function listingDir(): string {
    return env(`${prefix}_HTML_DIR`) || env(`${prefix}_LISTING_DIR`);
  }

  function accept(row: Listing): boolean {
    if (!row?.id || !row.title) return false;
    if (spec.acceptListing && !spec.acceptListing(row)) return false;
    if (row.pdfUrl && spec.rejectUrl?.(row.pdfUrl)) return false;
    if (row.pdfUrl && !isOfficialUrl(row.pdfUrl, hosts)) return false;
    if (row.pageUrl && !isOfficialUrl(row.pageUrl, hosts)) return false;
    if (!row.pdfUrl && !row.pageUrl) return false;
    return true;
  }

  function toCard(row: Listing, body: string, sourceUrl: string): OfficialReportCard {
    const agency = row.extra?.agency || "";
    const card: OfficialReportCard = {
      id: row.id,
      reportNumber: row.reportNumber,
      kind: row.kind,
      date: row.date,
      title: row.title,
      pageUrl: row.pageUrl,
      sourceUrl,
      firm: spec.firm,
      institution: agency || spec.firm,
      body,
    };
    if (agency) card.agency = agency;
    return card;
  }

  function keepCard(card: OfficialReportCard): boolean {
    if (!card?.id || !isRealReportBody(card.body)) return false;
    if (!isOfficialUrl(card.sourceUrl, hosts)) return false;
    if (spec.rejectUrl?.(card.sourceUrl)) return false;
    if (SKIP_PDF.test(card.sourceUrl)) return false;
    if (spec.acceptListing && !spec.acceptListing({
      id: card.id,
      reportNumber: card.reportNumber,
      kind: card.kind,
      date: card.date,
      title: card.title,
      pageUrl: card.pageUrl,
      pdfUrl: card.sourceUrl,
      extra: card.agency ? { agency: card.agency } : {},
    })) return false;
    return true;
  }

  function parseSnapshotFile(raw: unknown): OfficialReportSnapshot | null {
    if (!raw || typeof raw !== "object") return null;
    const snap = raw as OfficialReportSnapshot;
    if (snap.product !== spec.meta.productId || !Array.isArray(snap.cards)) return null;
    return snap;
  }

  function readSnapshot(): OfficialReportSnapshot | null {
    const file = snapPath();
    if (existsSync(file)) {
      try {
        const parsed = parseSnapshotFile(JSON.parse(readFileSync(file, "utf-8")));
        if (parsed) return parsed;
      } catch {
        /* corrupt */
      }
    }
    return null;
  }

  function writeSnapshot(snap: OfficialReportSnapshot): void {
    const file = snapPath();
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(snap, null, 2) + "\n");
  }

  function emptySnapshot(reason: string): OfficialReportSnapshot {
    return {
      ok: true,
      product: spec.meta.productId,
      status: "empty",
      reason,
      fetchedAt: new Date().toISOString(),
      asOf: null,
      license: spec.meta.license,
      attribution: spec.meta.attribution,
      disclaimer: spec.meta.disclaimer,
      sources: { index: spec.meta.indexUrl, pdfHost: host },
      cards: [],
    };
  }

  function assemble(cards: OfficialReportCard[], fetchedAt = new Date().toISOString()): OfficialReportSnapshot {
    const withBody = cards.filter(keepCard).sort((a, b) => `${b.date ?? ""}${b.id}`.localeCompare(`${a.date ?? ""}${a.id}`));
    const asOf = withBody.map((card) => card.date).filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
    return {
      ok: true,
      product: spec.meta.productId,
      status: withBody.length > 0 ? "ok" : "empty",
      reason: withBody.length > 0 ? null : "Official PDFs had no extractable report text.",
      fetchedAt,
      asOf,
      license: spec.meta.license,
      attribution: spec.meta.attribution,
      disclaimer: spec.meta.disclaimer,
      sources: { index: spec.meta.indexUrl, pdfHost: host },
      cards: withBody,
    };
  }

  async function fetchBytes(url: string, accept: string): Promise<Uint8Array> {
    const res = await fetch(url, {
      headers: { "User-Agent": HTTP_UA, Accept: accept },
      redirect: "follow",
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }

  function pdfToText(pdfPath: string): string {
    const helper = env(`${prefix}_PDFTOTEXT`) || "pdftotext";
    const result = spawnSync(helper, ["-layout", pdfPath, "-"], { encoding: "utf8", maxBuffer: 40 * 1024 * 1024 });
    if (result.error || result.status !== 0) return "";
    return result.stdout || "";
  }

  async function fetchPdfProbe(url: string): Promise<boolean> {
    const res = await fetch(url, {
      headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,*/*" },
      redirect: "follow",
      signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) return false;
    const bytes = new Uint8Array(await res.arrayBuffer());
    return isPdfMagic(bytes) || isPdfContentType(res.headers.get("content-type"));
  }

  async function resolvePdf(row: Listing): Promise<string | null> {
    if (row.pdfUrl && isOfficialUrl(row.pdfUrl, hosts) && !SKIP_PDF.test(row.pdfUrl) && !spec.rejectUrl?.(row.pdfUrl)) {
      return row.pdfUrl;
    }
    if (!row.pageUrl || !isOfficialUrl(row.pageUrl, hosts)) return null;
    const page = new TextDecoder().decode(await fetchBytes(row.pageUrl, "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8"));
    const fromHref = firstOfficialPdf(page, row.pageUrl, hosts, spec.rejectUrl);
    if (fromHref) return fromHref;
    for (const url of officialDocumentCandidates(page, row.pageUrl, hosts, spec.rejectUrl)) {
      try {
        if (await fetchPdfProbe(url)) return url;
      } catch {
        /* try the next official document candidate */
      }
    }
    return null;
  }

  function loadListings(htmlDir: string): Listing[] {
    const body = htmlDir ? readNamedFile(htmlDir, ["index.html", "index.json", "listing.html"]) || "" : "";
    let rows: Listing[] = [];
    try {
      rows = spec.parseIndex(body);
    } catch {
      rows = [];
    }
    return sortListings(rows.filter(accept));
  }

  async function liveListings(): Promise<Listing[]> {
    const bytes = await fetchBytes(spec.meta.indexUrl, "text/html,application/json;q=0.9,*/*;q=0.8");
    let rows: Listing[] = [];
    try {
      rows = spec.parseIndex(new TextDecoder().decode(bytes));
    } catch {
      rows = [];
    }
    return sortListings(rows.filter(accept));
  }

  async function collect(opts?: { htmlDir?: string; limit?: number }): Promise<OfficialReportSnapshot> {
    const htmlDir = opts?.htmlDir ?? listingDir();
    const listed = htmlDir ? loadListings(htmlDir) : await liveListings();
    const target = opts?.limit ?? (Number(env(`${prefix}_LIMIT`, "6")) || 6);
    const cacheDir = dir();
    mkdirSync(cacheDir, { recursive: true });
    const prior = new Map<string, OfficialReportCard>();
    for (const card of readSnapshot()?.cards ?? []) {
      if (keepCard(card)) prior.set(card.id, card);
    }
    const cards: OfficialReportCard[] = [];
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
        const localText = readNamedFile(htmlDir, [`${row.id}.txt`, `${safeFileId(row.id)}.txt`]);
        if (htmlDir && !localText) {
          skippedNoText += 1;
          continue;
        }
        let sourceUrl = row.pdfUrl && isOfficialUrl(row.pdfUrl, hosts) ? row.pdfUrl : row.pageUrl;
        const text =
          localText ??
          (await (async () => {
            const pdf = await resolvePdf(row);
            if (!pdf) return "";
            sourceUrl = pdf;
            const pdfFile = join(cacheDir, `${safeFileId(row.id)}.pdf`);
            if (!existsSync(pdfFile)) {
              const bytes = await fetchBytes(pdf, "application/pdf,*/*");
              if (spec.rejectUrl?.(pdf, bytes.length)) return "";
              if (!isPdfMagic(bytes)) return "";
              writeFileSync(pdfFile, bytes);
              fetchedPdfs += 1;
            }
            return pdfToText(pdfFile);
          })());
        if (!sourceUrl || spec.rejectUrl?.(sourceUrl)) {
          skippedNoText += 1;
          continue;
        }
        const parsed = toCard(row, text.replace(/\f/g, "\n").trim(), sourceUrl);
        if (!keepCard(parsed)) {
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
    const snap: OfficialReportSnapshot = {
      ...assemble(cards),
      listedCount: listed.length,
      fetchedPdfs,
      skippedNoText,
      reused,
      addedThisRun,
    };
    writeSnapshot(snap);
    return snap;
  }

  async function load(): Promise<OfficialReportSnapshot> {
    const cached = readSnapshot();
    if (cached && cached.cards.some(keepCard)) {
      return { ...cached, cards: cached.cards.filter(keepCard) };
    }
    try {
      return await collect();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (cached) return { ...cached, status: "stale", reason: `Live fetch failed; showing last cache. ${message}`, cards: cached.cards.filter(keepCard) };
      return emptySnapshot(`Reports are not on this host and live fetch failed. ${message}`);
    }
  }

  function buildManifest(snap: OfficialReportSnapshot | null): Record<string, unknown> {
    const cards = (snap?.cards ?? []).filter(keepCard);
    return {
      product: spec.meta.productId,
      name: spec.meta.productName,
      free: true,
      note: paidBodyCatalogNote(path, spec.catalogLead),
      license: spec.meta.license,
      attribution: spec.meta.attribution,
      disclaimer: spec.meta.disclaimer,
      payTo: spec.payTo,
      network: "base",
      asset: spec.asset,
      amountAtomic: PAGE_AMOUNT_ATOMIC,
      oneAmountAtomic: SINGLE_DOC_AMOUNT_ATOMIC,
      priceUsdc: "0.05",
      fetchedAt: snap?.fetchedAt ?? null,
      asOf: snap?.asOf ?? null,
      cardCount: cards.length,
      cards: cards.map((card) => ({
        id: card.id,
        title: card.title,
        date: card.date,
        reportNumber: card.reportNumber,
        kind: card.kind,
        firm: card.firm,
        institution: card.institution,
        ...(card.agency ? { agency: card.agency } : {}),
        sourceUrl: card.sourceUrl,
      })),
      schema: { fields: ["id", "title", "date", "reportNumber", "kind", "firm", "institution", "sourceUrl"] },
      sources: { index: spec.meta.indexUrl },
    };
  }

  function isMain(moduleUrl: string): boolean {
    const entry = process.argv[1] ? resolve(process.argv[1]) : "";
    const here = fileURLToPath(moduleUrl);
    return Boolean(entry && resolve(here) === entry);
  }

  function runCli(): void {
    collect()
      .then((snap) => {
        console.log(JSON.stringify({
          status: snap.status,
          asOf: snap.asOf,
          cardCount: snap.cards.length,
          reason: snap.reason,
          snapshot: snapPath(),
        }, null, 2));
      })
      .catch((err) => {
        console.error(err instanceof Error ? err.message : String(err));
        process.exit(1);
      });
  }

  return {
    path,
    manifestPath,
    amountAtomic: PAGE_AMOUNT_ATOMIC,
    oneAmountAtomic: SINGLE_DOC_AMOUNT_ATOMIC,
    productId: spec.meta.productId,
    productName: spec.meta.productName,
    collect,
    load,
    loadManifest: async () => buildManifest(readSnapshot()),
    buildManifest,
    readSnapshot,
    isMain,
    runCli,
  };
}
