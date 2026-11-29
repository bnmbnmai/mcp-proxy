import { META, parseIndex } from "./osc-disclosures.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/osc-disclosures",
  "productId": "osc-1213-disclosure-case-files",
  "productName": "US Office of Special Counsel 5 USC 1213 whistleblower disclosure case files (redacted PDFs)",
  "indexUrl": "https://osc.gov/cases",
  "officialHosts": [
    "osc.gov"
  ],
  "license": "17 USC 105",
  "attribution": "U.S. Office of Special Counsel",
  "disclaimer": "Unofficial cache of redacted OSC public case files; agency reports and OSC letters only, whistleblower comments excluded. Allegations are not findings. Verify against osc.gov.",
  "priceUsd": 0.05
};

runDoorTests("osc-disclosures", META, parseIndex, WANT_META);
