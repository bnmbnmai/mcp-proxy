import { DoorMeta, Listing, cleanText, isoDate } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/dot-oig-reports",
  productId: "dot-oig-report-pdfs",
  productName: "DOT OIG audit and review report PDFs",
  indexUrl: "https://www.oig.dot.gov/audits",
  officialHosts: [
    "oig.dot.gov"
  ],
  license: "17 USC 105",
  attribution: "U.S. Department of Transportation Office of Inspector General",
  disclaimer: "Unofficial cache of public DOT OIG reports; not affiliated with DOT OIG. Verify against oig.dot.gov.",
  priceUsd: 0.05
};

export function parseIndex(body: string): Listing[] {
  try {
    const src = String(body ?? "");
    if (!src) return [];
    const times: { index: number; date: string | null }[] = [];
    const timeRe = /<time\b[^>]*\bdatetime="([^"]+)"/gi;
    let tm: RegExpExecArray | null;
    while ((tm = timeRe.exec(src)) !== null) {
      times.push({ index: tm.index, date: isoDate(tm[1]) });
    }
    const linkRe = /<a\b[^>]*?href="([^"]*\/library-item\/(\d+))"[^>]*>([\s\S]*?)<\/a>/gi;
    const rows: Listing[] = [];
    const seen = new Set<string>();
    let lm: RegExpExecArray | null;
    while ((lm = linkRe.exec(src)) !== null) {
      const num = lm[2];
      const id = `dot-oig-${num}`;
      if (seen.has(id)) continue;
      const title = cleanText(lm[3]);
      if (!title) continue;
      let date: string | null = null;
      for (let i = times.length - 1; i >= 0; i--) {
        if (times[i].index < lm.index) { date = times[i].date; break; }
      }
      seen.add(id);
      rows.push({
        id,
        reportNumber: null,
        kind: null,
        date,
        title,
        pageUrl: `https://www.oig.dot.gov/library-item/${num}`,
        pdfUrl: null,
        extra: {},
      });
    }
    return rows;
  } catch {
    return [];
  }
}
