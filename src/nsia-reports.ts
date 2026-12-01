/**
 * NSIA aviation investigation report text.
 * Index parser: src/collects/nsia-reports.ts. Official PDFs on nsia.no via ReportFile attach links.
 * License: Norwegian Copyright Act section 14 (public reports; text only).
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/nsia-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'NSIA',
  catalogLead:
    'Count plus report number, title, and date. Report text is the paid GET /nsia-reports payload. The free catalog does not include the PDF URL.',
});

export const NSIA_REPORTS_PATH = door.path;
export const NSIA_REPORTS_MANIFEST_PATH = door.manifestPath;
export const NSIA_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const NSIA_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectNsiaReports = door.collect;
export const loadNsiaReports = door.load;
export const loadNsiaReportsManifest = door.loadManifest;
export const buildNsiaReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
