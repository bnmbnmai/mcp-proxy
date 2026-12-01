/**
 * JTSB aircraft accident and serious incident report text.
 * Index parser: src/collects/jtsb-reports.ts. PDFs on jtsb.mlit.go.jp. Public Data License 1.0 (PDL1.0).
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/jtsb-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'JTSB',
  catalogLead:
    'Count plus report number, title, and date. Report text is the paid GET /jtsb-reports payload. The free catalog does not include the PDF URL.',
});

export const JTSB_REPORTS_PATH = door.path;
export const JTSB_REPORTS_MANIFEST_PATH = door.manifestPath;
export const JTSB_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const JTSB_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectJtsbReports = door.collect;
export const loadJtsbReports = door.load;
export const loadJtsbReportsManifest = door.loadManifest;
export const buildJtsbReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
