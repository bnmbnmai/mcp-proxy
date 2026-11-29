import { META, parseIndex } from "./doj-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/doj-oig-reports",
  "productId": "doj-oig-report-pdfs",
  "productName": "DOJ OIG audit, inspection, and evaluation report PDFs",
  "indexUrl": "https://oig.justice.gov/reports",
  "officialHosts": [
    "oig.justice.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Justice Office of the Inspector General",
  "disclaimer": "Unofficial cache of public DOJ OIG reports; not affiliated with DOJ OIG. Verify against oig.justice.gov.",
  "priceUsd": 0.05
};

runDoorTests("doj-oig-reports", META, parseIndex, WANT_META);
