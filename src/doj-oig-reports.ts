/**
 * DOJ OIG audit, inspection, and evaluation report text.
 * Index parser: src/collects/doj-oig-reports.ts. 17 USC 105.
 * Parser skip: only /reports/<slug>. The Semiannual Report to Congress
 * (/semiannual-report-congress-...) on the same index is not this door.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/doj-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";
import type { Listing } from "./collects/collect-kit.js";

/** Same skip as the parser: href must be /reports/<slug>. */
export function isDojReportPath(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    return /^\/reports\/[a-z0-9-]+$/.test(new URL(url).pathname);
  } catch {
    return false;
  }
}

function acceptDojListing(row: Listing): boolean {
  return isDojReportPath(row.pageUrl);
}

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: "DOJ OIG",
  catalogLead:
    "Count plus title, type, and date. Report text is the paid GET /doj-oig-reports payload. Semiannual reports to Congress are not this SKU. The free catalog does not include the report or PDF URL.",
  acceptListing: acceptDojListing,
});

export const DOJ_OIG_REPORTS_PATH = door.path;
export const DOJ_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const DOJ_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const DOJ_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDojOigReports = door.collect;
export const loadDojOigReports = door.load;
export const loadDojOigReportsManifest = door.loadManifest;
export const buildDojOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
