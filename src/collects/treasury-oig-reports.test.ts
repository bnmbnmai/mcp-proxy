import { META, parseIndex } from "./treasury-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/treasury-oig-reports",
  "productId": "treasury-oig-report-pdfs",
  "productName": "Treasury OIG audit and evaluation report PDFs",
  "indexUrl": "https://oig.treasury.gov/reports/audit-and-evaluation/",
  "officialHosts": [
    "oig.treasury.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of the Treasury Office of Inspector General",
  "disclaimer": "Unofficial cache of public Treasury OIG reports; not affiliated with Treasury OIG. Verify against oig.treasury.gov.",
  "priceUsd": 0.05
};

runDoorTests("treasury-oig-reports", META, parseIndex, WANT_META);
