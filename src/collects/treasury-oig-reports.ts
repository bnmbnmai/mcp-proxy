import { DoorMeta, Listing, cleanText, isoDate, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/treasury-oig-reports",
  productId: "treasury-oig-report-pdfs",
  productName: "Treasury OIG audit and evaluation report PDFs",
  indexUrl: "https://oig.treasury.gov/reports/audit-and-evaluation/",
  officialHosts: ["oig.treasury.gov"],
  license: "17 USC 105",
  attribution: "U.S. Department of the Treasury Office of Inspector General",
  disclaimer: "Unofficial cache of public Treasury OIG reports; not affiliated with Treasury OIG. Verify against oig.treasury.gov.",
  priceUsd: 0.05,
};

const BASE = "https://oig.treasury.gov/";

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp("(?:^|\\s)" + name + "=(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
  if (!m) return null;
  return m[1] ?? m[2] ?? m[3] ?? null;
}

export function parseIndex(body: string): Listing[] {
  const rows: Listing[] = [];
  if (!body) return rows;
  try {
    const trs = body.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) ?? [];
    const seen = new Set<string>();
    for (const tr of trs) {
      const trOpen = tr.match(/<tr\b[^>]*>/i)?.[0] ?? "";
      const datetime = attr(trOpen, "datetime") ?? tr.match(/<time[^>]*datetime=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(0);
      const dtMatch = tr.match(/datetime=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const rawDate = dtMatch ? (dtMatch[1] ?? dtMatch[2] ?? dtMatch[3]) : null;
      void datetime;
      const date = isoDate(rawDate);
      // agency cell
      const agCell = tr.match(/<td[^>]*class="[^"]*field-agency[^"]*"[^>]*>([\s\S]*?)<\/td>/i);
      const agency = agCell ? cleanText(agCell[1]) : "";
      // title + pdf link
      const aM = tr.match(/<a\b[^>]*href=(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/i);
      if (!aM) continue;
      const href = aM[1] ?? aM[2] ?? aM[3] ?? "";
      const title = cleanText(aM[4]);
      const rm = title.match(/^(OIG-(?:CA-)?\d{2}-\d{2,3})\b/);
      if (!rm) continue;
      const reportNumber = rm[1];
      const id = reportNumber.toLowerCase();
      if (seen.has(id)) continue;
      seen.add(id);
      const pdfUrl = absUrl(href, BASE);
      if (!pdfUrl) continue;
      const extra: Record<string, string> = {};
      if (agency) extra.agency = agency;
      rows.push({
        id,
        reportNumber,
        kind: null,
        date,
        title,
        pageUrl: null,
        pdfUrl,
        extra,
      });
    }
  } catch {
    return [];
  }
  return rows;
}
