import type { DoorMeta, Listing } from "./collect-kit.js";
import { isoDate } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/ntsb-orders",
  productId: "ntsb-board-opinions-orders",
  productName: "NTSB Board Opinions and Orders (EA aviation certificate appeals, EM marine) PDFs",
  indexUrl: "https://www.ntsb.gov/legal/alj/_api/web/lists/getbyTitle('OnO%20Documents')/items?%24top=40&%24orderby=Created+desc&%24select=Id%2cCreated%2cFile%2fName%2cFile%2fServerRelativeUrl%2cFile%2fLength&%24expand=File",
  officialHosts: ["ntsb.gov"],
  license: "17 USC 105",
  attribution: "National Transportation Safety Board, Office of Administrative Law Judges / Board",
  disclaimer: "Unofficial cache of public NTSB Board opinions and orders; not affiliated with NTSB. Verify against ntsb.gov.",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  let data: unknown;
  try { data = JSON.parse(body); } catch { return []; }
  if (!data || typeof data !== "object") return [];
  const value = (data as { value?: unknown }).value;
  if (!Array.isArray(value)) return [];
  const rows: Listing[] = [];
  const seen = new Set<string>();
  for (const rawItem of value) {
    try {
      if (!rawItem || typeof rawItem !== "object") continue;
      const item = rawItem as { Created?: unknown; File?: unknown };
      const f = item.File as { Length?: unknown; ServerRelativeUrl?: unknown } | null;
      const url = f && typeof f.ServerRelativeUrl === "string" ? f.ServerRelativeUrl : "";
      const m = url.match(/^\/legal\/alj\/OnODocuments\/(Aviation|MARINE)\/(\d+)\.pdf$/i);
      if (!m) continue;
      const folder = m[1].toLowerCase();
      const prefix = folder === "aviation" ? "EA" : "EM";
      const reportNumber = `${prefix}-${m[2]}`;
      const id = reportNumber.toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      const extra: Record<string, string> = {};
      if (f && f.Length !== undefined && f.Length !== null && String(f.Length).trim() !== "") {
        extra.bytes = String(f.Length);
      }
      rows.push({
        id,
        reportNumber,
        kind: folder,
        date: isoDate(typeof item.Created === "string" ? item.Created : null),
        title: "NTSB Order No. " + reportNumber,
        pageUrl: null,
        pdfUrl: "https://www.ntsb.gov" + url,
        extra,
      });
    } catch { /* skip bad row */ }
  }
  return rows;
}
