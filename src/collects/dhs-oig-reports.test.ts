import { META, parseIndex } from "./dhs-oig-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/dhs-oig-reports",
  "productId": "dhs-oig-report-pdfs",
  "productName": "DHS OIG audit, inspection, and evaluation report PDFs",
  "indexUrl": "https://www.oig.dhs.gov/reports/audits-inspections-and-evaluations",
  "officialHosts": [
    "oig.dhs.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Homeland Security Office of Inspector General",
  "disclaimer": "Unofficial cache of public DHS OIG reports; not affiliated with DHS OIG. Verify against oig.dhs.gov.",
  "priceUsd": 0.05
};

runDoorTests("dhs-oig-reports", META, parseIndex, WANT_META);
