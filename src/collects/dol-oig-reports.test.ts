import { META, parseIndex } from "./dol-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/dol-oig-reports",
  "productId": "dol-oig-report-pdfs",
  "productName": "DOL OIG audit report PDFs",
  "indexUrl": "https://www.oig.dol.gov/audit-reports-results.htm?s=&y=2026&a=all",
  "officialHosts": [
    "oig.dol.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Labor Office of Inspector General",
  "disclaimer": "Unofficial cache of public DOL OIG reports; not affiliated with DOL OIG. Verify against oig.dol.gov.",
  "priceUsd": 0.05
};

runDoorTests("dol-oig-reports", META, parseIndex, WANT_META);
