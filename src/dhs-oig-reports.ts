/**
 * DHS OIG audit, inspection, and evaluation report text.
 * Index parser: src/collects/dhs-oig-reports.ts. PDFs on oig.dhs.gov. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/dhs-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: "DHS OIG",
  catalogLead:
    "Count plus report number, title, and date. Report text is the paid GET /dhs-oig-reports payload. The free catalog does not include the PDF URL.",
});

export const DHS_OIG_REPORTS_PATH = door.path;
export const DHS_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const DHS_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const DHS_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDhsOigReports = door.collect;
export const loadDhsOigReports = door.load;
export const loadDhsOigReportsManifest = door.loadManifest;
export const buildDhsOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
