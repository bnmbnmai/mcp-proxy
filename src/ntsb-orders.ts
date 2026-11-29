/**
 * NTSB Board opinions and orders (EA aviation, EM marine) text.
 * Index parser: src/collects/ntsb-orders.ts. PDFs on ntsb.gov. 17 USC 105.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/ntsb-orders.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: "NTSB",
  catalogLead:
    "Count plus order number, kind (aviation or marine), title, and date. Order text is the paid GET /ntsb-orders payload. The free catalog does not include the PDF URL.",
});

export const NTSB_ORDERS_PATH = door.path;
export const NTSB_ORDERS_MANIFEST_PATH = door.manifestPath;
export const NTSB_ORDERS_AMOUNT_ATOMIC = door.amountAtomic;
export const NTSB_ORDERS_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectNtsbOrders = door.collect;
export const loadNtsbOrders = door.load;
export const loadNtsbOrdersManifest = door.loadManifest;
export const buildNtsbOrdersManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
