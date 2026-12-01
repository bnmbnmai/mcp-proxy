/**
 * USDA OIG audit and inspection report text.
 * Index parser: src/collects/usda-oig-reports.ts. PDFs on oig.usda.gov. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/usda-oig-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'USDA OIG',
  catalogLead:
    'Count plus report number, type, title, and date. Report text is the paid GET /usda-oig-reports payload. The free catalog does not include the PDF URL.',
});

export const USDA_OIG_REPORTS_PATH = door.path;
export const USDA_OIG_REPORTS_MANIFEST_PATH = door.manifestPath;
export const USDA_OIG_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const USDA_OIG_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectUsdaOigReports = door.collect;
export const loadUsdaOigReports = door.load;
export const loadUsdaOigReportsManifest = door.loadManifest;
export const buildUsdaOigReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
