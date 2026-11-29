import { META, parseIndex } from "./jtsb-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/jtsb-reports",
  "productId": "jtsb-aircraft-accident-report-pdfs",
  "productName": "Japan Transport Safety Board aircraft accident and serious incident report PDFs",
  "indexUrl": "https://jtsb.mlit.go.jp/airrep.html",
  "officialHosts": [
    "jtsb.mlit.go.jp"
  ],
  "license": "Public Data License 1.0 (PDL1.0), Japan",
  "attribution": "Source: Japan Transport Safety Board website (https://jtsb.mlit.go.jp/)",
  "disclaimer": "Source: Japan Transport Safety Board (PDL1.0); unofficial copy, third-party material excluded. JTSB investigations are to prevent accidents, not to apportion blame (ICAO Annex 13).",
  "priceUsd": 0.05
};

runDoorTests("jtsb-reports", META, parseIndex, WANT_META);
