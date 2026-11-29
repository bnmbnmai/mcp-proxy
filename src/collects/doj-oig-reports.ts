import { cleanText, isoDate, absUrl, isOfficialUrl } from "./collect-kit.js";
import type { DoorMeta, Listing } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/doj-oig-reports",
  productId: "doj-oig-report-pdfs",
  productName: "DOJ OIG audit, inspection, and evaluation report PDFs",
  indexUrl: "https://oig.justice.gov/reports",
  officialHosts: ["oig.justice.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of Justice Office of the Inspector General",
  disclaimer: "Unofficial cache of public DOJ OIG reports; not affiliated with DOJ OIG. Verify against oig.justice.gov.",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  const out: Listing[] = [];
  try {
    const html = String(body ?? "");
    if (!html) return [];
    const blocks = html.split('<div class="views-row">').slice(1);
    for (const block of blocks) {
      try {
        const dMatch = block.match(/datetime="([^"]+)"/);
        if (!dMatch) continue;
        const date = isoDate(dMatch[1]);
        if (!date) continue;
        // Skip rule: only /reports/<slug>. The Semiannual Report to Congress on this
        // index (/semiannual-report-congress-...) is not a DOJ OIG report card.
        const aMatch = block.match(/<a href="(\/reports\/[a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/);
        if (!aMatch) continue;
        const slug = aMatch[1].replace(/^\/reports\//, "");
        const title = cleanText(aMatch[2]);
        if (!title) continue;
        const kMatch = block.match(/<span>Type: <\/span><span>([\s\S]*?)<\/span>/);
        const kind = kMatch ? cleanText(kMatch[1]).toLowerCase() || null : null;
        const pageUrl = absUrl("/reports/" + slug, META.indexUrl);
        if (!pageUrl || !isOfficialUrl(pageUrl, META.officialHosts)) continue;
        out.push({
          id: slug,
          reportNumber: null,
          kind,
          date,
          title,
          pageUrl,
          pdfUrl: null,
          extra: {},
        });
      } catch { /* skip bad row */ }
    }
  } catch { /* return what we have */ }
  return out;
}
