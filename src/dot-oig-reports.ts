/**
 * DOT OIG audit and review report text.
 * Index parser: src/collects/dot-oig-reports.ts. PDFs live on the library-item page. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/dot-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: "DOT OIG",
  catalogLead:
    "Count plus library id, title, and date. Report text is the paid GET /dot-oig-reports payload. The free catalog does not include the library-item or PDF URL.",
});

export const DOT_OIG_REPORTS_PATH = door.path;
export const DOT_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const DOT_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const DOT_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDotOigReports = door.collect;
export const loadDotOigReports = door.load;
export const loadDotOigReportsManifest = door.loadManifest;
export const buildDotOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
