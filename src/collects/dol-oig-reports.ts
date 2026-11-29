import { DoorMeta, Listing, cleanText, isoDate, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/dol-oig-reports",
  productId: "dol-oig-report-pdfs",
  productName: "DOL OIG audit report PDFs",
  indexUrl: "https://www.oig.dol.gov/audit-reports-results.htm?s=&y=2026&a=all",
  officialHosts: ["oig.dol.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of Labor Office of Inspector General",
  disclaimer: "Unofficial cache of public DOL OIG reports; not affiliated with DOL OIG. Verify against oig.dol.gov.",
  priceUsd: 0.05,
};

const BASE = "https://www.oig.dol.gov/";

export function parseIndex(body: string): Listing[] {
  try {
    if (!body) return [];
    const rows: Listing[] = [];
    const liRe = /<li>((?:(?!<li>)[\s\S])*?)<br>\s*Report No\.\s*([0-9A-Z-]+)\s*\(([^)]+)\)<\/li>/gi;
    let m: RegExpExecArray | null;
    while ((m = liRe.exec(body)) !== null) {
      const title = cleanText(m[1]);
      const num = m[2].trim();
      const date = isoDate(m[3]);
      // search for first .pdf href after this </li> before next <li> or </ol>
      const segStart = liRe.lastIndex;
      const rest = body.slice(segStart);
      const nextLi = rest.search(/<li>|<\/ol>/i);
      const seg = nextLi === -1 ? rest : rest.slice(0, nextLi);
      const pdfM = seg.match(/href=['"]([^'"]+\.pdf[^'"]*)['"]/i);
      if (!pdfM) continue; // skip: no pdf link
      const pdfUrl = absUrl(pdfM[1], BASE);
      if (!pdfUrl) continue;
      if (!title) continue;
      rows.push({
        id: "dol-" + num.toLowerCase(),
        reportNumber: num,
        kind: null,
        date,
        title,
        pageUrl: null,
        pdfUrl,
        extra: {},
      });
    }
    return rows;
  } catch {
    return [];
  }
}
