import { DoorMeta, Listing, cleanText, isoDate, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/jtsb-reports",
  productId: "jtsb-aircraft-accident-report-pdfs",
  productName: "Japan Transport Safety Board aircraft accident and serious incident report PDFs",
  indexUrl: "https://jtsb.mlit.go.jp/airrep.html",
  officialHosts: ["jtsb.mlit.go.jp"],
  license: "Public Data License 1.0 (PDL1.0), Japan",
  attribution: "Source: Japan Transport Safety Board website (https://jtsb.mlit.go.jp/)",
  disclaimer: "Source: Japan Transport Safety Board (PDL1.0); unofficial copy, third-party material excluded. JTSB investigations are to prevent accidents, not to apportion blame (ICAO Annex 13).",
  priceUsd: 0.05,
};

const BASE = "https://jtsb.mlit.go.jp/";

export function parseIndex(body: string): Listing[] {
  const out: Listing[] = [];
  const seen = new Set<string>();
  try {
    if (!body) return out;
    const rows = body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);
    for (const row of rows) {
      try {
        const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => c[1]);
        if (cells.length < 10) continue;
        const links = cells[9];
        const ja = links.match(/aircraft\/rep-(?:acci|inci)\/((A[AI]\d{4}-\d+-\d+)[^"']*)\.pdf/i);
        if (!ja) continue;
        const reportNumber = ja[2].toUpperCase();
        const id = reportNumber.toLowerCase();
        if (seen.has(id)) continue;
        const engl = links.match(/href=["'](eng-air_report\/[^"']+?\.pdf)["']/i);
        const pdfUrl = absUrl(engl ? engl[1] : ja[0], BASE);
        if (!pdfUrl) continue;
        const registration = cleanText(cells[7]);
        const title = (cleanText(cells[6]) + " " + registration + " " + cleanText(cells[8])).replace(/\s+/g, " ").trim();
        if (!title) continue;
        seen.add(id);
        out.push({
          id,
          reportNumber,
          kind: cleanText(cells[2]).toLowerCase() || null,
          date: isoDate(cleanText(cells[1])),
          title,
          pageUrl: null,
          pdfUrl,
          extra: { registration },
        });
      } catch { /* skip row */ }
    }
  } catch { /* fall through */ }
  return out;
}
