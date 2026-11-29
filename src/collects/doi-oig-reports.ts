import { DoorMeta, Listing, cleanText, isoDate, isOfficialUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/doi-oig-reports",
  productId: "doi-oig-report-pdfs",
  productName: "DOI OIG audit, inspection, and evaluation report PDFs",
  indexUrl: "https://www.doioig.gov/reports",
  officialHosts: ["doioig.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of the Interior Office of Inspector General",
  disclaimer: "Unofficial cache of public DOI OIG reports; not affiliated with DOI OIG. Verify against doioig.gov.",
  priceUsd: 0.05,
};

const ALLOWED = new Set(["audit", "inspection", "evaluation", "inspection-evaluation"]);

export function parseIndex(body: string): Listing[] {
  const out: Listing[] = [];
  try {
    if (!body) return out;
    const parts = body.split("<time datetime=");
    for (let i = 1; i < parts.length; i++) {
      const piece = parts[i];
      const date = isoDate(piece.slice(1, 11)); // after opening quote: 10 chars
      const link = piece.match(/<a\b[^>]*href="\/reports\/([^/"]+)\/([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!link) continue;
      const type = link[1].toLowerCase();
      if (!ALLOWED.has(type)) continue;
      const slug = link[2];
      const numIdx = piece.indexOf("Report Number</div>");
      if (numIdx === -1) continue;
      const after = piece.slice(numIdx + "Report Number</div>".length);
      const numMatch = after.match(/<div class="field__item">([\s\S]*?)<\/div>/i);
      if (!numMatch) continue;
      const reportNumber = cleanText(numMatch[1]).trim();
      if (!reportNumber) continue;
      const title = cleanText(link[3]);
      if (!title) continue;
      const id = "doi-" + reportNumber.toLowerCase();
      const pageUrl = "https://www.doioig.gov/reports/" + type + "/" + slug;
      if (!isOfficialUrl(pageUrl, META.officialHosts)) continue;
      out.push({
        id,
        reportNumber,
        kind: type,
        date,
        title,
        pageUrl,
        pdfUrl: null,
        extra: {},
      });
    }
  } catch {
    return out;
  }
  return out;
}
