/**
 * Live dry run for Inkling-built collects (hand-written by Chief). Read-only GETs against the official source,
 * writes snapshots to ./dryrun/<door>.json (never to production data). Usage:
 *   node build/collects/dry-run.js <door> [<door> ...]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildSnapshot, validateListings, absUrl, isOfficialUrl, type DoorMeta, type Listing } from "./collect-kit.js";

const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(url: string, accept = "text/html,application/json;q=0.9,*/*;q=0.8"): Promise<{ status: number; bytes: Uint8Array; type: string }> {
  const r = await fetch(url, { headers: { "User-Agent": UA, Accept: accept, "Accept-Language": "en-US,en;q=0.9" }, redirect: "follow", signal: AbortSignal.timeout(60000) });
  return { status: r.status, bytes: new Uint8Array(await r.arrayBuffer()), type: r.headers.get("content-type") ?? "" };
}

/** Generic detail-page resolver: first official .pdf link on the page. */
export function firstPdfLink(html: string, pageUrl: string, hosts: string[]): string | null {
  for (const m of html.matchAll(/href=["']?([^"'\s>]+\.pdf)(?:[?#][^"'\s>]*)?["']?/gi)) {
    const u = absUrl(m[1], pageUrl);
    if (u && isOfficialUrl(u, hosts) && !/semiannual|highlights|work[ _%20-]*plan/i.test(u)) return u;
  }
  return null;
}

async function dryRun(door: string): Promise<Record<string, unknown>> {
  const mod = (await import(`./${door}.js`)) as { META: DoorMeta; parseIndex: (b: string) => Listing[] };
  const meta = mod.META;
  const fetchedAt = new Date().toISOString();
  const res: Record<string, unknown> = { door, indexUrl: meta.indexUrl, fetchedAt };
  const idx = await get(meta.indexUrl);
  res.indexStatus = idx.status;
  res.indexBytes = idx.bytes.length;
  const body = new TextDecoder().decode(idx.bytes);
  let rows: Listing[] = [];
  try { rows = mod.parseIndex(body); } catch (e) { res.parseError = String(e); }
  const problems = validateListings(meta, rows);
  const snap = buildSnapshot(meta, rows, fetchedAt);
  res.count = rows.length;
  res.asOf = snap.asOf;
  res.problems = problems.slice(0, 10);
  res.problemCount = problems.length;
  res.disclaimer = meta.disclaimer;
  res.license = meta.license;
  // Resolve up to 2 PDFs (newest first) to prove the paid body exists.
  const sample = [...rows].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 2);
  const pdfs: Record<string, unknown>[] = [];
  for (const r of sample) {
    await sleep(1500);
    let pdf = r.pdfUrl;
    const one: Record<string, unknown> = { id: r.id, date: r.date };
    try {
      if (!pdf && r.pageUrl) {
        const p = await get(r.pageUrl);
        one.pageStatus = p.status;
        pdf = firstPdfLink(new TextDecoder().decode(p.bytes), r.pageUrl, meta.officialHosts);
        await sleep(1500);
      }
      one.pdfUrl = pdf;
      if (pdf) {
        const f = await get(pdf, "application/pdf,*/*;q=0.8");
        const magic = new TextDecoder().decode(f.bytes.slice(0, 5));
        Object.assign(one, { pdfStatus: f.status, bytes: f.bytes.length, isPdf: magic === "%PDF-", sha256: createHash("sha256").update(f.bytes).digest("hex").slice(0, 16) });
      }
    } catch (e) { one.error = String(e).slice(0, 200); }
    pdfs.push(one);
  }
  res.pdfSample = pdfs;
  mkdirSync("dryrun", { recursive: true });
  writeFileSync(`dryrun/${door}.json`, JSON.stringify({ result: res, snapshot: snap }, null, 1));
  return res;
}

const doors = process.argv.slice(2);
for (const d of doors) {
  try {
    const r = await dryRun(d);
    console.log(JSON.stringify(r));
  } catch (e) {
    console.log(JSON.stringify({ door: d, error: String(e).slice(0, 300) }));
  }
  await sleep(2000);
}
