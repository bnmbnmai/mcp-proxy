import { type Listing, type DoorMeta, cleanText, decodeEntities, absUrl } from "./collect-kit.js";

export const META: DoorMeta = {
  path: "/osc-disclosures",
  productId: "osc-1213-disclosure-case-files",
  productName: "US Office of Special Counsel 5 USC 1213 whistleblower disclosure case files (redacted PDFs)",
  indexUrl: "https://osc.gov/cases",
  officialHosts: ["osc.gov"],
  license: "17 USC 105",
  attribution: "U.S. Office of Special Counsel",
  disclaimer: "Unofficial cache of redacted OSC public case files; agency reports and OSC letters only, whistleblower comments excluded. Allegations are not findings. Verify against osc.gov.",
  priceUsd: 0.05,
};

export function parseIndex(body: string): Listing[] {
  if (!body) return [];
  const out: Listing[] = [];
  try {
    const parts = body.split('data-case-card="true"');
    for (let i = 1; i < parts.length; i++) {
      const chunk = parts[i];
      try {
        const titleM = chunk.match(/<span[^>]*data-case-title="true"[^>]*>([\s\S]*?)<\/span>/);
        const reportNumber = cleanText(titleM ? titleM[1] : "");
        if (!reportNumber) continue;
        const agencyM = chunk.match(/<span[^>]*data-case-agency="true"[^>]*>([\s\S]*?)<\/span>/);
        const agency = agencyM ? cleanText(agencyM[1]) : "";
        const timeM = chunk.match(/<time[^>]*datetime="([^"]+)"/);
        const date = timeM ? timeM[1].trim() : null;
        const filesM = chunk.match(/data-case-files="([^"]*)"/);
        let files: { label: string; href: string }[] = [];
        if (filesM) {
          try {
            const parsed = JSON.parse(decodeEntities(filesM[1]));
            if (Array.isArray(parsed)) {
              files = parsed
                .map((f) => ({ label: String((f as { label?: unknown })?.label ?? ""), href: String((f as { href?: unknown })?.href ?? "") }))
                .filter((f) => f.label && f.href);
            }
          } catch {
            files = [];
          }
        }
        const remaining = files.filter((f) => !/whistleblower|comment/i.test(f.label + " " + f.href));
        const agencyFile = remaining.find((f) => /agency report/i.test(f.label));
        const chosen = agencyFile ?? remaining[0] ?? null;
        const pdfUrl = chosen ? absUrl(chosen.href.trim(), "https://osc.gov/") : null;
        const title = (reportNumber + " " + agency).trim();
        const extra: Record<string, string> = {};
        if (agency) extra.agency = agency;
        extra.files = String(remaining.length);
        out.push({
          id: reportNumber.toLowerCase(),
          reportNumber,
          kind: null,
          date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null,
          title,
          pageUrl: null,
          pdfUrl,
          extra,
        });
      } catch {
        continue;
      }
    }
  } catch {
    return [];
  }
  return out;
}
