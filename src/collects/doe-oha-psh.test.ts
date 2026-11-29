import { META, parseIndex } from "./doe-oha-psh.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/doe-oha-psh",
  "productId": "doe-oha-personnel-security-decisions",
  "productName": "DOE Office of Hearings and Appeals personnel security hearing decisions (PSH) PDFs",
  "indexUrl": "https://www.energy.gov/oha/listings/security-cases",
  "officialHosts": [
    "energy.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Department of Energy Office of Hearings and Appeals",
  "disclaimer": "Unofficial cache of public DOE OHA decisions; individuals are redacted by DOE. Not affiliated with DOE. Verify against energy.gov/oha.",
  "priceUsd": 0.05
};

runDoorTests("doe-oha-psh", META, parseIndex, WANT_META);
