/**
 * NZ TAIC final inquiry report text (aviation, rail, maritime).
 * Index parser: src/collects/taic-reports.ts. Official PDFs on taic.org.nz.
 * License: CC BY 4.0 (Crown copyright, Transport Accident Investigation Commission).
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/taic-reports.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'TAIC',
  catalogLead:
    'Count plus report number, title, and date. Report text is the paid GET /taic-reports payload. The free catalog does not include the PDF URL.',
});

export const TAIC_REPORTS_PATH = door.path;
export const TAIC_REPORTS_MANIFEST_PATH = door.manifestPath;
export const TAIC_REPORTS_AMOUNT_ATOMIC = door.amountAtomic;
export const TAIC_REPORTS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectTaicReports = door.collect;
export const loadTaicReports = door.load;
export const loadTaicReportsManifest = door.loadManifest;
export const buildTaicReportsManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
