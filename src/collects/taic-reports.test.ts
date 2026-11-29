import { META, parseIndex } from "./taic-reports.js";
import { runDoorTests } from "./test-kit.js";
import type { DoorMeta } from "./collect-kit.js";

const WANT_META: DoorMeta = {
  "path": "/taic-reports",
  "productId": "taic-final-inquiry-reports",
  "productName": "NZ TAIC final inquiry reports (aviation, rail, maritime)",
  "indexUrl": "https://taic.org.nz/inquiries-recommendations?type=investigation&field_status%5B260%5D=260",
  "officialHosts": [
    "taic.org.nz"
  ],
  "license": "CC BY 4.0 (Crown copyright, Transport Accident Investigation Commission)",
  "attribution": "Transport Accident Investigation Commission (New Zealand), CC BY 4.0",
  "disclaimer": "Source: Transport Accident Investigation Commission, licensed CC BY 4.0; unofficial copy. TAIC inquiries are for safety, not to assign blame or liability (ICAO Annex 13).",
  "priceUsd": 0.05
};

runDoorTests("taic-reports", META, parseIndex, WANT_META);
