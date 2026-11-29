import { META, parseIndex } from "./dot-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/dot-oig-reports",
  "productId": "dot-oig-report-pdfs",
  "productName": "DOT OIG audit and review report PDFs",
  "indexUrl": "https://www.oig.dot.gov/audits",
  "officialHosts": [
    "oig.dot.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Transportation Office of Inspector General",
  "disclaimer": "Unofficial cache of public DOT OIG reports; not affiliated with DOT OIG. Verify against oig.dot.gov.",
  "priceUsd": 0.05
};

runDoorTests("dot-oig-reports", META, parseIndex, WANT_META);
