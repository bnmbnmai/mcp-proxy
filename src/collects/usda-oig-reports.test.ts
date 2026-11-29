import { META, parseIndex } from "./usda-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/usda-oig-reports",
  "productId": "usda-oig-report-pdfs",
  "productName": "USDA OIG audit and inspection report PDFs",
  "indexUrl": "https://www.oig.usda.gov/reports/list/audit",
  "officialHosts": [
    "oig.usda.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Agriculture Office of Inspector General",
  "disclaimer": "Unofficial cache of public USDA OIG reports; not affiliated with USDA OIG. Verify against oig.usda.gov.",
  "priceUsd": 0.05
};

runDoorTests("usda-oig-reports", META, parseIndex, WANT_META);
