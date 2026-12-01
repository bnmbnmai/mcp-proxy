/**
 * DOI OIG audit, inspection, and evaluation report text.
 * Index parser: src/collects/doi-oig-reports.ts. PDFs on doioig.gov. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/doi-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'DOI OIG',
  catalogLead:
    'Count plus report number, type, title, and date. Report text is the paid GET /doi-oig-reports payload. The free catalog does not include the PDF URL.',
});

export const DOI_OIG_REPORTS_PATH = door.path;
export const DOI_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const DOI_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const DOI_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDoiOigReports = door.collect;
export const loadDoiOigReports = door.load;
export const loadDoiOigReportsManifest = door.loadManifest;
export const buildDoiOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
