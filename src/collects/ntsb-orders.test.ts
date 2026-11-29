import { META, parseIndex } from "./ntsb-orders.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/ntsb-orders",
  "productId": "ntsb-board-opinions-orders",
  "productName": "NTSB Board Opinions and Orders (EA aviation certificate appeals, EM marine) PDFs",
  "indexUrl": "https://www.ntsb.gov/legal/alj/_api/web/lists/getbyTitle('OnO%20Documents')/items?%24top=40&%24orderby=Created+desc&%24select=Id%2cCreated%2cFile%2fName%2cFile%2fServerRelativeUrl%2cFile%2fLength&%24expand=File",
  "officialHosts": [
    "ntsb.gov"
  ],
  "license": "17 USC 105",
  "attribution": "National Transportation Safety Board, Office of Administrative Law Judges / Board",
  "disclaimer": "Unofficial cache of public NTSB Board opinions and orders; not affiliated with NTSB. Verify against ntsb.gov.",
  "priceUsd": 0.05
};

runDoorTests("ntsb-orders", META, parseIndex, WANT_META);
