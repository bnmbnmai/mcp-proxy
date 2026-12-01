/**
 * DOL OIG audit report text.
 * Index parser: src/collects/dol-oig-reports.ts. PDFs on oig.dol.gov. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/dol-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'DOL OIG',
  catalogLead:
    'Count plus report number, title, and date. Report text is the paid GET /dol-oig-reports payload. The free catalog does not include the PDF URL.',
});

export const DOL_OIG_REPORTS_PATH = door.path;
export const DOL_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const DOL_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const DOL_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDolOigReports = door.collect;
export const loadDolOigReports = door.load;
export const loadDolOigReportsManifest = door.loadManifest;
export const buildDolOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
