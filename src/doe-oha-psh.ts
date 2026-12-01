/**
 * DOE OHA personnel security hearing decision text.
 * Index parser: src/collects/doe-oha-psh.ts. PDFs on energy.gov. 17 USC 105. Individuals are redacted by DOE.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/doe-oha-psh.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'DOE OHA',
  catalogLead:
    'Count plus decision number, title, and date. Decision text is the paid GET /doe-oha-psh payload. Individuals are redacted by DOE. The free catalog does not include the PDF URL.',
});

export const DOE_OHA_PSH_PATH = door.path;
export const DOE_OHA_PSH_MANIFEST_PATH = door.manifestPath;
export const DOE_OHA_PSH_AMOUNT_ATOMIC = door.amountAtomic;
export const DOE_OHA_PSH_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectDoeOhaPsh = door.collect;
export const loadDoeOhaPsh = door.load;
export const loadDoeOhaPshManifest = door.loadManifest;
export const buildDoeOhaPshManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
