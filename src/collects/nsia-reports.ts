import { DoorMeta, Listing, cleanText, isoDate, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/nsia-reports",
  productId: "nsia-aviation-report-pdfs",
  productName: "Norwegian Safety Investigation Authority (NSIA) aviation investigation reports",
  indexUrl: "https://www.nsia.no/Aviation/Published-reports",
  officialHosts: ["nsia.no"],
  license: "Norwegian Copyright Act section 14 (public reports; text only)",
  attribution: "Statens havarikommisjon (Norwegian Safety Investigation Authority), nsia.no",
  disclaimer: "Source: NSIA (nsia.no); unofficial text copy. NSIA investigations are to improve safety, not to apportion blame or liability (ICAO Annex 13).",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  const rows: Listing[] = [];
  if (!body) return rows;
  try {
    const trRe = /<tr[\s>][\s\S]*?<\/tr>/gi;
    let tm: RegExpExecArray | null;
    while ((tm = trRe.exec(body)) !== null) {
      const tr = tm[0];
      const hrefMatch = tr.match(/<a\b[^>]*?href=["']([^"']+)["']/i);
      if (!hrefMatch) continue;
      const href = hrefMatch[1];
      const cells: string[] = [];
      const tdRe = /<td[\s>][\s\S]*?<\/td>/gi;
      let cm: RegExpExecArray | null;
      while ((cm = tdRe.exec(tr)) !== null) cells.push(cleanText(cm[0]));
      if (cells.length < 5) continue;
      if (!/^\d{4}\/\d{2}$/.test(cells[0])) continue;
      const reportNumber = cells[0];
      const date = isoDate(cells[3]);
      const title = [cells[1], cells[2], cells[4]].filter(Boolean).join(" ").trim();
      if (!title) continue;
      const pageUrl = absUrl(href, "https://www.nsia.no");
      if (!pageUrl) continue;
      rows.push({
        id: "nsia-av-" + reportNumber.replace("/", "-"),
        reportNumber,
        kind: "aviation",
        date,
        title,
        pageUrl,
        pdfUrl: null,
        extra: {},
      });
    }
  } catch {
    return rows;
  }
  return rows;
}
