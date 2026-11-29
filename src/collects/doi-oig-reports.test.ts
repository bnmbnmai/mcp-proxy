import { META, parseIndex } from "./doi-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/doi-oig-reports",
  "productId": "doi-oig-report-pdfs",
  "productName": "DOI OIG audit, inspection, and evaluation report PDFs",
  "indexUrl": "https://www.doioig.gov/reports",
  "officialHosts": [
    "doioig.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of the Interior Office of Inspector General",
  "disclaimer": "Unofficial cache of public DOI OIG reports; not affiliated with DOI OIG. Verify against doioig.gov.",
  "priceUsd": 0.05
};

runDoorTests("doi-oig-reports", META, parseIndex, WANT_META);
