/**
 * OSC 5 USC 1213 disclosure case-file text.
 * Index parser: src/collects/osc-disclosures.ts. Redacted PDFs on osc.gov. 17 USC 105. Whistleblower comments stay off the door.
 */

import { PAY_TO, USDC } from "./pma-ssed.js";
import { META, parseIndex } from "./collects/osc-disclosures.js";
import { createOfficialIndexDoor } from "./official-index-door.js";

const door = createOfficialIndexDoor({
  meta: META,
  parseIndex,
  payTo: PAY_TO,
  asset: USDC,
  firm: 'OSC',
  catalogLead:
    'Count plus case number, title, and date. Redacted agency-report and OSC-letter text is the paid GET /osc-disclosures payload. Whistleblower comments are not this SKU. Allegations are not findings. The free catalog does not include the PDF URL.',
});

export const OSC_DISCLOSURES_PATH = door.path;
export const OSC_DISCLOSURES_MANIFEST_PATH = door.manifestPath;
export const OSC_DISCLOSURES_AMOUNT_ATOMIC = door.amountAtomic;
export const OSC_DISCLOSURES_ONE_AMOUNT_ATOMIC = door.oneAmountAtomic;
export const PRODUCT_ID = door.productId;
export const PRODUCT_NAME = door.productName;
export const collectOscDisclosures = door.collect;
export const loadOscDisclosures = door.load;
export const loadOscDisclosuresManifest = door.loadManifest;
export const buildOscDisclosuresManifest = door.buildManifest;

if (door.isMain(import.meta.url)) door.runCli();
