import { DoorMeta, Listing, cleanText, isoDate } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/taic-reports",
  productId: "taic-final-inquiry-reports",
  productName: "NZ TAIC final inquiry reports (aviation, rail, maritime)",
  indexUrl: "https://taic.org.nz/inquiries-recommendations?type=investigation&field_status%5B260%5D=260",
  officialHosts: ["taic.org.nz"],
  license: "CC BY 4.0 (Crown copyright, Transport Accident Investigation Commission)",
  attribution: "Transport Accident Investigation Commission (New Zealand), CC BY 4.0",
  disclaimer: "Source: Transport Accident Investigation Commission, licensed CC BY 4.0; unofficial copy. TAIC inquiries are for safety, not to assign blame or liability (ICAO Annex 13).",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  try {
    const parts = String(body ?? "").split('<div class="card card-type--inquiry');
    const rows: Listing[] = [];
    for (let i = 1; i < parts.length; i++) {
      try {
        const chunk = parts[i];
        const inc = chunk.match(/<span class="card__incident">([\s\S]*?)<\/span>/);
        if (!inc) continue;
        const reportNumber = cleanText(inc[1]);
        if (!/^[A-Z]{2}-\d{4}-\d{3}$/.test(reportNumber)) continue;

        const link = chunk.match(/<a href="\/inquiry\/([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
        if (!link) continue;
        const slug = link[1].trim();
        const title = cleanText(link[2]);
        if (!slug || !title) continue;

        const mode = chunk.match(/mode-icon--([a-z]+)/i);
        const kind = mode ? mode[1].toLowerCase() : null;

        const pill = chunk.match(/<span class="card__pill">([\s\S]*?)<\/span>/i);
        const status = pill ? cleanText(pill[1]) : null;

        let date: string | null = null;
        const ds = [...title.matchAll(/\b\d{1,2}\s+[A-Za-z]+\s+\d{4}\b/g)];
        if (ds.length) date = isoDate(ds[ds.length - 1][0]);

        const extra: Record<string, string> = {};
        if (status) extra.status = status;

        rows.push({
          id: reportNumber.toLowerCase(),
          reportNumber,
          kind,
          date,
          title,
          pageUrl: "https://www.taic.org.nz/inquiry/" + slug,
          pdfUrl: null,
          extra,
        });
      } catch {
        continue;
      }
    }
    return rows;
  } catch {
    return [];
  }
}
