import { META, parseIndex } from "./nsia-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/nsia-reports",
  "productId": "nsia-aviation-report-pdfs",
  "productName": "Norwegian Safety Investigation Authority (NSIA) aviation investigation reports",
  "indexUrl": "https://www.nsia.no/Aviation/Published-reports",
  "officialHosts": [
    "nsia.no"
  ],
  "license": "Norwegian Copyright Act section 14 (public reports; text only)",
  "attribution": "Statens havarikommisjon (Norwegian Safety Investigation Authority), nsia.no",
  "disclaimer": "Source: NSIA (nsia.no); unofficial text copy. NSIA investigations are to improve safety, not to apportion blame or liability (ICAO Annex 13).",
  "priceUsd": 0.05
};

runDoorTests("nsia-reports", META, parseIndex, WANT_META);
