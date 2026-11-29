/**
 * Shared collect kit for Inkling-built index parsers (hand-written by Chief, 2026-11-29).
 * Each door file exports META (DoorMeta) and parseIndex(body) -> Listing[].
 * Pure functions only: no network, no fs, no keys. The live fetch lives in dry-run.ts.
 */

export type Listing = {
  /** Stable lowercase id, unique within the door. */
  id: string;
  /** Official report / case number as printed by the source, or null when the index has none. */
  reportNumber: string | null;
  /** Lowercase kind label (audit, accident, aviation, ...) or null. */
  kind: string | null;
  /** ISO date YYYY-MM-DD or null. */
  date: string | null;
  /** Human title with HTML entities decoded and whitespace collapsed. */
  title: string;
  /** Absolute https URL of the official detail page, or null. */
  pageUrl: string | null;
  /** Absolute https URL of the official PDF, or null when it lives on the detail page. */
  pdfUrl: string | null;
  /** Extra short string fields (agency, status, registration, sector ...). */
  extra: Record<string, string>;
};

export type DoorMeta = {
  path: string; // e.g. "/dot-oig-reports"
  productId: string;
  productName: string;
  indexUrl: string;
  officialHosts: string[]; // hostnames allowed for pageUrl/pdfUrl
  license: string;
  attribution: string;
  /** Required buyer-facing disclaimer, or null when none is required. */
  disclaimer: string | null;
  priceUsd: number;
};

export type Snapshot = {
  ok: true;
  product: string;
  path: string;
  status: "ok" | "empty";
  fetchedAt: string;
  asOf: string | null;
  license: string;
  attribution: string;
  disclaimer: string | null;
  sourceIndex: string;
  count: number;
  rows: Listing[];
};

const NAMED: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", eacute: "é", aacute: "á",
  iacute: "í", oacute: "ó", uacute: "ú", ntilde: "ñ", oslash: "ø", aring: "å", aelig: "æ",
};

/** Decode HTML entities (named, &#NN;, &#xHH;). */
export function decodeEntities(raw: string): string {
  return String(raw ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

/** Strip tags, decode entities, collapse whitespace, trim. */
export function cleanText(raw: string): string {
  return decodeEntities(String(raw ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/**
 * Parse a date to YYYY-MM-DD. Accepts: 2026-11-05..., 11/05/2026, November 5, 2026,
 * 5 November 2026, 2026.06.25, 19.03.2026. Returns null when nothing valid is found.
 */
export function isoDate(raw: string | null | undefined): string | null {
  const s = String(raw ?? "");
  const pad = (n: number) => String(n).padStart(2, "0");
  const ok = (y: number, m: number, d: number) =>
    y >= 1950 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${pad(m)}-${pad(d)}` : null;
  let m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return ok(+m[1], +m[2], +m[3]);
  m = s.match(/(\d{4})\.(\d{1,2})\.(\d{1,2})/);
  if (m) return ok(+m[1], +m[2], +m[3]);
  m = s.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/);
  if (m) return ok(+m[3], +m[2], +m[1]);
  m = s.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (m) return ok(+m[3], +m[1], +m[2]);
  m = s.match(/\b([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})\b/);
  if (m && MONTHS.includes(m[1].toLowerCase())) return ok(+m[3], MONTHS.indexOf(m[1].toLowerCase()) + 1, +m[2]);
  m = s.match(/\b(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\b/);
  if (m && MONTHS.includes(m[2].toLowerCase())) return ok(+m[3], MONTHS.indexOf(m[2].toLowerCase()) + 1, +m[1]);
  return null;
}

/** Resolve href against base; spaces encoded as %20; returns null on junk. */
export function absUrl(href: string | null | undefined, base: string): string | null {
  const h = decodeEntities(String(href ?? "").trim().replace(/^["']|["']$/g, ""));
  if (!h || h.startsWith("#") || /^(javascript|mailto|tel):/i.test(h)) return null;
  try {
    return new URL(h.replace(/ /g, "%20"), base).toString();
  } catch {
    return null;
  }
}

/** True when url is https (or http) on one of the official hosts (www. optional). */
export function isOfficialUrl(url: string | null | undefined, hosts: string[]): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    const h = u.hostname.toLowerCase().replace(/^www\./, "");
    return /^https?:$/.test(u.protocol) && hosts.some((x) => x.toLowerCase().replace(/^www\./, "") === h);
  } catch {
    return false;
  }
}

/** Problems with a parsed listing set (empty array = clean). Used by tests and the dry run. */
export function validateListings(meta: DoorMeta, rows: Listing[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const at = `row ${i} (${r?.id})`;
    if (!r || typeof r.id !== "string" || !r.id) return void out.push(`${at}: missing id`);
    if (r.id !== r.id.toLowerCase()) out.push(`${at}: id not lowercase`);
    if (seen.has(r.id)) out.push(`${at}: duplicate id`);
    seen.add(r.id);
    if (!r.title || /<|&[a-z#0-9]+;/i.test(r.title) || /\s{2,}/.test(r.title)) out.push(`${at}: title empty or not clean`);
    if (r.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) out.push(`${at}: bad date ${r.date}`);
    if (r.kind !== null && r.kind !== r.kind.toLowerCase()) out.push(`${at}: kind not lowercase`);
    if (!r.pageUrl && !r.pdfUrl) out.push(`${at}: no pageUrl or pdfUrl`);
    if (r.pageUrl && !isOfficialUrl(r.pageUrl, meta.officialHosts)) out.push(`${at}: pageUrl not official ${r.pageUrl}`);
    if (r.pdfUrl && !isOfficialUrl(r.pdfUrl, meta.officialHosts)) out.push(`${at}: pdfUrl not official ${r.pdfUrl}`);
    if (r.pdfUrl && /\s/.test(r.pdfUrl)) out.push(`${at}: pdfUrl has whitespace`);
    if (!r.extra || typeof r.extra !== "object") out.push(`${at}: extra missing`);
  });
  return out;
}

/** Build the snapshot the door would serve on its free manifest. */
export function buildSnapshot(meta: DoorMeta, rows: Listing[], fetchedAt: string): Snapshot {
  const dates = rows.map((r) => r.date).filter((d): d is string => !!d).sort();
  return {
    ok: true,
    product: meta.productId,
    path: meta.path,
    status: rows.length ? "ok" : "empty",
    fetchedAt,
    asOf: dates.length ? dates[dates.length - 1] : null,
    license: meta.license,
    attribution: meta.attribution,
    disclaimer: meta.disclaimer,
    sourceIndex: meta.indexUrl,
    count: rows.length,
    rows,
  };
}
