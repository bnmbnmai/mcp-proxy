import { DoorMeta, Listing, cleanText, absUrl, isoDate } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/dhs-oig-reports",
  productId: "dhs-oig-report-pdfs",
  productName: "DHS OIG audit, inspection, and evaluation report PDFs",
  indexUrl: "https://www.oig.dhs.gov/reports/audits-inspections-and-evaluations",
  officialHosts: ["oig.dhs.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of Homeland Security Office of Inspector General",
  disclaimer: "Unofficial cache of public DHS OIG reports; not affiliated with DHS OIG. Verify against oig.dhs.gov.",
  priceUsd: 0.05,
};

const BASE = "https://www.oig.dhs.gov/";

export function parseIndex(body: string): Listing[] {
  try {
    const out: Listing[] = [];
    const seen = new Set<string>();
    const chunks = String(body ?? "").split(/<tr[\s>]/i).slice(1);
    for (const chunk of chunks) {
      const numTd = chunk.match(/<td[^>]*class="[^"]*field-report-number[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
      if (!numTd) continue;
      const reportNumber = cleanText(numTd[1]);
      if (!/^OIG-\d{2}-\d{2,3}$/.test(reportNumber)) continue;
      const titleTd = chunk.match(/<td[^>]*class="[^"]*views-field-title[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
      if (!titleTd) continue;
      const a = titleTd[1].match(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      if (!a) continue;
      const title = cleanText(a[2]);
      if (!title) continue;
      const pdfUrl = absUrl(a[1], BASE);
      if (!pdfUrl) continue;
      const timeM = chunk.match(/<time[^>]*datetime="([^"]+)"/i);
      const date = timeM ? isoDate(timeM[1]) : null;
      const id = reportNumber.toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ id, reportNumber, kind: null, date, title, pageUrl: null, pdfUrl, extra: {} });
    }
    return out;
  } catch {
    return [];
  }
}
