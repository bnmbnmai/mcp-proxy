/**
 * Treasury OIG audit and evaluation report text.
 * Index parser: src/collects/treasury-oig-reports.ts. 17 USC 105.
 * Non-508 Page.pdf placeholders (~16 KB) are dropped and not cached.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/treasury-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";
import type { Listing } from "./collects/collect-kit.js";

/** The known placeholder PDF is about 16 KB. */
export const TREASURY_PLACEHOLDER_BYTES = 16 * 1024;

function placeholderName(url: string | null | undefined): boolean {
  const raw = String(url ?? "").trim();
  if (!raw) return false;
  let path = raw;
  try {
    path = decodeURIComponent(new URL(raw).pathname);
  } catch {
    try {
      path = decodeURIComponent(raw);
    } catch {
      path = raw;
    }
  }
  return /(?:^|\/)non-508 page\.pdf$/i.test(path);
}

/**
 * Drop Treasury's "Non-508 Page.pdf" placeholder.
 * A named link with no byte length is dropped before download.
 * A named file near 16 KB is the placeholder. A much larger file with that
 * basename is not the known placeholder.
 */
export function isTreasuryNon508Placeholder(url: string | null | undefined, bytes?: number | null): boolean {
  if (!placeholderName(url)) return false;
  if (bytes == null || !Number.isFinite(Number(bytes))) return true;
  return Number(bytes) <= TREASURY_PLACEHOLDER_BYTES + 8 * 1024;
}

function acceptTreasuryListing(row: Listing): boolean {
  return !isTreasuryNon508Placeholder(row.pdfUrl);
}

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: "Treasury OIG",
  catalogLead:
    "Count plus report number, agency, title, and date. Report text is the paid GET /treasury-oig-reports payload. Non-508 placeholder PDFs are not cached. The free catalog does not include the PDF URL.",
  acceptListing: acceptTreasuryListing,
  rejectUrl: isTreasuryNon508Placeholder,
});

export const TREASURY_OIG_REPORTS_PATH = door.path;
export const TREASURY_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const TREASURY_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const TREASURY_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectTreasuryOigReports = door.collect;
export const loadTreasuryOigReports = door.load;
export const loadTreasuryOigReportsManifest = door.loadManifest;
export const buildTreasuryOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
