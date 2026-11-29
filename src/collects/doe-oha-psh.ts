import { DoorMeta, Listing, cleanText, decodeEntities, isoDate, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/doe-oha-psh",
  productId: "doe-oha-personnel-security-decisions",
  productName: "DOE Office of Hearings and Appeals personnel security hearing decisions (PSH) PDFs",
  indexUrl: "https://www.energy.gov/oha/listings/security-cases",
  officialHosts: ["energy.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of Energy Office of Hearings and Appeals",
  disclaimer: "Unofficial cache of public DOE OHA decisions; individuals are redacted by DOE. Not affiliated with DOE. Verify against energy.gov/oha.",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  try {
    const out: Listing[] = [];
    const pieces = String(body ?? "").split("<article about=");
    for (let i = 1; i < pieces.length; i++) {
      try {
        const p = pieces[i];
        const m = p.match(/^"(\/oha\/articles\/[^"]+)"/);
        if (!m) continue;
        const slugPath = m[1];
        const slug = slugPath.replace(/^\/oha\/articles\//, "");
        if (!slug) continue;
        const dt = p.match(/datetime="([^"]+)"/);
        const date = dt ? isoDate(dt[1]) : null;
        const tMatch = p.match(/<span[^>]*class="[^"]*field field--string field--title[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
        const title = tMatch ? cleanText(tMatch[1]) : "";
        if (!title) continue;
        const rn = title.match(/\bPSH-\d{2}-\d{4}\b/i);
        if (!rn) continue;
        const reportNumber = rn[0].toUpperCase();
        out.push({
          id: reportNumber.toLowerCase(),
          reportNumber,
          kind: null,
          date,
          title,
          pageUrl: absUrl(`/oha/articles/${slug}`, META.indexUrl),
          pdfUrl: null,
          extra: {},
        });
      } catch {
        continue;
      }
    }
    return out;
  } catch {
    return [];
  }
}
