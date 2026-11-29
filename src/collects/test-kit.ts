/** Shared door test runner (hand-written by Chief). Prints PASS/FAIL lines; exit code 1 on any FAIL. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { validateListings, type DoorMeta, type Listing } from "./collect-kit.js";

type OracleRow = Record<string, unknown>;
const EXTRA_KEYS = ["agency", "status", "registration", "sector", "localAuthority", "files", "bytes"];

function expectRow(o: OracleRow): Listing {
  const extra: Record<string, string> = {};
  for (const k of EXTRA_KEYS) if (o[k] !== undefined && o[k] !== null && o[k] !== "") extra[k] = String(o[k]);
  return {
    id: String(o.id), reportNumber: (o.reportNumber as string) ?? null, kind: (o.kind as string) ?? null,
    date: (o.date as string) ?? null, title: String(o.title), pageUrl: (o.pageUrl as string) ?? null,
    pdfUrl: (o.pdfUrl as string) ?? null, extra,
  };
}

export function runDoorTests(door: string, meta: DoorMeta, parseIndex: (body: string) => Listing[], wantMeta: DoorMeta): void {
  const dir = join(process.cwd(), process.env.INKLING_FIXTURES ?? "src/fixtures/inkling-collects", door);
  const files = ["index.html", "index.json"];
  let body = "";
  for (const f of files) { try { body = readFileSync(join(dir, f), "utf8"); break; } catch { /* next */ } }
  const exp = JSON.parse(readFileSync(join(dir, "expected.json"), "utf8")) as { count: number; rows: OracleRow[] };
  let fails = 0;
  const check = (name: string, fn: () => string | null) => {
    let msg: string | null;
    try { msg = fn(); } catch (e) { msg = `threw ${(e as Error)?.stack?.split("\n").slice(0, 3).join(" | ") ?? e}`; }
    if (msg) { fails++; console.log(`FAIL ${name}: ${msg}`); } else console.log(`PASS ${name}`);
  };
  check("meta matches the brief exactly", () => {
    const bad = (Object.keys(wantMeta) as (keyof DoorMeta)[]).filter((k) => JSON.stringify(meta?.[k]) !== JSON.stringify(wantMeta[k]));
    return bad.length ? `fields differ: ${bad.map((k) => `${k} got ${JSON.stringify(meta?.[k])} want ${JSON.stringify(wantMeta[k])}`).join("; ")}` : null;
  });
  check("parseIndex('') returns []", () => { const r = parseIndex(""); return Array.isArray(r) && r.length === 0 ? null : `got ${JSON.stringify(r).slice(0, 200)}`; });
  check("parseIndex(junk) does not throw and returns []", () => { const r = parseIndex("<html><body><p>nothing here</p></body></html> {not json"); return Array.isArray(r) && r.length === 0 ? null : `got ${JSON.stringify(r).slice(0, 200)}`; });
  let rows: Listing[] = [];
  check("parseIndex(fixture) returns an array", () => { rows = parseIndex(body); return Array.isArray(rows) ? null : `got ${typeof rows}`; });
  check(`row count is ${exp.count}`, () => {
    if (rows.length === exp.count) return null;
    const got = new Set(rows.map((r) => r.id));
    const want = new Set(exp.rows.map((r) => String(r.id)));
    const missing = [...want].filter((x) => !got.has(x)).slice(0, 5);
    const extraIds = [...got].filter((x) => !want.has(x)).slice(0, 5);
    return `got ${rows.length}; missing ids e.g. ${JSON.stringify(missing)}; unexpected ids e.g. ${JSON.stringify(extraIds)}`;
  });
  check("validateListings is clean", () => { const p = validateListings(wantMeta, rows); return p.length ? `${p.length} problems, e.g. ${p.slice(0, 5).join(" ; ")}` : null; });
  const idx = [...new Set([0, 1, 2, Math.floor(exp.rows.length / 2), exp.rows.length - 1])].filter((i) => i >= 0 && i < exp.rows.length);
  for (const i of idx) {
    const want = expectRow(exp.rows[i]);
    check(`row ${want.id} fields`, () => {
      const got = rows.find((r) => r?.id === want.id);
      if (!got) return `id ${want.id} not found (first got ids: ${JSON.stringify(rows.slice(0, 3).map((r) => r?.id))})`;
      const diffs: string[] = [];
      for (const k of ["reportNumber", "kind", "date", "title", "pageUrl", "pdfUrl"] as const)
        if (got[k] !== want[k]) diffs.push(`${k}: got ${JSON.stringify(got[k])} want ${JSON.stringify(want[k])}`);
      if (JSON.stringify(Object.entries(got.extra ?? {}).sort()) !== JSON.stringify(Object.entries(want.extra).sort()))
        diffs.push(`extra: got ${JSON.stringify(got.extra)} want ${JSON.stringify(want.extra)}`);
      return diffs.length ? diffs.join("; ") : null;
    });
  }
  console.log(`SUMMARY ${door} fails=${fails}`);
  if (fails) process.exitCode = 1;
}
