import { DoorMeta, Listing, cleanText, isoDate } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/usda-oig-reports",
  productId: "usda-oig-report-pdfs",
  productName: "USDA OIG audit and inspection report PDFs",
  indexUrl: "https://www.oig.usda.gov/reports/list/audit",
  officialHosts: ["oig.usda.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of Agriculture Office of Inspector General",
  disclaimer: "Unofficial cache of public USDA OIG reports; not affiliated with USDA OIG. Verify against oig.usda.gov.",
  priceUsd: 0.05
};

export function parseIndex(body: string): Listing[] {
  try {
    if (!body) return [];
    const pieces = body.split("<time datetime=").slice(1);
    const out: Listing[] = [];
    const seen = new Set<string>();
    for (const piece of pieces) {
      try {
        const dm = piece.match(/^"([^"]+)"/);
        if (!dm) continue;
        const date = isoDate(dm[1].slice(0, 10));
        const link = piece.match(/<a[^>]+href="\/reports\/(audit|inspection-evaluation)\/([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        if (!link) continue;
        const kind = link[1];
        const slug = link[2];
        const title = cleanText(link[3]);
        if (!title) continue;
        const rm = piece.match(/Report Number:<\/div>[\s\S]*?>([^<]+)</);
        if (!rm) continue;
        const reportNumber = rm[1].trim();
        if (!reportNumber) continue;
        const id = "usda-" + reportNumber.toLowerCase();
        if (seen.has(id)) continue;
        seen.add(id);
        out.push({
          id,
          reportNumber,
          kind,
          date,
          title,
          pageUrl: `https://www.oig.usda.gov/reports/${kind}/${slug}`,
          pdfUrl: null,
          extra: {}
        });
      } catch { /* skip bad row */ }
    }
    return out;
  } catch {
    return [];
  }
}
