/**
 * Nationwide USDA AMS hay / cattle / sheep / grain / wool / dairy / hogs / produce report bodies
 * for the existing GET /ticks door. Official PDFs (and NAL/esmis archive copies).
 * Same product: idaho-hay-feeder-ticks. Does not open a new SKU. Does not wrap marsapi
 * (403 without a key), LMR datamart JSON, NASS Quick Stats, WASDE/PSD/ESR, CME APIs,
 * the National Feeder dashboard, SJ_LS850.txt, or SA_LS855.txt.
 * AMS_2911 National Wool Review is public-domain 17 USC 105; parse the official PDF only.
 * AMS_2872 National Daily Hog and Pork Summary is the official AMS public PDF, not an
 * LMR dashboard / datamart wrap. Individual LM_HG* / LM_PK* PDFs stay skipped.
 * AMS_2810 National Direct Feeder Pig is the official AMS voluntary weekly print.
 * AMS_2843 Daily National Shell Egg Index is the official LPGMN public PDF; rows
 * land on the existing dairy/protein table.
 * AMS_1095 National Weekly Cold Storage (MD_DA953) is the official Dairy Market
 * News PDF of selected-center butter/cheese holdings. Holdings are 1,000 lb
 * inventory prints — not CME/NDPSR $/lb — so they get their own dairy.ams_1095.*
 * rows instead of overwriting existing butter/cheese price series. Do not wrap
 * NASS monthly Cold Storage txt/Quick Stats.
 * AMS_3646 Weekly National Chicken is the official LPGMN POS poultry PDF; rows
 * land on the existing dairy/protein table (dairy.ams_3646.*). Current-week
 * cents/lb weighted averages only — previous-week reprint is not a tick.
 * AMS_3647 Weekly National Turkey is the official sibling LPGMN POS turkey
 * weekly (mnreports/ams_3647.pdf). Rows land on the same dairy/protein table
 * (dairy.ams_3647.*). Current-week cents/lb weighted averages only —
 * previous-week / year-ago reprints are not ticks. Grocery turkey feature ads
 * AMS_2867 are not a substitute. AMS_3725 Egg Markets Overview stays leftover
 * narrative (not the turkey weekly).
 * Weekly grocery / retail feature ads fatten the same $0.05 bag: AMS_2995 dairy
 * ads already live; siblings AMS_2756 chicken, AMS_2757 eggs, AMS_2867 turkey,
 * AMS_2868 pork, AMS_3228 beef, AMS_3229 lamb, AMS_3796 veal, AMS_3797 goat land as
 * dairy.ams_* grocery-ad rows. AMS_3324 / fvwretail specialty-crops grocery
 * ads land on the existing produce group. Current-week advertised wtd avg
 * only — previous-week / year-ago reprints and regional detail pages are not
 * ticks. Chicken, egg, turkey, pork, and beef staples stay fail-closed on a
 * required current-week id. Lamb (AMS_3229) and veal (AMS_3796) advertised
 * mixes rotate: a headline that is previous-week-only is not a broken extract,
 * so every national current-week $/lb row stays. An empty current-week table
 * still returns no ticks. Official bodies are ugly mnreports PDFs (marsapi
 * 403; LMR datamart "Invalid slug id").
 * AMS_2907 National Direct Sheep and AMS_1772 Billings sheep/goat auction land
 * on the same table as sheep.ams_* $/cwt rows. A live "no confirmed sales"
 * direct week stays empty — do not backfill an older ESMIS trade week.
 * Per-unit replacement sheep/goats on those two sheets are $/head and stay off.
 * AMS_1928 Georgia Daily Livestock Auction Summary and AMS_1833 Missouri Weekly
 * Sheep/Goat Auction Summary are the same LPGMN weighted-average layout, public
 * domain (17 USC 105). They keep every priced line, including $/head replacement
 * stock. The same parser, unchanged, also reads AMS_2014 San Angelo sheep/goat,
 * AMS_3918 Mount Hope sheep, and AMS_1872 Buckhannon (cattle plus a few
 * sheep/goat lines). Row group follows the section. Official .txt/.csv are 404
 * and marsapi stays 403. SA_LS855.txt is free plaintext and stays off. Other
 * sheep/goat barns and LMR boxed lamb stay off.
 * AMS_3024 Weekly Cotton Market Review is the official Cotton Program weekly
 * (mnreports/cnwwcmr.pdf — ams_3024.pdf is 404). Rows land on the existing
 * grain table as grain.ams_3024.cotton.*. Current-week price prints only —
 * year-ago fluff, quality charts, and weather narrative are not ticks.
 * Daily AMS_3804 spot quotations and cnwwqo quality stay leftover. Do not
 * wrap MARS / MMN JSON (403 without a key).
 * AMS_2805 National Weekly Ag Energy Round-Up is the official LPGMN weekly
 * (mnreports/lswagenergy.pdf — ams_2805.pdf is 404). Rows land on the existing
 * grain table as grain.ams_2805.*. Current-week cash quotes only — last week,
 * year ago, unq/n/a, chart axes, and Nearby Futures are not ticks. No separate
 * /fuel path.
 * AMS production-cost reports (fuels, synthetic fertilizer, organic fertilizer)
 * fatten the same $0.05 bag on a dedicated inputs group: inputs.ams_3051 /
 * 3195 / 2863 / 3159 / 3621 / 3657 / 3726. Current-week Ask prints only
 * (Delivery Period Current). $/ton and $/gal stay off hay/cattle $/cwt ids.
 * US federal AMS text is public domain (17 USC 105). Official body is the
 * ugly mnreports PDF — do not wrap marsapi (403 without a key). AMS_3776
 * Maryland Production Cost is discontinued. AMS_3798 Oklahoma Retail Feed stays
 * off this card. AMS_3883 Inter-Mountain West uses the same production-cost
 * parser (inputs.ams_3883.*). AMS_3616 weekly ethanol, AMS_3617 daily ethanol
 * corn bids, AMS_3511 processor feedstuff, AMS_2920 non-GMO/GE grain, AMS_1655
 * milled rice, and AMS_2842 liquid egg products fatten this same $0.05 bag.
 * CBOT/NYMEX/CME settlements in those PDFs are not ticks.
 * AMS_2811 National Grass Fed Beef is the official quarterly LPGMN DTC print
 * (mnreports/lsmngfbeef.pdf — ams_2811.pdf is 404 HTML). Rows land on the
 * existing dairy/protein table as dairy.ams_2811.grassfed.*. The tick is the
 * printed Avg; low–high stays on lo/hi. asOf is the Friday release date
 * (same issue-date convention as cotton and grocery retail), not quarter-end.
 * Water District 1 rental-pool $/AF is not an AMS source and stays off this table.
 * Manitoba Agriculture weekly Cattle/Sheep/Goat Prices PDFs are not AMS slugs.
 * collectAmsNational folds their per-mart C$/cwt rows onto this same /ticks
 * snapshot (ticks-mb-cattle.ts). No /mb-cattle-prices path. A free JSON/CSV of
 * that weekly multi-mart body kills the Manitoba collect.
 * AMS_2770 Montana Direct prints a Delivery/Freight table. Current FOB stays the
 * cash series. A class with no Current FOB keeps its forward FOB prints (Oct FOB
 * and the like) so a trade week is not dropped. A live "No trades this week" /
 * "not established this week" PDF stays empty — do not backfill an older ESMIS
 * copy over that official empty. AMS_3096 Eastern Cornbelt Direct
 * (IL/IN/MI/MN/OH/KY) is that same table. Akamai 403s the lowercase HTTPS PDF
 * on HTTP/2; HTTP/1.1 still returns the official body. marsapi stays 403.
 * OKC West AMS_1281, Oklahoma National AMS_1280,
 * Joplin feeder AMS_1245 and slaughter/replacement AMS_1797, Ozarks West Plains
 * slaughter/replacement AMS_1651, Springfield feeder AMS_1255, Ada feeder
 * AMS_1830, Ada slaughter/replacement AMS_1843, Woodward feeder AMS_1828,
 * New Holland Thursday AMS_1909, Dickinson AMS_2099, and Valentine AMS_1856,
 * Superior video AMS_2713, Western Video AMS_3242, Winter Dodge City
 * AMS_1889, and Farmers & Ranchers Salina KS AMS_1892 are rows on this same
 * table. Illinois weekly AMS_2041, Indiana weekly AMS_1976, and Pennsylvania
 * weekly AMS_1919 are the same table: printed cattle $/cwt only. AMS_1909
 * New Holland Thursday uses that same cash parser. Per-head,
 * sheep, goats, and the Please Note block are not ticks on those weeklies.
 * AMS_2056 Arkansas weekly uses this same auction parser. Akamai 403s lowercase
 * ams_2041.pdf; the uppercase AMS_2041.pdf candidate is the official body.
 * Producers Livestock Jerome ID and Vale OR, and Treasure Valley Livestock
 * Auction (Caldwell ID) weekly PDFs are internalSourceOnly rows; source and
 * sourceUrl stay on the JSON. Do not scrape caldwelllivestock.com (that is a
 * Texas barn). AMS_3510 animal by-product and AMS_3512 mill-feed prints land
 * on the grain/hay table. AMS_3798 stays off. Salina UT stays AMS_2037. EIA
 * stays off.
 * By-product is a group on this same $0.05 table: AMS_2829 daily steer/cattle
 * drop value, AMS_2834 weekly cow drop value, AMS_2835 weekly hog drop value,
 * AMS_2838 weekly variety meats, and AMS_3641 weekly major packer hides.
 * Official mnreports PDFs only. AMS_2830 hides stay parked. AMS_3458 prior-day
 * hog stays killed (mpr datamart already returns free JSON). Missouri Dept of
 * Agriculture stocker formula (weekday) and weekly direct slaughter are HTML
 * on agmarketnews.mo.gov, not AMS. Every MDA row source carries the State of
 * Missouri data-policy disclaimer. Free search matches user-visible fields
 * only (not sourceUrl, not the paid price).
 * AMS_3658 Actual Slaughter Under Federal Inspection is the official weekly
 * LPGMN PDF (mnreports/ams_3658.pdf). Head, percent, live/dressed weight, meat
 * production, and regional thousand-head rows land on this same $0.05 table
 * as livestock.ams_3658.*. A dash is withheld, not zero. AMS_3208 daily
 * estimated slaughter, the NASS monthly Livestock Slaughter bulletin, stale
 * sj_ls711.txt, and viewReport/3658 are not this body.
 *
 * Prefer live mnreports over NAL/esmis archives. Collect used to unshift ESMIS first and
 * keep the first parseable PDF — that left many Direct Hay/Cattle/Grain rows on Sept 2025
 * NAL copies while official still published Aug 2026 bodies on ams.usda.gov/mnreports.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { MO_DATA_POLICY_DISCLAIMER } from "./shop-sample.js";
import { AMS_LEFTOVER_REPORTS, AMS_LEFTOVER_SLUGS } from "./ticks-ams-leftovers.js";
import {
  collectMbCattle,
  foldMbIntoRows,
  MB_SOURCE_NAME,
  shouldCollectMbCattle,
  SOURCE_PAGE as MB_SOURCE_PAGE,
  type MbSnapshot,
} from "./ticks-mb-cattle.js";

export { AMS_LEFTOVER_REPORTS, AMS_LEFTOVER_SLUGS };

export const PRODUCT_ID = "idaho-hay-feeder-ticks";
export const ESMIS_HOST = "https://esmis.nal.usda.gov";
export const MNREPORTS_PDF = (slug: string) =>
  `https://www.ams.usda.gov/mnreports/AMS_${slug}.pdf`;
export const VIEW_REPORT = (slug: string) =>
  `https://mymarketnews.ams.usda.gov/viewReport/${slug}`;

const HTTP_UA = "bnm-data-shop/1.0 (USDA AMS public market-report PDFs; +https://www.ams.usda.gov/market-news/hay-reports)";

export type AmsGroup = "hay" | "cattle" | "grain" | "wool" | "dairy" | "hogs" | "produce" | "sheep" | "inputs" | "byproduct" | "livestock";

export type AmsReport = {
  slug: string;
  group: AmsGroup;
  region: string;
  title: string;
  esmisPublication: string;
  /** Extra mnreports / ESMIS stems (dywweeklyreport, lsddhps, nx_fv010, …). */
  pdfNames?: readonly string[];
};

/**
 * Already on /ticks via farm-plan / hay.ams_ prefix: 3056 Idaho hay, 3057 Oregon hay,
 * 3058 Columbia Basin hay, 3059 NW cattle, 2914 PNW pulses. Not listed again.
 * No Illinois or Georgia Direct Hay on the official AMS hay listing (auction barns only).
 */
export const AMS_NATIONAL_REPORTS: readonly AmsReport[] = [
  { slug: "2904", group: "hay", region: "california", title: "California Direct Hay", esmisPublication: "california-direct-hay-report" },
  { slug: "2707", group: "hay", region: "texas", title: "Texas Direct Hay", esmisPublication: "texas-direct-hay-report" },
  { slug: "2885", group: "hay", region: "kansas", title: "Kansas Direct Hay", esmisPublication: "kansas-direct-hay-report" },
  { slug: "2935", group: "hay", region: "nebraska", title: "Nebraska Direct Hay", esmisPublication: "nebraska-direct-hay-report" },
  { slug: "2905", group: "hay", region: "colorado", title: "Colorado Direct Hay", esmisPublication: "colorado-direct-hay-report" },
  { slug: "2769", group: "hay", region: "montana", title: "Montana Direct Hay", esmisPublication: "montana-direct-hay-report" },
  { slug: "3236", group: "hay", region: "wyoming", title: "Wyoming Direct Hay", esmisPublication: "wyoming-direct-hay-report" },
  { slug: "3183", group: "hay", region: "south_dakota", title: "South Dakota Direct Hay", esmisPublication: "south-dakota-direct-hay-report" },
  { slug: "2807", group: "hay", region: "iowa", title: "Iowa Direct Hay", esmisPublication: "iowa-direct-hay-report" },
  { slug: "2929", group: "hay", region: "missouri", title: "Missouri Direct Hay", esmisPublication: "missouri-direct-hay-report" },
  { slug: "3905", group: "hay", region: "kentucky", title: "Kentucky Direct Hay", esmisPublication: "" },
  { slug: "3095", group: "hay", region: "oklahoma", title: "Oklahoma Direct Hay", esmisPublication: "oklahoma-direct-hay-report" },
  { slug: "2939", group: "hay", region: "new_mexico", title: "New Mexico Direct Hay", esmisPublication: "new-mexico-direct-hay-report" },
  { slug: "3731", group: "hay", region: "utah", title: "Utah Direct Hay", esmisPublication: "utah-direct-hay-report" },
  { slug: "3784", group: "hay", region: "arizona", title: "Arizona Direct Hay", esmisPublication: "arizona-direct-hay-report" },
  { slug: "3050", group: "hay", region: "alabama", title: "Alabama Direct Hay", esmisPublication: "alabama-direct-hay-report" },
  { slug: "3793", group: "hay", region: "tennessee", title: "Tennessee Direct Hay", esmisPublication: "tennessee-direct-hay-report" },
  { slug: "3926", group: "hay", region: "nevada", title: "Nevada Direct Hay", esmisPublication: "" },
  { slug: "3652", group: "hay", region: "arthur_il", title: "Arthur Sale Barn Hay Auction (Monday)", esmisPublication: "" },
  { slug: "3872", group: "hay", region: "arthur_il_sat", title: "Arthur Sale Barn Hay Auction (Saturday, seasonal)", esmisPublication: "" },
  { slug: "3679", group: "hay", region: "fort_collins_co", title: "Centennial Livestock Hay Auction (Fort Collins)", esmisPublication: "" },
  { slug: "2245", group: "hay", region: "corsica_sd", title: "Dakota Hay Auction (Corsica, Monday)", esmisPublication: "" },
  { slug: "3870", group: "hay", region: "corsica_sd_seasonal", title: "Dakota Hay Auction (Corsica, seasonal)", esmisPublication: "" },
  { slug: "3729", group: "hay", region: "union_ia", title: "HPL Auctions Hay Auction (Union)", esmisPublication: "" },
  { slug: "3627", group: "hay", region: "brush_co", title: "Livestock Exchange Hay Auction (Brush)", esmisPublication: "" },
  { slug: "3660", group: "hay", region: "bethalto_il", title: "Madison County Ag Hay Auction (Bethalto)", esmisPublication: "" },
  { slug: "2246", group: "hay", region: "pipestone_mn", title: "Pipestone Hay and Straw Auction", esmisPublication: "" },
  { slug: "3694", group: "hay", region: "greeley_co", title: "Producers Livestock Hay Auction (Greeley)", esmisPublication: "" },
  { slug: "2243", group: "hay", region: "rock_valley_ia_mon", title: "Rock Valley Hay Auction (Monday)", esmisPublication: "" },
  { slug: "2244", group: "hay", region: "rock_valley_ia_thu", title: "Rock Valley Hay Auction (Thursday)", esmisPublication: "" },
  { slug: "3489", group: "hay", region: "rushville_va", title: "Rushville Hay Auction", esmisPublication: "" },
  { slug: "3723", group: "hay", region: "golden_city_mo", title: "Southwest Missouri Hay Auction (Golden City)", esmisPublication: "" },
  { slug: "3364", group: "hay", region: "shipshewana_in", title: "Shipshewana Hay Auction", esmisPublication: "" },
  { slug: "1650", group: "hay", region: "topeka_in", title: "Topeka Hay Auction", esmisPublication: "" },
  { slug: "1716", group: "hay", region: "new_holland_pa", title: "Wolgemuth Hay Auction (New Holland)", esmisPublication: "" },
  { slug: "1725", group: "hay", region: "leola_pa", title: "Wolgemuth Hay Auction (Leola)", esmisPublication: "" },
  { slug: "2710", group: "cattle", region: "texas", title: "Texas Direct Cattle", esmisPublication: "texas-direct-cattle-report" },
  { slug: "3097", group: "cattle", region: "kansas", title: "Kansas Direct Feeder Cattle", esmisPublication: "kansas-direct-cattle-report" },
  { slug: "3098", group: "cattle", region: "oklahoma", title: "Oklahoma Direct Feeder Cattle", esmisPublication: "oklahoma-direct-cattle-report" },
  { slug: "2906", group: "cattle", region: "colorado", title: "Colorado Direct Cattle", esmisPublication: "colorado-direct-cattle-report" },
  { slug: "3455", group: "cattle", region: "iowa", title: "Iowa Direct Feeder Cattle", esmisPublication: "iowa-direct-cattle-report" },
  { slug: "2808", group: "cattle", region: "missouri", title: "Missouri Direct Feeder Cattle", esmisPublication: "" },
  { slug: "3096", group: "cattle", region: "eastern_cornbelt", title: "Eastern Cornbelt Direct Cattle", esmisPublication: "" },
  { slug: "2770", group: "cattle", region: "montana", title: "Montana Direct Feeder Cattle", esmisPublication: "montana-direct-cattle-report" },
  { slug: "2708", group: "cattle", region: "new_mexico", title: "New Mexico Direct Feeder Cattle", esmisPublication: "new-mexico-direct-cattle-report" },
  { slug: "3184", group: "cattle", region: "south_dakota", title: "South Dakota Direct Feeder Cattle", esmisPublication: "south-dakota-direct-cattle-report" },
  { slug: "2709", group: "cattle", region: "southeast", title: "Southeast Direct Feeder Cattle", esmisPublication: "" },
  { slug: "2940", group: "cattle", region: "southwest", title: "Southwest Direct Feeder Cattle", esmisPublication: "" },
  { slug: "3237", group: "cattle", region: "wyoming_nebraska", title: "Wyoming-Nebraska Direct Feeder Cattle", esmisPublication: "wyoming-nebraska-direct-cattle-report" },
  { slug: "2132", group: "cattle", region: "toppenish_wa", title: "Toppenish Livestock Commission Cattle Auction", esmisPublication: "" },
  { slug: "1773", group: "cattle", region: "miles_city_mt", title: "Miles City Livestock Commission Cattle Auction", esmisPublication: "" },
  { slug: "1774", group: "cattle", region: "billings_pay_wed", title: "Public Auction Yards Cattle Auction (Billings, Wednesday)", esmisPublication: "" },
  { slug: "1775", group: "cattle", region: "billings_lc_mon", title: "Billings Livestock Commission Cattle Auction (Monday)", esmisPublication: "" },
  { slug: "1776", group: "cattle", region: "billings_pay_fri", title: "Public Auction Yards Cattle Auction (Billings, Friday)", esmisPublication: "" },
  { slug: "1777", group: "cattle", region: "billings_lc_thu", title: "Billings Livestock Commission Cattle Auction (Thursday)", esmisPublication: "" },
  { slug: "1778", group: "cattle", region: "montana_weekly", title: "Montana Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "2036", group: "cattle", region: "cedar_city_ut", title: "Cedar Livestock Cattle Auction (Cedar City)", esmisPublication: "" },
  { slug: "2037", group: "cattle", region: "salina_ut", title: "Producers Livestock Cattle Auction (Salina)", esmisPublication: "" },
  { slug: "2383", group: "cattle", region: "monroe_ut", title: "R Livestock Connection Cattle Auction (Monroe)", esmisPublication: "" },
  { slug: "2039", group: "cattle", region: "utah_weekly", title: "Utah Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "2101", group: "cattle", region: "torrington_wy_fri", title: "Torrington Livestock Commission Cattle Auction (Friday)", esmisPublication: "" },
  { slug: "2103", group: "cattle", region: "torrington_wy_wed", title: "Torrington Livestock Commission Feeder Cattle Auction (Wednesday)", esmisPublication: "" },
  { slug: "2104", group: "cattle", region: "riverton_wy", title: "Winter Livestock Cattle Auction (Riverton)", esmisPublication: "" },
  { slug: "1889", group: "cattle", region: "dodge_city_ks", title: "Winter Livestock Cattle Auction (Dodge City)", esmisPublication: "" },
  { slug: "1892", group: "cattle", region: "salina_ks", title: "Farmers and Ranchers Livestock Commission Cattle Auction (Salina)", esmisPublication: "" },
  { slug: "2106", group: "cattle", region: "wyoming_weekly", title: "Wyoming Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1907", group: "cattle", region: "colorado_weekly", title: "Colorado Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "2027", group: "cattle", region: "south_dakota_weekly", title: "South Dakota Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "2100", group: "cattle", region: "north_dakota_weekly", title: "North Dakota Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1860", group: "cattle", region: "nebraska_weekly", title: "Nebraska Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1895", group: "cattle", region: "kansas_weekly", title: "Kansas Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1784", group: "cattle", region: "new_mexico_weekly", title: "New Mexico Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1831", group: "cattle", region: "oklahoma_weekly", title: "Oklahoma Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1281", group: "cattle", region: "okc_west_el_reno", title: "OKC West Livestock Auction (El Reno)", esmisPublication: "" },
  { slug: "1280", group: "cattle", region: "oklahoma_national", title: "Oklahoma National Stockyards Feeder Cattle", esmisPublication: "" },
  { slug: "1245", group: "cattle", region: "joplin_feeder", title: "Joplin Regional Stockyards Feeder Cattle", esmisPublication: "" },
  { slug: "1797", group: "cattle", region: "joplin_slaughter", title: "Joplin Regional Stockyards Slaughter/Replacement Cattle", esmisPublication: "" },
  { slug: "1651", group: "cattle", region: "ozarks_west_plains", title: "Ozarks Regional Stockyards Slaughter/Replacement Cattle (West Plains)", esmisPublication: "" },
  { slug: "1255", group: "cattle", region: "springfield_mo", title: "Springfield Livestock Marketing Center Feeder Cattle", esmisPublication: "" },
  { slug: "1830", group: "cattle", region: "ada_ok", title: "Southern Oklahoma Livestock Auction Feeder Cattle (Ada)", esmisPublication: "" },
  { slug: "1843", group: "cattle", region: "ada_ok_slaughter", title: "Southern Oklahoma Livestock Auction Slaughter/Replacement Cattle (Ada)", esmisPublication: "" },
  { slug: "1828", group: "cattle", region: "woodward_ok", title: "Woodward Livestock Auction Feeder Cattle", esmisPublication: "" },
  { slug: "1909", group: "cattle", region: "new_holland_pa_thu", title: "New Holland Livestock Cattle Auction (Thursday)", esmisPublication: "" },
  { slug: "2099", group: "cattle", region: "dickinson_nd", title: "Stockmen's Livestock Exchange Cattle Auction (Dickinson)", esmisPublication: "" },
  { slug: "1856", group: "cattle", region: "valentine_ne", title: "Valentine Livestock Auction", esmisPublication: "" },
  { slug: "2713", group: "cattle", region: "superior_video", title: "Superior Livestock Video Auction", esmisPublication: "" },
  { slug: "3242", group: "cattle", region: "western_video", title: "Western Video Market", esmisPublication: "" },
  { slug: "1955", group: "cattle", region: "texas_weekly", title: "Texas Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "2167", group: "cattle", region: "iowa_weekly", title: "Iowa Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1821", group: "cattle", region: "missouri_weekly", title: "Missouri Weekly Cattle Auction Summary", esmisPublication: "" },
  { slug: "1928", group: "cattle", region: "georgia_daily", title: "Georgia Daily Livestock Auction Summary", esmisPublication: "" },
  { slug: "1872", group: "cattle", region: "buckhannon_wv", title: "Buckhannon Stockyards Livestock Auction (Buckhannon)", esmisPublication: "" },
  { slug: "2041", group: "cattle", region: "illinois_weekly", title: "Illinois Weekly Cattle Auction Summary", esmisPublication: "illinois-weekly-cattle-auction-summary" },
  { slug: "1976", group: "cattle", region: "indiana_weekly", title: "Indiana Weekly Auction Summary", esmisPublication: "indiana-weekly-cattle-auction-summary" },
  { slug: "1919", group: "cattle", region: "pennsylvania_weekly", title: "Pennsylvania Weekly Cattle Auction Summary", esmisPublication: "pennsylvania-weekly-livestock-auction-summary" },
  { slug: "2056", group: "cattle", region: "arkansas_weekly", title: "Arkansas Weekly Livestock Auction Summary", esmisPublication: "" },
  ...AMS_LEFTOVER_REPORTS,
  { slug: "3148", group: "grain", region: "portland", title: "Portland Daily Grain Bids", esmisPublication: "portland-daily-grain-bids" },
  { slug: "3046", group: "grain", region: "minneapolis", title: "Minneapolis Daily Grain", esmisPublication: "minneapolis-daily-grain-report" },
  { slug: "3223", group: "grain", region: "kansas_city", title: "Kansas City Daily Grain Bids", esmisPublication: "kansas-city-daily-grain-bids" },
  { slug: "2912", group: "grain", region: "colorado", title: "Colorado Daily Grain Bids", esmisPublication: "colorado-daily-grain-bids" },
  { slug: "3192", group: "grain", region: "illinois", title: "Illinois Daily Grain Bids", esmisPublication: "illinois-grain-bids" },
  { slug: "3225", group: "grain", region: "nebraska", title: "Nebraska Daily Grain Bids", esmisPublication: "nebraska-daily-grain-bids" },
  { slug: "2932", group: "grain", region: "missouri", title: "Missouri Daily Grain Bids", esmisPublication: "missouri-daily-grain-bids" },
  { slug: "2850", group: "grain", region: "iowa", title: "Iowa Daily Grain Bids", esmisPublication: "iowa-daily-grain-bids" },
  { slug: "2960", group: "grain", region: "arkansas", title: "Arkansas Daily Grain Bids", esmisPublication: "arkansas-daily-grain-bids" },
  { slug: "3146", group: "grain", region: "california", title: "California Weekly Grain Bids", esmisPublication: "" },
  { slug: "3463", group: "grain", region: "indiana", title: "Indiana Weekly Grain Bids", esmisPublication: "indiana-grain-bids" },
  { slug: "3043", group: "grain", region: "iowa_minnesota_barge", title: "Iowa-Southern Minnesota Barge Grain Bids", esmisPublication: "iowa-southern-minnesota-barge-terminal-grain-bids" },
  { slug: "2886", group: "grain", region: "kansas", title: "Kansas Daily Grain Bids", esmisPublication: "kansas-daily-grain-bids" },
  { slug: "2892", group: "grain", region: "kentucky", title: "Kentucky Daily Grain Bids", esmisPublication: "kentucky-daily-grain-bids" },
  { slug: "3147", group: "grain", region: "gulf", title: "Louisiana and Texas Gulf Export Bids", esmisPublication: "" },
  { slug: "2714", group: "grain", region: "maryland", title: "Maryland Weekly Grain Bids", esmisPublication: "maryland-grain-bids" },
  { slug: "3049", group: "grain", region: "southern_minnesota", title: "Southern Minnesota Daily Grain Bids", esmisPublication: "southern-minnesota-daily-grain-bids" },
  { slug: "2928", group: "grain", region: "mississippi", title: "Mississippi Daily Grain Bids", esmisPublication: "mississippi-daily-grain-bids" },
  { slug: "2771", group: "grain", region: "montana", title: "Montana Daily Elevator Grain Bids", esmisPublication: "montana-daily-grain-bids" },
  { slug: "3156", group: "grain", region: "north_carolina", title: "North Carolina Daily Grain Bids", esmisPublication: "" },
  { slug: "3878", group: "grain", region: "north_dakota", title: "North Dakota Daily Grain Bids", esmisPublication: "north-dakota-daily-grain-bids" },
  { slug: "2851", group: "grain", region: "ohio", title: "Ohio Daily Grain Bids", esmisPublication: "ohio-daily-grain-bids" },
  { slug: "3100", group: "grain", region: "oklahoma", title: "Oklahoma Daily Grain Bids", esmisPublication: "oklahoma-daily-grain-bids" },
  { slug: "3091", group: "grain", region: "pennsylvania", title: "Pennsylvania Weekly Grain Bids", esmisPublication: "pennsylvania-grain-bids" },
  { slug: "2787", group: "grain", region: "south_carolina", title: "South Carolina Daily Grain Bids", esmisPublication: "south-carolina-daily-grain-bids" },
  { slug: "3186", group: "grain", region: "south_dakota", title: "South Dakota Daily Grain Bids", esmisPublication: "south-dakota-daily-grain-bids" },
  { slug: "3088", group: "grain", region: "tennessee", title: "Tennessee Daily Grain Bids", esmisPublication: "tennessee-daily-grain-bids" },
  { slug: "2711", group: "grain", region: "texas", title: "Texas Daily Grain Bids", esmisPublication: "texas-daily-grain-bids" },
  { slug: "3167", group: "grain", region: "virginia", title: "Virginia Daily Grain Bids", esmisPublication: "virginia-daily-grain-bids" },
  { slug: "3239", group: "grain", region: "wyoming", title: "Wyoming Daily Grain Bids", esmisPublication: "wyoming-daily-grain-bids" },
  { slug: "2887", group: "grain", region: "national", title: "National Daily Sunflower Canola Millet Flaxseed", esmisPublication: "national-daily-sunflower-canola-millet-and-flaxseed-report" },
  { slug: "3802", group: "grain", region: "national_organic", title: "National Organic Grain and Feedstuffs", esmisPublication: "national-organic-grain-and-feedstuffs", pdfNames: ["lsbnof"] },
  { slug: "3510", group: "grain", region: "national", title: "National Animal By-Product Feedstuff", esmisPublication: "" },
  { slug: "3512", group: "grain", region: "national", title: "National Mill-Feeds and Miscellaneous Feedstuff", esmisPublication: "" },
  { slug: "3024", group: "grain", region: "national", title: "Weekly Cotton Market Review", esmisPublication: "weekly-cotton-market-review", pdfNames: ["cnwwcmr"] },
  { slug: "2805", group: "grain", region: "national", title: "National Weekly Ag Energy Round-Up", esmisPublication: "national-weekly-ag-energy-roundup", pdfNames: ["lswagenergy"] },
  { slug: "3511", group: "grain", region: "national", title: "National Grain and Oilseed Processor Feedstuff", esmisPublication: "" },
  { slug: "3616", group: "grain", region: "national", title: "National Weekly Ethanol", esmisPublication: "" },
  { slug: "3617", group: "grain", region: "national", title: "National Daily Ethanol", esmisPublication: "" },
  { slug: "2920", group: "grain", region: "national", title: "National Weekly Non-GMO/GE Grain", esmisPublication: "" },
  { slug: "1655", group: "grain", region: "national", title: "Weekly National Rice Summary", esmisPublication: "" },
  { slug: "3883", group: "inputs", region: "intermountain_west", title: "Inter-Mountain West Production Cost", esmisPublication: "" },
  { slug: "2911", group: "wool", region: "national", title: "National Wool Review", esmisPublication: "national-wool-review-fri" },
  { slug: "2998", group: "dairy", region: "national", title: "Dairy Market News Weekly Report", esmisPublication: "dairy-market-news-weekly-report", pdfNames: ["dywweeklyreport"] },
  { slug: "2993", group: "dairy", region: "national", title: "National Dairy Products Sales Report", esmisPublication: "", pdfNames: ["dywdairyproductssales"] },
  { slug: "2995", group: "dairy", region: "national_retail", title: "Grocery Store Dairy Feature", esmisPublication: "", pdfNames: ["dybretail"] },
  { slug: "2756", group: "dairy", region: "national_retail", title: "Grocery Store Chicken Feature", esmisPublication: "" },
  { slug: "2757", group: "dairy", region: "national_retail", title: "Grocery Store Egg Feature", esmisPublication: "" },
  { slug: "2867", group: "dairy", region: "national_retail", title: "Grocery Store Turkey Feature", esmisPublication: "" },
  { slug: "2868", group: "dairy", region: "national_retail", title: "Grocery Store Pork Feature", esmisPublication: "" },
  { slug: "3228", group: "dairy", region: "national_retail", title: "Grocery Store Beef Feature", esmisPublication: "" },
  { slug: "3229", group: "dairy", region: "national_retail", title: "Grocery Store Lamb Feature", esmisPublication: "" },
  { slug: "3796", group: "dairy", region: "national_retail", title: "Grocery Store Veal Feature", esmisPublication: "" },
  { slug: "3797", group: "dairy", region: "national_retail", title: "Grocery Store Goat Feature", esmisPublication: "" },
  { slug: "1598", group: "dairy", region: "national", title: "Dry Products Price Summary", esmisPublication: "" },
  { slug: "1045", group: "dairy", region: "central", title: "Dry Whey Central", esmisPublication: "" },
  { slug: "1048", group: "dairy", region: "west", title: "Nonfat Dry Milk West", esmisPublication: "" },
  { slug: "1051", group: "dairy", region: "national", title: "Casein US", esmisPublication: "" },
  { slug: "1052", group: "dairy", region: "central_west", title: "Lactose Central and West", esmisPublication: "" },
  { slug: "1101", group: "dairy", region: "east", title: "Fluid Milk and Cream East", esmisPublication: "" },
  { slug: "1100", group: "dairy", region: "central", title: "Fluid Milk and Cream Central", esmisPublication: "" },
  { slug: "1102", group: "dairy", region: "west", title: "Fluid Milk and Cream West", esmisPublication: "" },
  { slug: "2997", group: "dairy", region: "national_organic", title: "Organic Dairy Market News", esmisPublication: "", pdfNames: ["dybdairyorganic"] },
  { slug: "2843", group: "dairy", region: "national", title: "Daily National Shell Egg Index", esmisPublication: "" },
  { slug: "2842", group: "dairy", region: "national", title: "Weekly National Egg Products", esmisPublication: "" },
  { slug: "1095", group: "dairy", region: "national", title: "National Weekly Cold Storage", esmisPublication: "weekly-cold-storage-holdings", pdfNames: ["md_da953"] },
  { slug: "3646", group: "dairy", region: "national", title: "Weekly National Chicken", esmisPublication: "" },
  { slug: "3647", group: "dairy", region: "national", title: "Weekly National Turkey", esmisPublication: "" },
  { slug: "2811", group: "dairy", region: "national", title: "National Grass Fed Beef", esmisPublication: "", pdfNames: ["lsmngfbeef"] },
  { slug: "2872", group: "hogs", region: "national", title: "National Daily Hog and Pork Summary", esmisPublication: "national-daily-hog-pork-summary-report", pdfNames: ["lsddhps"] },
  { slug: "2810", group: "hogs", region: "national", title: "National Direct Feeder Pig", esmisPublication: "" },
  { slug: "2907", group: "sheep", region: "national", title: "National Direct Sheep", esmisPublication: "national-direct-sheep-report" },
  { slug: "1772", group: "sheep", region: "billings_pay", title: "Public Auction Yards Sheep and Goat Auction (Billings)", esmisPublication: "" },
  { slug: "1833", group: "sheep", region: "missouri_sheep_goat", title: "Missouri Weekly Sheep/Goat Auction Summary", esmisPublication: "" },
  { slug: "2014", group: "sheep", region: "san_angelo_tx", title: "Producers Livestock Sheep and Goat Auction (San Angelo)", esmisPublication: "" },
  { slug: "3918", group: "sheep", region: "mount_hope_oh", title: "Mount Hope Sheep Auction (Mount Hope)", esmisPublication: "" },
  { slug: "3658", group: "livestock", region: "national", title: "Actual Slaughter Under Federal Inspection", esmisPublication: "" },
  { slug: "2829", group: "byproduct", region: "national", title: "By-Product Drop Value (Steers) (Cattle)", esmisPublication: "" },
  { slug: "2834", group: "byproduct", region: "national", title: "By-Product Drop Value (Cow)", esmisPublication: "" },
  { slug: "2835", group: "byproduct", region: "national", title: "By-Product Drop Value (Hogs)", esmisPublication: "" },
  { slug: "2838", group: "byproduct", region: "national", title: "Weekly Pork and Beef Variety Meat", esmisPublication: "" },
  { slug: "3641", group: "byproduct", region: "national", title: "Weekly Major Packer Hide", esmisPublication: "" },
  { slug: "2314", group: "produce", region: "new_york", title: "New York Terminal Market Fruit", esmisPublication: "", pdfNames: ["nx_fv010"] },
  { slug: "2315", group: "produce", region: "new_york", title: "New York Terminal Market Vegetables", esmisPublication: "", pdfNames: ["nx_fv020"] },
  { slug: "2290", group: "produce", region: "chicago", title: "Chicago Terminal Market Fruit", esmisPublication: "", pdfNames: ["hx_fv010"] },
  { slug: "hx_fv020", group: "produce", region: "chicago", title: "Chicago Terminal Market Vegetables", esmisPublication: "", pdfNames: ["hx_fv020"] },
  { slug: "2306", group: "produce", region: "los_angeles", title: "Los Angeles Terminal Market Fruit", esmisPublication: "", pdfNames: ["hc_fv010"] },
  { slug: "2307", group: "produce", region: "los_angeles", title: "Los Angeles Terminal Market Vegetables", esmisPublication: "", pdfNames: ["hc_fv020"] },
  { slug: "aj_fv010", group: "produce", region: "atlanta", title: "Atlanta Terminal Market Fruit", esmisPublication: "", pdfNames: ["aj_fv010"] },
  { slug: "aj_fv020", group: "produce", region: "atlanta", title: "Atlanta Terminal Market Vegetables", esmisPublication: "", pdfNames: ["aj_fv020"] },
  { slug: "2302", group: "produce", region: "detroit", title: "Detroit Terminal Market Fruit", esmisPublication: "", pdfNames: ["du_fv010"] },
  { slug: "2303", group: "produce", region: "detroit", title: "Detroit Terminal Market Vegetables", esmisPublication: "", pdfNames: ["du_fv020"] },
  { slug: "na_fv010", group: "produce", region: "philadelphia", title: "Philadelphia Terminal Market Fruit", esmisPublication: "", pdfNames: ["na_fv010"] },
  { slug: "na_fv020", group: "produce", region: "philadelphia", title: "Philadelphia Terminal Market Vegetables", esmisPublication: "", pdfNames: ["na_fv020"] },
  { slug: "bh_fv010", group: "produce", region: "boston", title: "Boston Terminal Market Fruit", esmisPublication: "", pdfNames: ["bh_fv010"] },
  { slug: "bh_fv020", group: "produce", region: "boston", title: "Boston Terminal Market Vegetables", esmisPublication: "", pdfNames: ["bh_fv020"] },
  { slug: "3324", group: "produce", region: "national_retail", title: "Grocery Store Specialty Crops Feature", esmisPublication: "", pdfNames: ["fvwretail"] },
  { slug: "3051", group: "inputs", region: "alabama", title: "Alabama Production Cost", esmisPublication: "" },
  { slug: "3195", group: "inputs", region: "illinois", title: "Illinois Production Cost", esmisPublication: "" },
  { slug: "2863", group: "inputs", region: "iowa", title: "Iowa Production Cost", esmisPublication: "" },
  { slug: "3159", group: "inputs", region: "north_carolina", title: "North Carolina Production Cost", esmisPublication: "" },
  { slug: "3621", group: "inputs", region: "oklahoma", title: "Oklahoma Production Cost", esmisPublication: "" },
  { slug: "3657", group: "inputs", region: "pacific_northwest", title: "Pacific Northwest Production Cost", esmisPublication: "" },
  { slug: "3726", group: "inputs", region: "pennsylvania", title: "Pennsylvania Production Cost", esmisPublication: "" },
  { slug: "2789", group: "inputs", region: "south_carolina", title: "South Carolina Production Cost", esmisPublication: "" },
  { slug: "3927", group: "cattle", region: "tennessee", title: "Tennessee Direct-to-Consumer Beef", esmisPublication: "" },
  { slug: "3727", group: "dairy", region: "vermont", title: "Vermont Monthly Organic Dairy", esmisPublication: "", pdfNames: ["vt_da001"] },
  { slug: "3800", group: "dairy", region: "pennsylvania", title: "Pennsylvania Monthly Organic Dairy", esmisPublication: "", pdfNames: ["pn_da001"] },
  { slug: "fvdidnop", group: "produce", region: "national", title: "National Potato and Onion Report", esmisPublication: "", pdfNames: ["fvdidnop"] },
];

export const SKIPPED_SOURCES = [
  { id: "marsapi", why: "marsapi.ams.usda.gov/services/v1.1/reports/{slug} returns HTTP 403 without an API key — not a no-auth JSON body" },
  { id: "lmr-datamart", why: "mpr.datamart.ams.usda.gov already exposes LMR cattle as no-auth JSON — skip wrapping that body" },
  { id: "feeder-dashboard", why: "National Feeder & Stocker Cattle Dashboard is a web app, not an ugly PDF/HTML report body" },
  { id: "SJ_LS850", why: "https://www.ams.usda.gov/mnreports/SJ_LS850.txt already returns the official plaintext body" },
  { id: "SA_LS855", why: "https://www.ams.usda.gov/mnreports/SA_LS855.txt already returns the official plaintext body — leak-FAIL free clean text, do not wrap" },
  { id: "nass-quick-stats", why: "documented no-auth JSON API — KILL" },
  { id: "nass-monthly-cold-storage", why: "NASS monthly Cold Storage txt/Quick Stats is free structured NASS — KILL; official AMS_1095 weekly PDF is the cold-storage print on this door" },
  { id: "wasde-psd-esr", why: "documented no-auth USDA JSON/CSV — KILL" },
  { id: "ams_3056_3057_3058_3059_2914", why: "already collected on /ticks (Idaho/Oregon/Columbia Basin hay, NW Direct cattle, PNW pulses)" },
  { id: "no-il-ga-direct-hay", why: "AMS hay listing has no Illinois or Georgia Direct Hay report — IL hay is auction-barn PDFs already wired" },
  { id: "retired-city-grain-txt", why: "sj_gr851 / gx_gr110 / wh_gr110 / jc_gr111 are retired or already plaintext city grain .txt — skip wrapping" },
  { id: "ams_3045_minneapolis_basis", why: "AMS_3045 Minneapolis Daily Basis is a MIAX floor-basis sheet, not a POS bid table" },
  { id: "se-individual-cattle-barns", why: "400+ remaining official SE/Midwest individual sale-barn PDFs stay off this slice; five current official SE barns (1988/1946/1995/1419/1997) + nine SE weeklies are on /ticks. Not a new SKU." },
  { id: "se-weekly-cattle-summaries", why: "AL/FL/GA/KY/TN/VA/NC/MS/SC weeklies now on /ticks. GA daily AMS_1928 is on /ticks beside weekly AMS_1933. IL AMS_2041, IN AMS_1976, PA AMS_1919, and AR AMS_2056 weeklies are on /ticks. Buckhannon barn AMS_1872 is on /ticks. Leftover WV/NY/MO regional weeklies stay off this pass" },
  { id: "seasonal-specials", why: "official seasonal/replacement/stock-show specials often empty off-season; skip rather than invent" },
  { id: "video-internet-auctions", why: "other feeder internet/board sales stay off this slice; AMS_2713 Superior Livestock Video and AMS_3242 Western Video Market are on /ticks" },
  { id: "lmr-slaughter-pdfs", why: "national/regional Direct Slaughter PDFs are LMR fed-cattle tables, not the feeder/POS parser this door already sells" },
  { id: "plaintext-recaps", why: "lswalabama / lswkssum / CO_LS146.txt already return official plaintext — do not wrap" },
  { id: "facebook-private-barns", why: "Facebook barns stay out. Producers Livestock Jerome ID and Vale OR, and Treasure Valley Livestock Auction (Caldwell ID) weekly PDFs are on /ticks with internalSourceOnly; source and sourceUrl stay. Do not scrape caldwelllivestock.com (Texas Caldwell Livestock Commission). Salina UT stays AMS_2037, not a private duplicate" },
  { id: "ams_3798", why: "AMS_3798 stays off this pass. AMS_3510 National Animal By-Product Feedstuff and AMS_3512 National Mill-Feeds are the feed prints on /ticks" },
  { id: "gis-echo-family-herd", why: "GIS wraps, EPA ECHO, and the sold family herd ledger are not /ticks rows" },
  { id: "new-x402-door", why: "no per-barn / per-state / per-region SKU; extra official rows stay on GET /ticks" },
  { id: "ams_2911_marsapi", why: "marsapi /services/v1.2/reports/2911 returns HTTP 403 without a key — parse the official mnreports PDF only" },
  { id: "lmr-hog-pdfs", why: "LM_HG203/206/210/212, LM_PK602, LM_HG201, AMS_3458/2498/2510/2675 are LMR licensed tables; parse official AMS_2872 / lsddhps summary PDF and AMS_2810 feeder-pig voluntary print only — do not wrap LMR dashboards" },
  { id: "cme-cash-trading-doors", why: "dedicated CME cash slugs 1599-1602 wrap CME; weekly AMS_2998 already prints Dairy Market News weekly averages from that cash table" },
  { id: "dairy-regional-narrative", why: "AMS_1090/1089/1091 butter and AMS_1084/1083/1085/1092 cheese regional PDFs printed overages/narrative this week, not dollar prints — skip rather than invent" },
  { id: "dairy-gdt-farmers-markets", why: "GDT 1604, farmers-market dairy, and international DMN PDFs are a leftover dairy slice; not this pass" },
  { id: "dairy-waf-empty", why: "AMS_1043/1044/1046/1047/1049/1050/1053 regional dry slugs 403 WAF on this VM — skip rather than leave silent holes" },
  { id: "se-swine-auction-barns", why: "individual AMS swine-auction barn PDFs leftover — not a national sale-barn mill; AMS_2872 summary + AMS_2810 feeder pig are this hog slice" },
  { id: "sheep-goats", why: "remaining official AMS sheep/lamb/goat sale barns and LMR boxed-lamb LM_XL* stay leftover. Grocery goat AMS_3797, National Direct Sheep AMS_2907, Billings PAY sheep/goat AMS_1772, Missouri weekly sheep/goat AMS_1833, San Angelo AMS_2014, and Mount Hope AMS_3918 are on /ticks. Grocery lamb/veal AMS_3229/3796 stay. SA_LS855.txt stays off" },
  { id: "poultry-eggs", why: "leftover official AMS broiler-glance/breaking-stock PDFs stay off this slice; AMS_2843 Daily Shell Egg Index, AMS_2842 Weekly National Egg Products, AMS_3646 Weekly National Chicken, AMS_3647 Weekly National Turkey, and grocery feature ads AMS_2756/2757/2867 are already on /ticks dairy rows" },
  { id: "ams-3725-egg-overview", why: "AMS_3725 Egg Markets Overview is weekly narrative + charts, not a tabular poultry/protein print; do not scrape prose prices. Daily eggs are AMS_2843; liquid egg products are AMS_2842; retail egg ads are AMS_2757. Official turkey weekly is AMS_3647, not 3725" },
  { id: "cotton-rice", why: "Daily AMS_3804 / Daily Spot Cotton Quotations and weekly quality cnwwqo stay leftover. Weekly Cotton Market Review (AMS_3024 / cnwwcmr) and Weekly National Rice Summary (AMS_1655) are already on /ticks grain rows. CME rough rice futures inside AMS_1655 are not ticks" },
  { id: "remaining-fv-terminals", why: "Asheville/Columbia/Raleigh/Baltimore/nuts, FV030 onion-potato city sheets, and discontinued MX_FV010 Mexico City leftover; NY/CHI/LA/ATL/DET/PHL/BOS fruit+veg are the national terminal slice. Grocery produce ads are AMS_3324 / fvwretail" },
  { id: "mx_fv010_discontinued", why: "MX_FV010 is Mexico City terminal fruit, permanently discontinued 2024-02-09 — not a current US terminal print" },
  { id: "if_fv130_already", why: "Idaho Falls IF_FV130 shipping-point is already on /ticks via farm-plan — do not re-list" },
  { id: "ams_3776_maryland_production_cost", why: "AMS_3776 Maryland Production Cost is discontinued — do not add" },
  { id: "ams_3798_oklahoma_retail_feed", why: "AMS_3798 Oklahoma Retail Feed stays off this card — not a production-cost fuel or fertilizer print" },
  { id: "ams_2830_parked", why: "AMS_2830 Major Packer Hide Report (daily NW_LS448) stays parked — thin overlap with AMS_3641 cow hides and AMS_2829 steer hides" },
  { id: "ams_3458_killed", why: "AMS_3458 Daily Direct Prior Day Hog (LM_HG218) is KILL — mpr datamart /reports/3458 returns free JSON. Do not wrap" },
  { id: "ams_3208_estimated_slaughter", why: "AMS_3208 is the daily estimated slaughter print, not the weekly actual AMS_3658 body" },
  { id: "nass-monthly-livestock-slaughter", why: "NASS monthly Livestock Slaughter bulletin is not the AMS_3658 weekly daily-by-day actual slaughter PDF" },
  { id: "sj_ls711_stale", why: "sj_ls711.txt is a stale week ending Nov 12 2022, not the current AMS_3658 body" },
  { id: "viewreport_3658", why: "mymarketnews viewReport/3658 timed out with 0 bytes and did not return an Excel or CSV twin — parse the official mnreports PDF only" },
] as const;

export type AmsTick = {
  id: string;
  group: AmsGroup;
  commodity: string;
  label: string;
  market: string;
  classGrade: string;
  unit: string;
  price: number;
  lo?: number;
  hi?: number;
  asOf: string;
  source: string;
  sourceUrl: string;
  reportDate: string;
  series: string;
  /** Private barn print. Paid JSON still includes source and sourceUrl. */
  internalSourceOnly?: boolean;
  /** Paid row only. Not a free-search field. */
  yieldLb?: number;
  change?: number;
  valuePerCwtLive?: number;
  head?: number;
  avgWt?: number;
  loads?: number;
  receipts?: number;
  note?: string;
};

export type AmsFailed = {
  id: string;
  source: string;
  sourceUrl: string;
  reason: string;
};

export type AmsSnapshot = {
  ok: true;
  product: typeof PRODUCT_ID;
  fetchedAt: string;
  asOf: string | null;
  tickCount: number;
  /** Unique tick.source values. Derived from rows so it cannot drift from the table. */
  sourceCount?: number;
  rows: AmsTick[];
  failed: AmsFailed[];
  sources: string[];
};

function env(name: string, fallback = ""): string {
  return (process.env[name] ?? fallback).trim();
}

export function amsNationalDir(): string {
  if (env("TICKS_AMS_DIR")) return resolve(env("TICKS_AMS_DIR"));
  return resolve(join(homedir(), "projects/mcp-proxy/data/ticks-ams"));
}

export function amsSnapshotPath(dir = amsNationalDir()): string {
  return join(dir, "snapshot.json");
}

export function token(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&nbsp;/g, " ")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
}

export function parseMdY(raw: string): string | null {
  const m = raw.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/);
  if (!m) return null;
  const day = `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  const y = Number(m[3]);
  return y >= 1990 && y <= 2100 ? day : null;
}

const MONTHS: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

export function parseReportDate(text: string): string | null {
  const weeksEnding = text.match(
    /Weeks Ending:\s+\d{1,2}\/\d{1,2}\/\d{4}\s*[-–]\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
  );
  if (weeksEnding) return parseMdY(weeksEnding[1]);
  const endingNamed = text.match(
    /week ending\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})/i,
  );
  if (endingNamed) {
    const mon = MONTHS[endingNamed[1].toLowerCase()];
    if (mon) return `${endingNamed[3]}-${mon}-${endingNamed[2].padStart(2, "0")}`;
  }
  const ending = text.match(/week ending\s+(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (ending) return parseMdY(ending[1]);
  const livestockThru = text.match(
    /Livestock Weighted Average Report for\s+\d{1,2}\/\d{1,2}\/\d{4}\s*-\s*(\d{1,2}\/\d{1,2}\/\d{4})/i,
  );
  if (livestockThru) return parseMdY(livestockThru[1]);
  const livestockDay = text.match(
    /Livestock Weighted Average Report for\s+(\d{1,2}\/\d{1,2}\/\d{4})\b/i,
  );
  if (livestockDay) return parseMdY(livestockDay[1]);
  const hayAuction = text.match(/Hay Auction Weighted Average Report for\s+(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (hayAuction) return parseMdY(hayAuction[1]);
  const organicThru = text.match(/Report for\s+\d{1,2}\/\d{1,2}\/\d{4}\s*-\s*(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (organicThru) return parseMdY(organicThru[1]);
  const reportForColon = text.match(/Report for:\s+\d{1,2}\/\d{1,2}\/\d{4}\s*[-–]\s*(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (reportForColon) return parseMdY(reportForColon[1]);
  const periodThru = text.match(/Information for the period\s+[A-Za-z]+\s+\d{1,2}\s*[-–]\s*(\d{1,2}),\s+(\d{4})/i);
  if (periodThru) {
    const named = text.match(
      /Information for the period\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\s*[-–]\s*(\d{1,2}),\s+(\d{4})/i,
    );
    if (named) {
      const mon = MONTHS[named[1].toLowerCase()];
      if (mon) return `${named[3]}-${mon}-${named[2].padStart(2, "0")}`;
    }
  }
  const weekOf = text.match(
    /WEEK OF\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\s*[-–]\s*(\d{1,2}),\s+(\d{4})/i,
  );
  if (weekOf) {
    const mon = MONTHS[weekOf[1].toLowerCase()];
    if (mon) return `${weekOf[3]}-${mon}-${weekOf[2].padStart(2, "0")}`;
  }
  const monthThru = text.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2}\s*[-–]\s*(\d{1,2}),\s+(\d{4})\b/i,
  );
  if (monthThru) {
    const mon = MONTHS[monthThru[1].toLowerCase()];
    if (mon) return `${monthThru[3]}-${mon}-${monthThru[2].padStart(2, "0")}`;
  }
  const grain = text.match(/Grain Report for\s+(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (grain) return parseMdY(grain[1]);
  const woolThru = text.match(/Report For:\s*\d{1,2}\/\d{1,2}\/\d{4}\s+(?:thru|to)\s+(\d{1,2}\/\d{1,2}\/\d{4})/i);
  if (woolThru) return parseMdY(woolThru[1]);
  const named = text.match(
    /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)?\s*(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),\s+(\d{4})\b/i,
  );
  if (named) {
    const mon = MONTHS[named[1].toLowerCase()];
    if (mon) return `${named[3]}-${mon}-${named[2].padStart(2, "0")}`;
  }
  return parseMdY(text);
}

export function parseMoney(raw: string): { lo: number; hi: number; mid: number } | null {
  const m = raw.match(/(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?/);
  if (!m) return null;
  const lo = Number(m[1]);
  const hi = m[2] ? Number(m[2]) : lo;
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null;
  return { lo, hi, mid: (lo + hi) / 2 };
}

export function esmisPdfUrls(html: string, slug: string, pdfNames: readonly string[] = []): string[] {
  const stems = [`AMS_${slug}`, `ams_${slug}`, ...pdfNames, ...pdfNames.map((n) => n.toUpperCase())];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const stem of stems) {
    const re = new RegExp(`href="(/sites/default/release-files/[^"]+/${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.PDF)"`, "gi");
    for (const match of html.matchAll(re)) {
      const url = match[1].startsWith("http") ? match[1] : `${ESMIS_HOST}${match[1]}`;
      if (seen.has(url)) continue;
      seen.add(url);
      out.push(url);
    }
  }
  return out;
}

export function latestEsmisPdfUrl(html: string, slug: string): string | null {
  return esmisPdfUrls(html, slug)[0] ?? null;
}

export function esmisPublicationUrl(report: AmsReport): string {
  return `${ESMIS_HOST}/publication/${report.esmisPublication}`;
}

export function mnreportsPdfUrls(slug: string, pdfNames: readonly string[] = []): string[] {
  const stems = [...new Set([`ams_${slug}`, `AMS_${slug}`, ...pdfNames, ...pdfNames.map((n) => n.toLowerCase())])];
  // www.ams.usda.gov first for every stem. search.ams.usda.gov often TLS-stalls,
  // and some mnemonic stems (lsmngfbeef) are the only live PDF after ams_{slug}.pdf 404s.
  const www = stems.map((stem) => `https://www.ams.usda.gov/mnreports/${stem}.pdf`);
  const search = stems.map((stem) => `https://search.ams.usda.gov/mnreports/${stem}.pdf`);
  return [...new Set([...www, ...search])];
}

/** Live official host first. NAL/esmis archives are fallback only (Sept 2025 copies). */
export function officialPdfCandidateOrder(slug: string, esmisUrls: string[] = [], pdfNames: readonly string[] = []): string[] {
  return [...new Set([...mnreportsPdfUrls(slug, pdfNames), ...esmisUrls])];
}

const PACKAGE_RE =
  /\b(Large Square(?:\s+[34]x4)?|Medium Square(?:\s+3x3)?|Small Square(?:\s+3 Tie)?|Large Round|Standing)\b/i;

function hayRegion(line: string): string | null {
  const m = line.match(/^(.+?)\s+Hay\s*(?:\((Conventional|Organic)\))?\s*$/i);
  if (!m) return null;
  const name = m[1].replace(/^#+\s*/, "").trim();
  if (/direct hay weighted|compared to|please note|volume|tons:|bales:/i.test(name)) return null;
  if (name.length > 60) return null;
  return m[2] ? `${name} (${m[2]})` : name;
}

function hayPlaceLine(line: string): string | null {
  if (line.length < 3 || line.length > 48) return null;
  if (/\d|\$/.test(line)) return null;
  if (
    /alfalfa|bermuda|orchard|qty|price|source:|compared|direct hay|email us|usda |volume|please note|freight|crop age/i.test(
      line,
    )
  ) {
    return null;
  }
  return line;
}

function hayKindLine(line: string): string | null {
  const m = line.match(/^Hay\s*\((Conventional|Organic)\)\s*$/i);
  return m ? m[1] : null;
}

function hayClass(line: string): { commodity: string; grade: string; unit: string } | null {
  const m = line.match(
    /^([A-Za-z][A-Za-z0-9 /]+?)\s+-\s+(?:([A-Za-z][A-Za-z/ ]+?)\s+)?\((?:(?:Ask|Trade|Contract \(Trade\))\/)?Per\s+(Ton|Bale|Bundle)\)/i,
  );
  if (!m) return null;
  const kind = m[3].toLowerCase();
  return {
    commodity: m[1].trim(),
    grade: (m[2] || "quoted").trim(),
    unit: kind === "ton" ? "$/ton" : kind === "bundle" ? "$/bundle" : "$/bale",
  };
}

export function parseHayReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let region = report.region;
  let pendingPlace = "";
  let cls: { commodity: string; grade: string; unit: string } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const nextRegion = hayRegion(line);
    if (nextRegion) {
      region = nextRegion;
      pendingPlace = "";
      cls = null;
      continue;
    }
    const kind = hayKindLine(line);
    if (kind && pendingPlace) {
      region = `${pendingPlace} (${kind})`;
      pendingPlace = "";
      cls = null;
      continue;
    }
    const place = hayPlaceLine(line);
    if (place) pendingPlace = place;
    const nextCls = hayClass(line);
    if (nextCls) {
      cls = nextCls;
      const inlinePkg = line.match(PACKAGE_RE);
      if (inlinePkg) parseHayRow(line, inlinePkg[1], cls, region, asOf, report, source, sourceUrl, out);
      continue;
    }
    if (!cls) continue;
    const pkg = line.match(PACKAGE_RE);
    if (!pkg) continue;
    parseHayRow(line, pkg[1], cls, region, asOf, report, source, sourceUrl, out);
  }
  return dedupeTicks(out);
}

function parseHayRow(
  line: string,
  pkg: string,
  cls: { commodity: string; grade: string; unit: string },
  region: string,
  asOf: string,
  report: AmsReport,
  source: string,
  sourceUrl: string,
  out: AmsTick[],
): void {
  const afterPkg = line
    .slice(line.toLowerCase().indexOf(pkg.toLowerCase()) + pkg.length)
    .replace(/\b\d+(?:st|nd|rd|th)\s+Cut\b/gi, "");
  const nums = [...afterPkg.matchAll(/\d+(?:\.\d+)?(?:\s*-\s*\d+(?:\.\d+)?)?/g)].map((m) => m[0]);
  const loBound = cls.unit === "$/ton" ? 5 : 0.4;
  const hiBound = cls.unit === "$/ton" ? 800 : 200;
  const money = nums
    .map((n) => parseMoney(n))
    .filter((n): n is NonNullable<typeof n> => n !== null && n.mid >= loBound && n.mid <= hiBound);
  if (money.length === 0) return;
  const chosen = money.find((n) => !n.lo.toString().includes(".") && n.mid >= 20) && money.length > 1
    ? money[money.length - 1]
    : money[money.length > 1 ? money.length - 1 : 0];
  // Prefer an explicit weighted average (single value after a range) when present.
  const wtd = money.find((n, i) => i > 0 && n.lo === n.hi && money[0].lo !== money[0].hi) ?? chosen;
  const organic = /\borganic\b/i.test(`${region} ${cls.commodity} ${cls.grade} ${line}`);
  const id = [
    "hay",
    `ams_${report.slug}`,
    token(report.region),
    token(region.replace(/\s*\((?:conventional|organic)\)/i, "")),
    ...(organic ? ["organic"] : []),
    token(cls.commodity),
    token(cls.grade),
    token(pkg),
  ].join(".");
  out.push({
    id,
    group: "hay",
    commodity: cls.commodity,
    label: `${region} ${cls.commodity} ${cls.grade} ${pkg}`,
    market: `${report.title} — ${region}`,
    classGrade: organic ? `Organic ${cls.grade}, ${pkg}` : `${cls.grade}, ${pkg}`,
    unit: cls.unit,
    price: roundMoney(wtd.mid),
    lo: wtd.lo,
    hi: wtd.hi,
    asOf,
    source,
    sourceUrl,
    reportDate: asOf,
    series: id,
  });
}

const CATTLE_ROW_RE =
  /^(?:Current FOB\s+)?(\d+)\s+(\d+)(?:\s*-\s*(\d+))?\s+(\d+)\s+(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s+(\d+(?:\.\d+)?)/i;

const AUCTION_CATTLE_HDR =
  /^(STEERS|HEIFERS)\s+-\s+(Medium and Large [12](?:-[23])?|Large [123](?:-[23])?)\s+\(Per Cwt\s*\/\s*Actual Wt\)/i;
const AUCTION_CATTLE_ROW =
  /^(\d+)\s+(\d+)(?:-(\d+))?\s+(\d+)\s+(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?\s+(\d+(?:\.\d+)?)/;

/** Feeder avg weights above the old 1050 cap are still $/cwt (OKC 1139, Joplin 1060, Salina 1174). */
const FEEDER_AVG_WT_MAX = 1400;

function cattleGradeTok(grade: string): string {
  if (/2-3/.test(grade)) return "ml23";
  if (/1-2/.test(grade)) return "ml12";
  if (/large 3/i.test(grade)) return "l3";
  if (/medium and large 2/i.test(grade)) return "ml2";
  if (/large 2/i.test(grade)) return "ml2";
  if (/medium and large 1/i.test(grade)) return "ml1";
  if (/large 1/i.test(grade)) return "l1";
  return "ml1";
}

function noteFromClassGrade(row: AmsTick): string {
  const parts = row.classGrade.split(", ");
  return parts.length >= 4 ? parts.slice(3).join(", ") : "";
}

/** Suffix only when two printed rows would share an id. Unique rows keep the old id. */
function assignUniqueIds(rows: AmsTick[]): AmsTick[] {
  const baseCount = new Map<string, number>();
  for (const row of rows) baseCount.set(row.id, (baseCount.get(row.id) ?? 0) + 1);
  const used = new Set<string>();
  const seenBase = new Map<string, number>();
  const out: AmsTick[] = [];
  for (const row of rows) {
    let id = row.id;
    if ((baseCount.get(row.id) ?? 0) > 1) {
      const n = (seenBase.get(row.id) ?? 0) + 1;
      seenBase.set(row.id, n);
      const hint = token(noteFromClassGrade(row) || String(n));
      id = `${row.id}.${hint || n}`;
    }
    if (used.has(id)) {
      const n = (seenBase.get(row.id) ?? 1) + 1;
      seenBase.set(row.id, n);
      id = `${id}.${n}`;
    }
    used.add(id);
    out.push(id === row.id ? row : { ...row, id, series: id });
  }
  return out;
}

export function looksLikeCattleAuction(text: string): boolean {
  return /Livestock Weighted Average Report for/i.test(text) || /\(Per Cwt\s*\/\s*Actual Wt\)/i.test(text);
}

export function parseCattleAuctionReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let sex = "";
  let grade = "";
  let inFeeder = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^FEEDER CATTLE\b/i.test(line)) {
      inFeeder = true;
      sex = "";
      grade = "";
      continue;
    }
    if (/^(SLAUGHTER|REPLACEMENT|FEEDER SHEEP|SLAUGHTER SHEEP|SLAUGHTER GOAT)/i.test(line)) {
      inFeeder = false;
      sex = "";
      grade = "";
      continue;
    }
    const dairyHdr = line.match(
      /^DAIRY (STEERS|HEIFERS)\s+-\s+(Medium and Large [12](?:-[23])?|Large [123](?:-[23])?)\s+\(Per Cwt\s*\/\s*(?:Actual|Est\.?)\s*Wt/i,
    );
    if (dairyHdr) {
      sex = `DAIRY ${dairyHdr[1]}`;
      grade = dairyHdr[2];
      inFeeder = true;
      continue;
    }
    const hdr = line.match(AUCTION_CATTLE_HDR);
    if (hdr) {
      sex = hdr[1];
      grade = hdr[2];
      inFeeder = true;
      continue;
    }
    // Small and Medium, Medium and Large 3, bulls, and per-head classes are not
    // this steer/heifer series. Clear the previous grade so their rows are not
    // filed under it (AMS_2056 prints those sections after Medium and Large 2).
    if (/\(\s*Per\s+(?:Cwt|Unit)\b/i.test(line)) {
      sex = "";
      continue;
    }
    if (!sex || !inFeeder) continue;
    const row = line.match(AUCTION_CATTLE_ROW);
    if (!row) continue;
    const head = Number(row[1]);
    const wt = Number(row[4]);
    const lo = Number(row[5]);
    const hi = row[6] ? Number(row[6]) : lo;
    const avg = Number(row[7]);
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 250 || wt > FEEDER_AVG_WT_MAX) continue;
    const sexTok = /dairy/i.test(sex)
      ? /heifer/i.test(sex)
        ? "dairy-heifer"
        : "dairy-steer"
      : /heifer/i.test(sex)
        ? "feeder-heifer"
        : "feeder-steer";
    const gradeTok = cattleGradeTok(grade);
    const note = line.slice(row[0].length).replace(/\s+/g, " ").trim();
    const id = ["cattle", `ams_${report.slug}`, token(report.region), sexTok, gradeTok, `${wt}lb`].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: /dairy/i.test(sex)
        ? /heifer/i.test(sex)
          ? "Dairy heifers"
          : "Dairy steers"
        : /heifer/i.test(sex)
          ? "Heifers"
          : "Steers",
      label: `${report.title} ${sex} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head${note ? `, ${note}` : ""}`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  if (out.length > 0) {
    const unique = assignUniqueIds(out);
    const headlines = headlineCattle(unique, report, source, sourceUrl, asOf);
    return dedupeTicks([...headlines, ...unique]);
  }
  // Cow sales (Torrington Friday AMS_2101) print slaughter cows/bulls and
  // replacement stock $/cwt with no steer/heifer rows. Those are the ticks.
  // Per-unit bred cows are $/head, not this $/cwt series. A sheet with neither
  // feeder nor slaughter/stock prices stays empty — do not invent.
  return parseAuctionCowSale(text, report, source, sourceUrl, asOf);
}

const SLAUGHTER_CLASS_HDR =
  /^(COWS|BULLS)\s+-\s+(.+?)\s+\(Per Cwt\s*\/\s*Actual Wt\)/i;
const REPLACEMENT_CLASS_HDR =
  /^(STOCK COWS|BRED COWS|OPEN HEIFERS)\s+-\s+(.+?)\s+\((Per Cwt|Per Unit)\s*\/\s*(?:Actual|Estimate) Wt\)/i;
const OPEN_HEIFER_ROW_RE =
  /^(<?\d+(?:-\d+)?|>\d+)\s+(\d+)\s+(\d+)(?:-(\d+))?\s+(\d+)\s+(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?\s+(\d+(?:\.\d+)?)/i;
const REPLACEMENT_ROW_RE =
  /^(>?\d+(?:-\d+)?)\s+(O|T\d(?:-\d)?)\s+(\d+)\s+(\d+)(?:-(\d+))?\s+(\d+)\s+(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?\s+(\d+(?:\.\d+)?)/i;

function auctionCowGradeTok(grade: string): string {
  if (/boner/i.test(grade)) return "boner";
  if (/breaker/i.test(grade)) return "breaker";
  if (/lean/i.test(grade)) return "lean";
  if (/2-3/.test(grade)) return "ml23";
  if (/1-2/.test(grade) && /medium|large/i.test(grade)) return "ml12";
  if (/^1-2$/i.test(grade.trim())) return "12";
  if (/large 3/i.test(grade)) return "l3";
  if (/large 2/i.test(grade)) return "l2";
  if (/medium and large 2/i.test(grade)) return "ml2";
  if (/medium and large 1/i.test(grade)) return "ml1";
  if (/large 1/i.test(grade)) return "l1";
  return token(grade);
}

function auctionAgeTok(age: string): string {
  return token(age.replace(/^>/, "over ").replace(/^</, "under "));
}

/** Slaughter cows/bulls and replacement stock cows when the feeder table is empty. */
function parseAuctionCowSale(
  text: string,
  report: AmsReport,
  source: string,
  sourceUrl: string,
  asOf: string,
): AmsTick[] {
  const out: AmsTick[] = [];
  let section: "" | "slaughter" | "replacement" = "";
  let sex = "";
  let grade = "";
  let perUnit = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^SLAUGHTER CATTLE$/i.test(line)) {
      section = "slaughter";
      sex = "";
      grade = "";
      perUnit = false;
      continue;
    }
    if (/^REPLACEMENT CATTLE$/i.test(line)) {
      section = "replacement";
      sex = "";
      grade = "";
      perUnit = false;
      continue;
    }
    // Page footers are "Source: USDA AMS…". They are not the end of the sale.
    // A section header on the previous page (Ozarks replacement) must survive them.
    if (/^(FEEDER CATTLE|FEEDER SHEEP|SLAUGHTER SHEEP|SLAUGHTER GOAT|PLEASE NOTE|EXPLANATORY NOTES)\b/i.test(line)) {
      section = "";
      sex = "";
      grade = "";
      perUnit = false;
      continue;
    }
    const slaughterHdr = section === "slaughter" ? line.match(SLAUGHTER_CLASS_HDR) : null;
    if (slaughterHdr) {
      sex = slaughterHdr[1];
      grade = slaughterHdr[2];
      perUnit = false;
      continue;
    }
    const replacementHdr = section === "replacement" ? line.match(REPLACEMENT_CLASS_HDR) : null;
    if (replacementHdr) {
      sex = replacementHdr[1];
      grade = replacementHdr[2];
      perUnit = /unit/i.test(replacementHdr[3]);
      continue;
    }
    if (!sex || !section || perUnit) continue;
    if (section === "replacement" && /open heifer/i.test(sex)) {
      const row = line.match(OPEN_HEIFER_ROW_RE);
      if (!row) continue;
      const age = row[1];
      const head = Number(row[2]);
      const wt = Number(row[5]);
      const lo = Number(row[6]);
      const hi = row[7] ? Number(row[7]) : lo;
      const avg = Number(row[8]);
      if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
      if (!Number.isFinite(wt) || wt < 400 || wt > 3200) continue;
      const gradeTok = auctionCowGradeTok(grade);
      const id = [
        "cattle",
        `ams_${report.slug}`,
        token(report.region),
        "replacement-open-heifer",
        gradeTok,
        auctionAgeTok(age),
        `${wt}lb`,
      ].join(".");
      out.push({
        id,
        group: "cattle",
        commodity: "Open heifers",
        label: `${report.title} ${sex} ${grade} ${wt} lb`,
        market: report.title,
        classGrade: `USDA ${grade}, ${wt} lb, ${head} head, age ${age}`,
        unit: "$/cwt",
        price: roundMoney(avg),
        lo,
        hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
      continue;
    }
    if (section === "slaughter") {
      const row = line.match(AUCTION_CATTLE_ROW);
      if (!row) continue;
      const head = Number(row[1]);
      const wt = Number(row[4]);
      const lo = Number(row[5]);
      const hi = row[6] ? Number(row[6]) : lo;
      const avg = Number(row[7]);
      if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
      if (!Number.isFinite(wt) || wt < 400 || wt > 3200) continue;
      const bulls = /bull/i.test(sex);
      const sexTok = bulls ? "slaughter-bull" : "slaughter-cow";
      const gradeTok = auctionCowGradeTok(grade);
      const dressing = line.slice(row[0].length).trim();
      const id = ["cattle", `ams_${report.slug}`, token(report.region), sexTok, gradeTok, `${wt}lb`].join(".");
      out.push({
        id,
        group: "cattle",
        commodity: bulls ? "Slaughter bulls" : "Slaughter cows",
        label: `${report.title} ${sex} ${grade} ${wt} lb`,
        market: report.title,
        classGrade: `USDA ${grade}, ${wt} lb, ${head} head${dressing ? `, ${dressing}` : ""}`,
        unit: "$/cwt",
        price: roundMoney(avg),
        lo,
        hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
      continue;
    }
    if (!/stock/i.test(sex)) continue;
    const row = line.match(REPLACEMENT_ROW_RE);
    if (!row) continue;
    const age = row[1];
    const stage = row[2];
    const head = Number(row[3]);
    const wt = Number(row[6]);
    const lo = Number(row[7]);
    const hi = row[8] ? Number(row[8]) : lo;
    const avg = Number(row[9]);
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 400 || wt > 3200) continue;
    const gradeTok = auctionCowGradeTok(grade);
    const id = [
      "cattle",
      `ams_${report.slug}`,
      token(report.region),
      "replacement-stock-cow",
      gradeTok,
      auctionAgeTok(age),
      token(stage),
      `${wt}lb`,
    ].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: "Stock cows",
      label: `${report.title} ${sex} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head, age ${age}, stage ${stage}`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(assignUniqueIds(out));
}

/** Live official PDF is an intentional empty, not a parser miss. */
export function cattleReportIntentionalEmpty(text: string): boolean {
  return /No trades this week/i.test(text)
    || /not established this week/i.test(text)
    || /no confirmed sales this week/i.test(text);
}

export function looksLikeVideoAuction(text: string): boolean {
  return /VIDEO AUCTION/i.test(text) && /Est\.?\s*Wt/i.test(text);
}

const VIDEO_REGIONS =
  /^(North Central|South Central|Southeast|West|Northeast\/Upper Midwest(?:\s*\([^)]*\))?)$/i;
const VIDEO_HDR =
  /^(STEERS|HEIFERS|BEEF\/DAIRY STEERS|BEEF\/DAIRY HEIFERS|DAIRY STEERS|DAIRY HEIFERS)\s+-\s+(.+?)\s+\(Per Cwt\s*\/\s*Est\.?\s*Wt\s*\)/i;
const VIDEO_DELIVERY =
  "Current|Sep-Oct|Oct-Nov|Nov-Dec|Dec-Jan|Jan-Feb|Feb-Mar|Mar-Apr|Apr-May|May-Jun|Jun-Jul|Jul-Aug|Aug-Sep|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec";
const VIDEO_INT = "(?:\\d{1,3}(?:,\\d{3})+|\\d+)";
const VIDEO_MONEY = `${VIDEO_INT}(?:\\.\\d+)?`;
const VIDEO_ROW_RE = new RegExp(
  `^(?:(${VIDEO_DELIVERY})\\s+)?(${VIDEO_INT})\\s+(${VIDEO_INT})(?:\\s*-\\s*(${VIDEO_INT}))?\\s+(${VIDEO_INT})\\s+(${VIDEO_MONEY})(?:\\s*-\\s*(${VIDEO_MONEY}))?\\s+(${VIDEO_MONEY})(?:\\s+(.+))?$`,
  "i",
);

function videoNum(raw: string | undefined): number {
  return Number(String(raw ?? "").replace(/,/g, ""));
}

function videoSex(sex: string): { tok: string; commodity: string } {
  if (/beef\/dairy/i.test(sex) && /heifer/i.test(sex)) return { tok: "beef-dairy-heifer", commodity: "Beef/dairy heifers" };
  if (/beef\/dairy/i.test(sex)) return { tok: "beef-dairy-steer", commodity: "Beef/dairy steers" };
  if (/dairy/i.test(sex) && /heifer/i.test(sex)) return { tok: "dairy-heifer", commodity: "Dairy heifers" };
  if (/dairy/i.test(sex)) return { tok: "dairy-steer", commodity: "Dairy steers" };
  if (/heifer/i.test(sex)) return { tok: "feeder-heifer", commodity: "Heifers" };
  return { tok: "feeder-steer", commodity: "Steers" };
}

/** Superior AMS_2713 and the same Est. Wt video layout. All printed deliveries, feeder section only. */
export function parseVideoAuctionReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let region = "";
  let sex = "";
  let grade = "";
  let delivery = "";
  let inFeeder = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^FEEDER CATTLE$/i.test(line)) {
      inFeeder = true;
      sex = "";
      grade = "";
      delivery = "";
      continue;
    }
    if (/^(REPLACEMENT|SLAUGHTER) CATTLE$/i.test(line)) {
      if (inFeeder) break;
      continue;
    }
    if (!inFeeder) continue;
    const regionHit = line.match(VIDEO_REGIONS);
    if (regionHit) {
      region = regionHit[1];
      sex = "";
      grade = "";
      delivery = "";
      continue;
    }
    if (/^\([A-Z]{2}(?:,\s*[A-Z]{2})+\)$/.test(line)) continue;
    const hdr = line.match(VIDEO_HDR);
    if (hdr) {
      sex = hdr[1];
      grade = hdr[2];
      delivery = "";
      continue;
    }
    if (!sex || !region) continue;
    const row = line.match(VIDEO_ROW_RE);
    if (!row) continue;
    if (row[1]) delivery = row[1];
    if (!delivery) continue;
    const head = videoNum(row[2]);
    const wt = videoNum(row[5]);
    const lo = videoNum(row[6]);
    const hi = row[7] ? videoNum(row[7]) : lo;
    const avg = videoNum(row[8]);
    const note = (row[9] ?? "").trim();
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 200 || wt > FEEDER_AVG_WT_MAX) continue;
    const kind = videoSex(sex);
    const id = [
      "cattle",
      `ams_${report.slug}`,
      token(report.region),
      token(region),
      kind.tok,
      cattleGradeTok(grade),
      token(delivery),
      `${wt}lb`,
      ...(note ? [token(note)] : []),
    ].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: kind.commodity,
      label: `${report.title} ${region} ${sex} ${grade} ${delivery} ${wt} lb`,
      market: `${report.title} — ${region}`,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head, ${delivery}${note ? `, ${note}` : ""}`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(assignUniqueIds(out));
}

const DIRECT_MONTH = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec";
const DIRECT_HDR_RE =
  /^((?:Beef\/Dairy|Dairy)\s+)?(Steers|Heifers)\s+-\s+(Medium and Large [12](?:-[23])?|Large [123](?:-[23])?)\s+\(Per Cwt\)/i;

/** Pure Dairy keeps a dairy-* id. Beef/Dairy stays feeder-* so Kansas Current FOB ids do not move. */
function directFeederKind(prefix: string, sex: string): { tok: string; commodity: string } {
  if (/^dairy$/i.test(prefix.trim())) {
    if (/heifer/i.test(sex)) return { tok: "dairy-heifer", commodity: "Dairy heifers" };
    return { tok: "dairy-steer", commodity: "Dairy steers" };
  }
  if (/heifer/i.test(sex)) return { tok: "feeder-heifer", commodity: "Heifers" };
  return { tok: "feeder-steer", commodity: "Steers" };
}
const DIRECT_ROW_RE = new RegExp(
  `^(?:((?:Current|${DIRECT_MONTH}))\\s+(FOB|DEL)\\s+)?(\\d[\\d,]*)\\s+(\\d+)(?:\\s*-\\s*(\\d+))?\\s+(\\d+)\\s+(\\d+(?:\\.\\d+)?)(?:\\s*-\\s*(\\d+(?:\\.\\d+)?))?\\s+(\\d+(?:\\.\\d+)?)(?:\\s+(.+))?$`,
  "i",
);

type DirectDraft = {
  sex: string;
  grade: string;
  sexTok: string;
  gradeTok: string;
  delivery: string;
  freight: string;
  head: number;
  wt: number;
  lo: number;
  hi: number;
  avg: number;
  note: string;
};

/**
 * Direct-cattle Delivery/Freight table. Current FOB keeps the existing id.
 * Forward FOB is emitted only for a class that has no Current FOB (Montana Oct FOB,
 * Eastern Cornbelt Oct/Nov FOB). Pure Dairy is dairy-steer / dairy-heifer.
 * DEL and basis trades are not $/cwt cash ticks. Returns null when the PDF has no
 * DIRECT TRADES section so the legacy line parser can still run.
 */
export function parseDirectFeederTrades(text: string, report: AmsReport, sourceUrl: string): AmsTick[] | null {
  if (!/DIRECT TRADES/i.test(text)) return null;
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const drafts: DirectDraft[] = [];
  let inDirect = false;
  let sex = "";
  let sexTok = "";
  let grade = "";
  let delivery = "";
  let freight = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/DIRECT TRADES/i.test(line)) {
      inDirect = true;
      sex = "";
      sexTok = "";
      grade = "";
      delivery = "";
      freight = "";
      continue;
    }
    if (!inDirect) continue;
    if (/^(Please Note|BASIS TRADES|SLAUGHTER|REPLACEMENT)\b/i.test(line)) {
      inDirect = false;
      sex = "";
      sexTok = "";
      continue;
    }
    const hdr = line.match(DIRECT_HDR_RE);
    if (hdr) {
      const kind = directFeederKind(hdr[1] ?? "", hdr[2] ?? "");
      sex = kind.commodity;
      sexTok = kind.tok;
      grade = hdr[3] ?? "";
      delivery = "";
      freight = "";
      continue;
    }
    if (!sex || !sexTok) continue;
    const row = line.match(DIRECT_ROW_RE);
    if (!row) continue;
    if (row[1] && row[2]) {
      delivery = row[1];
      freight = row[2].toUpperCase();
    }
    if (!delivery || !freight) continue;
    const head = Number(row[3].replace(/,/g, ""));
    const wt = Number(row[6]);
    const lo = Number(row[7]);
    const hi = row[8] ? Number(row[8]) : lo;
    const avg = Number(row[9]);
    const note = (row[10] ?? "").trim();
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 200 || wt > 1600) continue;
    drafts.push({
      sex,
      grade,
      sexTok,
      gradeTok: cattleGradeTok(grade),
      delivery,
      freight,
      head,
      wt,
      lo,
      hi,
      avg,
      note,
    });
  }
  const groups = new Map<string, DirectDraft[]>();
  for (const draft of drafts) {
    const key = `${draft.sexTok}|${draft.gradeTok}`;
    const list = groups.get(key) ?? [];
    list.push(draft);
    groups.set(key, list);
  }
  const out: AmsTick[] = [];
  for (const group of groups.values()) {
    const current = group.filter((d) => d.freight === "FOB" && /^current$/i.test(d.delivery));
    const forward = group.filter((d) => d.freight === "FOB" && !/^current$/i.test(d.delivery));
    const use = current.length > 0 ? current : forward;
    for (const draft of use) {
      const forwardTok = current.length > 0 ? "" : `${token(draft.delivery)}_fob`;
      const id = [
        "cattle",
        `ams_${report.slug}`,
        token(report.region),
        draft.sexTok,
        draft.gradeTok,
        ...(forwardTok ? [forwardTok] : []),
        `${draft.wt}lb`,
      ].join(".");
      out.push({
        id,
        group: "cattle",
        commodity: draft.sex,
        label: `${report.title} ${draft.sex} ${draft.grade} ${draft.delivery} ${draft.freight} ${draft.wt} lb`,
        market: report.title,
        classGrade: `USDA ${draft.grade}, ${draft.wt} lb, ${draft.head} head, ${draft.delivery} ${draft.freight}${draft.note ? `, ${draft.note}` : ""}`,
        unit: "$/cwt",
        price: roundMoney(draft.avg),
        lo: draft.lo,
        hi: draft.hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
    }
  }
  const unique = assignUniqueIds(out);
  const headlines = headlineCattle(unique, report, source, sourceUrl, asOf);
  return dedupeTicks([...headlines, ...unique]);
}

/** Cash sheets whose rows are the printed cattle $/cwt table, not feeder-only barns. */
const WEEKLY_CATTLE_SUMMARY_SLUGS = new Set(["2041", "1976", "1919", "1909"]);

const WEEKLY_CATTLE_HDR =
  /^((?:BEEF\/DAIRY|DAIRY)\s+)?(STEERS|HEIFERS|COWS|BULLS)\s+-\s+(.+?)\s+\((Per Cwt|Per Unit)\s*\/\s*(?:Actual|Estimate)\s*Wt\)/i;

type WeeklySection = "" | "feeder" | "slaughter" | "replacement" | "dairy-calves" | "skip";

function weeklySexKind(
  section: Exclude<WeeklySection, "" | "skip">,
  prefix: string,
  sex: string,
): { tok: string; commodity: string } {
  const dairy = /^dairy$/i.test(prefix.trim());
  const beefDairy = /beef\/dairy/i.test(prefix);
  const heifer = /heifer/i.test(sex);
  const cow = /cow/i.test(sex);
  const bull = /bull/i.test(sex);
  if (section === "dairy-calves") {
    if (heifer) return { tok: "feeder-dairy-heifer", commodity: "Dairy heifer calves" };
    return { tok: "feeder-dairy-bull", commodity: "Dairy bull calves" };
  }
  if (section === "feeder" || section === "replacement") {
    if (dairy && heifer) return { tok: "dairy-heifer", commodity: "Dairy heifers" };
    if (dairy || bull) return { tok: dairy ? "dairy-steer" : "feeder-bull", commodity: dairy ? "Dairy steers" : "Bulls" };
    if (beefDairy && heifer) return { tok: "beef-dairy-heifer", commodity: "Beef/dairy heifers" };
    if (beefDairy) return { tok: "beef-dairy-steer", commodity: "Beef/dairy steers" };
    if (heifer) return { tok: "feeder-heifer", commodity: "Heifers" };
    if (cow) return { tok: "replacement-cow", commodity: "Cows" };
    return { tok: "feeder-steer", commodity: "Steers" };
  }
  if (beefDairy && heifer) return { tok: "slaughter-beef-dairy-heifer", commodity: "Beef/dairy heifers" };
  if (beefDairy) return { tok: "slaughter-beef-dairy-steer", commodity: "Beef/dairy steers" };
  if (dairy && heifer) return { tok: "slaughter-dairy-heifer", commodity: "Dairy heifers" };
  if (dairy && cow) return { tok: "slaughter-dairy-cow", commodity: "Dairy cows" };
  if (dairy && bull) return { tok: "slaughter-dairy-bull", commodity: "Dairy bulls" };
  if (dairy) return { tok: "slaughter-dairy-steer", commodity: "Dairy steers" };
  if (heifer) return { tok: "slaughter-heifer", commodity: "Heifers" };
  if (cow) return { tok: "slaughter-cow", commodity: "Slaughter cows" };
  if (bull) return { tok: "slaughter-bull", commodity: "Slaughter bulls" };
  return { tok: "slaughter-steer", commodity: "Steers" };
}

function weeklyGradeTok(section: WeeklySection, grade: string): string {
  if (section === "feeder") return cattleGradeTok(grade);
  if (/boner/i.test(grade)) return "boner";
  if (/breaker/i.test(grade)) return "breaker";
  if (/lean/i.test(grade)) return "lean";
  if (/^1-2$/i.test(grade.trim())) return "12";
  return token(grade);
}

function weeklyWeightOk(section: Exclude<WeeklySection, "" | "skip">, wt: number): boolean {
  if (section === "dairy-calves") return wt >= 40 && wt <= 400;
  if (section === "slaughter") return wt >= 400 && wt <= 3200;
  return wt >= 200 && wt <= FEEDER_AVG_WT_MAX;
}

function weeklyPriceOk(section: Exclude<WeeklySection, "" | "skip">, avg: number): boolean {
  if (section === "dairy-calves") return avg >= 20 && avg <= 2000;
  return avg >= 20 && avg <= 900;
}

/**
 * IL AMS_2041 / IN AMS_1976 / PA AMS_1919 weekly summaries, and New Holland
 * Thursday AMS_1909 (same slaughter grades and feeder dairy calves).
 * Cash cattle $/cwt in the feeder, slaughter, and feeder-dairy-calf sections.
 * Per Unit ($/head), sheep, goats, and the Please Note block stay empty.
 * Does not invent a Current FOB headline. A sheet with no cattle $/cwt stays empty.
 */
export function parseWeeklyCattleSummary(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  if (!WEEKLY_CATTLE_SUMMARY_SLUGS.has(report.slug)) return [];
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let section: WeeklySection = "";
  let sex = "";
  let grade = "";
  let kind: { tok: string; commodity: string } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^FEEDER DAIRY CALVES$/i.test(line)) {
      section = "dairy-calves";
      sex = "";
      kind = null;
      continue;
    }
    if (/^FEEDER CATTLE$/i.test(line)) {
      section = "feeder";
      sex = "";
      kind = null;
      continue;
    }
    if (/^SLAUGHTER CATTLE$/i.test(line)) {
      section = "slaughter";
      sex = "";
      kind = null;
      continue;
    }
    if (/^REPLACEMENT(?:\s+DAIRY)?\s+CATTLE$/i.test(line)) {
      section = "replacement";
      sex = "";
      kind = null;
      continue;
    }
    if (
      /^(SLAUGHTER|FEEDER)\s+(SHEEP|GOAT)/i.test(line) ||
      /^PLEASE NOTE\b/i.test(line) ||
      /^EXPLANATORY NOTES\b/i.test(line)
    ) {
      section = "skip";
      sex = "";
      kind = null;
      continue;
    }
    if (section === "" || section === "skip") continue;
    const hdr = line.match(WEEKLY_CATTLE_HDR);
    if (hdr) {
      const perCwt = /cwt/i.test(hdr[4] ?? "");
      if (!perCwt) {
        sex = "";
        kind = null;
        continue;
      }
      sex = `${hdr[1] ?? ""}${hdr[2] ?? ""}`.trim();
      grade = hdr[3] ?? "";
      kind = weeklySexKind(section, (hdr[1] ?? "").trim(), hdr[2] ?? "");
      continue;
    }
    if (!sex || !kind) continue;
    const row = line.match(AUCTION_CATTLE_ROW);
    if (!row) continue;
    const head = Number(row[1]);
    const wt = Number(row[4]);
    const lo = Number(row[5]);
    const hi = row[6] ? Number(row[6]) : lo;
    const avg = Number(row[7]);
    if (!weeklyPriceOk(section, avg) || !weeklyWeightOk(section, wt)) continue;
    const note = line.slice(row[0].length).replace(/\s+/g, " ").trim();
    const gradeTok = weeklyGradeTok(section, grade);
    const id = ["cattle", `ams_${report.slug}`, token(report.region), kind.tok, gradeTok, `${wt}lb`].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: kind.commodity,
      label: `${report.title} ${sex} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head${note ? `, ${note}` : ""}`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(assignUniqueIds(out));
}

export function parseCattleReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  if (WEEKLY_CATTLE_SUMMARY_SLUGS.has(report.slug)) {
    return parseWeeklyCattleSummary(text, report, sourceUrl);
  }
  if (looksLikeVideoAuction(text)) {
    const video = parseVideoAuctionReport(text, report, sourceUrl);
    if (video.length > 0) return video;
  }
  // Direct sheets say "(Per Cwt)" and print Dairy Steers. The auction header
  // used to claim that line and mis-file the next numeric row. Read DIRECT TRADES first.
  if (/DIRECT TRADES/i.test(text)) {
    const directFirst = parseDirectFeederTrades(text, report, sourceUrl);
    if (directFirst && (directFirst.length > 0 || cattleReportIntentionalEmpty(text))) return directFirst;
  }
  if (looksLikeCattleAuction(text)) {
    const auction = parseCattleAuctionReport(text, report, sourceUrl);
    if (auction.length > 0) return auction;
  }
  const direct = parseDirectFeederTrades(text, report, sourceUrl);
  if (direct) return direct;
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let sex = "";
  let grade = "";
  let inCurrentFob = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const hdr = line.match(
      /^(?:(?:Beef\/Dairy|Dairy)\s+)?(Steers|Heifers)\s+-\s+(Medium and Large [12](?:-[23])?|Large [123])\s+\(Per Cwt\)/i,
    );
    if (hdr) {
      sex = hdr[1];
      grade = hdr[2];
      inCurrentFob = false;
      continue;
    }
    if (/^(?:Current\s+)?(?:DEL|Sep|Oct|Nov|Dec|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug)\s+(?:FOB|DEL)\b/i.test(line) || /^Current DEL\b/i.test(line)) {
      inCurrentFob = false;
      continue;
    }
    if (/^Current FOB\b/i.test(line)) inCurrentFob = true;
    if (!sex || !inCurrentFob) continue;
    const row = line.match(CATTLE_ROW_RE);
    if (!row) continue;
    const head = Number(row[1]);
    const wt = Number(row[4]);
    const lo = Number(row[5]);
    const hi = row[6] ? Number(row[6]) : lo;
    const avg = Number(row[7]);
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    const sexTok = /heifer/i.test(sex) ? "feeder-heifer" : "feeder-steer";
    const gradeTok = /2-3/.test(grade)
      ? "ml23"
      : /1-2/.test(grade)
        ? "ml12"
        : /large 3/i.test(grade)
          ? "l3"
          : /large 2/i.test(grade)
            ? "ml2"
            : "ml1";
    const id = ["cattle", `ams_${report.slug}`, token(report.region), sexTok, gradeTok, `${wt}lb`].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: `${sex}`,
      label: `${report.title} ${sex} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  const headlines = headlineCattle(out, report, source, sourceUrl, asOf);
  return dedupeTicks([...headlines, ...out]);
}

function headlineCattle(
  rows: AmsTick[],
  report: AmsReport,
  source: string,
  sourceUrl: string,
  asOf: string,
): AmsTick[] {
  const out: AmsTick[] = [];
  for (const sexTok of ["feeder-steer", "feeder-heifer"] as const) {
    const subset = rows.filter((r) => new RegExp(`\\.${sexTok}\\.ml1\\.\\d+lb(?:\\.|$)`).test(r.id));
    if (subset.length === 0) continue;
    const heads = subset.map((r) => Number(r.classGrade.match(/(\d+) head/)?.[1] ?? 0));
    const total = heads.reduce((a, b) => a + b, 0) || subset.length;
    const price =
      subset.reduce((sum, r, i) => sum + r.price * (heads[i] || 1), 0) / total;
    const id = ["cattle", `ams_${report.slug}`, token(report.region), `${sexTok}s-ml1`].join(".");
    out.push({
      id,
      group: "cattle",
      commodity: sexTok.includes("heifer") ? "Feeder heifers" : "Feeder steers",
      label: `${report.title} ${sexTok.includes("heifer") ? "feeder heifers" : "feeder steers"} ML1`,
      market: report.title,
      classGrade: `USDA Medium and Large 1, ${subset.length} Current FOB prints, ${total} head`,
      unit: "$/cwt",
      price: roundMoney(price),
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return out;
}

const SHEEP_DIRECT_HDR_RE =
  /^(Lambs|Hair Lambs|Feeder Lambs|Ewes|Hair Ewes|Rams|Hair Rams)\s+-\s+(.+?)\s+\(Per (Cwt|Unit)\b/i;

function directSheepKind(name: string): { tok: string; commodity: string } {
  if (/hair/i.test(name) && /lamb/i.test(name)) return { tok: "feeder-hair-lamb", commodity: "Feeder hair lambs" };
  if (/lamb/i.test(name)) return { tok: "feeder-lamb", commodity: "Feeder lambs" };
  if (/hair/i.test(name) && /ewe/i.test(name)) return { tok: "ewe-hair", commodity: "Hair ewes" };
  if (/ewe/i.test(name)) return { tok: "ewe", commodity: "Ewes" };
  if (/hair/i.test(name) && /ram/i.test(name)) return { tok: "ram-hair", commodity: "Hair rams" };
  if (/ram/i.test(name)) return { tok: "ram", commodity: "Rams" };
  return { tok: token(name), commodity: name };
}

/**
 * National Direct Sheep Delivery/Freight table. Current FOB keeps the cash id.
 * Forward FOB is emitted only for a class with no Current FOB. DEL is not a
 * cash tick. Per-unit replacement rows are $/head and stay off. A week that
 * says there were no confirmed sales returns no rows.
 */
export function parseDirectSheepReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  if (!/DIRECT TRADES/i.test(text)) return [];
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const drafts: DirectDraft[] = [];
  let inDirect = false;
  let sex = "";
  let grade = "";
  let delivery = "";
  let freight = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/DIRECT TRADES/i.test(line)) {
      inDirect = true;
      sex = "";
      grade = "";
      delivery = "";
      freight = "";
      continue;
    }
    if (!inDirect) continue;
    if (/^(Please Note|BASIS TRADES)\b/i.test(line)) break;
    const hdr = line.match(SHEEP_DIRECT_HDR_RE);
    if (hdr) {
      if (/unit/i.test(hdr[3])) {
        sex = "";
        grade = "";
        continue;
      }
      sex = hdr[1];
      grade = hdr[2];
      delivery = "";
      freight = "";
      continue;
    }
    if (!sex) continue;
    const row = line.match(DIRECT_ROW_RE);
    if (!row) continue;
    if (row[1] && row[2]) {
      delivery = row[1];
      freight = row[2].toUpperCase();
    }
    if (!delivery || freight !== "FOB") continue;
    const head = Number(row[3].replace(/,/g, ""));
    const wt = Number(row[6]);
    const lo = Number(row[7]);
    const hi = row[8] ? Number(row[8]) : lo;
    const avg = Number(row[9]);
    const note = (row[10] ?? "").trim();
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 20 || wt > 450) continue;
    const kind = directSheepKind(sex);
    drafts.push({
      sex: kind.commodity,
      grade,
      sexTok: kind.tok,
      gradeTok: cattleGradeTok(grade),
      delivery,
      freight,
      head,
      wt,
      lo,
      hi,
      avg,
      note,
    });
  }
  const groups = new Map<string, DirectDraft[]>();
  for (const draft of drafts) {
    const key = `${draft.sexTok}|${draft.gradeTok}`;
    const list = groups.get(key) ?? [];
    list.push(draft);
    groups.set(key, list);
  }
  const out: AmsTick[] = [];
  for (const group of groups.values()) {
    const current = group.filter((d) => /^current$/i.test(d.delivery));
    const forward = group.filter((d) => !/^current$/i.test(d.delivery));
    const use = current.length > 0 ? current : forward;
    for (const draft of use) {
      const forwardTok = current.length > 0 ? "" : `${token(draft.delivery)}_fob`;
      const id = [
        "sheep",
        `ams_${report.slug}`,
        token(report.region),
        draft.sexTok,
        draft.gradeTok,
        ...(forwardTok ? [forwardTok] : []),
        `${draft.wt}lb`,
      ].join(".");
      out.push({
        id,
        group: "sheep",
        commodity: draft.sex,
        label: `${report.title} ${draft.sex} ${draft.grade} ${draft.delivery} ${draft.freight} ${draft.wt} lb`,
        market: report.title,
        classGrade: `USDA ${draft.grade}, ${draft.wt} lb, ${draft.head} head, ${draft.delivery} ${draft.freight}${draft.note ? `, ${draft.note}` : ""}`,
        unit: "$/cwt",
        price: roundMoney(draft.avg),
        lo: draft.lo,
        hi: draft.hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
    }
  }
  return dedupeTicks(assignUniqueIds(out));
}

const SHEEP_AUCTION_SECTION_RE =
  /^(FEEDER SHEEP\/LAMBS|SLAUGHTER SHEEP\/LAMBS|REPLACEMENT SHEEP\/LAMBS|FEEDER GOATS|SLAUGHTER GOATS|REPLACEMENT GOATS)$/i;
const SHEEP_AUCTION_HDR_RE =
  /^([A-Z][A-Z0-9 /]+?)\s+-\s+(.+?)\s+\(Per (Cwt|Unit)\b/i;

function sheepAuctionGradeTok(grade: string): string {
  const g = grade.trim().toLowerCase();
  if (/choice and prime 2-3/.test(g)) return "cp23";
  if (/choice and prime/.test(g)) return "cp";
  if (/choice 1-3/.test(g)) return "c13";
  if (/medium and large 2-3/.test(g)) return "ml23";
  if (/medium and large 1-2/.test(g)) return "ml12";
  if (/medium and large 2/.test(g)) return "ml2";
  if (/medium and large 1/.test(g)) return "ml1";
  if (/medium 1-2/.test(g)) return "m12";
  if (/medium 2/.test(g)) return "m2";
  if (/good 2-3/.test(g)) return "good23";
  if (/good 3-4/.test(g)) return "good34";
  if (/utility 1-2/.test(g)) return "util12";
  if (/cull 1/.test(g)) return "cull1";
  if (/selection 1/.test(g)) return "sel1";
  if (/selection 2/.test(g)) return "sel2";
  if (/selection 3/.test(g)) return "sel3";
  if (/^1-2$/.test(g)) return "12";
  return token(grade);
}

function sheepAuctionKind(section: string, klass: string): { tok: string; commodity: string } {
  const feeder = /feeder/i.test(section);
  const k = klass.toUpperCase().replace(/\s+/g, " ").trim();
  if (k === "LAMBS") {
    return feeder
      ? { tok: "feeder-lamb", commodity: "Feeder lambs" }
      : { tok: "slaughter-lamb", commodity: "Slaughter lambs" };
  }
  if (k === "HAIR LAMBS") {
    return feeder
      ? { tok: "feeder-hair-lamb", commodity: "Feeder hair lambs" }
      : { tok: "slaughter-hair-lamb", commodity: "Slaughter hair lambs" };
  }
  if (k === "HAIR BREEDS") return { tok: "slaughter-hair-breed", commodity: "Slaughter hair breeds" };
  if (k === "WOOLED") return { tok: "slaughter-wooled", commodity: "Slaughter wooled lambs" };
  if (k === "EWES") return { tok: "slaughter-ewe", commodity: "Slaughter ewes" };
  if (k === "HAIR EWES") return { tok: "slaughter-hair-ewe", commodity: "Slaughter hair ewes" };
  if (k === "RAMS") return { tok: "slaughter-ram", commodity: "Slaughter rams" };
  if (k === "HAIR RAMS") return { tok: "slaughter-hair-ram", commodity: "Slaughter hair rams" };
  if (k === "KIDS") {
    return feeder
      ? { tok: "feeder-kid", commodity: "Feeder kids" }
      : { tok: "slaughter-kid", commodity: "Slaughter kids" };
  }
  if (k === "NANNIES/DOES") return { tok: "slaughter-nanny", commodity: "Slaughter nannies" };
  if (k === "BUCKS/BILLIES") return { tok: "slaughter-buck", commodity: "Slaughter bucks" };
  if (k === "WETHERS") return { tok: "slaughter-wether", commodity: "Slaughter wethers" };
  return { tok: token(klass), commodity: klass };
}

/** Billings-style sheep and goat auction. $/cwt actual-weight rows only. Per-unit replacement stock stays off. */
export function parseSheepGoatAuctionReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let section = "";
  let klass = "";
  let grade = "";
  let perUnit = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const sectionHit = line.match(SHEEP_AUCTION_SECTION_RE);
    if (sectionHit) {
      section = sectionHit[1];
      klass = "";
      grade = "";
      perUnit = false;
      continue;
    }
    if (/^(Please Note|Explanatory Notes|Source:)\b/i.test(line)) {
      section = "";
      klass = "";
      perUnit = false;
      continue;
    }
    const hdr = line.match(SHEEP_AUCTION_HDR_RE);
    if (hdr && section) {
      klass = hdr[1].replace(/\s+/g, " ").trim();
      grade = hdr[2].replace(/\s+/g, " ").trim();
      perUnit = /unit/i.test(hdr[3]);
      continue;
    }
    if (!section || !klass || perUnit) continue;
    const row = line.match(AUCTION_CATTLE_ROW);
    if (!row) continue;
    const head = Number(row[1]);
    const wt = Number(row[4]);
    const lo = Number(row[5]);
    const hi = row[6] ? Number(row[6]) : lo;
    const avg = Number(row[7]);
    if (!Number.isFinite(avg) || avg < 20 || avg > 900) continue;
    if (!Number.isFinite(wt) || wt < 15 || wt > 400) continue;
    if (!Number.isFinite(head) || head < 1) continue;
    const kind = sheepAuctionKind(section, klass);
    const note = line.slice(row[0].length).replace(/\s+/g, " ").trim();
    const id = [
      "sheep",
      `ams_${report.slug}`,
      token(report.region),
      kind.tok,
      sheepAuctionGradeTok(grade),
      `${wt}lb`,
    ].join(".");
    out.push({
      id,
      group: "sheep",
      commodity: kind.commodity,
      label: `${report.title} ${klass} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: `USDA ${grade}, ${wt} lb, ${head} head${note ? `, ${note}` : ""}`,
      unit: "$/cwt",
      price: roundMoney(avg),
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(assignUniqueIds(out));
}

export function parseGrainReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let commodity = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const hdr = line.match(/^(?:US\s+#\d+|No\.\s*\d+)\s+(.+?)(?:\s+\(Bulk\))?$/i);
    if (hdr && !/elevator|region\/location|pacific ports/i.test(line)) {
      commodity = hdr[1].replace(/\s+\(Bulk\)$/i, "").trim();
      continue;
    }
    if (!commodity || !/\bCurrent\b/.test(line) || !/Bid\b/i.test(line)) continue;
    const afterUnch = line.match(/\bUNCH\s+(\d+\.\d{2,4})(?:-(\d+\.\d{2,4}))?/);
    const afterMove = line.match(/\b(?:UP|DN)\s+\d+\.\d+\s+(\d+\.\d{2,4})(?:-(\d+\.\d{2,4}))?/);
    const picked = afterUnch ?? afterMove;
    const money = picked
      ? parseMoney(picked[2] ? `${picked[1]}-${picked[2]}` : picked[1])
      : parseMoney(line.match(/(\d+\.\d{2,4}(?:-\d+\.\d{2,4})?)/)?.[1] ?? "");
    if (!money || money.mid < 0.5 || money.mid > 30) continue;
    const protein = line.match(/\b(\d{1,2}\.\d%)\b/)?.[1] ?? line.match(/\bOrdinary\b/i)?.[0] ?? "";
    const id = ["grain", `ams_${report.slug}`, token(report.region), token(commodity), token(protein || "current")].join(".");
    out.push({
      id,
      group: "grain",
      commodity,
      label: `${report.title} ${commodity}${protein ? ` ${protein}` : ""}`,
      market: report.title,
      classGrade: protein ? `${commodity}, ${protein}, Current bid` : `${commodity}, Current bid`,
      unit: "$/bu",
      price: roundMoney(money.mid),
      lo: money.lo,
      hi: money.hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(out);
}

const WOOL_MICRON_RE =
  /^(\d{2})\s+\(US\s+([^)]+?)\)\s+(\d+\.\d{2})\s+(?:\([^)]+\)|[0-9.]+)\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})\s*$/i;
const WOOL_MERINO_RE =
  /^Merino Clippings\s+(\d+\.\d{2})\s+(?:\([^)]+\)|[0-9.]+)\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})\s*$/i;

export function parseWoolReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  const market = "Australia AWEX / Charleston, SC";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/exch rate|passed in|awex emi|bales offered|^greasy\b|^volume \(lbs\)/i.test(line)) continue;
    const micron = line.match(WOOL_MICRON_RE);
    if (micron) {
      const us$ = Number(micron[3]);
      const lo = Number(micron[4]);
      const hi = Number(micron[5]);
      if (!Number.isFinite(us$) || us$ < 0.5 || us$ > 20) continue;
      const grade = micron[2].replace(/\s+/g, " ").trim();
      const id = ["wool", `ams_${report.slug}`, "awex", `${micron[1]}_micron`].join(".");
      out.push({
        id,
        group: "wool",
        commodity: `AWEX ${micron[1]} micron`,
        label: `AWEX ${micron[1]} micron ${grade} (U.S.$ delivered Charleston)`,
        market,
        classGrade: `US ${grade}, clean, delivered Charleston`,
        unit: "$/lb",
        price: roundMoney(us$),
        lo,
        hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
      continue;
    }
    const merino = line.match(WOOL_MERINO_RE);
    if (merino) {
      const us$ = Number(merino[1]);
      const lo = Number(merino[2]);
      const hi = Number(merino[3]);
      if (!Number.isFinite(us$) || us$ < 0.5 || us$ > 20) continue;
      const id = ["wool", `ams_${report.slug}`, "australia", "merino_clippings"].join(".");
      out.push({
        id,
        group: "wool",
        commodity: "Merino clippings",
        label: "AWEX Merino Clippings (U.S.$ delivered Charleston)",
        market,
        classGrade: "Merino clippings, clean, delivered Charleston",
        unit: "$/lb",
        price: roundMoney(us$),
        lo,
        hi,
        asOf,
        source,
        sourceUrl,
        reportDate: asOf,
        series: id,
      });
    }
  }
  return dedupeTicks(out);
}

function tickBase(
  report: AmsReport,
  sourceUrl: string,
  asOf: string,
): { source: string; asOf: string; sourceUrl: string; reportDate: string } {
  return {
    source: `USDA AMS ${report.title} Report (AMS_${report.slug})`,
    asOf,
    sourceUrl,
    reportDate: asOf,
  };
}

function pushTick(
  out: AmsTick[],
  report: AmsReport,
  sourceUrl: string,
  asOf: string,
  row: Omit<AmsTick, "asOf" | "source" | "sourceUrl" | "reportDate" | "series">,
): void {
  const base = tickBase(report, sourceUrl, asOf);
  out.push({ ...row, ...base, series: row.id });
}

function lastDollarOnLine(line: string): number | null {
  const all = [...line.matchAll(/\$([0-9.]+)/g)];
  if (all.length === 0) return null;
  const n = Number(all[all.length - 1][1]);
  return Number.isFinite(n) ? n : null;
}

/** CME weekly AVERAGE column survives two-column glance wraps. */
function dairyWeeklyTableAverages(text: string): Record<string, number> {
  const block = text.match(/COMMODITY[\s\S]{0,3500}?Prices are USD per lb/i)?.[0] ?? "";
  const out: Record<string, number> = {};
  const rows: { key: string; re: RegExp }[] = [
    { key: "barrels", re: /^\s*BARRELS\b/i },
    { key: "blocks", re: /^\s*BLOCKS\b/i },
    { key: "ndm", re: /^\s*GRADE A\b/i },
    { key: "butter", re: /^\s*GRADE AA\b/i },
    { key: "whey", re: /^\s*EXTRA GRADE\b/i },
  ];
  for (const line of block.split(/\n/)) {
    for (const row of rows) {
      if (out[row.key] != null) continue;
      if (!row.re.test(line)) continue;
      const price = lastDollarOnLine(line);
      if (price != null && price > 0.2 && price < 8) out[row.key] = price;
    }
  }
  return out;
}

export function parseDairyWeeklyReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const table = dairyWeeklyTableAverages(text);
  const glance = [
    { re: /BUTTER:[\s\S]{0,400}?weekly[\s\S]{0,220}?average for Grade[\s\S]{0,220}?AA is \$([0-9.]+)/i, key: "butter" },
    { re: /weekly average for barrels is \$([0-9.]+)[\s\S]{0,80}?blocks \$([0-9.]+)/i, key: "cheese" },
    { re: /NONFAT DRY MILK:[\s\S]{0,400}?weekly[\s\S]{0,220}?average for Grade A is \$([0-9.]+)/i, key: "ndm" },
    { re: /DRY WHEY:[\s\S]{0,400}?weekly[\s\S]{0,220}?average for dry whey is \$([0-9.]+)/i, key: "whey" },
  ];
  const butterPx = table.butter ?? Number(text.match(glance[0].re)?.[1]);
  if (Number.isFinite(butterPx) && butterPx > 0) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.butter.grade_aa.weekly`,
      group: "dairy",
      commodity: "Butter",
      label: "AMS Dairy Market News weekly avg Grade AA butter",
      market: report.title,
      classGrade: "CME cash Grade AA, weekly average, $/lb",
      unit: "$/lb",
      price: roundMoney(butterPx),
      lo: butterPx,
      hi: butterPx,
    });
  }
  const cheese = text.match(glance[1].re);
  const barrelPx = table.barrels ?? (cheese ? Number(cheese[1]) : NaN);
  const blockPx = table.blocks ?? (cheese ? Number(cheese[2]) : NaN);
  if (Number.isFinite(barrelPx) && barrelPx > 0) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.cheese.barrels.weekly`,
      group: "dairy",
      commodity: "Cheese barrels",
      label: "AMS Dairy Market News weekly avg cheese barrels",
      market: report.title,
      classGrade: "CME cash barrels, weekly average, $/lb",
      unit: "$/lb",
      price: roundMoney(barrelPx),
    });
  }
  if (Number.isFinite(blockPx) && blockPx > 0) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.cheese.blocks.weekly`,
      group: "dairy",
      commodity: "Cheese 40# blocks",
      label: "AMS Dairy Market News weekly avg 40# cheese blocks",
      market: report.title,
      classGrade: "CME cash 40# blocks, weekly average, $/lb",
      unit: "$/lb",
      price: roundMoney(blockPx),
    });
  }
  const ndmPx = table.ndm ?? Number(text.match(glance[2].re)?.[1]);
  if (Number.isFinite(ndmPx) && ndmPx > 0) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.ndm.grade_a.weekly`,
      group: "dairy",
      commodity: "Nonfat dry milk",
      label: "AMS Dairy Market News weekly avg Grade A NDM",
      market: report.title,
      classGrade: "CME cash Grade A, weekly average, $/lb",
      unit: "$/lb",
      price: roundMoney(ndmPx),
    });
  }
  const wheyPx = table.whey ?? Number(text.match(glance[3].re)?.[1]);
  if (Number.isFinite(wheyPx) && wheyPx > 0) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.dry_whey.extra.weekly`,
      group: "dairy",
      commodity: "Dry whey",
      label: "AMS Dairy Market News weekly avg extra-grade dry whey",
      market: report.title,
      classGrade: "CME cash extra grade, weekly average, $/lb",
      unit: "$/lb",
      price: roundMoney(wheyPx),
    });
  }
  const classI = text.match(/base Class I price for\s+[A-Za-z]+\s+(\d{4})\s+is \$([0-9.]+)\s+per cwt/i);
  if (classI) {
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.class_i.base`,
      group: "dairy",
      commodity: "Class I milk",
      label: `AMS FMMO base Class I ${classI[1]}`,
      market: report.title,
      classGrade: `Advanced base Class I, ${classI[1]}, $/cwt`,
      unit: "$/cwt",
      price: roundMoney(Number(classI[2])),
    });
  }
  const fmmo = dairyFmmoClassPrices(text);
  const fmmoYear = text.match(/FEDERAL MILK ORDER CLASS PRICES FOR\s+(\d{4})/i)?.[1] ?? asOf.slice(0, 4);
  const fmmoRows: Array<[string, string, string]> = [
    ["class_i", "Class I milk", "base"],
    ["class_ii", "Class II milk", ""],
    ["class_iii", "Class III milk", ""],
    ["class_iv", "Class IV milk", ""],
  ];
  for (const [key, commodity, suffix] of fmmoRows) {
    const px = fmmo[key];
    if (px == null) continue;
    const idSuffix = suffix ? `${key}.${suffix}` : key;
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.${idSuffix}`,
      group: "dairy",
      commodity,
      label: `AMS FMMO ${commodity} ${fmmoYear}`,
      market: report.title,
      classGrade: `FMMO ${commodity}, ${fmmoYear}, $/cwt`,
      unit: "$/cwt",
      price: roundMoney(px),
    });
  }
  return dedupeTicks(out);
}

function dairyFmmoClassPrices(text: string): Record<string, number> {
  const block =
    text.match(/FEDERAL MILK ORDER CLASS PRICES[\s\S]{0,900}?(?:Further information|NATIONAL DAIRY PRODUCTS)/i)?.[0] ??
    "";
  const out: Record<string, number> = {};
  const rows: Array<[string, RegExp]> = [
    ["class_i", /^\s*I\s*\(BASE\)\s+(.+)$/im],
    ["class_ii", /^\s*II\s+(.+)$/im],
    ["class_iii", /^\s*III\s+(.+)$/im],
    ["class_iv", /^\s*IV\s+(.+)$/im],
  ];
  for (const [key, re] of rows) {
    const m = block.match(re);
    if (!m) continue;
    const nums = [...m[1].matchAll(/(\d+\.\d{2})/g)].map((x) => Number(x[1]));
    const last = nums.at(-1);
    if (last != null && last >= 5 && last <= 40) out[key] = last;
  }
  return out;
}

export function parseDairyDrySummary(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const compact = text
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  for (const line of compact) {
    const m = line.match(
      /^(NONFAT DRY MILK - [A-Z/ ]+?|DRY BUTTERMILK|DRY WHEY(?: ANIMAL FEED)?|LACTOSE|WHEY PROTEIN CONCENTRATE(?: 34%)?|DRY WHOLE MILK|CASEIN - (?:ACID|RENNET))\s+(CENTRAL AND EAST|CENTRAL AND WEST|U\.S\. IMPORTS|NORTHEAST|CENTRAL|NATIONAL|WEST)\s+(\d+\.\d{4})\s*-\s*(\d+\.\d{4})/i,
    );
    if (!m) continue;
    const commodity = m[1].trim();
    const region = m[2].trim();
    const lo = Number(m[3]);
    const hi = Number(m[4]);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < 0.2 || hi > 20) continue;
    const mid = (lo + hi) / 2;
    pushTick(out, report, sourceUrl, asOf, {
      id: ["dairy", `ams_${report.slug}`, token(region), token(commodity)].join("."),
      group: "dairy",
      commodity,
      label: `${commodity} ${region}`,
      market: `${report.title} — ${region}`,
      classGrade: `${commodity}, ${region}, FOB $/lb`,
      unit: "$/lb",
      price: roundMoney(mid),
      lo,
      hi,
    });
  }
  return dedupeTicks(out);
}

export function parseDairyFluidReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    const m = line.match(
      /F\.O\.B\.\s+Cream\s+(All Classes|Class II)\s+\$\/LB Butterfat\s+(\d+\.\d{4})\s+(\d+\.\d{4})/i,
    );
    if (!m) continue;
    const lo = Number(m[2]);
    const hi = Number(m[3]);
    if (!Number.isFinite(lo) || lo < 0.5 || hi > 8) continue;
    pushTick(out, report, sourceUrl, asOf, {
      id: ["dairy", `ams_${report.slug}`, token(report.region), "cream", token(m[1]), "butterfat"].join("."),
      group: "dairy",
      commodity: "Cream",
      label: `${report.title} cream ${m[1]} $/lb butterfat`,
      market: report.title,
      classGrade: `FOB cream ${m[1]}, $/lb butterfat`,
      unit: "$/lb butterfat",
      price: roundMoney((lo + hi) / 2),
      lo,
      hi,
    });
  }
  return dedupeTicks(out);
}

export function parseDairyOrganicAds(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const re =
    /((?:Butter|Cheese|Cream Cheese|Ice Cream|Milk|Sour Cream|Yogurt)[^\n$]{0,40}?)\s+\$(\d+\.\d{2})\s+(?:\$[\d.]+|n\.a\.)/gi;
  for (const m of text.matchAll(re)) {
    const commodity = m[1].replace(/\s+/g, " ").trim();
    const price = Number(m[2]);
    if (!Number.isFinite(price) || price < 0.5 || price > 40) continue;
    if (/n\.a\./i.test(commodity)) continue;
    pushTick(out, report, sourceUrl, asOf, {
      id: ["dairy", `ams_${report.slug}`, "organic_ads", token(commodity)].join("."),
      group: "dairy",
      commodity,
      label: `National organic advertised ${commodity}`,
      market: report.title,
      classGrade: "Weighted average advertised price, organic, this week",
      unit: "$/pkg",
      price: roundMoney(price),
    });
  }
  return dedupeTicks(out);
}

export function parseDairyNdpsr(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const rows: Array<[RegExp, string, string, string]> = [
    [/Butter Prices and Sales[\s\S]{0,500}?Weighted Price\s+((?:\*?[\d.]+(?:\s+|\s*$))+)/i, "butter", "Butter", "NDPSR US weighted butter"],
    [/40-Pound Block Cheddar Cheese Prices and Sales[\s\S]{0,500}?Weighted Price\s+((?:\*?[\d.]+(?:\s+|\s*$))+)/i, "cheese_blocks", "Cheddar 40# blocks", "NDPSR US weighted 40# cheddar"],
    [/500-Pound Barrel Cheddar Cheese Prices[\s\S]{0,500}?Weighted Price\s+((?:\*?[\d.]+(?:\s+|\s*$))+)/i, "cheese_barrels", "Cheddar 500# barrels", "NDPSR US weighted 500# cheddar"],
    [/Dry Whey Prices and Sales[\s\S]{0,500}?Weighted Price\s+((?:\*?[\d.]+(?:\s+|\s*$))+)/i, "dry_whey", "Dry whey", "NDPSR US weighted dry whey"],
    [/Nonfat Dry Milk Prices and Sales[\s\S]{0,500}?Weighted Price\s+((?:\*?[\d.]+(?:\s+|\s*$))+)/i, "ndm", "Nonfat dry milk", "NDPSR US weighted NDM"],
  ];
  for (const [re, tok, commodity, label] of rows) {
    const m = text.match(re);
    if (!m) continue;
    const nums = [...m[1].matchAll(/\*?(\d+\.\d{2,4})/g)].map((x) => Number(x[1]));
    const px = nums.at(-1);
    if (px == null || px < 0.2 || px > 8) continue;
    pushTick(out, report, sourceUrl, asOf, {
      id: `dairy.ams_${report.slug}.national.${tok}.weighted`,
      group: "dairy",
      commodity,
      label,
      market: report.title,
      classGrade: `NDPSR US weighted average, week ending ${asOf}, $/lb`,
      unit: "$/lb",
      price: roundMoney(px),
    });
  }
  return dedupeTicks(out);
}

export function parseDairyRetailAds(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const sections: Array<[string, string]> = [
    ["NATIONAL -- CONVENTIONAL DAIRY PRODUCTS", "conventional"],
    ["NATIONAL -- ORGANIC DAIRY PRODUCTS", "organic"],
  ];
  const packRe =
    /((?:\d+-?\d*\s*(?:oz|lb)|Half Gallon|Gallon)(?:\s+(?:Block|Shred|Sliced))?)\s+(\s*)(\d+)\s+(\d+\.\d{2})\b/i;
  for (const [header, channel] of sections) {
    const start = text.indexOf(header);
    if (start < 0) continue;
    const rest = text.slice(start);
    const next = rest.search(/\n\s*(REGIONAL --|NATIONAL -- ORGANIC|1--Dairy Market News)/i);
    const block = next > 0 ? rest.slice(0, next) : rest.slice(0, 8000);
    for (const raw of block.split(/\r?\n/)) {
      if (!/^(Butter|Cheese|Cottage Cheese|Cream Cheese|Flavored Milk|Ice Cream|Milk|Sour Cream|Yogurt)\b/i.test(raw.trim())) {
        continue;
      }
      const m = raw.match(packRe);
      if (!m) continue;
      // Collapsed last-week columns sit far right of pack size when this period is empty.
      if ((m[2] ?? "").length > 28) continue;
      const stores = Number(m[3]);
      const price = Number(m[4]);
      if (!Number.isFinite(price) || price < 0.4 || price > 20) continue;
      if (!Number.isFinite(stores) || stores < 1) continue;
      const name = raw
        .slice(0, raw.indexOf(m[1]!))
        .replace(/\s+/g, " ")
        .trim();
      const commodity = `${name} ${m[1]}`.replace(/\s+/g, " ").trim();
      pushTick(out, report, sourceUrl, asOf, {
        id: ["dairy", `ams_${report.slug}`, channel, token(commodity)].join("."),
        group: "dairy",
        commodity,
        label: `National ${channel} advertised ${commodity}`,
        market: report.title,
        classGrade: `Weighted average advertised price, ${channel}, ${stores} stores`,
        unit: "$/pkg",
        price: roundMoney(price),
      });
    }
  }
  return dedupeTicks(out);
}

const RETAIL_LP_SLUGS = new Set(["2756", "2757", "2867", "2868", "3228", "3229", "3796", "3797"]);

const RETAIL_LP_COMMODITY: Record<string, string> = {
  "2756": "Chicken",
  "2757": "Shell eggs",
  "2867": "Turkey",
  "2868": "Pork",
  "3228": "Beef",
  "3229": "Lamb",
  "3796": "Veal",
  "3797": "Goat",
};

const RETAIL_LP_REQUIRED: Record<string, readonly string[]> = {
  "2756": ["whole.whole_bagged_fryer.conventional.fresh", "parts.breast_boneless_skinless_regular.conventional.fresh"],
  "2757": ["shell_egg.large_white_12.conventional.fresh", "shell_egg.large_brown_12.cage_free.fresh"],
  "2867": ["ground.ground_turkey_93_1_2_lbs.conventional.fresh"],
  "2868": ["ham.ham_steak.conventional.fresh"],
  "3228": ["chuck.chuck_roast_boneless_regular.conventional.fresh"],
  // 3229 lamb and 3796 veal mixes rotate. A missing headline is "not featured
  // this week", not a broken table. Zero current-week rows still return [].
  "3797": ["leg.leg_bone_in_regular.conventional.frozen", "other_misc.stew_meat_goat.conventional.fresh"],
};

const RETAIL_PAGE_RE =
  /Weekly Grocery Store|Email us with|Advertised Prices|MARKET HIGHLIGHTS|Explanatory Notes|Source:\s+USDA|Page \d|for Monday,|Metric\s+|Total Outlets|Activity Index|Feature Rate|This week in|The information contained/i;
const RETAIL_HEADER_RE = /Section\s+.*Wtd Avg/i;
const RETAIL_REGION_RE =
  /^(?:NORTHEAST|SOUTHEAST|MIDWEST|SOUTH CENTRAL|SOUTHWEST|NORTHWEST|ALASKA|HAWAII)\s+REGION\b/i;

function retailColNum(line: string, start: number, end: number): number | null {
  const chunk = line.slice(start, end);
  const m = chunk.match(/[\d,]+(?:\.\d+)?/);
  if (!m) return null;
  const n = Number(m[0].replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function retailSlice(line: string, start: number, end: number): string {
  return line.slice(start, end).replace(/\s+/g, " ").trim();
}

const RETAIL_ENVS = [
  "USDA Organic, Pasture Raised",
  "USDA Organic, Free Range",
  "Nutritionally Enhanced (Omega-3)",
  "ABF, Pasture Raised",
  "ABF, Free Range",
  "ABF, Grass Fed",
  "Vegetarian-Fed",
  "Antibiotic Free",
  "Pasture Raised",
  "USDA Organic",
  "Free Range",
  "Cage-Free",
  "Conventional",
  "Kosher",
  "Halal",
] as const;

function healRetailPhrase(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/\bAn\s+tibiotic\b/gi, "Antibiotic")
    .replace(/\bCo\s+nventional\b/gi, "Conventional")
    .replace(/\bCon\s+ventional\b/gi, "Conventional")
    .replace(/\bOrg\s+anic\b/gi, "Organic")
    .replace(/\bF\s+resh\b/gi, "Fresh")
    .replace(/\bFr\s+esh\b/gi, "Fresh")
    .replace(/\bFre\s+sh\b/gi, "Fresh")
    .replace(/\bFres\s+h\b/gi, "Fresh")
    .replace(/\bFroze\s+n\b/gi, "Frozen")
    .replace(/\bFroz\s+en\b/gi, "Frozen")
    .replace(/\bPrepare\s+d\b/gi, "Prepared")
    .trim();
}

function healRetailFields(item: string, env: string, cond: string): { item: string; env: string; cond: string } {
  let blob = healRetailPhrase(`${item} ${env} ${cond}`);
  let condition = "";
  const condM = blob.match(/^(.*?)(?:\s+)?(Fresh|Frozen|Prepared)$/i);
  if (condM) {
    blob = (condM[1] || "").trim();
    condition = condM[2];
  }
  for (const known of RETAIL_ENVS) {
    const escaped = known.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^(.*?)\\s+${escaped}\\s*$`, "i");
    const m = blob.match(re);
    if (m?.[1]?.trim()) {
      return { item: m[1].trim(), env: known, cond: condition };
    }
  }
  return { item: healRetailPhrase(item), env: healRetailPhrase(env), cond: condition };
}

function retailUnit(raw: string): string {
  if (/per\s*lb/i.test(raw)) return "$/lb";
  if (/per\s*carton/i.test(raw)) return "$/carton";
  if (/^each$/i.test(raw.trim())) return "$/each";
  if (/per\s*bunch/i.test(raw)) return "$/bunch";
  if (/per\s*pkg|per\s*package/i.test(raw)) return "$/pkg";
  const tok = token(raw);
  return tok ? `$/${tok}` : "$/pkg";
}

function nationalRetailBlock(text: string, startRe: RegExp, stopRe: RegExp): string | null {
  const start = text.search(startRe);
  if (start < 0) return null;
  const rest = text.slice(start);
  const stop = rest.slice(8).search(stopRe);
  return stop >= 0 ? rest.slice(0, stop + 8) : rest;
}

/** Official LPGMN weekly grocery-store feature ads — current-week national CW wtd avg only. */
export function parseGroceryRetailLp(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const block = nationalRetailBlock(text, /\nNATIONAL\s*\n/, /\n(?:NORTHEAST|SOUTHEAST|MIDWEST|SOUTH CENTRAL|SOUTHWEST|NORTHWEST|ALASKA|HAWAII)\s+REGION\b|\nExplanatory Notes:/);
  if (!block) return [];
  const lines = block.split(/\r?\n/).map((ln) => ln.replace(/\r$/, ""));
  let cols: { item: number; env: number; cond: number; stores0: number; stores1: number; avg0: number; avg1: number; nums: number } | null =
    null;
  let section = "";
  let unitRaw = "";
  const out: AmsTick[] = [];
  const commodity = RETAIL_LP_COMMODITY[report.slug] || report.title;
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i] ?? "";
    if (RETAIL_HEADER_RE.test(raw)) {
      const item = raw.indexOf("Item");
      const env = raw.indexOf("Environment");
      const cond = raw.indexOf("Condition");
      const s1 = raw.indexOf("Stores");
      const w1 = raw.indexOf("Wtd Avg");
      const s2 = raw.indexOf("Stores", s1 + 1);
      if (item >= 0 && s1 >= 0 && w1 >= 0) {
        cols = {
          item,
          env: env >= 0 ? env : s1,
          cond: cond >= 0 ? cond : s1,
          stores0: Math.max(0, s1 - 1),
          stores1: w1,
          avg0: w1,
          avg1: s2 > 0 ? s2 : w1 + 12,
          nums: Math.max(0, s1 - 1),
        };
      }
      i += 1;
      continue;
    }
    if (!cols) {
      i += 1;
      continue;
    }
    if (!raw.trim() || (RETAIL_PAGE_RE.test(raw) && !/Per (?:lb|Carton|Pkg)|Each\b/i.test(raw))) {
      i += 1;
      continue;
    }
    if (RETAIL_REGION_RE.test(raw.trim())) break;
    const left = raw.slice(0, cols.item).replace(/\s+/g, " ").trim();
    const sec = left.match(/^([A-Za-z][A-Za-z./ -]+?)\s+(Per (?:lb|Carton|Pkg)|Each)\b/i);
    if (sec) {
      section = sec[1].trim();
      unitRaw = sec[2];
    }
    const stores = retailColNum(raw, cols.stores0, cols.stores1);
    const avg = retailColNum(raw, cols.avg0, cols.avg1);
    let item = retailSlice(raw, cols.item, cols.env);
    let env = retailSlice(raw, cols.env, cols.cond);
    let cond = retailSlice(raw, cols.cond, cols.stores0);
    let j = i + 1;
    while (j < lines.length) {
      const nxt = lines[j] ?? "";
      if (!nxt.trim()) {
        j += 1;
        continue;
      }
      if (RETAIL_HEADER_RE.test(nxt) || RETAIL_PAGE_RE.test(nxt) || RETAIL_REGION_RE.test(nxt.trim())) break;
      const nxtLeft = nxt.slice(0, cols.item).replace(/\s+/g, " ").trim();
      if (/Per (?:lb|Carton|Pkg)|Each\b/i.test(nxtLeft)) break;
      const nxtNums = nxt.slice(cols.nums).match(/[\d,]+(?:\.\d+)?/);
      if (nxtNums) break;
      const wrapSec = nxt.slice(0, cols.item).replace(/\s+/g, " ").trim();
      if (wrapSec && !/Per (?:lb|Carton|Pkg)|Each\b/i.test(wrapSec)) {
        section = `${section} ${wrapSec}`.replace(/\s+/g, " ").trim();
      }
      item = `${item} ${retailSlice(nxt, cols.item, cols.env)}`.replace(/\s+/g, " ").trim();
      env = `${env} ${retailSlice(nxt, cols.env, cols.cond)}`.replace(/\s+/g, " ").trim();
      cond = `${cond} ${retailSlice(nxt, cols.cond, cols.stores0)}`.replace(/\s+/g, " ").trim();
      j += 1;
    }
    if (stores != null && avg != null && stores >= 1 && avg >= 0.2 && avg <= 80 && item) {
      const split = healRetailFields(item, env, cond);
      if (!split.item) {
        i = j > i + 1 ? j : i + 1;
        continue;
      }
      const envTok = token(split.env) || "unspecified";
      const condTok = token(split.cond) || "fresh";
      const secTok = token(section) || "item";
      const itemTok = token(split.item);
      const id = ["dairy", `ams_${report.slug}`, secTok, itemTok, envTok, condTok].join(".");
      const unit = retailUnit(unitRaw || "Per lb");
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group: "dairy",
        commodity,
        label: `National advertised ${split.item}${split.env ? ` ${split.env}` : ""}${split.cond ? ` ${split.cond}` : ""}`,
        market: `${report.title} — National grocery ads`,
        classGrade: `Current-week advertised wtd avg, ${stores.toLocaleString("en-US")} stores, ${split.env || "quoted"} ${split.cond}`.trim(),
        unit,
        price: roundMoney(avg),
      });
    }
    i = j > i + 1 ? j : i + 1;
  }
  const have = new Set(out.map((row) => row.id.replace(/^dairy\.ams_\d+\./, "")));
  const required = RETAIL_LP_REQUIRED[report.slug] ?? [];
  if (required.length > 0 && !required.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const SPECIALTY_REQUIRED = ["conventional.apples.honeycrisp.per_lb", "conventional.bananas.per_lb"] as const;

function splitProduceLeft(left: string): { commodity: string; variety: string; unit: string } | null {
  const cleaned = left.replace(/\s+/g, " ").trim();
  if (!cleaned || /^(Commodity|Fruit|Vegetables|Potatoes|THIS WEEK|LAST WEEK|LAST YEAR|Wtd Avg)/i.test(cleaned)) {
    return null;
  }
  const unitM = cleaned.match(
    /^(.*?)(?:\s+)(per lb|each|per bunch|per package|\d[\w .()/%-]*)$/i,
  );
  if (!unitM) return null;
  const head = unitM[1].trim();
  const unit = unitM[2].trim();
  const comm = head.match(/^([A-Z][A-Za-z]+(?:,\s+[A-Z][A-Za-z]+)?)(?:\s+(.*))?$/);
  if (!comm) return null;
  return { commodity: comm[1], variety: (comm[2] || "").trim(), unit };
}

/** Official Specialty Crops grocery feature ads — national THIS WEEK wtd avg only. */
export function parseSpecialtyCropsRetail(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const sections: Array<[string, string]> = [
    ["NATIONAL CONVENTIONAL SUMMARY", "conventional"],
    ["NATIONAL ORGANIC SUMMARY", "organic"],
  ];
  const out: AmsTick[] = [];
  for (const [header, channel] of sections) {
    const start = text.indexOf(header);
    if (start < 0) continue;
    const rest = text.slice(start);
    const next = rest.search(/\n\s*REGIONAL (?:CONVENTIONAL|ORGANIC) DETAILS|\n\s*NATIONAL ORGANIC SUMMARY/i);
    const block = next > 0 ? rest.slice(0, next) : rest.slice(0, 80_000);
    const lines = block.split(/\r?\n/).map((ln) => ln.replace(/\r$/, ""));
    let cols: { ads0: number; ads1: number; avg0: number; avg1: number } | null = null;
    let pendingLeft = "";
    for (const raw of lines) {
      if (/Commodity/.test(raw) && /Wtd Avg/.test(raw) && /Number/.test(raw)) {
        const n1 = raw.search(/Number/);
        const w1 = raw.search(/Wtd Avg/);
        const n2 = raw.indexOf("Number", n1 + 1);
        if (n1 >= 0 && w1 >= 0) {
          cols = {
            ads0: Math.max(0, n1 - 2),
            ads1: w1,
            avg0: w1,
            avg1: n2 > 0 ? n2 : w1 + 12,
          };
        }
        continue;
      }
      if (!cols) continue;
      if (/Wtd Avg - Simple weighted average|Page \d+ of|Weekly Grocery Store Specialty/i.test(raw)) continue;
      const ads = retailColNum(raw, cols.ads0, cols.ads1);
      const avg = retailColNum(raw, cols.avg0, cols.avg1);
      const leftBit = raw.slice(0, cols.ads0).trim();
      if (leftBit && /^[A-Z]/.test(leftBit)) pendingLeft = leftBit;
      else if (pendingLeft && leftBit) pendingLeft = `${pendingLeft} ${leftBit}`.replace(/\s+/g, " ").trim();
      if (ads == null || avg == null || ads < 1 || avg < 0.15 || avg > 40) continue;
      const split = splitProduceLeft(pendingLeft || leftBit);
      pendingLeft = "";
      if (!split) continue;
      const unitTok = token(split.unit) || "pkg";
      const parts = ["produce", `ams_${report.slug}`, channel, token(split.commodity)];
      if (split.variety) parts.push(token(split.variety));
      parts.push(unitTok);
      pushTick(out, report, sourceUrl, asOf, {
        id: parts.join("."),
        group: "produce",
        commodity: split.commodity,
        label: `National ${channel} advertised ${split.commodity}${split.variety ? ` ${split.variety}` : ""} ${split.unit}`,
        market: `${report.title} — National grocery ads`,
        classGrade: `Current-week advertised wtd avg, ${channel}, ${ads.toLocaleString("en-US")} ads, ${split.unit}`,
        unit: retailUnit(split.unit),
        price: roundMoney(avg),
      });
    }
  }
  const have = new Set(out.map((row) => row.id.replace(/^produce\.ams_\d+\./, "")));
  if (!SPECIALTY_REQUIRED.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const EGG_SECTION_RE =
  /^(NATIONAL|CALIFORNIA)\s+SHELL EGGS[¹1]?\s*-\s*(Caged|Cage-Free|Free-Range|USDA Organic)\b/i;
const EGG_ROW_RE =
  /(?:(?:Graded Loose|Gradeable Nest Run)\s+)?(White|Brown)\s+(Jumbo|Extra Large|Large|Medium|Small|\d+)\s+([\d,]+)\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})\s+(\d+\.\d{2})\b/i;

export function parseShellEggIndex(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let market = "national";
  let environment = "";
  let kind = "graded_loose";
  let basis = "FOB";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const hdr = line.match(EGG_SECTION_RE);
    if (hdr) {
      market = hdr[1].toLowerCase() === "california" ? "california" : "national";
      environment = token(hdr[2]);
      kind = "graded_loose";
      basis = "FOB";
      continue;
    }
    if (/Cents Per Dozen/i.test(line)) {
      basis = /Delivered/i.test(line) ? "Delivered" : "FOB";
      continue;
    }
    if (/^Gradeable Nest Run\b/i.test(line)) kind = "nest_run";
    else if (/^Graded Loose\b/i.test(line)) kind = "graded_loose";
    if (!environment) continue;
    const row = line.match(EGG_ROW_RE);
    if (!row) continue;
    const volume = Number(row[3].replace(/,/g, ""));
    const lo = Number(row[4]);
    const hi = Number(row[5]);
    const avg = Number(row[6]);
    if (!Number.isFinite(volume) || volume < 1) continue;
    if (!Number.isFinite(avg) || avg < 5 || avg > 500) continue;
    const color = row[1];
    const cls = row[2];
    const nest = /^\d+$/.test(cls) || /nest_run|Gradeable Nest Run/i.test(`${kind} ${line}`);
    const rowKind = nest ? "nest_run" : kind;
    const classTok = /^\d+$/.test(cls) ? `g${cls}` : token(cls);
    const id = ["dairy", `ams_${report.slug}`, token(market), environment, token(rowKind), token(color), classTok].join(".");
    const envLabel = environment.replace(/_/g, " ");
    const place = market === "california" ? "California" : "National";
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "dairy",
      commodity: "Shell eggs",
      label: `${place} ${envLabel} ${color} ${cls}${rowKind === "nest_run" ? " nest run" : ""}`,
      market: `${report.title} — ${place} ${envLabel}`,
      classGrade: `${rowKind === "nest_run" ? "Gradeable nest run" : "Graded loose Grade A+"}, ${color} ${cls}, ${volume} cases (30-doz), ${basis}`,
      unit: "cents/dozen",
      price: roundMoney(avg),
      lo,
      hi,
    });
  }
  return dedupeTicks(out);
}

const COLD_QTY_RE = /\(?-?[\d,]+(?:\.\d+)?\)?/g;

function parseSignedThousands(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  const parenNeg = /^\(.*\)$/.test(t);
  const n = Number(t.replace(/[(),]/g, ""));
  if (!Number.isFinite(n)) return null;
  return parenNeg ? -Math.abs(n) : n;
}

function pairQuantities(raw: string): [number, number] | null {
  const qtys = [...raw.matchAll(COLD_QTY_RE)]
    .map((m) => parseSignedThousands(m[0]))
    .filter((n): n is number => n != null);
  if (qtys.length < 2) return null;
  return [qtys[0], qtys[1]];
}

/** Official AMS_1095 / MD_DA953 weekly selected-center butter + cheese holdings. */
export function parseColdStorageWeekly(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const dated: { asOf: string; butter: number; cheese: number }[] = [];
  let change: { butter: number; cheese: number } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const dateRow = line.match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s*:\s*(.+)$/);
    if (dateRow) {
      const asOf = parseMdY(dateRow[1]);
      const pair = pairQuantities(dateRow[2]);
      if (asOf && pair && pair[0] > 100 && pair[1] > 100 && pair[0] < 5_000_000 && pair[1] < 5_000_000) {
        dated.push({ asOf, butter: pair[0], cheese: pair[1] });
      }
      continue;
    }
    const chg = line.match(/^Change:\s*(.+)$/i);
    if (chg) {
      const pair = pairQuantities(chg[1]);
      if (pair) change = { butter: pair[0], cheese: pair[1] };
    }
  }
  const current = dated[0];
  if (!current) return [];
  const monthStart = dated[1];
  if (!change && monthStart) {
    change = { butter: current.butter - monthStart.butter, cheese: current.cheese - monthStart.cheese };
  }
  const out: AmsTick[] = [];
  const products = [
    { key: "butter" as const, commodity: "Cold storage butter", label: "US selected-center butter holdings" },
    { key: "cheese" as const, commodity: "Cold storage cheese", label: "US selected-center cheese holdings" },
  ];
  for (const product of products) {
    const holdings = current[product.key];
    const start = monthStart?.[product.key];
    const delta = change?.[product.key];
    const deltaNote =
      delta == null
        ? "gross change from first of month not printed"
        : `MTD ${delta > 0 ? "+" : ""}${delta.toLocaleString("en-US")} (1,000 lb)`;
    pushTick(out, report, sourceUrl, current.asOf, {
      id: ["dairy", `ams_${report.slug}`, "national", product.key, "holdings"].join("."),
      group: "dairy",
      commodity: product.commodity,
      label: product.label,
      market: `${report.title} — National selected centers`,
      classGrade: `Edible, selected US storage centers, includes government stocks, ${deltaNote}`,
      unit: "1,000 lb",
      price: holdings,
      lo: start ?? holdings,
      hi: holdings,
    });
    if (delta != null) {
      pushTick(out, report, sourceUrl, current.asOf, {
        id: ["dairy", `ams_${report.slug}`, "national", product.key, "mtd_change"].join("."),
        group: "dairy",
        commodity: product.commodity,
        label: `${product.label.replace(/holdings$/, "MTD change")}`,
        market: `${report.title} — National selected centers`,
        classGrade: "Gross change from first of month, selected US storage centers, includes government stocks",
        unit: "1,000 lb",
        price: delta,
        lo: delta,
        hi: delta,
      });
    }
  }
  return dedupeTicks(out);
}

const CHICKEN_ROW_RE =
  /^(.+?)\s+(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)(?:\s+(-?\d+(?:\.\d+)?))?\s+([\d,]+)\b/;

const CHICKEN_REQUIRED_IDS = [
  "whole.delivered.national_composite_whole_bird",
  "whole.delivered.wogs.national_composite_wogs",
  "parts.fob.breast_b_s",
  "parts.fob.leg_quarters_bulk",
] as const;

function chickenItemToken(label: string): string {
  const cleaned = label.replace(/:+$/, "").trim();
  if (/^national composite whole(?: bird)?$/i.test(cleaned)) return "national_composite_whole_bird";
  return token(cleaned);
}

/** Official AMS_3646 Weekly National Chicken — current-week cents/lb weighted averages. */
export function parseWeeklyNationalChicken(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let section = "";
  let basis = "";
  let family = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^Chicken,\s*Whole\b/i.test(line)) {
      section = "whole";
      family = "";
      continue;
    }
    if (/^Chicken,\s*Parts\b/i.test(line)) {
      section = "parts";
      family = "";
      continue;
    }
    if (/^Export\s*-\s*Fresh\b/i.test(line)) {
      section = "export_fresh";
      family = "";
      continue;
    }
    if (/^Export\s*-\s*Frozen\b/i.test(line)) {
      section = "export_frozen";
      family = "";
      continue;
    }
    if (/Domestic\b.*\bConventional\b/i.test(line) || /^Export\b.*\bConventional\b/i.test(line)) {
      basis = /Delivered/i.test(line) ? "delivered" : /FOB/i.test(line) ? "fob" : basis;
      continue;
    }
    if (/^WOG Trading\b/i.test(line)) {
      family = "wogs";
      continue;
    }
    if (/^Whole Body Trading\b/i.test(line)) {
      family = "whole_body";
      continue;
    }
    if (/^Regional and Specific\b/i.test(line)) {
      family = "regional";
      continue;
    }
    if (!section) continue;
    const row = line.match(CHICKEN_ROW_RE);
    if (!row) continue;
    const lo = Number(row[2]);
    const hi = Number(row[3]);
    const avg = Number(row[4]);
    const volume = Number(row[6].replace(/,/g, ""));
    if (!Number.isFinite(avg) || avg < 1 || avg > 400) continue;
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < 0 || hi > 400) continue;
    if (!Number.isFinite(volume) || volume < 1) continue;
    const item = chickenItemToken(row[1]);
    if (!item) continue;
    const idParts = ["dairy", `ams_${report.slug}`, section, basis || "fob"];
    if (family) idParts.push(family);
    idParts.push(item);
    const id = idParts.join(".");
    const place =
      section === "export_fresh"
        ? "Export fresh"
        : section === "export_frozen"
          ? "Export frozen"
          : section === "parts"
            ? "National parts"
            : "National whole";
    const commodity = section === "parts" || section.startsWith("export") ? "Chicken parts" : "Whole chicken";
    const basisLabel = (basis || "fob").replace(/^./, (c) => c.toUpperCase());
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "dairy",
      commodity,
      label: `${place} ${row[1].replace(/:+$/, "").trim()}`,
      market: `${report.title} — ${place}`,
      classGrade: `Conventional fresh, ${basisLabel}, ${volume.toLocaleString("en-US")} (1,000 lb) current-week trading`,
      unit: "cents/lb",
      price: roundMoney(avg),
      lo,
      hi,
    });
  }
  const have = new Set(out.map((row) => row.id.replace(/^dairy\.ams_\d+\./, "")));
  if (!CHICKEN_REQUIRED_IDS.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const TURKEY_ROW_RE =
  /^(.+?)\s+(?:Yes|No)\s+(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)(?:\s+(-?\d+(?:\.\d+)?))?\s+([\d,]+)\b/;

function turkeyHeaderKind(line: string): "skip" | "section" | "basis" | "row" | "cont" {
  if (/^Turkey,\s*Whole\b/i.test(line) || /^Turkey,\s*Part\b/i.test(line)) return "section";
  if (/^(?:Domestic|Export)\s*-\s*(?:Fresh|Frozen)\b/i.test(line)) return "basis";
  if (TURKEY_ROW_RE.test(line)) return "row";
  if (
    /Current Weeks Trading|Previous Weeks Trading|Price Range|Wtd Avg|1,000 lbs|^Offer\b/i.test(line) ||
    /Weekly National Turkey|Agricultural Marketing Service|Livestock, Poultry and Grain Market News/i.test(line) ||
    /Email us with accessibility|Report For:|USDA AMS Livestock|General inquiries|https?:\/\//i.test(line) ||
    /\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}\b/i.test(
      line,
    )
  ) {
    return "skip";
  }
  return "cont";
}

function attachTurkeyContinuation(rowLine: string, extra: string): string {
  const m = rowLine.match(/^(.*?)(\s+(?:Yes|No)\s+\d)/);
  if (!m) return `${rowLine} ${extra}`;
  const label = `${m[1].replace(/[,\s]+$/, "")} ${extra.replace(/^[,\s]+/, "")}`.replace(/\s+/g, " ").trim();
  return `${label}${m[2]}${rowLine.slice(m[0].length)}`;
}

function mergeTurkeyWrappedLines(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const kind = turkeyHeaderKind(line);
    if (kind === "cont" && out.length && turkeyHeaderKind(out[out.length - 1]) === "row") {
      out[out.length - 1] = attachTurkeyContinuation(out[out.length - 1], line);
      continue;
    }
    out.push(line);
  }
  return out;
}

function turkeyItemToken(label: string): string {
  return token(label.replace(/U\.S\./gi, "US").replace(/:+$/, ""));
}

function turkeyHasRequired(ids: Iterable<string>): boolean {
  const list = [...ids];
  return (
    list.some((id) => /whole\./.test(id) && /whole_young_(hen|tom)/.test(id)) &&
    list.some((id) => /breasts_boneless_skinless/.test(id)) &&
    list.some((id) => /drumsticks_tom/.test(id))
  );
}

/** Official AMS_3647 Weekly National Turkey — current-week cents/lb weighted averages. */
export function parseWeeklyNationalTurkey(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let section = "";
  let form = "";
  let basis = "";
  for (const line of mergeTurkeyWrappedLines(text)) {
    if (/^Turkey,\s*Whole\b/i.test(line)) {
      section = "whole";
      form = "";
      basis = "";
      continue;
    }
    if (/^Turkey,\s*Part\b/i.test(line)) {
      section = "parts";
      form = "";
      basis = "";
      continue;
    }
    const basisLine = line.match(/^(Domestic|Export)\s*-\s*(Fresh|Frozen)\s*-.*\b(FOB|Delivered)\b/i);
    if (basisLine) {
      if (/^Export$/i.test(basisLine[1])) section = "export";
      form = basisLine[2].toLowerCase();
      basis = basisLine[3].toLowerCase();
      continue;
    }
    if (!section || !form || !basis) continue;
    const row = line.match(TURKEY_ROW_RE);
    if (!row) continue;
    const lo = Number(row[2]);
    const hi = Number(row[3]);
    const avg = Number(row[4]);
    const volume = Number(row[6].replace(/,/g, ""));
    if (!Number.isFinite(avg) || avg < 1 || avg > 800) continue;
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < 0 || hi > 800) continue;
    if (!Number.isFinite(volume) || volume < 1) continue;
    const item = turkeyItemToken(row[1]);
    if (!item) continue;
    const id = ["dairy", `ams_${report.slug}`, section, form, basis, item].join(".");
    const place =
      section === "export"
        ? `Export ${form}`
        : section === "parts"
          ? `National parts ${form}`
          : `National whole ${form}`;
    const commodity = section === "whole" ? "Whole turkey" : "Turkey parts";
    const basisLabel = basis.replace(/^./, (c) => c.toUpperCase());
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "dairy",
      commodity,
      label: `${place} ${row[1].replace(/:+$/, "").trim()}`,
      market: `${report.title} — ${place}`,
      classGrade: `Conventional ${form}, ${basisLabel}, ${volume.toLocaleString("en-US")} (1,000 lb) current-week trading`,
      unit: "cents/lb",
      price: roundMoney(avg),
      lo,
      hi,
    });
  }
  const have = new Set(out.map((row) => row.id.replace(/^dairy\.ams_\d+\./, "")));
  if (!turkeyHasRequired(have)) return [];
  return dedupeTicks(out);
}

export function parseDairyRegionalDry(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const found: Array<{ kind: string; grade: string; lo: number; hi: number }> = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    const m = line.match(
      /^(?:(Mostly Range|Price Range)\s+-\s+([^;]+);\s*\$\/LB:|([A-Za-z][A-Za-z /-]+);\s*Price Range\s+-\s*\$\/LB:)\s*(\d*\.\d{2,4})\s*-\s*(\d*\.\d{2,4})/i,
    );
    if (!m) continue;
    const lo = Number(m[4]);
    const hi = Number(m[5]);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < 0.1 || hi > 20) continue;
    found.push({
      kind: (m[1] || "Price Range").toLowerCase(),
      grade: (m[2] || m[3] || "quoted").trim(),
      lo,
      hi,
    });
  }
  const mostly = new Set(found.filter((r) => r.kind.startsWith("mostly")).map((r) => token(r.grade)));
  const out: AmsTick[] = [];
  for (const row of found) {
    const tok = token(row.grade);
    if (!row.kind.startsWith("mostly") && mostly.has(tok)) continue;
    pushTick(out, report, sourceUrl, asOf, {
      id: ["dairy", `ams_${report.slug}`, token(report.region), tok].join("."),
      group: "dairy",
      commodity: report.title,
      label: `${report.title} ${row.grade}`,
      market: report.title,
      classGrade: `${row.kind} ${row.grade}, FOB $/lb`,
      unit: "$/lb",
      price: roundMoney((row.lo + row.hi) / 2),
      lo: row.lo,
      hi: row.hi,
    });
  }
  return dedupeTicks(out);
}

export function parseFeederPigReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let cls = "";
  let sale = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^PIGS EARLY WEANED\s*-\s*10/i.test(line)) {
      cls = "early_weaned_10_12lb";
      sale = "";
      continue;
    }
    if (/^PIGS - 40 lb\b/i.test(line)) {
      cls = "feeder_40lb";
      sale = "";
      continue;
    }
    if (/^Cash Current\b/i.test(line)) {
      sale = "cash";
      continue;
    }
    if (/^Formula Current\b/i.test(line)) {
      sale = "formula";
      continue;
    }
    const composite = line.match(
      /^Total Composite\s+([\d,]+)\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})\s+(\d+\.\d{2})\b/i,
    );
    const onePx = line.match(/^Total Composite\s+([\d,]+)\s+(\d+\.\d{2})\s+(\d+\.\d{2})\b/i);
    const picked = composite
      ? { head: composite[1], lo: Number(composite[2]), hi: Number(composite[3]), avg: Number(composite[4]) }
      : onePx
        ? { head: onePx[1], lo: Number(onePx[2]), hi: Number(onePx[2]), avg: Number(onePx[3]) }
        : null;
    if (picked && cls && sale) {
      const avg = picked.avg;
      if (avg >= 5 && avg <= 200) {
        pushTick(out, report, sourceUrl, asOf, {
          id: `hogs.ams_${report.slug}.national.${cls}.${sale}`,
          group: "hogs",
          commodity: cls.startsWith("early") ? "Early-weaned pigs 10-12 lb" : "Feeder pigs 40 lb",
          label: `National ${sale} ${cls.replace(/_/g, " ")}`,
          market: report.title,
          classGrade: `${sale} current, ${picked.head} head, delivered, $/head`,
          unit: "$/head",
          price: roundMoney(avg),
          lo: picked.lo,
          hi: picked.hi,
        });
      }
      continue;
    }
    const all = line.match(
      /^Pigs (Early Weaned - All|-\s*All)\s+([\d,]+)\s+(\d+\.\d{2})\b/i,
    );
    if (!all) continue;
    const avg = Number(all[3]);
    if (avg < 5 || avg > 200) continue;
    const tok = /early/i.test(all[1]) ? "early_weaned_all" : "feeder_40lb_all";
    pushTick(out, report, sourceUrl, asOf, {
      id: `hogs.ams_${report.slug}.national.${tok}`,
      group: "hogs",
      commodity: /early/i.test(all[1]) ? "Early-weaned pigs" : "Feeder pigs 40 lb",
      label: `National composite ${tok.replace(/_/g, " ")}`,
      market: report.title,
      classGrade: `Formula and cash composite, ${all[2]} head, $/head`,
      unit: "$/head",
      price: roundMoney(avg),
    });
  }
  return dedupeTicks(out);
}

export function parseHogSummary(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const national = text.match(
    /NATIONAL\s+-\s+AMS[\s\S]{0,400}?Range:\s+\$(\d+\.\d{2})\s+\$(\d+\.\d{2})[\s\S]{0,200}?Weighted Average:\s+\$(\d+\.\d{2})/i,
  );
  if (national) {
    const lo = Number(national[1]);
    const hi = Number(national[2]);
    const avg = Number(national[3]);
    if (avg >= 20 && avg <= 200) {
      pushTick(out, report, sourceUrl, asOf, {
        id: `hogs.ams_${report.slug}.national.negotiated.carcass`,
        group: "hogs",
        commodity: "Negotiated barrow/gilt carcass",
        label: "National negotiated hog carcass base (AMS daily summary)",
        market: report.title,
        classGrade: "Plant delivered, negotiated carcass base, wtd avg",
        unit: "$/cwt",
        price: roundMoney(avg),
        lo,
        hi,
      });
    }
  }
  const ia = text.match(/IOWA\/MINNESOTA[\s\S]{0,200}?Weighted Average:\s+\$(\d+\.\d{2})/i);
  if (ia) {
    const avg = Number(ia[1]);
    if (avg >= 20 && avg <= 200) {
      pushTick(out, report, sourceUrl, asOf, {
        id: `hogs.ams_${report.slug}.iowa_minnesota.negotiated.carcass`,
        group: "hogs",
        commodity: "Negotiated barrow/gilt carcass",
        label: "Iowa/Minnesota negotiated hog carcass base",
        market: report.title,
        classGrade: "Plant delivered, negotiated carcass base, wtd avg",
        unit: "$/cwt",
        price: roundMoney(avg),
      });
    }
  }
  const cutout = text.match(/Carcass Cutout Values\s+(\d+\.\d{2})/i);
  if (cutout) {
    const px = Number(cutout[1]);
    if (px >= 20 && px <= 250) {
      pushTick(out, report, sourceUrl, asOf, {
        id: `hogs.ams_${report.slug}.national.pork.cutout`,
        group: "hogs",
        commodity: "Pork carcass cutout",
        label: "National pork carcass cutout FOB plant",
        market: report.title,
        classGrade: "FOB plant carcass cutout",
        unit: "$/cwt",
        price: roundMoney(px),
      });
    }
  }
  const primals: Array<[RegExp, string, string]> = [
    [/Primal Loin\s+(\d+\.\d{2})/i, "loin", "Pork loin"],
    [/Primal Butt\s+(\d+\.\d{2})/i, "butt", "Pork butt"],
    [/Primal Picnic\s+(\d+\.\d{2})/i, "picnic", "Pork picnic"],
    [/Primal Rib\s+(\d+\.\d{2})/i, "rib", "Pork rib"],
    [/Primal Ham\s+(\d+\.\d{2})/i, "ham", "Pork ham"],
    [/Primal Belly\s+(\d+\.\d{2})/i, "belly", "Pork belly"],
  ];
  for (const [re, tok, name] of primals) {
    const m = text.match(re);
    if (!m) continue;
    const px = Number(m[1]);
    if (px < 20 || px > 400) continue;
    pushTick(out, report, sourceUrl, asOf, {
      id: `hogs.ams_${report.slug}.national.pork.${tok}`,
      group: "hogs",
      commodity: name,
      label: `National ${name.toLowerCase()} primal`,
      market: report.title,
      classGrade: "FOB plant primal",
      unit: "$/cwt",
      price: roundMoney(px),
    });
  }
  const prior = text.match(
    /Carcass Base Price\s+(\d+\.\d{2})\s+(\d+\.\d{2})\s+(\d+\.\d{2})\s+(\d+\.\d{2})\s+(\d+\.\d{2})/,
  );
  if (prior) {
    const total = Number(prior[5]);
    if (total >= 20 && total <= 200) {
      pushTick(out, report, sourceUrl, asOf, {
        id: `hogs.ams_${report.slug}.national.prior_day.carcass_total`,
        group: "hogs",
        commodity: "Prior-day slaughtered swine carcass",
        label: "National prior-day producer-sold carcass base (total)",
        market: report.title,
        classGrade: "Prior day slaughtered swine, producer sold, total",
        unit: "$/cwt",
        price: roundMoney(total),
      });
    }
  }
  return dedupeTicks(out);
}

export function parseOrganicGrainReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let commodity = "";
  let unit = "$/bu";
  let group: AmsGroup = "grain";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const hdr = line.match(/^(US\s+#\d+\s+.+?|Soybean Meal|Alfalfa(?:[ -].+)?|Timothy(?:[ -].+)?|Grass Hay.+?)\s+\(Bulk\s+-\s+\$\/(Bu|Ton)\)/i);
    if (hdr) {
      commodity = hdr[1].trim();
      unit = hdr[2].toLowerCase() === "ton" ? "$/ton" : "$/bu";
      group = /hay|alfalfa|timothy|straw/i.test(commodity) ? "hay" : "grain";
      continue;
    }
    if (!commodity) continue;
    const spot = line.match(
      /^(National|Midwest|Central|Northeast|West)\s+(Grower|Dealer)\s+Spot\s+Current\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})(?:\s+(\d+\.\d{2}))?/i,
    );
    if (!spot) continue;
    const lo = Number(spot[3]);
    const hi = Number(spot[4]);
    const avg = spot[5] ? Number(spot[5]) : (lo + hi) / 2;
    const hiBound = unit === "$/ton" ? 2000 : 80;
    if (!Number.isFinite(avg) || avg < 1 || avg > hiBound) continue;
    const id = [
      group,
      `ams_${report.slug}`,
      "organic",
      token(spot[1]),
      token(commodity),
      "spot",
    ].join(".");
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group,
      commodity: `Organic ${commodity}`,
      label: `Organic ${commodity} ${spot[1]} spot ${spot[2]}`,
      market: `${report.title} — ${spot[1]}`,
      classGrade: `Organic ${commodity}, ${spot[2]} spot current, ${unit}`,
      unit,
      price: roundMoney(avg),
      lo,
      hi,
    });
  }
  return dedupeTicks(out);
}

const FV_ORIGINS = [
  "CALIFORNIA",
  "CENTRAL COAST CALIFORNIA",
  "SAN JOAQUIN VALLEY CALIFORNIA",
  "NEW YORK",
  "NEW JERSEY",
  "WASHINGTON",
  "OREGON",
  "TEXAS",
  "FLORIDA",
  "MEXICO",
  "PERU",
  "CHILE",
  "CANADA",
  "ARGENTINA",
  "SOUTH AFRICA",
  "MOROCCO",
  "GUATEMALA",
  "ECUADOR",
  "HONDURAS",
  "COSTA RICA",
  "COLOMBIA",
  "CHINA",
  "AUSTRALIA",
  "NEW ZEALAND",
  "INDIANA",
  "MARYLAND",
  "VIRGINIA",
  "NORTH CAROLINA",
  "DELAWARE",
  "PENNSYLVANIA",
  "HAWAII",
  "ARIZONA",
  "MICHIGAN",
  "GEORGIA",
  "IDAHO",
];

export function parseProduceTerminal(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  const blocks = text.split(/---([A-Z][A-Z0-9 ,./()'-]{1,48}):/);
  for (let i = 1; i < blocks.length; i += 2) {
    const commodity = blocks[i].trim();
    const body = (blocks[i + 1] || "").replace(/\s+/g, " ");
    if (/INSUFFICIENT TO QUOTE/i.test(body) && !/\d+\.\d{2}/.test(body)) continue;
    const originRe = new RegExp(`\\b(${FV_ORIGINS.slice().sort((a, b) => b.length - a.length).join("|")})\\b`, "gi");
    const parts: { origin: string; chunk: string }[] = [];
    let last = 0;
    let origin = "";
    for (const m of body.matchAll(originRe)) {
      if (origin && m.index != null) {
        parts.push({ origin, chunk: body.slice(last, m.index) });
      }
      origin = (m[1] || "").toUpperCase();
      last = (m.index ?? 0) + m[0].length;
    }
    if (origin) parts.push({ origin, chunk: body.slice(last) });
    let added = 0;
    for (const part of parts) {
      if (added >= 8) break;
      if (/holdovers|one lot|one job|insufficient/i.test(part.chunk.slice(0, 24))) continue;
      const mostly = part.chunk.match(/mostly\s+(\d+\.\d{2})(?:-(\d+\.\d{2}))?/i);
      const first = part.chunk.match(/(\d+\.\d{2})(?:-(\d+\.\d{2}))?/);
      const picked = mostly ?? first;
      if (!picked) continue;
      const lo = Number(picked[1]);
      const hi = picked[2] ? Number(picked[2]) : lo;
      if (!Number.isFinite(lo) || lo < 1 || hi > 500) continue;
      if (/holdovers\s+\d+\.\d{2}/i.test(part.chunk) && !mostly && first && part.chunk.indexOf(first[0]) > part.chunk.search(/holdovers/i)) {
        continue;
      }
      const id = ["produce", `ams_${report.slug}`, token(report.region), token(commodity), token(part.origin)].join(".");
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group: "produce",
        commodity,
        label: `${report.title} ${commodity} ${part.origin}`,
        market: report.title,
        classGrade: `${commodity}, ${part.origin}, wholesale terminal`,
        unit: "$/pkg",
        price: roundMoney((lo + hi) / 2),
        lo,
        hi,
      });
      added += 1;
    }
  }
  return dedupeTicks(out);
}

const COTTON_REQUIRED_IDS = ["cotton.seven_market.spot_41_4_34", "cotton.fsa.adjusted_world_price"] as const;

function flattenCotton(text: string): string {
  return text.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ");
}

function parseCottonAsOf(text: string): string | null {
  const header = text.match(
    /Weekly Cotton Market Review[\s\S]{0,200}?(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})/i,
  );
  if (header) {
    const mon = MONTHS[header[1].toLowerCase()];
    if (mon) return `${header[3]}-${mon}-${header[2].padStart(2, "0")}`;
  }
  return parseReportDate(text);
}

function cottonCents(raw: string): number | null {
  const n = Number(String(raw).replace(/[¢,]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 200) return null;
  return n;
}

function cottonRegionToken(raw: string): string {
  const t = raw.replace(/\s+/g, " ").trim();
  if (/east texas/i.test(t)) return "east_texas";
  if (/west texas/i.test(t)) return "west_texas";
  if (/desert southwest/i.test(t)) return "desert_southwest";
  if (/san joaquin/i.test(t)) return "san_joaquin";
  if (/american pima/i.test(t)) return "american_pima";
  if (/north delta/i.test(t)) return "north_delta";
  if (/south delta/i.test(t)) return "south_delta";
  if (/southeast/i.test(t)) return "southeast";
  return token(t);
}

function cottonCropToken(raw: string): string {
  const years = [...raw.matchAll(/\b(20\d{2})\b/g)].map((m) => m[1]);
  if (/new-crop/i.test(raw)) return "new_crop";
  if (years.length >= 2) return `crop_${years[0]}_${years[1]}`;
  if (years.length === 1) return `crop_${years[0]}`;
  return "current";
}

function cottonColorToken(raw: string): string {
  const range = raw.match(/\bcolor\s+(\d{2})\s*[-–]\s*(\d{2})\b/i);
  if (range) return `color_${range[1]}_${range[2]}`;
  const pair = raw.match(/\bcolor\s+(\d{2})\s+and\s+(\d{2})\b/i);
  if (pair) return `color_${pair[1]}_${pair[2]}`;
  const one = raw.match(/\bcolor\s+(\d{2})\b/i);
  if (one) return `color_${one[1]}`;
  return "";
}

function pushCottonTick(
  out: AmsTick[],
  report: AmsReport,
  sourceUrl: string,
  asOf: string,
  parts: string[],
  row: {
    commodity: string;
    label: string;
    market: string;
    classGrade: string;
    price: number;
    lo?: number;
    hi?: number;
  },
): void {
  pushTick(out, report, sourceUrl, asOf, {
    id: ["grain", `ams_${report.slug}`, ...parts].join("."),
    group: "grain",
    unit: "cents/lb",
    ...row,
  });
}

/** Official AMS_3024 / CNWWCMR weekly — current-week cents/lb prints only. */
export function parseWeeklyCottonReview(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseCottonAsOf(text);
  if (!asOf) return [];
  const flat = flattenCotton(text);
  const out: AmsTick[] = [];

  const spot =
    flat.match(/7-Market Weekly Avg\.?\s+Spot Price\s*\(\s*41-4-34\s*\):[\s\S]{0,240}?(\d+\.\d{2})\s*cents(?:\s*\/\s*pound)?/i) ??
    flat.match(/seven designated markets,?\s+averaged\s+(\d+\.\d{2})\s+cents per pound/i);
  const range = flat.match(/Weekly Range:\s*(\d+\.\d{2})\s*¢?\s*[–-]\s*(\d+\.\d{2})\s*¢/i);
  const iceDec =
    flat.match(/ICE\s+DEC\s+Futures\s+Week Ending Settlement\s+Price:\s*(\d+\.\d{2})/i) ??
    flat.match(/ICE\s+(?:Oct|DEC|Dec)\s+settlement price ended the week at\s+(\d+\.\d{2})/i);
  const awp =
    flat.match(/Adjusted World price\s*1?\/?\s+(\d+\.\d{2})/i) ??
    flat.match(/Adjusted World Price\s*\(AWP\)[^\d]{0,48}(\d+\.\d{2})/i);

  const spotPx = spot ? cottonCents(spot[1]) : null;
  if (spotPx != null && spotPx >= 20) {
    const lo = range ? cottonCents(range[1]) : null;
    const hi = range ? cottonCents(range[2]) : null;
    pushCottonTick(out, report, sourceUrl, asOf, ["cotton", "seven_market", "spot_41_4_34"], {
      commodity: "Upland cotton",
      label: "7-market weekly avg spot 41-4-34",
      market: `${report.title} — Seven designated markets`,
      classGrade: "Color 41, leaf 4, staple 34, weekly average, cents/lb",
      price: roundMoney(spotPx),
      lo: lo != null && hi != null ? Math.min(lo, hi) : spotPx,
      hi: lo != null && hi != null ? Math.max(lo, hi) : spotPx,
    });
  }

  const awpPx = awp ? cottonCents(awp[1]) : null;
  if (awpPx != null) {
    pushCottonTick(out, report, sourceUrl, asOf, ["cotton", "fsa", "adjusted_world_price"], {
      commodity: "Upland cotton",
      label: "FSA Adjusted World Price",
      market: `${report.title} — USDA FSA`,
      classGrade: "Adjusted World Price, cents/lb, prices in effect this week",
      price: roundMoney(awpPx),
      lo: awpPx,
      hi: awpPx,
    });
  }

  const fsaRows: Array<{ re: RegExp; key: string; label: string }> = [
    { re: /Fine Count Adjustment\s+'?25\s+(\d+\.\d{2})/i, key: "fine_count_adj_25", label: "Fine Count Adjustment 2025" },
    { re: /Fine Count Adjustment\s+'?26\s+(\d+\.\d{2})/i, key: "fine_count_adj_26", label: "Fine Count Adjustment 2026" },
    { re: /Coul?rse Count Adjustment\s+(\d+\.\d{2})/i, key: "coarse_count_adj", label: "Coarse Count Adjustment" },
    { re: /Loan Deficiency Payment\s+(\d+\.\d{2})/i, key: "ldp", label: "Loan Deficiency Payment" },
    { re: /ELS\s*Competitiveness Payment[\s\S]{0,80}?(\d+\.\d{2})/i, key: "els_competitiveness", label: "ELS Competitiveness Payment" },
  ];
  for (const row of fsaRows) {
    const m = flat.match(row.re);
    const px = m ? cottonCents(m[1]) : null;
    if (px == null) continue;
    pushCottonTick(out, report, sourceUrl, asOf, ["cotton", "fsa", row.key], {
      commodity: "Upland cotton",
      label: `FSA ${row.label}`,
      market: `${report.title} — USDA FSA`,
      classGrade: `${row.label}, cents/lb`,
      price: roundMoney(px),
      lo: px,
      hi: px,
    });
  }

  const icePx = iceDec ? cottonCents(iceDec[1]) : null;
  if (icePx != null && icePx >= 20) {
    pushCottonTick(out, report, sourceUrl, asOf, ["cotton", "ice", "dec_week_ending"], {
      commodity: "Cotton ICE futures",
      label: "ICE DEC week-ending settlement",
      market: `${report.title} — ICE`,
      classGrade: "ICE December cotton futures, week-ending settlement, cents/lb",
      price: roundMoney(icePx),
      lo: icePx,
      hi: icePx,
    });
  }

  const iceRows = [...text.matchAll(/^\s*Sep\s+\d{1,2}\s+((?:\d+\.\d{2}\s+)+)/gim)];
  const lastIce = iceRows.at(-1);
  if (lastIce) {
    const nums = [...lastIce[1].matchAll(/\d+\.\d{2}/g)].map((m) => Number(m[0]));
    const aIndex = nums.length >= 8 ? nums[nums.length - 1] : null;
    if (aIndex != null && aIndex >= 40 && aIndex <= 200) {
      pushCottonTick(out, report, sourceUrl, asOf, ["cotton", "aindex", "far_eastern_week_ending"], {
        commodity: "Cotton A Index",
        label: "Far Eastern A Index week-ending",
        market: `${report.title} — Cotton Outlook of Liverpool`,
        classGrade: "Far Eastern A Index, week-ending print, cents/lb",
        price: roundMoney(aIndex),
        lo: aIndex,
        hi: aIndex,
      });
    }
  }

  let regionLabel = "";
  let bullet = "";
  const flushCottonBullet = (): void => {
    const lot = bullet.replace(/\s+/g, " ").trim();
    bullet = "";
    if (!regionLabel || !lot) return;
    const trade = lot.match(/(?:sold for around|traded for)\s+(\d+\.\d{2})\s+cents/i);
    const px = trade ? cottonCents(trade[1]) : null;
    if (px == null || px < 20) return;
    const region = cottonRegionToken(regionLabel);
    const crop = cottonCropToken(lot);
    const color = cottonColorToken(lot);
    const parts = ["cotton", region, crop];
    if (color) parts.push(color);
    const terms = /FOB warehouse/i.test(lot)
      ? "FOB warehouse"
      : /FOB car\/truck/i.test(lot)
        ? "FOB car/truck"
        : "spot trade";
    pushCottonTick(out, report, sourceUrl, asOf, parts, {
      commodity: /pima/i.test(region) ? "American Pima cotton" : "Upland cotton",
      label: `${regionLabel} ${crop.replace(/_/g, " ")} ${px.toFixed(2)}¢`,
      market: `${report.title} — ${regionLabel}`,
      classGrade: `${crop.replace(/_/g, " ")}${color ? `, ${color.replace(/_/g, " ")}` : ""}, ${terms}, current-week trade`,
      price: roundMoney(px),
      lo: px,
      hi: px,
    });
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const regionLine = line.match(
      /^(East Texas\/South Texas|West Texas,\s*Kansas,\s*Oklahoma|Desert Southwest|San Joaquin Valley|American Pima|North Delta|South Delta)\b/i,
    );
    if (regionLine) {
      flushCottonBullet();
      regionLabel = regionLine[1].replace(/\s+/g, " ");
      continue;
    }
    if (/^[•·]\s*/.test(line)) {
      flushCottonBullet();
      bullet = line.replace(/^[•·]\s*/, "");
      continue;
    }
    if (bullet) bullet += ` ${line}`;
  }
  flushCottonBullet();

  const have = new Set(out.map((row) => row.id.replace(/^grain\.ams_[^.]+\./, "")));
  if (!COTTON_REQUIRED_IDS.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const GRASSFED_PRICE_RE = /(\d+(?:\.\d+)?)\s+-\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)/g;

const GRASSFED_REQUIRED_SUFFIXES = [
  "retail.steaks.filet_mignon",
  "retail.roasts.ribeye_roast",
  "retail.other.brisket",
  "retail.ground.ground_beef_90_or_more",
  "retail.processed.jerky",
  "retail.variety.bone_broth",
  "retail.variety.tallow_rendered",
  "carcass.hanging_excludes.whole",
  "carcass.hanging_includes.whole",
  "carcass.net.eighth",
  "fees.deposit.whole",
  "fees.deposit.eighth",
  "fees.processing_hanging",
  "fees.slaughter",
] as const;

/** Friday release line. "Fri Sept. 25, 2026" keeps the period after Sept. Next-release "Dec. 18" has no year. */
function parseGrassFedAsOf(text: string): string | null {
  const head = text.slice(0, 1200);
  const m = head.match(
    /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\.?\s+(January|February|March|April|May|June|July|August|September|October|November|December|Sept|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.?\s+(\d{1,2}),\s+(\d{4})\b/i,
  );
  if (!m) return null;
  const mon = MONTHS[m[1].toLowerCase()];
  if (!mon) return null;
  const day = Number(m[2]);
  const year = Number(m[3]);
  if (day < 1 || day > 31 || year < 1990 || year > 2100) return null;
  return `${m[3]}-${mon}-${m[2].padStart(2, "0")}`;
}

function grassQuarterNote(text: string): string {
  const m = text.match(/Quarter\s+(\d)\s*:\s*([A-Za-z]+(?:-[A-Za-z.]+)?)/i);
  if (!m) return "quarterly";
  return `Q${m[1]} ${m[2].replace(/\.$/, "")}`;
}

function peelRetailSection(raw: string): { section: string | null; item: string } {
  const wide = raw.match(/^\s*(Variety Meats|Steaks|Roasts|Other|Ground|Processed)\s{2,}(\S.*)$/i);
  if (wide) {
    const section = wide[1].toLowerCase().startsWith("variety") ? "variety" : token(wide[1]);
    return { section, item: wide[2].replace(/\s+/g, " ").trim() };
  }
  return { section: null, item: raw.replace(/\s+/g, " ").trim() };
}

function grassItemToken(item: string): string {
  return token(item.replace(/\(\$\/[^)]+\)/g, " ").replace(/\s+/g, " "));
}

function grassRetailUnit(item: string): string {
  if (/\$\/\s*quart/i.test(item)) return "$/quart";
  if (/\$\/\s*pint/i.test(item)) return "$/pint";
  return "$/lb";
}

function grassMoneyOk(lo: number, hi: number, avg: number, unit: string): boolean {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || !Number.isFinite(avg)) return false;
  if (lo <= 0 || hi < lo || avg < lo - 0.001 || avg > hi + 0.001) return false;
  if (unit === "$/each" || unit === "$/head") return avg <= 5000;
  return avg >= 0.25 && avg <= 120;
}

function grassCut(item: string): string | null {
  const t = item.replace(/\s+/g, " ").trim();
  if (/^whole$/i.test(t)) return "whole";
  if (/^half$/i.test(t)) return "half";
  if (/^quarter$/i.test(t)) return "quarter";
  if (/^eighth$/i.test(t)) return "eighth";
  return null;
}

function grassCutLabel(cut: string): string {
  return `${cut[0].toUpperCase()}${cut.slice(1)}`;
}

/** Official AMS_2811 / lsmngfbeef quarterly DTC print. Avg is the tick; low–high is lo/hi. */
export function parseGrassFedBeef(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseGrassFedAsOf(text);
  if (!asOf) return [];
  const quarter = grassQuarterNote(text);
  const out: AmsTick[] = [];
  let block: "pre" | "retail" | "carcass" = "pre";
  let leftSection = "";
  let rightSection = "";
  let carcassKind = "";
  let feeKind = "";

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\f/g, "").replace(/\s+$/g, "");
    if (!line.trim()) continue;
    if (/Direct to Consumer\s*-\s*Retail/i.test(line)) {
      block = "retail";
      continue;
    }
    if (/Direct to Consumer\s*-\s*Carcass/i.test(line)) {
      block = "carcass";
      continue;
    }
    if (block === "pre") continue;
    if (/^Source:\b|^General inquiries\b|^www\.ams\.usda\.gov/i.test(line.trim())) break;

    if (block === "carcass") {
      if (/Does Not Include Processing/i.test(line)) carcassKind = "hanging_excludes";
      else if (/Hanging Weight\s*-\s*Includes Processing/i.test(line)) carcassKind = "hanging_includes";
      else if (/Net Product Weight/i.test(line)) carcassKind = "net";
      if (/Deposit\s*-\s*Paid by Consumer/i.test(line)) feeKind = "deposit";
      if (/Processing\s*-\s*Paid by Consumer to Processor/i.test(line)) feeKind = "processor";
    }

    const prices = [...line.matchAll(GRASSFED_PRICE_RE)];
    if (prices.length === 0 || prices.length > 2) continue;

    for (let i = 0; i < prices.length; i++) {
      const match = prices[i];
      const start = match.index ?? 0;
      const prevEnd = i === 0 ? 0 : (prices[i - 1].index ?? 0) + prices[i - 1][0].length;
      const nameRaw = line.slice(prevEnd, start);
      const lo = Number(match[1]);
      const hi = Number(match[2]);
      const avg = Number(match[3]);
      const side = start < 110 ? "left" : "right";

      if (block === "retail") {
        const peeled = peelRetailSection(nameRaw);
        if (peeled.section) {
          if (side === "left") leftSection = peeled.section;
          else rightSection = peeled.section;
        }
        const section = side === "left" ? leftSection : rightSection;
        const itemTok = grassItemToken(peeled.item);
        if (!section || !itemTok) continue;
        if (/^(section|item|avg)$/i.test(itemTok)) continue;
        const unit = grassRetailUnit(peeled.item);
        if (!grassMoneyOk(lo, hi, avg, unit)) continue;
        const label = peeled.item.replace(/\s*\(\$\/[^)]+\)\s*/g, " ").replace(/\s+/g, " ").trim();
        pushTick(out, report, sourceUrl, asOf, {
          id: ["dairy", `ams_${report.slug}`, "grassfed", "retail", section, itemTok].join("."),
          group: "dairy",
          commodity: "Grass-fed beef",
          label,
          market: `${report.title} — DTC retail`,
          classGrade: `${quarter} national DTC ${section.replace(/_/g, " ")}, printed ${lo}-${hi} ${unit}`,
          unit,
          price: roundMoney(avg),
          lo: roundMoney(lo),
          hi: roundMoney(hi),
        });
        continue;
      }

      if (side === "left") {
        const cut = grassCut(nameRaw);
        if (!carcassKind || !cut) continue;
        const unit = "$/lb";
        if (!grassMoneyOk(lo, hi, avg, unit)) continue;
        const kindLabel =
          carcassKind === "hanging_excludes"
            ? "hanging weight, processing not included"
            : carcassKind === "hanging_includes"
              ? "hanging weight, processing included"
              : "net product weight";
        pushTick(out, report, sourceUrl, asOf, {
          id: ["dairy", `ams_${report.slug}`, "grassfed", "carcass", carcassKind, cut].join("."),
          group: "dairy",
          commodity: "Grass-fed beef",
          label: `${grassCutLabel(cut)} carcass`,
          market: `${report.title} — DTC carcass`,
          classGrade: `${quarter} ${kindLabel}, printed ${lo}-${hi} ${unit}`,
          unit,
          price: roundMoney(avg),
          lo: roundMoney(lo),
          hi: roundMoney(hi),
        });
        continue;
      }

      const item = nameRaw.replace(/\s+/g, " ").trim();
      if (feeKind === "deposit") {
        const cut = grassCut(item);
        if (!cut) continue;
        const unit = "$/each";
        if (!grassMoneyOk(lo, hi, avg, unit)) continue;
        pushTick(out, report, sourceUrl, asOf, {
          id: ["dairy", `ams_${report.slug}`, "grassfed", "fees", "deposit", cut].join("."),
          group: "dairy",
          commodity: "Grass-fed beef fees",
          label: `${grassCutLabel(cut)} deposit`,
          market: `${report.title} — DTC fees`,
          classGrade: `${quarter} deposit paid by consumer to producer, printed ${lo}-${hi} ${unit}`,
          unit,
          price: roundMoney(avg),
          lo: roundMoney(lo),
          hi: roundMoney(hi),
        });
        continue;
      }
      if (feeKind !== "processor") continue;
      let feeId = "";
      let label = "";
      let unit = "";
      if (/processing/i.test(item) && /hanging/i.test(item)) {
        feeId = "processing_hanging";
        label = "Processing";
        unit = "$/lb";
      } else if (/slaughter/i.test(item)) {
        feeId = "slaughter";
        label = "Slaughter fee";
        unit = "$/head";
      } else {
        continue;
      }
      if (!grassMoneyOk(lo, hi, avg, unit)) continue;
      pushTick(out, report, sourceUrl, asOf, {
        id: ["dairy", `ams_${report.slug}`, "grassfed", "fees", feeId].join("."),
        group: "dairy",
        commodity: "Grass-fed beef fees",
        label,
        market: `${report.title} — DTC fees`,
        classGrade: `${quarter} paid by consumer to processor, printed ${lo}-${hi} ${unit}`,
        unit,
        price: roundMoney(avg),
        lo: roundMoney(lo),
        hi: roundMoney(hi),
      });
    }
  }

  const have = new Set(out.map((row) => row.id.replace(/^dairy\.ams_[^.]+\.grassfed\./, "")));
  if (!GRASSFED_REQUIRED_SUFFIXES.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const FEED_NUM = String.raw`\d{1,3}(?:,\d{3})*\.\d{2}`;
const FEED_CHANGE = String.raw`No Comp|UNCH(?:-(?:DN|UP)\s+${FEED_NUM})?|(?:DN|UP)\s+${FEED_NUM}(?:-(?:UNCH|(?:DN|UP)\s+${FEED_NUM}))?`;
const FEED_BASIS = String.raw`-?\d+\.\d{2}[A-Z](?: to -?\d+\.\d{2}[A-Z])?`;
const FEED_ROW_RE = new RegExp(
  `^(.+?)\\s+(Bid/Ask/Trade|Trade|Ask|Bid)\\s+(?:(${FEED_BASIS})\\s+(${FEED_CHANGE})\\s+)?(${FEED_NUM}(?:-${FEED_NUM})?)\\s+(${FEED_CHANGE})\\s+(${FEED_NUM})(?:\\s+(${FEED_NUM}))?\\s+((?:FOB|DLVD)[A-Z0-9/-]*)$`,
  "i",
);
const FEED_CATEGORY_RE =
  /^(Animal By-Products|Grain By-Products|Oil Seed By-Products|Rice By-Products|Hay \(Processed\)|Mast)$/i;

function feedMoney(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

function cleanFeedCommodity(raw: string): string {
  return raw
    .replace(/^Commodity\s+/i, "")
    .replace(/\s+N\\?\/?A$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function feedBoilerplate(line: string): boolean {
  return (
    /^(source:|email us|general inquir|https?:\/\/|www\.ams\.usda\.gov)/i.test(line) ||
    /Livestock, Poultry/i.test(line) ||
    /Dept\. of Ag Market News/i.test(line) ||
    /National (Animal By-Product|Mill-Feeds|Grain and Oilseed)/i.test(line) ||
    /^Report for\b/i.test(line) ||
    /^Explanatory Notes/i.test(line) ||
    /^Price & Basis/i.test(line) ||
    /^CBOT\/KCBT/i.test(line) ||
    /^Freight Codes/i.test(line) ||
    /^FOB: Freight/i.test(line) ||
    /^DLVD: Delivered/i.test(line) ||
    /^T: Truck/i.test(line) ||
    /^Trade Regions/i.test(line) ||
    /^For more information/i.test(line) ||
    /accessibility issues/i.test(line)
  );
}

/**
 * AMS_3510 / AMS_3512 sibling and AMS_3511 processor feedstuff. Current-week
 * Average only — year-ago reprints are not ticks. Optional basis stays in
 * classGrade. Alfalfa meals/pellets land on hay; the rest stay on grain.
 */

export function parseNationalFeedstuffReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let pending = "";
  let commodity = "";
  let unit: "$/ton" | "cents/lb" | "" = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (feedBoilerplate(line)) {
      pending = "";
      continue;
    }
    if (FEED_CATEGORY_RE.test(line)) {
      pending = "";
      continue;
    }
    if (/Price\s*\([^)]+\)/i.test(line)) {
      if (/\$\/\s*ton/i.test(line)) unit = "$/ton";
      else if (/¢|\/\s*lb/i.test(line)) unit = "cents/lb";
      if (pending) commodity = cleanFeedCommodity(pending);
      pending = "";
      continue;
    }
    const row = line.match(FEED_ROW_RE);
    if (row && commodity && unit) {
      const region = row[1].trim();
      const sale = row[2];
      const basis = row[3] ?? "";
      const range = (row[5] ?? "").split("-").map(feedMoney);
      const lo = range[0];
      const hi = range[1] ?? lo;
      const price = feedMoney(row[7] ?? "");
      const freight = (row[9] ?? "").toUpperCase();
      const hiBound = unit === "cents/lb" ? 250 : 5000;
      const loBound = unit === "cents/lb" ? 5 : 20;
      if (
        !Number.isFinite(price) ||
        !Number.isFinite(lo) ||
        !Number.isFinite(hi) ||
        price < loBound ||
        price > hiBound ||
        lo < loBound ||
        hi > hiBound
      ) {
        continue;
      }
      const group: AmsGroup = /alfalfa|hay\b|timothy/i.test(commodity) ? "hay" : "grain";
      const id = [
        group,
        `ams_${report.slug}`,
        token(report.region),
        token(commodity),
        token(region),
        token(sale),
        token(freight),
      ].join(".");
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group,
        commodity,
        label: `${report.title} ${commodity} ${region} ${freight}`,
        market: `${report.title} — ${region}`,
        classGrade: `${commodity}, ${sale}${basis ? `, basis ${basis}` : ""}, ${lo}-${hi}, ${freight}, ${unit}`,
        unit,
        price: roundMoney(price),
        lo: roundMoney(lo),
        hi: roundMoney(hi),
      });
      continue;
    }
    if (line.length <= 80 && !/sale type|price change|\bRegion\b|\bBasis\b/i.test(line)) pending = line;
  }
  return dedupeTicks(out);
}


const PRODUCTION_SECTION_RE = /^(Fertilizer \(Synthetic\)|Fertilizer \(Organic\)|Fuels)$/i;
const PRODUCTION_UNIT_RE = /^(Fuel Distributor|Distributor|Farm)\s+\(Dollars Per (Ton|Gallon)\)$/i;
const PRODUCTION_HEAD_RE = /^(.+?)\s+(Ask|Bid)\s+(.+)$/i;
const PRODUCTION_END_RE = /^(.*)\s+(F\.O\.B\.|DLVD(?:\s*\(Applied\))?)\s+Current$/i;

function normalizeProductionClass(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/(\d)\s+-\s*/g, "$1-")
    .replace(/-\s+(\d)/g, "-$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
}

function productionBucket(section: string): "synthetic" | "organic" | "fuel" {
  const s = section.toLowerCase();
  if (s.includes("synthetic")) return "synthetic";
  if (s.includes("organic")) return "organic";
  return "fuel";
}

function productionKindLabel(bucket: "synthetic" | "organic" | "fuel"): string {
  if (bucket === "synthetic") return "Synthetic fertilizer";
  if (bucket === "organic") return "Organic fertilizer";
  return "Fuel";
}

function productionFreightKey(raw: string): string {
  if (/applied/i.test(raw)) return "dlvd_applied";
  if (/dlvd/i.test(raw)) return "dlvd";
  return "fob";
}

function isProductionFragment(line: string): boolean {
  if (!line || line.length > 80) return false;
  if (/\b(Ask|Bid|Current|Report|Source|Email|Page|http)\b/i.test(line)) return false;
  if (/F\.O\.B\.|DLVD/i.test(line)) return false;
  return /^[\w(.-]/.test(line);
}

function parseProductionTail(tail: string): { lo: number; hi: number; avg: number; freight: string; pkg: string } | null {
  const end = tail.trim().match(PRODUCTION_END_RE);
  if (!end) return null;
  const middle = end[1] ?? "";
  const freight = (end[2] ?? "").replace(/\s+/g, " ").trim();
  const nums = [...middle.matchAll(/[\d,]+\.\d{2}/g)];
  if (nums.length < 2 || nums.length > 4) return null;
  const vals = nums.map((m) => Number(m[0].replace(/,/g, "")));
  if (vals.some((n) => !Number.isFinite(n))) return null;
  const between = middle.slice((nums[0].index ?? 0) + nums[0][0].length, nums[1].index ?? 0);
  const isRange = /-/.test(between);
  let lo: number;
  let hi: number;
  let avg: number;
  if (isRange) {
    if (vals.length < 3) return null;
    lo = vals[0];
    hi = vals[1];
    avg = vals[2];
  } else {
    lo = vals[0];
    hi = vals[0];
    avg = vals[1];
    if (Math.abs(lo - avg) > 0.02) return null;
  }
  const low = Math.min(lo, hi);
  const high = Math.max(lo, hi);
  if (avg < low - 1e-6 || avg > high + 1e-6) return null;
  return { lo, hi, avg, freight, pkg: middle.slice(0, nums[0].index ?? 0).trim() };
}

function plausibleProductionPrice(unit: string, price: number): boolean {
  if (unit === "$/gal") return price >= 0.5 && price <= 25;
  return price >= 1 && price <= 5000;
}

/**
 * Official AMS production-cost PDFs (fuels / synthetic fertilizer / organic
 * fertilizer). Current Delivery Period Ask averages only. Change, narrative,
 * weather, and the FSA interest-rate link are not ticks.
 */
export function parseProductionCostReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let bucket: "synthetic" | "organic" | "fuel" | null = null;
  let unit: "$/ton" | "$/gal" | null = null;
  let channel = "";
  let pending: {
    className: string;
    sale: string;
    lo: number;
    hi: number;
    avg: number;
    freight: string;
    pkg: string;
    bucket: "synthetic" | "organic" | "fuel";
    unit: "$/ton" | "$/gal";
    channel: string;
  } | null = null;

  const flush = (): void => {
    if (!pending) return;
    const row = pending;
    pending = null;
    const className = normalizeProductionClass(row.className);
    if (!className || !plausibleProductionPrice(row.unit, row.avg)) return;
    const freightKey = productionFreightKey(row.freight);
    const unitKey = row.unit === "$/gal" ? "gal" : "ton";
    const parts = [
      "inputs",
      `ams_${report.slug}`,
      token(report.region),
      row.bucket,
      token(row.channel),
      token(className),
      token(row.sale),
    ];
    if (row.pkg) parts.push(token(row.pkg));
    parts.push(freightKey, unitKey);
    const kind = productionKindLabel(row.bucket);
    pushTick(out, report, sourceUrl, asOf, {
      id: parts.join("."),
      group: "inputs",
      commodity: className,
      label: `${report.title} ${className}`,
      market: report.title,
      classGrade: `${kind}, ${row.channel}, ${row.sale}, ${row.freight}, Current`,
      unit: row.unit,
      price: roundMoney(row.avg),
      lo: roundMoney(Math.min(row.lo, row.hi)),
      hi: roundMoney(Math.max(row.lo, row.hi)),
    });
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) {
      flush();
      continue;
    }
    const section = line.match(PRODUCTION_SECTION_RE);
    if (section) {
      flush();
      bucket = productionBucket(section[1] ?? line);
      continue;
    }
    const unitHeader = line.match(PRODUCTION_UNIT_RE);
    if (unitHeader) {
      flush();
      channel = unitHeader[1] ?? "";
      unit = /gallon/i.test(unitHeader[2] ?? "") ? "$/gal" : "$/ton";
      continue;
    }
    if (/^(Agriculture Interest Rates|Explanatory Notes)\b/i.test(line)) {
      flush();
      bucket = null;
      continue;
    }
    const head = line.match(PRODUCTION_HEAD_RE);
    const tail = head ? parseProductionTail(head[3] ?? "") : null;
    if (head && tail && bucket && unit && channel) {
      flush();
      pending = {
        className: head[1] ?? "",
        sale: head[2] ?? "Ask",
        lo: tail.lo,
        hi: tail.hi,
        avg: tail.avg,
        freight: tail.freight,
        pkg: tail.pkg,
        bucket,
        unit,
        channel,
      };
      continue;
    }
    if (pending && isProductionFragment(line)) {
      pending.className = `${pending.className} ${line}`;
    }
  }
  flush();
  return dedupeTicks(out);
}

type AgEnergySection = { key: string; commodity: string; unit: string | null };

const AG_ENERGY_HEADERS: readonly { re: RegExp; key: string; commodity: string }[] = [
  { re: /^Ethanol\b/i, key: "ethanol", commodity: "Ethanol" },
  { re: /^Biodiesel\b/i, key: "biodiesel_b100", commodity: "Biodiesel B100" },
  { re: /^Bio\s*Mass\b/i, key: "biomass", commodity: "Biomass" },
  { re: /^Crude Soybean Oil\b/i, key: "soybean_oil", commodity: "Crude soybean oil" },
  { re: /^Crude Corn Oil\b/i, key: "corn_oil", commodity: "Crude corn oil" },
  { re: /^Inedible Packer Bleachable Tallow\b/i, key: "inedible_tallow", commodity: "Inedible packer bleachable tallow" },
  { re: /^Edible Tallow\b/i, key: "edible_tallow", commodity: "Edible tallow" },
  { re: /^Choice White Grease\b/i, key: "choice_white_grease", commodity: "Choice white grease" },
  { re: /^Yellow Grease\b/i, key: "yellow_grease", commodity: "Yellow grease" },
];

/** Iowa ethanol and Illinois crude soybean oil print on every recent official sheet. */
const AG_ENERGY_REQUIRED_IDS = ["ethanol.iowa", "soybean_oil.illinois"] as const;

function parseAgEnergyAsOf(text: string): string | null {
  const we = text.match(/\bW\/E\s+(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/);
  if (we) {
    const year = we[3].length === 2 ? `20${we[3]}` : we[3];
    const y = Number(year);
    if (y >= 1990 && y <= 2100) return `${year}-${we[1].padStart(2, "0")}-${we[2].padStart(2, "0")}`;
  }
  return parseReportDate(text);
}

function agEnergyUnit(header: string): string | null {
  const m = header.match(/\((cents\/lb|\$\/gal|\$\/cwt|\$\/ton|\$\/barrel|\$\/mmBtu)\)/i);
  return m ? m[1] : null;
}

function agEnergyHeader(line: string): AgEnergySection | "stop" | null {
  if (/^\s/.test(line)) return null;
  const trimmed = line.trim();
  if (/^Nearby Futures\b/i.test(trimmed)) return "stop";
  for (const header of AG_ENERGY_HEADERS) {
    if (!header.re.test(trimmed)) continue;
    return { key: header.key, commodity: header.commodity, unit: agEnergyUnit(trimmed) };
  }
  return null;
}

function agEnergyPlace(line: string): { place: string; rest: string } | null {
  const m = line.match(/^\s+(.+?)\s{2,}(.*)$/);
  if (!m) return null;
  const place = m[1].replace(/\s+/g, " ").trim();
  if (!/^[A-Za-z]/.test(place) || place.length > 40) return null;
  if (/^(unq|umq|n\/a|na)$/i.test(place)) return null;
  if (/\b(ethanol|processor|feedstuffs|hides|report|futures|cme|nymex|biomass)\b/i.test(place)) return null;
  if (/^(cents\/lb|\$\/gal|\$\/cwt|\$\/ton)$/i.test(place)) return null;
  return { place, rest: m[2] ?? "" };
}

function firstCurrentQuote(rest: string): { lo: number; hi: number } | "unquoted" | null {
  const cleaned = rest.replace(/\u00a0/g, " ").replace(/[ \t]+/g, " ").trim();
  if (!cleaned) return null;
  const stop = cleaned.search(/\b(?!unq\b)(?!umq\b)(?!n\/a\b)(?!na\b)[A-Za-z]{2,}\b/i);
  const head = (stop >= 0 ? cleaned.slice(0, stop) : cleaned).trim();
  if (!head) return null;
  const tok = head.match(/^(unq|umq|n\/a|na|\d+\.\d+(?:\s*-\s*\d+\.\d+)?)\b/i);
  if (!tok) return /^[A-Za-z]/.test(head) ? "unquoted" : null;
  if (!/^\d/.test(tok[1])) return "unquoted";
  const parts = tok[1].split(/\s*-\s*/).map(Number);
  const lo = parts[0];
  const hi = parts[1] ?? parts[0];
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return null;
  return { lo: Math.min(lo, hi), hi: Math.max(lo, hi) };
}

function agEnergyInRange(unit: string, lo: number, hi: number): boolean {
  const ok = (n: number): boolean => {
    if (unit === "$/gal") return n >= 0.5 && n <= 10;
    if (unit === "cents/lb") return n >= 10 && n <= 200;
    if (unit === "$/cwt") return n >= 10 && n <= 200;
    if (unit === "$/ton") return n >= 5 && n <= 400;
    return false;
  };
  return ok(lo) && ok(hi);
}

/**
 * Official AMS_2805 / LSWAGENERGY weekly. Current-week cash column only.
 * unq / n/a / chart axes / Nearby Futures are not ticks.
 * Fail-closed unless Iowa ethanol and Illinois crude soybean oil both print.
 */
export function parseWeeklyAgEnergy(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseAgEnergyAsOf(text);
  if (!asOf || !/Ag Energy Round-Up/i.test(text)) return [];
  const out: AmsTick[] = [];
  let section: AgEnergySection | null = null;
  let pending: string | null = null;

  const pushQuote = (place: string, quote: { lo: number; hi: number }): void => {
    if (!section?.unit || !agEnergyInRange(section.unit, quote.lo, quote.hi)) return;
    const mid = (quote.lo + quote.hi) / 2;
    const placeToken = token(place);
    pushTick(out, report, sourceUrl, asOf, {
      id: ["grain", `ams_${report.slug}`, section.key, placeToken].join("."),
      group: "grain",
      commodity: section.commodity,
      label: `${section.commodity} ${place}`,
      market: `${report.title} — ${place}`,
      classGrade: `${section.commodity}, ${place}, current-week cash`,
      unit: section.unit,
      price: roundMoney(mid),
      lo: quote.lo,
      hi: quote.hi,
    });
  };

  for (const raw of text.split(/\r?\n/)) {
    const header = agEnergyHeader(raw);
    if (header === "stop") break;
    if (header) {
      section = header;
      pending = null;
      continue;
    }
    if (!section) continue;
    const loc = agEnergyPlace(raw);
    if (loc) {
      const quote = firstCurrentQuote(loc.rest);
      if (quote && quote !== "unquoted") pushQuote(loc.place, quote);
      pending = quote == null ? loc.place : null;
      continue;
    }
    if (!pending) continue;
    const quote = firstCurrentQuote(raw);
    if (quote == null) continue;
    if (quote !== "unquoted") pushQuote(pending, quote);
    pending = null;
  }

  const have = new Set(out.map((row) => row.id.replace(/^grain\.ams_[^.]+\./, "")));
  if (!AG_ENERGY_REQUIRED_IDS.every((id) => have.has(id))) return [];
  return dedupeTicks(out);
}

const PLANT_STATES =
  "Iowa East|Iowa West|South Dakota|Illinois|Indiana|Iowa|Kansas|Michigan|Minnesota|Missouri|Nebraska|Ohio|Wisconsin";
const QUOTE_CHANGE = String.raw`(?:UNCH|(?:UP|DN) \d+\.\d+)(?:-(?:UNCH|(?:UP|DN) \d+\.\d+))?`;
const PLANT_NUM = String.raw`\d+\.\d{2,4}`;
const WEEKLY_ETHANOL_ROW_RE = new RegExp(
  `^(${PLANT_STATES})\\s+(Trade|Ask|Bid)\\s+(${PLANT_NUM}(?:-${PLANT_NUM})?)\\s+(?:(${QUOTE_CHANGE})\\s+)?(${PLANT_NUM})(?:\\s+(${PLANT_NUM}))?\\s+((?:FOB|DLVD) - [A-Z0-9/]+)\\s+Current$`,
  "i",
);
const DAILY_CORN_BASIS = String.raw`-?\d+\.\d{2}[A-Z] to -?\d+\.\d{2}[A-Z]`;
const DAILY_CORN_BCHG = String.raw`(?:UNCH|(?:UP|DN) \d+(?:\.\d+)?)(?:-(?:UNCH|(?:UP|DN) \d+(?:\.\d+)?))?`;
const DAILY_CORN_ROW_RE = new RegExp(
  `^(${PLANT_STATES})\\s+Bid\\s+(${DAILY_CORN_BASIS})\\s+(${DAILY_CORN_BCHG})\\s+(\\d+\\.\\d{4}-\\d+\\.\\d{4})\\s+((?:UNCH|(?:UP|DN) \\d+\\.\\d{4})(?:-(?:UNCH|(?:UP|DN) \\d+\\.\\d{4}))?)\\s+(\\d+\\.\\d{4})(?:\\s+(\\d+\\.\\d{4}))?\\s+((?:FOB|DLVD) - [A-Z0-9/]+)\\s+Current$`,
  "i",
);

const ETHANOL_SECTIONS: readonly { re: RegExp; commodity: string; group: AmsGroup; unit: string }[] = [
  { re: /^Ethanol$/i, commodity: "Ethanol", group: "inputs", unit: "$/gal" },
  { re: /^Distillers Corn Oil Feed Grade$/i, commodity: "Distillers corn oil feed grade", group: "grain", unit: "cents/lb" },
  { re: /^Distillers Grain Dried 10%$/i, commodity: "Distillers grain dried 10%", group: "grain", unit: "$/ton" },
  { re: /^Distillers Grain Modified Wet 55-60%$/i, commodity: "Distillers grain modified wet 55-60%", group: "grain", unit: "$/ton" },
  { re: /^Distillers Grain Wet 65-70%$/i, commodity: "Distillers grain wet 65-70%", group: "grain", unit: "$/ton" },
];

function ethanolPriceOk(unit: string, price: number): boolean {
  if (unit === "$/gal") return price >= 0.5 && price <= 10;
  if (unit === "cents/lb") return price >= 5 && price <= 250;
  return price >= 10 && price <= 2000;
}

/**
 * AMS_3616 National Weekly Ethanol. Ethanol $/gal lands on inputs. Distillers
 * corn oil (cents/lb) and distillers grains ($/ton) land on grain. Ethanol
 * Plant rows only — the "Ethanol Plant" banner is not the Ethanol section.
 * Export Point and CBOT/NYMEX settlements stay off.
 */
export function parseWeeklyEthanolReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let section: (typeof ETHANOL_SECTIONS)[number] | null = null;
  let plant = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const next = ETHANOL_SECTIONS.find((s) => s.re.test(line));
    if (next) {
      section = next;
      plant = false;
      continue;
    }
    if (/^Ethanol Plant$/i.test(line)) {
      plant = true;
      continue;
    }
    if (/^Export Point$/i.test(line)) {
      plant = false;
      continue;
    }
    if (!section || !plant) continue;
    const row = line.match(WEEKLY_ETHANOL_ROW_RE);
    if (!row) continue;
    const state = row[1] ?? "";
    const sale = row[2] ?? "";
    const range = (row[3] ?? "").split("-").map(Number);
    const lo = range[0];
    const hi = range[1] ?? lo;
    const price = Number(row[5]);
    const freight = row[7] ?? "";
    if (!ethanolPriceOk(section.unit, price) || !Number.isFinite(lo) || !Number.isFinite(hi)) continue;
    const id = [
      section.group,
      `ams_${report.slug}`,
      token(report.region),
      token(section.commodity),
      token(state),
      token(sale),
      token(freight),
    ].join(".");
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: section.group,
      commodity: section.commodity,
      label: `${report.title} ${section.commodity} ${state} ${freight}`,
      market: `${report.title} — ${state}`,
      classGrade: `${section.commodity}, ${sale}, ${freight}, Current, ${section.unit}`,
      unit: section.unit,
      price: roundMoney(price),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
    });
  }
  return dedupeTicks(out);
}

/**
 * AMS_3617 National Daily Ethanol — US #2 Yellow Corn bulk bids at ethanol
 * plants, $/bu. Average is the tick. Basis stays in classGrade. Futures off.
 */
export function parseDailyEthanolCornReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let corn = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^US #2 Yellow Corn\b/i.test(line)) {
      corn = true;
      continue;
    }
    if (/^Future Settlements|^Explanatory Notes/i.test(line)) {
      corn = false;
      continue;
    }
    if (!corn) continue;
    const row = line.match(DAILY_CORN_ROW_RE);
    if (!row) continue;
    const state = row[1] ?? "";
    const basis = row[2] ?? "";
    const range = (row[4] ?? "").split("-").map(Number);
    const lo = range[0];
    const hi = range[1] ?? lo;
    const price = Number(row[6]);
    const freight = row[8] ?? "";
    if (!Number.isFinite(price) || price < 1 || price > 20 || !Number.isFinite(lo) || !Number.isFinite(hi)) continue;
    const id = [
      "grain",
      `ams_${report.slug}`,
      token(report.region),
      "us_2_yellow_corn",
      token(state),
      "bid",
      token(freight),
    ].join(".");
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "grain",
      commodity: "US #2 Yellow Corn",
      label: `${report.title} US #2 Yellow Corn ${state}`,
      market: `${report.title} — ${state}`,
      classGrade: `US #2 Yellow Corn, Bid, basis ${basis}, ${freight}, $/bu`,
      unit: "$/bu",
      price: roundMoney(price),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
    });
  }
  return dedupeTicks(out);
}

const NON_GMO_BASIS = String.raw`-?\d+\.\d{2}[A-Z](?: to -?\d+\.\d{2}[A-Z])?`;
const NON_GMO_CHG = String.raw`(?:No Comp|UNCH|(?:UP|DN) \d+(?:\.\d+)?)(?:-(?:UNCH|(?:UP|DN) \d+(?:\.\d+)?))?`;
const NON_GMO_ROW_RE = new RegExp(
  `^([A-Za-z]+(?: [A-Za-z]+)?)\\s+(Bid|Ask|Trade)\\s+(${NON_GMO_BASIS})\\s+(${NON_GMO_CHG})\\s+(\\d+\\.\\d{4}(?:-\\d+\\.\\d{4})?)\\s+(${NON_GMO_CHG})\\s+(\\d+\\.\\d{4})(?:\\s+(\\d+\\.\\d{4}))?\\s+((?:FOB|DLVD|CIF)-[A-Z0-9/]+)\\s+Current$`,
  "i",
);

/**
 * AMS_2920 Non-GMO/GE corn and soybean country-elevator bids. Price is the
 * printed Average in $/bu. Basis (¢/bu) stays in classGrade. CBOT settlements off.
 */
export function parseNonGmoGrainReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let commodity = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^Futures Settlements|^Explanatory Notes/i.test(line)) {
      commodity = "";
      continue;
    }
    const section = line.match(/^(US #\d.+?)(?:\s+\(Bulk\))?$/i);
    if (section && /corn|soybean/i.test(section[1] ?? "")) {
      commodity = (section[1] ?? "").replace(/\s+/g, " ").trim();
      continue;
    }
    if (!commodity) continue;
    const row = line.match(NON_GMO_ROW_RE);
    if (!row) continue;
    const place = row[1] ?? "";
    const sale = row[2] ?? "";
    const basis = row[3] ?? "";
    const range = (row[5] ?? "").split("-").map(Number);
    const lo = range[0];
    const hi = range[1] ?? lo;
    const price = Number(row[7]);
    const freight = row[9] ?? "";
    if (!Number.isFinite(price) || price < 1 || price > 40 || !Number.isFinite(lo) || !Number.isFinite(hi)) continue;
    const id = [
      "grain",
      `ams_${report.slug}`,
      token(report.region),
      token(commodity),
      token(place),
      token(sale),
      token(freight),
    ].join(".");
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "grain",
      commodity,
      label: `${report.title} ${commodity} ${place}`,
      market: `${report.title} — ${place}`,
      classGrade: `${commodity}, ${sale}, basis ${basis}, ${freight}, $/bu`,
      unit: "$/bu",
      price: roundMoney(price),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
    });
  }
  return dedupeTicks(out);
}

const EGG_PRODUCT_ROW_RE =
  /^([A-Za-z][A-Za-z ]+?)\s+([\d,]{3,})\s+(\d+\.\d{2})\s*-\s*(\d+\.\d{2})\s+(\d+\.\d{2})\b/;

/**
 * AMS_2842 Weekly National Egg Products. Current-week weighted averages on the
 * dairy table next to AMS_2843 shell eggs. Cents/lb stays cents/lb. Dried
 * dollars/lb stay $/lb. "Too few" and last-reported reprints are not ticks.
 */
export function parseWeeklyEggProducts(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let form = "";
  let housing = "";
  let unit = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const banner = line.match(/^National (Liquid|Frozen|Dried) Eggs - (Caged|Cage-Free)\b/i);
    if (banner) {
      form = (banner[1] ?? "").toLowerCase();
      housing = /cage-free/i.test(banner[2] ?? "") ? "cage_free" : "caged";
      unit = "";
      continue;
    }
    if (/cents per pound/i.test(line)) {
      unit = "cents/lb";
      continue;
    }
    if (/dollars per pound/i.test(line)) {
      unit = "$/lb";
      continue;
    }
    if (!form || !housing || !unit) continue;
    const row = line.match(EGG_PRODUCT_ROW_RE);
    if (!row) continue;
    const klass = (row[1] ?? "").trim();
    const volume = Number((row[2] ?? "").replace(/,/g, ""));
    const lo = Number(row[3]);
    const hi = Number(row[4]);
    const price = Number(row[5]);
    const cap = unit === "cents/lb" ? 400 : 40;
    const floor = unit === "cents/lb" ? 1 : 0.2;
    if (!Number.isFinite(price) || price < floor || price > cap || !Number.isFinite(lo) || !Number.isFinite(hi)) continue;
    if (!Number.isFinite(volume) || volume < 1) continue;
    const id = ["dairy", `ams_${report.slug}`, form, housing, token(klass)].join(".");
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "dairy",
      commodity: `${form} eggs`,
      label: `${report.title} ${housing.replace("_", "-")} ${klass}`,
      market: `${report.title} — ${form} ${housing.replace("_", " ")}`,
      classGrade: `${klass}, ${housing.replace("_", " ")}, ${volume.toLocaleString("en-US")} current-week volume, ${unit}`,
      unit,
      price: roundMoney(price),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
    });
  }
  return dedupeTicks(out);
}

function riceStateAt(start: number): "arkansas" | "california" | "louisiana" | "texas" | null {
  if (start >= 120) return null;
  if (start < 70) return "arkansas";
  if (start < 90) return "california";
  if (start < 105) return "louisiana";
  return "texas";
}

/**
 * AMS_1655 Weekly National Rice Summary. Current-week milled rice is $/cwt.
 * Bran and hulls are $/short ton. Year-ago columns and CME rough rice stay off.
 */
export function parseWeeklyRiceSummary(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const out: AmsTick[] = [];
  let section: "milled" | "byproduct" | "" = "";
  const priceRe = /\d+\.\d{2}(?:\s*-\s*\d+\.\d{2})?/g;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\f/g, "");
    const trimmed = line.replace(/\s+/g, " ").trim();
    if (!trimmed) continue;
    if (/^Milled Rice\b/i.test(trimmed)) {
      section = "milled";
      continue;
    }
    if (/^Rice By-Products\b/i.test(trimmed)) {
      section = "byproduct";
      continue;
    }
    if (!section) continue;
    if (/^(Explanatory|Source:|CME |Additional|Special Note|In the |Values quoted|\*\*)/i.test(trimmed)) continue;
    const hits = [...line.matchAll(priceRe)].filter((m) => (m.index ?? 999) < 120);
    if (hits.length === 0) continue;
    const label = line
      .slice(0, hits[0].index ?? 0)
      .replace(/[^\x00-\x7F]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!label || /rice/i.test(label)) continue;
    const unit = section === "milled" ? "$/cwt" : "$/ton";
    const seen = new Set<string>();
    for (const hit of hits) {
      const state = riceStateAt(hit.index ?? 0);
      if (!state || seen.has(state)) continue;
      seen.add(state);
      const parts = hit[0].split(/\s*-\s*/).map(Number);
      const lo = parts[0];
      const hi = parts[1] ?? lo;
      if (!Number.isFinite(lo) || !Number.isFinite(hi)) continue;
      const price = (lo + hi) / 2;
      if (section === "milled" && (price < 5 || price > 80)) continue;
      if (section === "byproduct" && (price < 1 || price > 400)) continue;
      const id = ["grain", `ams_${report.slug}`, section, token(label), state].join(".");
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group: "grain",
        commodity: label,
        label: `${report.title} ${label} ${state}`,
        market: `${report.title} — ${state}`,
        classGrade: `${label}, ${state}, current week, ${unit}`,
        unit,
        price: roundMoney(price),
        lo: roundMoney(lo),
        hi: roundMoney(hi),
      });
    }
  }
  return dedupeTicks(out);
}

/**
 * LPGMN "Livestock Weighted Average Report" summaries. Public domain (17 USC 105).
 * Every priced line, including Age/Stage rows and $/head replacement stock.
 * Scoped so Billings (AMS_1772) and the cattle-auction parsers keep their own
 * rules. Row group follows the section: a mixed barn keeps cattle and
 * sheep/goat lines. Single-species sheets stay on the same ids.
 */
const LPGMN_WAVG_SLUGS = new Set(["1928", "1833", "2014", "3918", "1872"]);
const LPGMN_SECTION_RE = /^[A-Z][A-Z /&]+$/;
const LPGMN_CLASS_RE = /^(.+?) \((Per (?:Cwt|Unit|Head|Family)[^)]*)\)$/;
const LPGMN_AGE_RE = /^(<\d+|>\d+|\d+-\d+)\b/;
const LPGMN_STAGE_RE = /^(T\d(?:-\d)?|O|E|B|FALL|WIN|SPR|SUM)\b/;
const LPGMN_ROW_RE = /^(\d+)\s+(\d+(?:-\d+)?)\s+(\d+)\s+([\d.]+(?:-[\d.]+)?)\s+([\d.]+)(?:\s+(.*))?$/;

function lpgmnBase(klass: string): { tok: string; commodity: string } {
  switch (klass) {
    case "STEERS":
      return { tok: "steer", commodity: "steers" };
    case "HEIFERS":
      return { tok: "heifer", commodity: "heifers" };
    case "BULLS":
      return { tok: "bull", commodity: "bulls" };
    case "COWS":
      return { tok: "cow", commodity: "cows" };
    case "LAMBS":
      return { tok: "lamb", commodity: "lambs" };
    case "HAIR LAMBS":
      return { tok: "hair-lamb", commodity: "hair lambs" };
    case "HAIR BREEDS":
      return { tok: "hair-breed", commodity: "hair breeds" };
    case "WOOLED & SHORN":
      return { tok: "wooled", commodity: "wooled lambs" };
    case "EWES":
      return { tok: "ewe", commodity: "ewes" };
    case "HAIR EWES":
      return { tok: "hair-ewe", commodity: "hair ewes" };
    case "RAMS":
      return { tok: "ram", commodity: "rams" };
    case "HAIR RAMS":
      return { tok: "hair-ram", commodity: "hair rams" };
    case "KIDS":
      return { tok: "kid", commodity: "kids" };
    case "WETHER KIDS":
      return { tok: "wether-kid", commodity: "wether kids" };
    case "NANNIES/DOES":
      return { tok: "nanny", commodity: "nannies" };
    case "BUCKS/BILLIES":
      return { tok: "buck", commodity: "bucks" };
    case "WETHERS":
      return { tok: "wether", commodity: "wethers" };
    default:
      return { tok: token(klass), commodity: klass.toLowerCase() };
  }
}

function lpgmnKind(section: string, klass: string): { tok: string; commodity: string } {
  const named: Record<string, { tok: string; commodity: string }> = {
    "BRED COWS": { tok: "bred-cow", commodity: "Bred cows" },
    "COW-CALF PAIRS": { tok: "cow-calf-pair", commodity: "Cow-calf pairs" },
    "STOCK COWS": { tok: "stock-cow", commodity: "Stock cows" },
    "OPEN HEIFERS": { tok: "open-heifer", commodity: "Open heifers" },
  };
  if (named[klass]) return named[klass];
  const role = /replacement/i.test(section) ? "replacement" : /feeder/i.test(section) ? "feeder" : "slaughter";
  const base = lpgmnBase(klass);
  const roleWord = role === "feeder" ? "Feeder" : role === "replacement" ? "Replacement" : "Slaughter";
  return { tok: `${role}-${base.tok}`, commodity: `${roleWord} ${base.commodity}` };
}

function lpgmnGradeTok(grade: string): string {
  const g = grade.trim().toLowerCase();
  const calf = g.match(/w\/\s*(<\s*150|150-300|>\s*300)\s*lbs calf/);
  let calfTok = "";
  if (calf) {
    const raw = calf[1].replace(/\s+/g, "");
    calfTok = raw.startsWith("<") ? "_calf_under_150" : raw.startsWith(">") ? "_calf_over_300" : "_calf_150_300";
  }
  const base = g.replace(/\s*w\/.*$/, "").trim();
  let tok = "";
  if (/breaker/.test(base)) tok = "breaker";
  else if (/boner/.test(base)) tok = "boner";
  else if (/lean/.test(base)) tok = "lean";
  else if (/choice and prime 1-3/.test(base)) tok = "cp13";
  else if (/choice and prime 1-2/.test(base)) tok = "cp12";
  else if (/choice and prime 1\b/.test(base)) tok = "cp1";
  else if (/choice and prime 2-3/.test(base)) tok = "cp23";
  else if (/choice 1-3/.test(base)) tok = "c13";
  else if (/small and medium 1-2/.test(base)) tok = "sm12";
  else if (/medium and large 1-2/.test(base)) tok = "ml12";
  else if (/medium and large 2-3/.test(base)) tok = "ml23";
  else if (/medium and large 3/.test(base)) tok = "ml3";
  else if (/medium and large 2/.test(base)) tok = "ml2";
  else if (/medium and large 1/.test(base)) tok = "ml1";
  else if (/small 2-3/.test(base)) tok = "s23";
  else if (/small 1-2/.test(base)) tok = "s12";
  else if (/selection 1-2/.test(base)) tok = "sel12";
  else if (/selection 1-3/.test(base)) tok = "sel13";
  else if (/selection 1/.test(base)) tok = "sel1";
  else if (/selection 2/.test(base)) tok = "sel2";
  else if (/selection 3/.test(base)) tok = "sel3";
  else if (/utility and good 1-3/.test(base)) tok = "ug13";
  else if (/utility and good 2/.test(base)) tok = "ug2";
  else if (/cull and utility 1-2/.test(base)) tok = "cu12";
  else if (/good 2-3/.test(base)) tok = "good23";
  else if (/good 1-2/.test(base)) tok = "good12";
  else if (/^1-2$/.test(base)) tok = "12";
  else if (/^1$/.test(base)) tok = "1";
  else tok = token(base);
  return `${tok}${calfTok}`;
}

function lpgmnAgeTok(age: string): string {
  return token(age.replace(/^</, "under ").replace(/^>/, "over "));
}

function lpgmnBounds(group: AmsGroup, perHead: boolean, avg: number, wt: number): boolean {
  if (!Number.isFinite(avg) || !Number.isFinite(wt)) return false;
  if (group === "sheep") {
    if (wt < 10 || wt > 450) return false;
    return perHead ? avg >= 40 && avg <= 5000 : avg >= 20 && avg <= 900;
  }
  if (wt < 150 || wt > 2500) return false;
  return perHead ? avg >= 200 && avg <= 8000 : avg >= 20 && avg <= 900;
}

/** Cattle sections stay cattle. Sheep and goat sections stay sheep. Anything else keeps the report group. */
function lpgmnRowGroup(section: string, fallback: AmsGroup): AmsGroup {
  if (/sheep|lamb|goat/i.test(section)) return "sheep";
  if (/cattle/i.test(section)) return "cattle";
  return fallback;
}

/** Priced rows from an LPGMN livestock weighted-average PDF. Receipts that are not priced stay off. */
export function parseLpgmnWeightedAverage(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS ${report.title} Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  let section = "";
  let klass = "";
  let grade = "";
  let perHead = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (LPGMN_SECTION_RE.test(line) && line.length < 40 && line !== "LIVESTOCK SUMMARY") {
      section = line;
      klass = "";
      grade = "";
      perHead = false;
      continue;
    }
    const hdr = line.match(LPGMN_CLASS_RE);
    if (hdr) {
      const full = hdr[1].replace(/\s+/g, " ").trim();
      const dash = full.indexOf(" - ");
      klass = dash >= 0 ? full.slice(0, dash) : full;
      grade = dash >= 0 ? full.slice(dash + 3) : full;
      perHead = /unit|head|family/i.test(hdr[2]);
      continue;
    }
    if (!section || !klass) continue;
    let body = line;
    let age: string | null = null;
    let stage: string | null = null;
    const ageHit = body.match(LPGMN_AGE_RE);
    if (ageHit) {
      let rest = body.slice(ageHit[0].length).trim();
      const stageHit = rest.match(LPGMN_STAGE_RE);
      if (stageHit) rest = rest.slice(stageHit[0].length).trim();
      if (LPGMN_ROW_RE.test(rest)) {
        age = ageHit[1];
        stage = stageHit ? stageHit[1] : null;
        body = rest;
      }
    }
    const row = body.match(LPGMN_ROW_RE);
    if (!row) continue;
    const head = Number(row[1]);
    const wt = Number(row[3]);
    const prices = row[4].split("-").map(Number);
    const lo = prices[0];
    const hi = prices[prices.length - 1];
    const avg = Number(row[5]);
    const note = (row[6] ?? "").replace(/\s+/g, " ").trim();
    if (!Number.isFinite(head) || head < 1) continue;
    const rowGroup = lpgmnRowGroup(section, report.group);
    if (!lpgmnBounds(rowGroup, perHead, avg, wt)) continue;
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) continue;
    const kind = lpgmnKind(section, klass);
    const gradeTok = lpgmnGradeTok(grade);
    const id = [
      rowGroup,
      `ams_${report.slug}`,
      token(report.region),
      kind.tok,
      gradeTok,
      ...(perHead ? ["head"] : []),
      ...(age ? [lpgmnAgeTok(age)] : []),
      ...(stage ? [token(stage)] : []),
      `${wt}lb`,
      ...(note ? [token(note)] : []),
    ].join(".");
    const bits = [
      `USDA ${grade}`,
      `${wt} lb`,
      `${head} head`,
      ...(age ? [`age ${age}`] : []),
      ...(stage ? [`stage ${stage}`] : []),
      ...(note ? [note] : []),
    ];
    out.push({
      id,
      group: rowGroup,
      commodity: kind.commodity,
      label: `${report.title} ${klass} ${grade} ${wt} lb`,
      market: report.title,
      classGrade: bits.join(", "),
      unit: perHead ? "$/head" : "$/cwt",
      price: roundMoney(avg),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: id,
    });
  }
  return dedupeTicks(assignUniqueIds(out));
}

const DROP_NUM = String.raw`-?[\d,]+\.\d+`;
const DROP_ROW_RE = new RegExp(
  `^(?<item>\\S.*?)\\s{2,}(?<y>${DROP_NUM})\\s+(?<p>${DROP_NUM})\\s+(?<c>UNCH|${DROP_NUM})\\s+(?<v>${DROP_NUM})\\s*$`,
);
const VARIETY_NUM = String.raw`[\d,]+\.\d+`;
const VARIETY_RIGHT_RE = new RegExp(
  String.raw`\s+(?<loads>${VARIETY_NUM})\s+(?<rng>${VARIETY_NUM}(?:\s*-\s*${VARIETY_NUM})?)\s+(?<avg>${VARIETY_NUM})\s*$`,
);
const VARIETY_CLASSES = new Set([
  "Cows",
  "Barrows & Gilts",
  "Steers",
  "Heifers",
  "Bulls",
  "Native Cows",
  "Branded Cows",
  "Steers/Heifers",
]);

function hyphenSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function dropNumber(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

function mmddyy(raw: string): string {
  const [mm, dd, yy] = raw.split("-");
  return `20${yy}-${mm}-${dd}`;
}

function stripFootnotes(item: string): string {
  return item.replace(/[\u00b9\u00b2\u00b3]/g, "").trim();
}

/**
 * AMS_2829 / AMS_2834 / AMS_2835 by-product drop value (pdftotext -layout).
 * Item price is the weighted average. Totals and dressed basis are their own rows.
 * Page-break repeats of the same id are dropped. A layout with no section rows
 * returns [] so collect fails closed instead of emitting a junk price.
 */
export function parseDropValueReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const period = text.match(/Report for (\d\d-\d\d-\d\d)(?: thru (\d\d-\d\d-\d\d))?\s*-\s*(\w+)/);
  if (!period) return [];
  const asOf = mmddyy(period[2] || period[1]);
  const out: AmsTick[] = [];
  const seen = new Set<string>();
  let section = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\f/g, "");
    const sec = line.match(/By-Product Values \(\$\/CWT\) - (\w+)/);
    if (sec) {
      section = sec[1].toLowerCase();
      continue;
    }
    if (!section) continue;
    const trimmed = line.trim();
    const totals = trimmed.match(new RegExp(`^Totals:\\s+(${DROP_NUM})\\s+(${DROP_NUM})$`));
    if (totals) {
      const id = `byproduct.ams_${report.slug}.${section}.total`;
      if (seen.has(id)) continue;
      seen.add(id);
      const commodity = `${section.charAt(0).toUpperCase()}${section.slice(1)} by-product drop value`;
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group: "byproduct",
        commodity,
        label: `${report.title} ${commodity}`,
        market: report.title,
        classGrade: "hide+offal, live basis",
        unit: "$/cwt live",
        price: dropNumber(totals[2]),
        yieldLb: dropNumber(totals[1]),
      });
      continue;
    }
    const dressed = trimmed.match(new RegExp(`^Dressed Equivalent Basis \\(([\\d.]+)%\\):\\s+(${DROP_NUM})$`));
    if (dressed) {
      const id = `byproduct.ams_${report.slug}.${section}.dressed`;
      if (seen.has(id)) continue;
      seen.add(id);
      const commodity = `${section.charAt(0).toUpperCase()}${section.slice(1)} by-product drop value`;
      pushTick(out, report, sourceUrl, asOf, {
        id,
        group: "byproduct",
        commodity,
        label: `${report.title} ${commodity} dressed`,
        market: report.title,
        classGrade: `dressed equiv ${dressed[1]}%`,
        unit: "$/cwt dressed",
        price: dropNumber(dressed[2]),
      });
      continue;
    }
    const row = trimmed.match(DROP_ROW_RE);
    if (!row?.groups || row.groups.item.startsWith("Item")) continue;
    const item = stripFootnotes(row.groups.item);
    const id = `byproduct.ams_${report.slug}.${section}.${hyphenSlug(item)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const change = row.groups.c === "UNCH" ? undefined : dropNumber(row.groups.c);
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "byproduct",
      commodity: item,
      label: `${report.title} ${section} ${item}`,
      market: report.title,
      classGrade: `${section} by-product`,
      unit: "$/cwt (item)",
      price: dropNumber(row.groups.p),
      yieldLb: dropNumber(row.groups.y),
      ...(change === undefined ? {} : { change }),
      valuePerCwtLive: dropNumber(row.groups.v),
    });
  }
  return out;
}

/**
 * AMS_2838 variety meats, and AMS_3641 hides when hides=true.
 * Continuation lines (leading space) inherit the previous item. "No trade"
 * lines never match the loads/range/avg tail, so they are not ticks.
 * Duplicate ids throw — a layout collision must not emit two prices for one series.
 */
export function parseVarietyMeatReport(
  text: string,
  report: AmsReport,
  sourceUrl: string,
  hides = false,
): AmsTick[] {
  const period = text.match(/Report for (\d\d-\d\d-\d\d) thru (\d\d-\d\d-\d\d)\s*-\s*(\w+)/);
  if (!period) return [];
  const asOf = mmddyy(period[2]);
  const out: AmsTick[] = [];
  const seen = new Set<string>();
  let section: string | null = null;
  let unit = "";
  let klass: string | null = null;
  let item: string | null = null;
  for (const raw0 of text.split(/\r?\n/)) {
    const raw = raw0.replace(/\f/g, "");
    const line = raw.replace(/\s+$/g, "");
    const trimmed = line.trim();
    const sec =
      line.match(/(BEEF|PORK) Variety Meats \((.*?) - \$ Per CWT\)/) ||
      line.match(/HIDES - (.*?) \(\$ Per Hide\)/);
    if (sec) {
      if (hides) {
        section = "hides";
        unit = "$/hide";
      } else if (sec[1] === "BEEF" || sec[1] === "PORK") {
        section = sec[1].toLowerCase();
        unit = "$/cwt";
      } else {
        section = null;
        unit = "";
      }
      klass = null;
      item = null;
      continue;
    }
    if (VARIETY_CLASSES.has(trimmed)) {
      klass = trimmed;
      item = null;
      continue;
    }
    if (!section || /^(Item|Hide Description|Explanatory|Source:)/.test(trimmed)) continue;
    let body = line;
    let freight: string | undefined;
    if (hides) {
      const fm = body.match(/\s+(F\.O\.B\.|Delivered|Del\.?)\s*$/);
      if (fm && fm.index != null) {
        freight = fm[1];
        body = body.slice(0, fm.index);
      }
    }
    const right = body.match(VARIETY_RIGHT_RE);
    if (!right?.groups || right.index == null) continue;
    let left = body.slice(0, right.index);
    const exportLot = /\bExport\b/.test(left);
    left = left.replace(/\bExport\b/g, "");
    const parts = left
      .trim()
      .split(/\s{2,}/)
      .map((part) => part.trim())
      .filter(Boolean);
    let desc: string;
    if (!raw.startsWith(" ") && !raw.startsWith("\t") && parts.length > 0) {
      item = parts[0];
      desc = parts.slice(1).join(" ");
    } else {
      desc = parts.join(" ");
    }
    if (!item) continue;
    const market = exportLot ? "export" : "domestic";
    const descSlug = hyphenSlug(desc) || "std";
    const id = [
      "byproduct",
      `ams_${report.slug}`,
      section,
      hyphenSlug(klass || "na"),
      hyphenSlug(item),
      descSlug,
      market,
    ].join(".");
    if (seen.has(id)) throw new Error(`duplicate by-product id ${id}`);
    seen.add(id);
    const rng = right.groups.rng.split(/\s*-\s*/).map((part) => dropNumber(part));
    const commodity = hides ? `Hide ${item}` : `${section.charAt(0).toUpperCase()}${section.slice(1)} ${item}`;
    pushTick(out, report, sourceUrl, asOf, {
      id,
      group: "byproduct",
      commodity,
      label: `${report.title} ${commodity}`,
      market: report.title,
      classGrade: [klass, desc, market, freight].filter(Boolean).join("; "),
      unit,
      price: dropNumber(right.groups.avg),
      lo: rng[0],
      hi: rng[rng.length - 1],
      loads: dropNumber(right.groups.loads),
      ...(freight ? { note: freight } : {}),
    });
  }
  return out;
}

export const MDA_STOCKER_URL = "https://agmarketnews.mo.gov/missouri-stocker-formula";
export const MDA_SLAUGHTER_URL = "https://agmarketnews.mo.gov/missouri-weekly-direct-slaughter-report";

function mdaText(html: string): string {
  const main = html.match(/<main[\s\S]*?<\/main>/i);
  let text = main ? main[0] : html;
  text = text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<br\s*\/?>|<\/p>|<\/div>|<\/li>/gi, "\n");
  text = text
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&rsquo;|&#8217;/g, "\u2019");
  return text.replace(/[ \t]+/g, " ").replace(/\u00a0/g, " ");
}

function mdaDate(raw: string): string | null {
  const cleaned = raw.replace(/\bSept\b/g, "Sep").replace(/\./g, "").replace(/\s+/g, " ").trim();
  const named = cleaned.match(/^(?:[A-Za-z]+,?\s+)?([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (!named) return null;
  const mon = MONTHS[named[1].toLowerCase()];
  if (!mon) return null;
  return `${named[3]}-${mon}-${named[2].padStart(2, "0")}`;
}

function mdaNumber(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

function mdaChange(raw: string): number | null {
  const text = raw.trim();
  if (text.startsWith("unch")) return 0;
  const hit = text.match(/^([\d.]+)\s+(higher|lower)/);
  if (!hit) return null;
  const magnitude = mdaNumber(hit[1]);
  return hit[2] === "higher" ? magnitude : -magnitude;
}

function mdaSource(kind: string): string {
  return `Missouri Dept of Agriculture Market News — ${kind}. ${MO_DATA_POLICY_DISCLAIMER}`;
}

/**
 * MDA Missouri Stocker Formula. Throws on format drift. Does not emit a row
 * when the rolling-value sentence is missing or the steer/heifer change clause moved.
 */
export function parseMdaStocker(html: string): AmsTick[] {
  const text = mdaText(html);
  const dated = text.match(/((?:Mon|Tues|Wednes|Thurs|Fri)day,?\s+[A-Z][a-z]+\.?\s+\d{1,2},\s+\d{4})/);
  const asOf = dated ? mdaDate(dated[1]) : null;
  const num = String.raw`([\d,]+(?:\.\d+)?)`;
  const sentence = text.match(
    new RegExp(
      `consists of ${num}\\s*\\(${num}\\)\\s*head with a weighted average weight of ${num}\\s*\\(${num}\\)\\s*lbs\\.? and a price value of ${num}\\s*\\(${num}\\)\\s*,?\\s*([\\s\\S]*?)\\.\\s`,
    ),
  );
  if (!sentence || !asOf) throw new Error("stocker: layout miss");
  const change = sentence[7].match(
    /^((?:[\d.]+ (?:higher|lower))|unchanged)\s*\(((?:[\d.]+ (?:higher|lower))|unchanged)\)/,
  );
  if (!change) throw new Error("stocker: layout miss");
  const source = mdaSource("Missouri Stocker Formula");
  const out: AmsTick[] = [];
  for (const [offset, cls, commodity] of [
    [0, "steer", "Feeder Steers"],
    [1, "heifer", "Feeder Heifers"],
  ] as const) {
    const head = mdaNumber(sentence[1 + offset]);
    const avgWt = mdaNumber(sentence[3 + offset]);
    const price = mdaNumber(sentence[5 + offset]);
    const chg = mdaChange(change[1 + offset]);
    if (!Number.isFinite(head) || !Number.isFinite(avgWt) || !Number.isFinite(price) || chg == null) {
      throw new Error("stocker: layout miss");
    }
    const id = `cattle.mda_mo.stocker_formula.${cls}.400-649lb`;
    out.push({
      id,
      group: "cattle",
      commodity,
      label: `Missouri Stocker Formula ${commodity}`,
      market: "Missouri Stocker Formula (MDA, rolling 7-day wtd)",
      classGrade: `M&L 1 and 1-2, 400-649 lb, ${head} head, wtd avg ${sentence[3 + offset]} lb, ${change[1 + offset]}`,
      unit: "$/cwt",
      price,
      asOf,
      source,
      sourceUrl: MDA_STOCKER_URL,
      reportDate: asOf,
      series: id,
      head,
      avgWt,
      change: chg,
    });
  }
  return out;
}

/**
 * MDA Weekly Direct Slaughter. "No Sales" / untested lines are skipped.
 * A labeled sale line that is not a no-sale and does not match loads+price throws.
 */
export function parseMdaSlaughter(html: string): AmsTick[] {
  const text = mdaText(html);
  const dated = text.match(/Jefferson City, MO\s+([A-Z][a-z]+\.?\s+\d{1,2},\s+\d{4})/);
  const asOf = dated ? mdaDate(dated[1]) : null;
  const receipts = text.match(/Week:\s*([\d,]+(?:\.\d+)?)\s*Last Week:\s*([\d,]+(?:\.\d+)?)\s*Last Year:\s*([\d,]+(?:\.\d+)?)/);
  if (!asOf || !receipts) throw new Error("slaughter: layout miss");
  const receiptN = Math.round(mdaNumber(receipts[1]));
  const source = mdaSource("Weekly Direct Slaughter");
  const out: AmsTick[] = [];
  const labels: readonly [string, string][] = [
    ["Live Sales", "live"],
    ["Steers and Heifers \\(80 percent Choice\\)", "dressed_flat"],
    ["Grid Dressed Sales", "dressed_grid"],
  ];
  let sawLabel = false;
  for (const [label, key] of labels) {
    const hit = text.match(new RegExp(`${label}[^\\n]*`));
    if (!hit) continue;
    sawLabel = true;
    const line = hit[0];
    if (/No Sales|not tested|inactive/i.test(line)) continue;
    const price = line.match(
      /(\d+)\s+loads?\s+(.*?)\s(?:at\s+)?([\d,]+(?:\.\d+)?)(?:\s*-\s*([\d,]+(?:\.\d+)?))?\s*\.?\s*$/,
    );
    if (!price) throw new Error("slaughter: layout miss");
    const lo = mdaNumber(price[3]);
    const hi = price[4] ? mdaNumber(price[4]) : lo;
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) throw new Error("slaughter: layout miss");
    const id = `cattle.mda_mo.direct_slaughter.${key}`;
    const loads = Number(price[1]);
    out.push({
      id,
      group: "cattle",
      commodity: "Slaughter Steers & Heifers",
      label: `Missouri Weekly Direct Slaughter ${key.replace(/_/g, " ")}`,
      market: "Missouri Weekly Direct Slaughter Cattle (MDA)",
      classGrade: `${key.replace(/_/g, " ")}, ${loads} loads, ${price[2].trim()}, receipts ${receiptN}`,
      unit: "$/cwt",
      price: Math.round(((lo + hi) / 2) * 100) / 100,
      lo,
      hi,
      asOf,
      source,
      sourceUrl: MDA_SLAUGHTER_URL,
      reportDate: asOf,
      series: id,
      loads,
      receipts: receiptN,
    });
  }
  if (!sawLabel) throw new Error("slaughter: layout miss");
  return out;
}

/** User-visible tick fields. Free search must not see sourceUrl or the paid price. */
export const FREE_TICK_SEARCH_FIELDS = [
  "id",
  "group",
  "commodity",
  "label",
  "market",
  "classGrade",
  "unit",
  "asOf",
  "source",
] as const;

export function freeTickSearchHaystack(row: AmsTick): string {
  return FREE_TICK_SEARCH_FIELDS.map((key) => String(row[key] ?? ""))
    .join("\n")
    .toLowerCase();
}

export function freeTickSearchMatches(row: AmsTick, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return false;
  return freeTickSearchHaystack(row).includes(needle);
}

export type PublicTicksSource = {
  name: string;
  group: AmsGroup;
  tickCount: number;
  latestAsOf: string;
};

/** Free catalog counts from rows. Names and dates only — no price, no sourceUrl. */
export function publicTicksCatalog(rows: readonly AmsTick[]): {
  tickCount: number;
  sourceCount: number;
  sources: PublicTicksSource[];
} {
  const byName = new Map<string, PublicTicksSource>();
  for (const row of rows) {
    const prev = byName.get(row.source);
    if (!prev) {
      byName.set(row.source, { name: row.source, group: row.group, tickCount: 1, latestAsOf: row.asOf });
      continue;
    }
    prev.tickCount += 1;
    if (row.asOf > prev.latestAsOf) prev.latestAsOf = row.asOf;
  }
  const sources = [...byName.values()];
  return { tickCount: rows.length, sourceCount: sources.length, sources };
}

function finishSnapshot(snap: Omit<AmsSnapshot, "tickCount" | "sourceCount">): AmsSnapshot {
  const catalog = publicTicksCatalog(snap.rows);
  return { ...snap, tickCount: catalog.tickCount, sourceCount: catalog.sourceCount };
}

const FI_SPECIES = [
  { key: "cattle", commodity: "Cattle", label: "US cattle" },
  { key: "calves", commodity: "Calves", label: "US calves" },
  { key: "hogs", commodity: "Hogs", label: "US hogs" },
  { key: "sheep", commodity: "Sheep", label: "US sheep" },
  { key: "goats", commodity: "Goats", label: "US goats" },
  { key: "bison", commodity: "Bison", label: "US bison" },
] as const;

const FI_CATTLE_DAY = [
  { key: "steers", kind: "head", commodity: "Cattle", label: "US cattle steers" },
  { key: "heifers", kind: "head", commodity: "Cattle", label: "US cattle heifers" },
  { key: "steer_heifer_pct", kind: "pct", commodity: "Cattle", label: "US cattle steers and heifers share" },
  { key: "dairy_cows", kind: "head", commodity: "Cattle", label: "US dairy cows" },
  { key: "other_cows", kind: "head", commodity: "Cattle", label: "US other cows" },
  { key: "dairy_other_pct", kind: "pct", commodity: "Cattle", label: "US dairy and other cow share" },
] as const;

const FI_MEAT_COLUMNS: Record<string, readonly { key: string; label: string }[]> = {
  beef: [
    { key: "cattle", label: "Cattle" },
    { key: "steers", label: "Steers" },
    { key: "heifers", label: "Heifers" },
    { key: "cows", label: "Cows" },
    { key: "bulls", label: "Bulls" },
  ],
  veal: [{ key: "calves", label: "Calves" }],
  pork: [
    { key: "hogs", label: "Hogs" },
    { key: "barrows_gilts", label: "Barrows/Gilts" },
    { key: "sows", label: "Sows" },
    { key: "boars", label: "Boars" },
  ],
  lamb: [
    { key: "sheep", label: "Sheep" },
    { key: "mature_sheep", label: "Mature Sheep" },
    { key: "lambs_yearlings", label: "Lambs/Yearlings" },
  ],
};

const FI_REGION_COLUMNS: Record<string, readonly { key: string; label: string }[]> = {
  cattle: [
    { key: "total", label: "Total" },
    { key: "steers", label: "Steers" },
    { key: "heifers", label: "Heifers" },
    { key: "dairy_cows", label: "Dairy Cows" },
    { key: "other_cows", label: "Other Cows" },
    { key: "bulls", label: "Bulls" },
  ],
  calves: [{ key: "total", label: "Total" }],
  hogs: [
    { key: "total", label: "Total" },
    { key: "barrows_gilts", label: "Barrows/Gilts" },
    { key: "sows", label: "Sows" },
    { key: "boars", label: "Boars" },
  ],
  sheep: [
    { key: "total", label: "Total" },
    { key: "mature_sheep", label: "Mature Sheep" },
    { key: "lambs_yearlings", label: "Lambs/Yearlings" },
  ],
};

const FI_REGION_STATES: Record<string, string> = {
  "1": "CT, ME, NH, VT, MA, RI",
  "2": "NY, NJ",
  "3": "DE, MD, PA, WV, VA",
  "4": "AL, FL, GA, KY, MS, NC, SC, TN",
  "5": "IL, IN, MI, MN, OH, WI",
  "6": "AR, LA, NM, OK, TX",
  "7": "IA, KS, MO, NE",
  "8": "CO, MT, ND, SD, UT, WY",
  "9": "AZ, CA, HI, NV",
  "10": "AK, ID, OR, WA",
  us: "United States",
};

const FI_CLASS_ROW =
  /^(Steers|Heifers|Dairy Cows|Other Cows|Bulls|Calves\/Veal|Barrows & Gilts|Sows|Boars|Mature Sheep|Lambs & Yearlings|Total)\s{2,}([\d,]+)(?:\s{2,}(\d+(?:\.\d+)?)%)?\s*$/;

const FI_CLASS_KEY: Record<string, string> = {
  Steers: "steers",
  Heifers: "heifers",
  "Dairy Cows": "dairy_cows",
  "Other Cows": "other_cows",
  Bulls: "bulls",
  "Calves/Veal": "calves",
  "Barrows & Gilts": "barrows_gilts",
  Sows: "sows",
  Boars: "boars",
  "Mature Sheep": "mature_sheep",
  "Lambs & Yearlings": "lambs_yearlings",
  Total: "total",
};

function parseFiWeek(text: string): { start: string; end: string; status: string } | null {
  const m = text.match(
    /Report for\s+([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})\s+thru\s+([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})\s*[-–]\s*(Final|Preliminary)/i,
  );
  if (!m) return null;
  const startMon = MONTHS[m[1].toLowerCase()];
  const endMon = MONTHS[m[4].toLowerCase()];
  if (!startMon || !endMon) return null;
  return {
    start: `${m[3]}-${startMon}-${m[2].padStart(2, "0")}`,
    end: `${m[6]}-${endMon}-${m[5].padStart(2, "0")}`,
    status: /^final$/i.test(m[7]) ? "Final" : "Preliminary",
  };
}

function parsePrintedNumber(raw: string): number | null {
  const t = raw.trim();
  if (!t || t === "-" || t === "–" || t === "—") return null;
  const n = Number(t.replace(/[% ,]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function isFiChrome(line: string): boolean {
  const t = line.replace(/\s+/g, " ").trim();
  if (!t) return true;
  if (/^actual slaughter under federal inspection$/i.test(t)) return true;
  if (/^agricultural marketing service$/i.test(t)) return true;
  if (/^livestock, poultry, and grain market news\b/i.test(t)) return true;
  if (/^email us with accessibility/i.test(t)) return true;
  if (/^source:/i.test(t)) return true;
  if (/^washington, dc\b/i.test(t)) return true;
  if (/^https?:\/\//i.test(t)) return true;
  if (/^page \d+ of \d+$/i.test(t)) return true;
  if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\s+[A-Z][a-z]+\s+\d{1,2},\s+\d{4}$/.test(t)) return true;
  return false;
}

function fiColumnStarts(header: string, labels: readonly { key: string; label: string }[]): { key: string; at: number }[] {
  const cols: { key: string; at: number }[] = [];
  let from = 0;
  for (const lab of labels) {
    const at = header.indexOf(lab.label, from);
    if (at < 0) return [];
    cols.push({ key: lab.key, at });
    from = at + lab.label.length;
  }
  return cols;
}

function fiValuesByColumn(
  header: string,
  labels: readonly { key: string; label: string }[],
  dataLine: string,
): Map<string, number> {
  const cols = fiColumnStarts(header, labels);
  const out = new Map<string, number>();
  if (cols.length === 0) return out;
  const minAt = cols[0].at - 2;
  for (const m of dataLine.matchAll(/\d[\d,]*(?:\.\d+)?%?/g)) {
    const at = m.index ?? 0;
    if (at < minAt) continue;
    let best: { key: string; at: number } | null = null;
    for (const col of cols) {
      if (col.at <= at + 2 && (!best || col.at >= best.at)) best = col;
    }
    if (!best) continue;
    const n = parsePrintedNumber(m[0]);
    if (n == null) continue;
    out.set(best.key, n);
  }
  return out;
}

/**
 * Official AMS_3658 weekly actual slaughter under federal inspection.
 * Current-week tables only. A printed dash is withheld and is not a zero.
 * Head counts stay on price/head; free-search text does not repeat them.
 */
export function parseActualSlaughterReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const week = parseFiWeek(text);
  if (!week) return [];
  const out: AmsTick[] = [];
  const market = `${report.title} — U.S.`;
  const pushFi = (row: {
    id: string;
    asOf: string;
    commodity: string;
    label: string;
    market?: string;
    detail: string;
    unit: string;
    price: number;
    head?: number;
  }): void => {
    if (!Number.isFinite(row.price)) return;
    pushTick(out, report, sourceUrl, row.asOf, {
      id: row.id,
      group: "livestock",
      commodity: row.commodity,
      label: row.label,
      market: row.market ?? market,
      classGrade: `${row.detail}, week ${week.start} through ${week.end}, ${week.status}`,
      unit: row.unit,
      price: roundMoney(row.price),
      lo: roundMoney(row.price),
      hi: roundMoney(row.price),
      ...(row.head != null ? { head: row.head } : {}),
    });
  };
  const slug = `ams_${report.slug}`;
  let section: "" | "species" | "cattle_day" | "meat" | "class" | "region" | "done" = "";
  let meatBlock = "";
  let meatHeader = "";
  let classSpecies = "";
  let regionSpecies = "";
  let regionHeader = "";

  for (const rawLine of text.replace(/\f/g, "\n").split(/\r?\n/)) {
    const line = rawLine.replace(/\f/g, "").replace(/\s+$/g, "");
    const flat = line.replace(/\s+/g, " ").trim();
    if (/Slaughter by Species and Day/i.test(flat)) {
      section = "species";
      continue;
    }
    if (/Slaughter Cattle by Class and Day/i.test(flat)) {
      section = "cattle_day";
      continue;
    }
    if (/Meat Production, Live Weight/i.test(flat)) {
      section = "meat";
      meatBlock = "";
      meatHeader = "";
      continue;
    }
    if (/Head\s*&\s*Percentage by Class/i.test(flat)) {
      section = "class";
      classSpecies = "";
      continue;
    }
    if (/Slaughter by Region/i.test(flat)) {
      section = "region";
      regionSpecies = "";
      regionHeader = "";
      continue;
    }
    if (/^Explanatory Notes\b/i.test(flat)) {
      section = "done";
      continue;
    }
    if (section === "done" || isFiChrome(line)) continue;

    if (section === "species" || section === "cattle_day") {
      const day = line.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),\s+(\d{1,2}\/\d{1,2}\/\d{4})\s{2,}(.+)$/i);
      const total = line.match(/^\s*Total\s{2,}(.+)$/);
      const cells = (day?.[3] ?? total?.[1] ?? "").trim().split(/\s{2,}/).filter(Boolean);
      const expect = section === "species" ? FI_SPECIES.length : FI_CATTLE_DAY.length;
      if (!day && !total) continue;
      if (cells.length !== expect) continue;
      const asOf = day ? parseMdY(day[2]) : week.end;
      const scope = day ? day[1].toLowerCase() : "week";
      if (!asOf) continue;
      if (section === "species") {
        FI_SPECIES.forEach((species, i) => {
          const price = parsePrintedNumber(cells[i] ?? "");
          if (price == null || price < 0) return;
          const bisonNote = species.key === "bison" ? ", killed in federally inspected plants, not a required inspection" : "";
          pushFi({
            id: ["livestock", slug, "head", species.key, scope].join("."),
            asOf,
            commodity: species.commodity,
            label: `${species.label}, federally inspected slaughter, ${scope === "week" ? "week" : day?.[1]}`,
            detail: `Federally inspected head${scope === "week" ? ", week total" : `, ${day?.[1]}`}${bisonNote}`,
            unit: "head",
            price,
            head: price,
          });
        });
      } else {
        FI_CATTLE_DAY.forEach((col, i) => {
          const price = parsePrintedNumber(cells[i] ?? "");
          if (price == null || price < 0) return;
          const pct = col.kind === "pct";
          const key = col.key.replace(/_pct$/, "");
          pushFi({
            id: ["livestock", slug, pct ? "pct" : "head", "cattle", key, scope].join("."),
            asOf,
            commodity: col.commodity,
            label: `${col.label}, federally inspected slaughter, ${scope === "week" ? "week" : day?.[1]}`,
            detail: pct ? `Share of that day's cattle, ${scope === "week" ? "week total" : day?.[1]}` : `Federally inspected head, ${scope === "week" ? "week total" : day?.[1]}`,
            unit: pct ? "%" : "head",
            price,
            ...(pct ? {} : { head: price }),
          });
        });
      }
      continue;
    }

    if (section === "meat") {
      if (/^Beef$/.test(flat)) {
        meatBlock = "beef";
        meatHeader = "";
        continue;
      }
      if (/^Calves\/Veal$/.test(flat)) {
        meatBlock = "veal";
        meatHeader = "";
        continue;
      }
      if (/^Pork$/.test(flat)) {
        meatBlock = "pork";
        meatHeader = "";
        continue;
      }
      if (/^Lamb\/Mutton$/.test(flat)) {
        meatBlock = "lamb";
        meatHeader = "";
        continue;
      }
      if (/^Total Meat Production\b/i.test(flat)) {
        const price = parsePrintedNumber(flat.replace(/^Total Meat Production/i, ""));
        if (price != null && price > 0) {
          pushFi({
            id: ["livestock", slug, "meat_million_lb", "total"].join("."),
            asOf: week.end,
            commodity: "Total meat",
            label: "US total meat production, federally inspected slaughter",
            detail: "Federally inspected meat production, million pounds, week total",
            unit: "million lb",
            price,
          });
        }
        continue;
      }
      const columns = FI_MEAT_COLUMNS[meatBlock];
      if (!columns) continue;
      if (!meatHeader) {
        const headerOk =
          (meatBlock === "beef" && /\bSteers\b/.test(line)) ||
          (meatBlock === "veal" && /^Calves$/.test(flat)) ||
          (meatBlock === "pork" && /Barrows\/Gilts/.test(line)) ||
          (meatBlock === "lamb" && /Lambs\/Yearlings/.test(line));
        if (headerOk) meatHeader = line;
        continue;
      }
      let measure = "";
      let unit = "";
      if (/^Live Weight\b/i.test(flat)) {
        measure = "live_lb";
        unit = "lb";
      } else if (/^Dressed Weight\b/i.test(flat)) {
        measure = "dressed_lb";
        unit = "lb";
      } else if (/^Meat Production\b/i.test(flat)) {
        measure = "meat_million_lb";
        unit = "million lb";
      } else {
        continue;
      }
      const values = fiValuesByColumn(meatHeader, columns, line);
      const blockCommodity = meatBlock === "beef" ? "Beef" : meatBlock === "veal" ? "Veal" : meatBlock === "pork" ? "Pork" : "Lamb and mutton";
      for (const [key, price] of values) {
        if (price < 0) continue;
        const detail =
          measure === "live_lb"
            ? "Average live weight, pounds"
            : measure === "dressed_lb"
              ? "Average dressed weight, pounds"
              : "Federally inspected meat production, million pounds";
        pushFi({
          id: ["livestock", slug, measure, meatBlock, key].join("."),
          asOf: week.end,
          commodity: blockCommodity,
          label: `US ${meatBlock} ${key.replace(/_/g, " ")}, ${measure === "meat_million_lb" ? "meat production" : measure === "live_lb" ? "live weight" : "dressed weight"}`,
          detail,
          unit,
          price,
        });
      }
      continue;
    }

    if (section === "class") {
      if (/^(Cattle|Calves|Hogs|Sheep)$/.test(flat)) {
        classSpecies = flat.toLowerCase();
        continue;
      }
      const row = line.trim().match(FI_CLASS_ROW);
      if (!row || !classSpecies) continue;
      const key = FI_CLASS_KEY[row[1]] ?? "";
      if (!key) continue;
      const head = parsePrintedNumber(row[2]);
      if (head == null || head < 0) continue;
      const species = classSpecies === "calves" ? "calves" : classSpecies;
      const sameAsSpeciesTotal = key === "total" || (species === "calves" && key === "calves");
      const idKey = sameAsSpeciesTotal ? species : `${species}.${key}`;
      const commodity = species === "cattle" ? "Cattle" : species === "calves" ? "Calves" : species === "hogs" ? "Hogs" : "Sheep";
      pushFi({
        id: ["livestock", slug, "head", idKey, "week"].join("."),
        asOf: week.end,
        commodity,
        label: `US ${commodity.toLowerCase()} ${sameAsSpeciesTotal ? "total" : key.replace(/_/g, " ")}, federally inspected slaughter, week`,
        detail: "Federally inspected head, class total",
        unit: "head",
        price: head,
        head,
      });
      if (row[3]) {
        const pct = parsePrintedNumber(row[3]);
        if (pct != null && pct >= 0 && !sameAsSpeciesTotal) {
          pushFi({
            id: ["livestock", slug, "pct", species, key, "week"].join("."),
            asOf: week.end,
            commodity,
            label: `US ${commodity.toLowerCase()} ${key.replace(/_/g, " ")} share, federally inspected slaughter, week`,
            detail: "Share of that species, class total",
            unit: "%",
            price: pct,
          });
        }
      }
      continue;
    }

    if (section === "region") {
      if (/^(Cattle|Calves|Hogs|Sheep)$/.test(flat)) {
        regionSpecies = flat.toLowerCase();
        regionHeader = "";
        continue;
      }
      if (/^Standard Federal Regions\b/i.test(flat)) {
        regionHeader = line;
        continue;
      }
      const columns = FI_REGION_COLUMNS[regionSpecies];
      if (!regionHeader || !columns) continue;
      const where = line.match(/^(\s*)(\d{1,2}|U\.S\.\s*Total)\b/);
      if (!where) continue;
      const regionKey = /^\d/.test(where[2]) ? where[2] : "us";
      const values = fiValuesByColumn(regionHeader, columns, line);
      const place = FI_REGION_STATES[regionKey] ?? "";
      const marketName = regionKey === "us" ? `${report.title} — U.S. total` : `${report.title} — Region ${regionKey}`;
      const commodity = regionSpecies === "cattle" ? "Cattle" : regionSpecies === "calves" ? "Calves" : regionSpecies === "hogs" ? "Hogs" : "Sheep";
      for (const [key, price] of values) {
        if (price < 0) continue;
        pushFi({
          id: ["livestock", slug, "thousand_head", regionSpecies, regionKey === "us" ? "us" : `r${regionKey}`, key].join("."),
          asOf: week.end,
          commodity,
          label: `US ${commodity.toLowerCase()} ${key.replace(/_/g, " ")}, federally inspected slaughter, ${regionKey === "us" ? "U.S. total" : `region ${regionKey}`}`,
          market: marketName,
          detail: `Federally inspected slaughter, thousand head, rounded${place ? `, ${place}` : ""}. A withheld region cell is not a row`,
          unit: "thousand head",
          price,
        });
      }
    }
  }

  const ids = new Set(out.map((row) => row.id));
  const required = [
    `livestock.${slug}.head.cattle.week`,
    `livestock.${slug}.head.calves.week`,
    `livestock.${slug}.head.hogs.week`,
    `livestock.${slug}.head.sheep.week`,
    `livestock.${slug}.head.goats.week`,
    `livestock.${slug}.head.bison.week`,
    `livestock.${slug}.head.cattle.steers.week`,
    `livestock.${slug}.meat_million_lb.total`,
  ];
  if (!required.every((id) => ids.has(id))) return [];
  if (![...ids].some((id) => id.includes(".thousand_head.cattle.r") && id.endsWith(".total"))) return [];
  return dedupeTicks(out);
}



// --- leftover fat-cache parsers (AMS_3927, state organic dairy, FVDIDNOP) ---
function monthKey(raw: string): string | null {
  const m = raw.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i,
  );
  if (!m) return null;
  const mon = MONTHS[m[1].toLowerCase()];
  return mon ? `${m[2]}-${mon}` : null;
}

function namedDay(raw: string): string | null {
  const m = raw.match(
    /\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)?,?\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s+(\d{4})\b/i,
  );
  if (!m) return null;
  const mon = MONTHS[m[1].toLowerCase()];
  return mon ? `${m[3]}-${mon}-${m[2].padStart(2, "0")}` : null;
}

function fatMoney(raw: string): number | null {
  const n = Number(String(raw).replace(/[$,%\s]/g, "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

export function parseStateOrganicDairy(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const hdr = text.match(
    /(Pennsylvania|Vermont)\s+Monthly Organic Dairy Report\s*-?\s*((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4})/i,
  );
  if (!hdr) return [];
  const state = hdr[1][0].toUpperCase() + hdr[1].slice(1).toLowerCase();
  const asOf = namedDay(text) ?? parseReportDate(text);
  if (!asOf) return [];
  const slugName = text.match(/Slug Name:\s*([A-Z]{2}_DA\d{3})/i)?.[1] ?? (state === "Pennsylvania" ? "PN_DA001" : "VT_DA001");
  const partner = state === "Pennsylvania" ? "Center for Dairy Excellence + USDA AMS" : "VAAFM + USDA AMS";
  const source = `${partner} ${slugName} (AMS_${report.slug})`;
  const market = state;
  const stateTok = hyphenSlug(state);
  let section: "price" | "production" | "components" | "" = "";
  const byMonth = new Map<string, { month: string; volume?: number; min?: number; max?: number; wavg?: number; daily?: number; monthly?: number; butterfat?: number; protein?: number }>();
  const monthName = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/i;
  for (const line of text.split(/\r?\n/)) {
    const u = line.trim();
    if (u.startsWith("Fluid Milk Price")) { section = "price"; continue; }
    if (u.includes("Avg. Daily Production")) { section = "production"; continue; }
    if (u.includes("Weighted Average Butterfat")) { section = "components"; continue; }
    const m = u.match(monthName);
    if (!m || !section) continue;
    const month = `${m[1]} ${m[2]}`;
    const key = monthKey(month);
    if (!key) continue;
    const vals = [...u.slice(m[0].length).matchAll(/\$?[\d,]+\.?\d*%?/g)].map((x) => fatMoney(x[0])).filter((n): n is number => n != null);
    const row = byMonth.get(key) ?? { month };
    if (section === "price" && vals.length >= 4) {
      row.volume = vals[0];
      row.min = Math.min(vals[1], vals[2]);
      row.max = Math.max(vals[1], vals[2]);
      row.wavg = vals[3];
    } else if (section === "production" && vals.length >= 3) {
      row.volume = vals[0];
      row.daily = vals[1];
      row.monthly = vals[2];
    } else if (section === "components" && vals.length >= 2) {
      row.butterfat = vals[0];
      row.protein = vals[1];
    } else continue;
    byMonth.set(key, row);
  }
  const out: AmsTick[] = [];
  const push = (partial: Omit<AmsTick, "group" | "asOf" | "source" | "sourceUrl" | "reportDate" | "market" | "series">) => {
    out.push({
      ...partial,
      group: "dairy",
      market,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: slugName,
    });
  };
  for (const [key, row] of [...byMonth.entries()].sort()) {
    if (row.wavg != null) {
      push({
        id: `dairy.ams_${report.slug}.${stateTok}.${key}.fluid_pay_wavg`,
        commodity: "Organic milk",
        label: `${state} organic farm-gate milk pay price, ${row.month}`,
        classGrade: `volume ${row.volume ?? ""} lb`.trim(),
        unit: "$/cwt",
        price: row.wavg,
        lo: row.min,
        hi: row.max,
      });
    }
    if (row.daily != null) {
      push({
        id: `dairy.ams_${report.slug}.${stateTok}.${key}.daily_lb_per_cow`,
        commodity: "Organic milk",
        label: `${state} organic milk, average daily production per cow, ${row.month}`,
        classGrade: row.monthly != null ? `${row.monthly} lb/cow/month` : "",
        unit: "lb/cow/day",
        price: row.daily,
      });
    }
    if (row.butterfat != null) {
      push({
        id: `dairy.ams_${report.slug}.${stateTok}.${key}.butterfat_pct`,
        commodity: "Organic milk",
        label: `${state} organic milk, weighted average butterfat, ${row.month}`,
        classGrade: row.protein != null ? `protein ${row.protein}%` : "",
        unit: "%",
        price: row.butterfat,
      });
    }
    if (row.protein != null) {
      push({
        id: `dairy.ams_${report.slug}.${stateTok}.${key}.protein_pct`,
        commodity: "Organic milk",
        label: `${state} organic milk, weighted average protein, ${row.month}`,
        classGrade: row.butterfat != null ? `butterfat ${row.butterfat}%` : "",
        unit: "%",
        price: row.protein,
      });
    }
  }
  return out;
}

const DTC_SECTIONS = [
  "Variety Meats",
  "Carcass Pricing ($/Each)",
  "Carcass Pricing ($/lb)",
  "Processed Product",
  "Steaks/Roasts",
  "Steaks",
  "Roasts",
  "Ground",
  "Other",
  "Processed",
  "Carcass Pricing",
] as const;

function dtcUnit(section: string, item: string): string {
  const m = item.match(/\((\$\/[A-Za-z]+)\)/);
  if (m) return m[1];
  return section.includes("$/Each") ? "$/each" : "$/lb";
}

export function parseTnDtcBeef(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const asOf = namedDay(text) ?? parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS LPGMN + Tennessee Dept of Agriculture AMS_${report.slug} Tennessee Direct-to-Consumer Beef`;
  const out: AmsTick[] = [];
  let block: "conventional" | "grass-fed" | "" = "";
  let split: number | null = null;
  const stL: { section: string } = { section: "" };
  const stR: { section: string } = { section: "" };
  const parseSeg = (seg: string, state: { section: string }, which: "conventional" | "grass-fed") => {
    if (!seg.trim()) return;
    let body = seg.trim();
    if (body.startsWith("Item")) return;
    for (const sec of DTC_SECTIONS) {
      const re = new RegExp("^" + sec.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s{2,}|$)");
      const m = body.match(re);
      if (m) {
        state.section = sec;
        body = body.slice(m[0].length).trim();
        break;
      }
    }
    if (!body) return;
    const nums = [...body.matchAll(/\d+\.\d{2}/g)].map((m) => Number(m[0]));
    const item = body.split(/\d+\.\d{2}/)[0].replace(/\s*-\s*$/, "").trim();
    if (!item || item === "Item" || item === "Avg" || item.startsWith("Section")) return;
    const sec = state.section;
    if (!nums.length) return;
    let lo = nums[0], hi = nums[0], avg = nums[0];
    if (nums.length >= 3) { lo = nums[0]; hi = nums[1]; avg = nums[2]; }
    else if (nums.length === 2) { lo = nums[0]; hi = nums[1]; avg = (nums[0] + nums[1]) / 2; }
    const unit = dtcUnit(sec, item);
    out.push({
      id: `cattle.ams_${report.slug}.tennessee.${which}.${hyphenSlug(sec)}.${hyphenSlug(item)}`,
      group: "cattle",
      commodity: which === "grass-fed" ? "Grass-fed beef" : "Beef",
      label: `Tennessee ${which === "grass-fed" ? "grass-fed " : ""}direct-to-consumer ${item}`,
      market: "Tennessee direct-to-consumer",
      classGrade: sec,
      unit,
      price: avg,
      lo,
      hi,
      asOf,
      source,
      sourceUrl,
      reportDate: asOf,
      series: `AMS_${report.slug}`,
    });
  };
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (s.startsWith("Tennessee Grass-Fed Beef")) {
      block = "grass-fed";
      stL.section = "";
      stR.section = "";
      continue;
    }
    if (s.startsWith("Tennessee Beef - Direct")) {
      block = "conventional";
      continue;
    }
    if (!block) continue;
    if (s.startsWith("Source:")) break;
    const hw = line.match(/\b(Section|Item)\b/);
    if (hw) {
      const hdr = [...line.matchAll(new RegExp("\\b" + hw[1] + "\\b", "g"))].map((m) => m.index ?? -1).filter((i) => i >= 0);
      if (hdr.length >= 2 && line.includes("Avg") && s.startsWith(hw[1])) {
        split = hdr[1] - 1;
        continue;
      }
    }
    if (split == null) continue;
    parseSeg(line.slice(0, split), stL, block);
    const right = line.slice(split);
    if (right.trim()) parseSeg(right, stR, block);
  }
  return out;
}

const POTATO_COMMOD = /^(RUSSET|RED|WHITE|YELLOW|GOLD|PURPLE|ROUND|FINGERLING|LONG|SWEET)\b/;
const PKG_RE = /(bags|sacks|cartons|bins|lb)\b/;

function splitPotatoCols(page: string): string[][] {
  const lines = page.split(/\r?\n/);
  const starts = new Map<number, number>();
  for (const ln of lines) {
    for (const m of ln.matchAll(/\s{3,}(?=\S)/g)) {
      const c = m.index != null ? m.index + m[0].length : -1;
      if (c >= 45 && c <= 80) starts.set(c, (starts.get(c) ?? 0) + 1);
    }
  }
  const hdr = lines.map((ln) => (ln.includes("---") && ln.indexOf("---") >= 45 ? ln.indexOf("---") : -1)).filter((n) => n >= 0);
  let split: number | null = hdr.length ? Math.min(...hdr) : null;
  if (split == null && starts.size) {
    const best = [...starts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] >= 3) split = best[0];
  }
  if (split == null) return [lines];
  const left: string[] = [];
  const right: string[] = [];
  for (const ln of lines) {
    let cut = split;
    if (ln.length > split && ln[split - 1] !== " ") {
      const chunk = ln.slice(0, split + 12);
      const spaces = [...chunk.matchAll(/\s{2,}/g)];
      if (spaces.length) cut = (spaces[spaces.length - 1].index ?? 0) + spaces[spaces.length - 1][0].length;
    }
    left.push(ln.slice(0, cut).trimEnd());
    right.push(ln.slice(cut).trimEnd());
  }
  return [left, right];
}

export function parsePotatoOnionReport(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  const issued = text.match(/Issued Daily\s+\w+day,\s+([A-Za-z]+ \d{1,2}, \d{4})/i)?.[1];
  const asOf = issued ? namedDay(issued) : namedDay(text) ?? parseReportDate(text);
  if (!asOf) return [];
  const source = `USDA AMS National Potato and Onion Report (AMS_${report.slug})`;
  const out: AmsTick[] = [];
  const seen = new Map<string, number>();
  const blocks: Array<{ crop: "potato" | "onion"; start: string; end: string }> = [
    { crop: "potato", start: "POTATO SHIPPING POINT INFORMATION", end: "POTATOES - SHIPMENTS" },
    { crop: "onion", start: "ONION SHIPPING POINT INFORMATION", end: "ONION - SHIPMENTS" },
  ];
  for (const { crop, start, end } of blocks) {
    const a = text.indexOf(start);
    if (a < 0) continue;
    const rest = text.slice(a + start.length);
    const b = rest.indexOf(end);
    let sec = b >= 0 ? rest.slice(0, b) : rest;
    const basis = sec.split("SHIPPING POINT BASI");
    if (basis.length > 1) sec = basis[1].split("\n").slice(1).join("\n");
    const stream: string[] = [];
    for (const page of sec.split(/National Potato and Onion Report Vol\.[^\n]*\n|\f/)) {
      for (const col of splitPotatoCols(page)) stream.push(...col);
    }
    let district = "";
    let distOpen = false;
    let commod = "";
    let pkg: string | null = null;
    for (const raw of stream) {
      const s = raw.trim();
      if (!s) continue;
      if (s.startsWith("---")) {
        district = s.replace(/^-+/, "").replace(/-+$/, "").trim();
        distOpen = true;
        commod = "";
        pkg = null;
        continue;
      }
      if (distOpen && s === s.toUpperCase() && !s.startsWith("DEMAND") && !s.startsWith("MARKET") && !POTATO_COMMOD.test(s)) {
        district += " " + s;
        continue;
      }
      if (s.startsWith("DEMAND") || s.startsWith("MARKET")) {
        distOpen = false;
        continue;
      }
      distOpen = false;
      if (POTATO_COMMOD.test(s)) {
        commod = s;
        pkg = null;
        continue;
      }
      const price = s.match(/^(.*?\S)\s+(\d+\.\d{2})-(\d+\.\d{2})(?:\s+mostly\s+(\d+\.\d{2})(?:-(\d+\.\d{2}))?)?(.*)$/);
      if (price && district) {
        const label = price[1].trim();
        const isPkg = PKG_RE.test(label) && !/^\d+s$/.test(label);
        const packageName = isPkg ? label : pkg;
        const size = isPkg ? null : label;
        const lo = Number(price[2]);
        const hi = Number(price[3]);
        const mostly = price[4] ? Number(price[4]) : null;
        const note = (price[6] || "").trim() || undefined;
        const idCore = hyphenSlug([crop, district, commod, packageName ?? "", size ?? ""].filter(Boolean).join("-"));
        let id = `produce.ams_${report.slug}.${idCore}`;
        const n = (seen.get(id) ?? 0) + 1;
        seen.set(id, n);
        if (n > 1) id = `${id}-${n}`;
        out.push({
          id,
          group: "produce",
          commodity: commod || crop,
          label: `${district} ${commod} ${packageName ?? ""} ${size ?? ""}`.replace(/\s+/g, " ").trim(),
          market: district,
          classGrade: [packageName, size].filter(Boolean).join(", "),
          unit: "$/package FOB shipping point",
          price: mostly ?? (lo + hi) / 2,
          lo,
          hi,
          asOf,
          source,
          sourceUrl,
          reportDate: asOf,
          series: `AMS_${report.slug}`,
          note,
        });
        continue;
      }
      if (PKG_RE.test(s)) {
        pkg = s;
      }
    }
  }
  return out;
}

export function parseAmsReportText(text: string, report: AmsReport, sourceUrl: string): AmsTick[] {
  if (report.slug === "3927") return parseTnDtcBeef(text, report, sourceUrl);
  if (report.slug === "3727" || report.slug === "3800") return parseStateOrganicDairy(text, report, sourceUrl);
  if (report.slug === "fvdidnop") return parsePotatoOnionReport(text, report, sourceUrl);

  if (report.slug === "3658") return parseActualSlaughterReport(text, report, sourceUrl);
  if (report.group === "byproduct") {
    if (report.slug === "2838") return parseVarietyMeatReport(text, report, sourceUrl, false);
    if (report.slug === "3641") return parseVarietyMeatReport(text, report, sourceUrl, true);
    return parseDropValueReport(text, report, sourceUrl);
  }
  if (LPGMN_WAVG_SLUGS.has(report.slug)) return parseLpgmnWeightedAverage(text, report, sourceUrl);
  if (report.slug === "2811" || (report.pdfNames ?? []).includes("lsmngfbeef")) {
    return parseGrassFedBeef(text, report, sourceUrl);
  }
  if (report.group === "hay") return parseHayReport(text, report, sourceUrl);
  if (report.group === "cattle") return parseCattleReport(text, report, sourceUrl);
  if (report.group === "sheep") {
    if (report.slug === "2907") return parseDirectSheepReport(text, report, sourceUrl);
    return parseSheepGoatAuctionReport(text, report, sourceUrl);
  }
  if (report.group === "wool") return parseWoolReport(text, report, sourceUrl);
  if (report.group === "dairy") {
    if (report.slug === "2998") return parseDairyWeeklyReport(text, report, sourceUrl);
    if (report.slug === "2993") return parseDairyNdpsr(text, report, sourceUrl);
    if (report.slug === "2995") return parseDairyRetailAds(text, report, sourceUrl);
    if (RETAIL_LP_SLUGS.has(report.slug)) return parseGroceryRetailLp(text, report, sourceUrl);
    if (report.slug === "1598") return parseDairyDrySummary(text, report, sourceUrl);
    if (report.slug === "2997") return parseDairyOrganicAds(text, report, sourceUrl);
    if (report.slug === "2843") return parseShellEggIndex(text, report, sourceUrl);
    if (report.slug === "2842") return parseWeeklyEggProducts(text, report, sourceUrl);
    if (report.slug === "1095") return parseColdStorageWeekly(text, report, sourceUrl);
    if (report.slug === "3646") return parseWeeklyNationalChicken(text, report, sourceUrl);
    if (report.slug === "3647") return parseWeeklyNationalTurkey(text, report, sourceUrl);
    if (["1045", "1048", "1051", "1052"].includes(report.slug)) {
      return parseDairyRegionalDry(text, report, sourceUrl);
    }
    return parseDairyFluidReport(text, report, sourceUrl);
  }
  if (report.group === "hogs") {
    if (report.slug === "2810") return parseFeederPigReport(text, report, sourceUrl);
    return parseHogSummary(text, report, sourceUrl);
  }
  if (report.group === "produce") {
    if (report.slug === "3324") return parseSpecialtyCropsRetail(text, report, sourceUrl);
    return parseProduceTerminal(text, report, sourceUrl);
  }
  if (report.group === "inputs") return parseProductionCostReport(text, report, sourceUrl);
  if (report.slug === "3510" || report.slug === "3511" || report.slug === "3512") {
    return parseNationalFeedstuffReport(text, report, sourceUrl);
  }
  if (report.slug === "3616") return parseWeeklyEthanolReport(text, report, sourceUrl);
  if (report.slug === "3617") return parseDailyEthanolCornReport(text, report, sourceUrl);
  if (report.slug === "2920") return parseNonGmoGrainReport(text, report, sourceUrl);
  if (report.slug === "1655") return parseWeeklyRiceSummary(text, report, sourceUrl);
  if (report.slug === "3802" || /organic grain/i.test(report.title)) {
    return parseOrganicGrainReport(text, report, sourceUrl);
  }
  if (report.slug === "3024" || /cotton market review/i.test(report.title) || (report.pdfNames ?? []).includes("cnwwcmr")) {
    return parseWeeklyCottonReview(text, report, sourceUrl);
  }
  if (report.slug === "2805" || /ag energy round-up/i.test(report.title) || (report.pdfNames ?? []).includes("lswagenergy")) {
    return parseWeeklyAgEnergy(text, report, sourceUrl);
  }
  return parseGrainReport(text, report, sourceUrl);
}

function roundMoney(n: number): number {
  return Math.round(n * 10000) / 10000;
}

function dedupeTicks(rows: AmsTick[]): AmsTick[] {
  const seen = new Set<string>();
  const out: AmsTick[] = [];
  for (const row of rows) {
    if (seen.has(row.id)) continue;
    seen.add(row.id);
    out.push(row);
  }
  return out;
}

export function pdfToText(pdfPath: string): string {
  const helper = env("TICKS_AMS_PDFTOTEXT") || "pdftotext";
  const result = spawnSync(helper, ["-layout", pdfPath, "-"], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });
  if (result.error) throw new Error(`pdftotext failed: ${result.error.message}`);
  if (result.status !== 0) {
    const err = (result.stderr || result.stdout || "").trim() || `exit ${result.status}`;
    throw new Error(`pdftotext failed: ${err}`);
  }
  return result.stdout || "";
}

function isPdf(bytes: Uint8Array): boolean {
  return bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

/** Akamai 403s some mnreports PDFs on HTTP/2 (undici fetch). HTTP/1.1 still returns the official body. */
function fetchBytesHttp1(url: string, redirects = 0): Promise<{ url: string; bytes: Uint8Array; contentType: string }> {
  return new Promise((resolve, reject) => {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch (err) {
      reject(err instanceof Error ? err : new Error(String(err)));
      return;
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      reject(new Error(`${url} unsupported protocol`));
      return;
    }
    const send = parsed.protocol === "https:" ? httpsRequest : httpRequest;
    const req = send(
      parsed,
      { headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,application/octet-stream,*/*" } },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          const status = res.statusCode ?? 0;
          const loc = res.headers.location;
          if (loc && status >= 300 && status < 400 && redirects < 5) {
            const next = new URL(loc, url);
            if (!/(^|\.)usda\.gov$/i.test(next.hostname)) {
              reject(new Error(`${url} redirected off USDA`));
              return;
            }
            fetchBytesHttp1(next.href, redirects + 1).then(resolve, reject);
            return;
          }
          if (status < 200 || status >= 300) {
            reject(new Error(`${url} HTTP ${status}`));
            return;
          }
          const buf = Buffer.concat(chunks);
          resolve({
            url,
            bytes: new Uint8Array(buf),
            contentType: String(res.headers["content-type"] ?? ""),
          });
        });
      },
    );
    req.on("error", reject);
    req.setTimeout(20000, () => req.destroy(new Error(`${url} timeout`)));
  });
}

async function fetchBytes(url: string): Promise<{ url: string; bytes: Uint8Array; contentType: string }> {
  let lastErr = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": HTTP_UA, Accept: "application/pdf,application/octet-stream,*/*" },
        redirect: "follow",
      });
      if (res.status === 403) {
        try {
          return await fetchBytesHttp1(url);
        } catch (http1Err) {
          lastErr = http1Err instanceof Error ? http1Err.message : String(http1Err);
        }
        if (attempt < 2) {
          await pause(1500 * (attempt + 1));
          continue;
        }
        throw new Error(lastErr || `${url} HTTP 403`);
      }
      if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      return { url: res.url || url, bytes, contentType: res.headers.get("content-type") ?? "" };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
      if (attempt < 2 && /HTTP 403/.test(lastErr)) {
        await pause(1500 * (attempt + 1));
        continue;
      }
      throw err instanceof Error ? err : new Error(lastErr);
    }
  }
  throw new Error(lastErr || `${url} HTTP 403`);
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": HTTP_UA, Accept: "text/html,*/*" } });
  if (!res.ok) throw new Error(`${url} HTTP ${res.status}`);
  return await res.text();
}

function pause(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

export async function officialPdfCandidates(report: AmsReport): Promise<string[]> {
  const esmisUrls: string[] = [];
  if (report.esmisPublication) {
    try {
      const html = await fetchText(esmisPublicationUrl(report));
      esmisUrls.push(...esmisPdfUrls(html, report.slug, report.pdfNames ?? []));
    } catch {
      /* mnreports still tried */
    }
  }
  return officialPdfCandidateOrder(report.slug, esmisUrls, report.pdfNames ?? []);
}

export async function resolveOfficialPdfUrl(report: AmsReport): Promise<string> {
  return (await officialPdfCandidates(report))[0] ?? MNREPORTS_PDF(report.slug);
}

export function readAmsSnapshot(dir = amsNationalDir()): AmsSnapshot | null {
  const path = amsSnapshotPath(dir);
  if (!existsSync(path)) return null;
  try {
    const parsed = JSON.parse(readFileSync(path, "utf-8")) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const rows = Array.isArray((parsed as AmsSnapshot).rows) ? (parsed as AmsSnapshot).rows : [];
    return { ...(parsed as AmsSnapshot), rows };
  } catch {
    return null;
  }
}

export function writeAmsSnapshot(snap: AmsSnapshot, dir = amsNationalDir()): string {
  mkdirSync(dir, { recursive: true });
  const path = amsSnapshotPath(dir);
  writeFileSync(path, `${JSON.stringify(snap, null, 2)}\n`);
  return path;
}

export function mergeAmsNationalTicks<T extends {
  ticks?: unknown[];
  failed?: unknown[];
  sources?: string[];
  status?: string;
  reason?: string | null;
  fetchedAt?: string | null;
}>(payload: T, snap: AmsSnapshot | null = readAmsSnapshot()): T {
  if (!snap || snap.rows.length === 0) return payload;
  const ticks = Array.isArray(payload.ticks) ? [...payload.ticks] : [];
  const have = new Set(
    ticks
      .map((row) => (row && typeof row === "object" ? String((row as { id?: unknown }).id ?? "") : ""))
      .filter(Boolean),
  );
  for (const row of snap.rows) {
    if (have.has(row.id)) continue;
    ticks.push(row);
    have.add(row.id);
  }
  const failed = Array.isArray(payload.failed) ? [...payload.failed] : [];
  const failedIds = new Set(
    failed
      .map((row) => (row && typeof row === "object" ? String((row as { id?: unknown }).id ?? "") : ""))
      .filter(Boolean),
  );
  for (const row of snap.failed) {
    if (failedIds.has(row.id)) continue;
    failed.push(row);
    failedIds.add(row.id);
  }
  const sources = [...(payload.sources ?? [])];
  for (const name of snap.sources) {
    if (!sources.includes(name)) sources.push(name);
  }
  const hasTicks = ticks.length > 0;
  const fetchedAt =
    snap.fetchedAt && (!payload.fetchedAt || snap.fetchedAt > payload.fetchedAt)
      ? snap.fetchedAt
      : payload.fetchedAt;
  return {
    ...payload,
    ticks,
    failed,
    sources,
    status: hasTicks ? "ok" : payload.status,
    reason: hasTicks ? null : payload.reason,
    fetchedAt,
  };
}

function reportSlugFromTickId(id: string): string | null {
  const priv = id.match(/\.private_producers_(jerome|vale)\./i);
  if (priv) return `private_producers_${priv[1].toLowerCase()}`;
  if (/\.private_treasure_valley_caldwell\./i.test(id)) return "private_treasure_valley_caldwell";
  const m = id.match(/\.ams_([a-z0-9_]+)\./i);
  if (m) return m[1];
  if (id.includes(".mda_mo.")) return "mda_mo";
  return null;
}

function reportSlugFromFailedId(id: string): string | null {
  const priv = id.match(/^private_producers_(jerome|vale)$/i);
  if (priv) return `private_producers_${priv[1].toLowerCase()}`;
  if (/^private_treasure_valley_caldwell/i.test(id)) return "private_treasure_valley_caldwell";
  const m = id.match(/^ams_([a-z0-9_]+)$/i);
  if (m) return m[1];
  if (id === "mda_mo" || id.startsWith("mda_mo_")) return "mda_mo";
  return null;
}

function reportSlugFromSourceLabel(label: string): string | null {
  if (/Producers Livestock Jerome/i.test(label)) return "private_producers_jerome";
  if (/Producers Livestock Vale/i.test(label)) return "private_producers_vale";
  if (/Treasure Valley/i.test(label)) return "private_treasure_valley_caldwell";
  const m = label.match(/^AMS_([a-z0-9_]+)\b/i);
  if (m) return m[1];
  if (/^MDA_MO\b/.test(label)) return "mda_mo";
  return null;
}

export function collectReportFilter(): readonly { slug: string; group: AmsGroup; region: string; title: string; esmisPublication: string; pdfNames?: readonly string[] }[] {
  const leftoverOnly = /^(1|true|yes)$/i.test(env("TICKS_AMS_LEFTOVERS_ONLY"));
  const only = leftoverOnly
    ? [...AMS_LEFTOVER_SLUGS]
    : env("TICKS_AMS_ONLY_SLUGS")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
  if (only.length === 0) return AMS_NATIONAL_REPORTS;
  const want = new Set(only);
  return AMS_NATIONAL_REPORTS.filter((r) => want.has(r.slug));
}

export function mergePartialAmsSnapshot(prev: AmsSnapshot, next: AmsSnapshot, slugs: readonly string[]): AmsSnapshot {
  const want = new Set(slugs);
  const rows = [
    ...prev.rows.filter((row) => {
      const slug = reportSlugFromTickId(row.id);
      return !slug || !want.has(slug);
    }),
    ...next.rows,
  ];
  const failed = [
    ...prev.failed.filter((row) => {
      const slug = reportSlugFromFailedId(row.id);
      return !slug || !want.has(slug);
    }),
    ...next.failed,
  ];
  const sources = [
    ...prev.sources.filter((label) => {
      const slug = reportSlugFromSourceLabel(label);
      return !slug || !want.has(slug);
    }),
    ...next.sources,
  ];
  const asOf = rows.map((r) => r.asOf).sort().at(-1) ?? next.asOf ?? prev.asOf;
  return finishSnapshot({
    ok: true,
    product: prev.product || next.product,
    fetchedAt: next.fetchedAt,
    asOf,
    rows,
    failed,
    sources,
  });
}

/** Full-walk fail-closed: keep previous rows for slugs whose fetch failed this pass. */
export function mergeFailedAmsSlugs(prev: AmsSnapshot, next: AmsSnapshot): AmsSnapshot {
  const failedSlugs = new Set(
    next.failed
      .map((row) => reportSlugFromFailedId(row.id))
      .filter((slug): slug is string => Boolean(slug)),
  );
  if (failedSlugs.size === 0) return next;
  const keepRows = prev.rows.filter((row) => {
    const slug = reportSlugFromTickId(row.id);
    return Boolean(slug && failedSlugs.has(slug));
  });
  if (keepRows.length === 0) return next;
  const keepSources = prev.sources.filter((label) => {
    const slug = reportSlugFromSourceLabel(label);
    return Boolean(slug && failedSlugs.has(slug));
  });
  const rows = [...keepRows, ...next.rows];
  const sources = [...keepSources.filter((label) => !next.sources.includes(label)), ...next.sources];
  const asOf = rows.map((r) => r.asOf).sort().at(-1) ?? next.asOf ?? prev.asOf;
  return finishSnapshot({
    ok: true,
    product: next.product || prev.product,
    fetchedAt: next.fetchedAt,
    asOf,
    rows,
    failed: next.failed,
    sources,
  });
}

const PRODUCERS_INDEX = "https://www.producerslivestock.com/market-reports/";

export type ProducerBarnId = "jerome" | "vale";

const PRODUCER_BARNS: Record<ProducerBarnId, { title: string; market: string }> = {
  jerome: { title: "Jerome, ID", market: "Producers Livestock Jerome" },
  vale: { title: "Vale, OR", market: "Producers Livestock Vale" },
};

export function producerLatestPosts(html: string): { barn: ProducerBarnId; postUrl: string }[] {
  const parts = html.split(/<h3[^>]*>/i);
  const out: { barn: ProducerBarnId; postUrl: string }[] = [];
  for (const part of parts) {
    const title = part.match(/^([^<]+)/)?.[1]?.replace(/\s+/g, " ").trim();
    const barn = (Object.keys(PRODUCER_BARNS) as ProducerBarnId[]).find((id) => PRODUCER_BARNS[id].title === title);
    if (!barn) continue;
    const link = part.match(/href="(https:\/\/www\.producerslivestock\.com\/20\d\d\/[^"]+)"/i);
    if (!link || /historical|hay/i.test(link[1])) continue;
    out.push({ barn, postUrl: link[1] });
  }
  return out;
}

/** Locations the market-reports index did not yield. collectProducers records these so a parse miss is not silent. */
export function producerMissingPostFailures(posts: readonly { barn: ProducerBarnId }[]): AmsFailed[] {
  const found = new Set(posts.map((post) => post.barn));
  const out: AmsFailed[] = [];
  for (const barn of Object.keys(PRODUCER_BARNS) as ProducerBarnId[]) {
    if (found.has(barn)) continue;
    out.push({
      id: `private_producers_${barn}`,
      source: PRODUCER_BARNS[barn].market,
      sourceUrl: PRODUCERS_INDEX,
      reason: `no latest post for ${PRODUCER_BARNS[barn].title}`,
    });
  }
  return out;
}

export function producerPdfUrl(html: string): string | null {
  const links = [...html.matchAll(/href="(https:\/\/www\.producerslivestock\.com\/wp-content\/uploads\/[^"]+\.pdf)"/gi)];
  return links[0]?.[1] ?? null;
}

function producerAsOf(text: string): string | null {
  const m = text.match(/Market Report:\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})/i);
  if (!m) return null;
  const year = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${year}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
}

function pushProducerTick(
  out: AmsTick[],
  opts: {
    barn: ProducerBarnId;
    market: string;
    source: string;
    sourceUrl: string;
    asOf: string;
    kind: string;
    commodity: string;
    label: string;
    classGrade: string;
    price: number;
    lo: number;
    hi: number;
  },
): void {
  if (!Number.isFinite(opts.price) || opts.price < 20 || opts.price > 900) return;
  const id = ["cattle", `private_producers_${opts.barn}`, opts.kind].join(".");
  out.push({
    id,
    group: "cattle",
    commodity: opts.commodity,
    label: opts.label,
    market: opts.market,
    classGrade: opts.classGrade,
    unit: "$/cwt",
    price: roundMoney(opts.price),
    lo: roundMoney(opts.lo),
    hi: roundMoney(opts.hi),
    asOf: opts.asOf,
    source: opts.source,
    sourceUrl: opts.sourceUrl,
    reportDate: opts.asOf,
    series: id,
    internalSourceOnly: true,
  });
}

function rangeMid(lo: number, hi: number): number {
  return (lo + hi) / 2;
}

/** Jerome (avg + range) and Vale (bulk + top) weekly sheets. $/head rows stay off the $/cwt series. */
export function parseProducersLivestockReport(
  text: string,
  barn: ProducerBarnId,
  sourceUrl: string,
): AmsTick[] {
  const asOf = producerAsOf(text);
  if (!asOf) return [];
  const market = PRODUCER_BARNS[barn].market;
  const source = `${market} weekly market report`;
  const out: AmsTick[] = [];
  let section: "cows" | "feeders" | "dairy" | "done" = "cows";
  let steerAt = -1;
  let heiferAt = -1;
  const base = {
    barn,
    market,
    source,
    sourceUrl,
    asOf,
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+$/g, "");
    const flat = line.replace(/\s+/g, " ").trim();
    if (!flat) continue;
    if (/^Comments:/i.test(flat) || /^These are extreme/i.test(flat)) {
      section = "done";
      continue;
    }
    if (/Hol\/Dairy/i.test(flat)) {
      section = "dairy";
      steerAt = -1;
      heiferAt = -1;
      continue;
    }
    if (/^Steers\b/i.test(flat) && /Heifers/i.test(flat)) {
      if (section !== "dairy") section = "feeders";
      continue;
    }
    if (/AVG\.\s*Price/i.test(line) || (/^Weight\b/i.test(flat) && /\bBulk\b/i.test(line))) {
      const avgHits = [...line.matchAll(/AVG\.\s*Price/gi)].map((m) => m.index ?? 0);
      const bulkHits = [...line.matchAll(/\bBulk\b/gi)].map((m) => m.index ?? 0);
      if (avgHits.length >= 2) {
        steerAt = avgHits[0];
        heiferAt = avgHits[1];
      } else if (bulkHits.length >= 2) {
        steerAt = bulkHits[0];
        heiferAt = bulkHits[1];
      }
      if (section === "cows") section = "feeders";
      continue;
    }
    if (section === "done") continue;
    if (section === "cows") {
      if (/bred|pairs|stock cows|calf/i.test(flat)) continue;
      const trimmed = line.trim();
      const vale = trimmed.match(/^([A-Za-z][A-Za-z0-9 /#()-]+?)\s{2,}(\d+\.\d{2})-(\d+\.\d{2})\s+(\d+\.\d{2}|-)\s*$/);
      const jerome = trimmed.match(/^([A-Za-z][A-Za-z0-9 /#()-]+?)\s{2,}(\d+\.\d{2})-(\d+\.\d{2})\s*$/);
      const hit = vale ?? jerome;
      if (!hit) continue;
      const label = hit[1].trim();
      const lo = Number(hit[2]);
      const hi = Number(hit[3]);
      if (lo >= 900) continue;
      const top = vale && hit[4] !== "-" ? Number(hit[4]) : undefined;
      const kind = /bull/i.test(label) ? `slaughter-bull.${token(label)}` : `cow.${token(label)}`;
      pushProducerTick(out, {
        ...base,
        kind,
        commodity: label,
        label: `${market} ${label}`,
        classGrade: top ? `${label}, bulk ${lo}-${hi}, top ${top}` : `${label}, ${lo}-${hi}`,
        price: rangeMid(lo, hi),
        lo,
        hi,
      });
      continue;
    }
    const weight = flat.match(/^(\d{3}-\d{3,}#|\d{3}# and up|900# and up|900 and up)(?=\s|$)/i);
    if (!weight || steerAt < 0 || heiferAt < 0) continue;
    const band = token(weight[1]);
    const dairy = section === "dairy";
    type Side = { price: number; lo: number; hi: number; top?: number; index: number };
    const sides: Side[] = [];
    if (/AVG\.\s*Price/i.test(text)) {
      for (const hit of line.matchAll(/(\d+\.\d{2})\s+(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)/g)) {
        const price = Number(hit[1]);
        const lo = Number(hit[2]);
        const hi = Number(hit[3]);
        if (price > 900 || lo > 900) continue;
        sides.push({ price, lo, hi, index: hit.index ?? 0 });
      }
    } else {
      for (const hit of line.matchAll(/(\d+\.\d{2})-(\d+\.\d{2})/g)) {
        const lo = Number(hit[1]);
        const hi = Number(hit[2]);
        if (lo > 900) continue;
        const after = line.slice((hit.index ?? 0) + hit[0].length);
        const topHit = after.match(/^\s+(\d+\.\d{2})\b/);
        const top = topHit ? Number(topHit[1]) : undefined;
        sides.push({ price: rangeMid(lo, hi), lo, hi, top, index: hit.index ?? 0 });
      }
    }
    const splitAt = (steerAt + heiferAt) / 2;
    const steer = sides.length >= 2 ? sides[0] : sides[0] && sides[0].index < splitAt ? sides[0] : null;
    const heifer = sides.length >= 2 ? sides[1] : sides[0] && sides[0].index >= splitAt ? sides[0] : null;
    if (steer) {
      pushProducerTick(out, {
        ...base,
        kind: `${dairy ? "dairy-steer" : "feeder-steer"}.${band}`,
        commodity: dairy ? "Dairy steers" : "Steers",
        label: `${market} ${dairy ? "dairy steers" : "steers"} ${weight[1]}`,
        classGrade: `${weight[1]}, ${steer.lo}-${steer.hi}${"top" in steer && steer.top ? `, top ${steer.top}` : ""}`,
        price: steer.price,
        lo: steer.lo,
        hi: steer.hi,
      });
    }
    if (heifer) {
      pushProducerTick(out, {
        ...base,
        kind: `${dairy ? "dairy-heifer" : "feeder-heifer"}.${band}`,
        commodity: dairy ? "Dairy heifers" : "Heifers",
        label: `${market} ${dairy ? "dairy heifers" : "heifers"} ${weight[1]}`,
        classGrade: `${weight[1]}, ${heifer.lo}-${heifer.hi}${"top" in heifer && heifer.top ? `, top ${heifer.top}` : ""}`,
        price: heifer.price,
        lo: heifer.lo,
        hi: heifer.hi,
      });
    }
  }
  return dedupeTicks(out);
}

function shouldCollectMda(): boolean {
  const only = env("TICKS_AMS_ONLY_SLUGS")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (/^(1|true|yes)$/i.test(env("TICKS_AMS_LEFTOVERS_ONLY")) && only.length === 0) return false;
  if (only.length === 0) return true;
  return only.some((s) => s === "mda" || s === "mda_mo" || s === "stocker");
}

async function collectMda(rows: AmsTick[], failed: AmsFailed[], sources: string[]): Promise<void> {
  try {
    const stockerHtml = await fetchText(MDA_STOCKER_URL);
    const slaughterHtml = await fetchText(MDA_SLAUGHTER_URL);
    const parsed = [...parseMdaStocker(stockerHtml), ...parseMdaSlaughter(slaughterHtml)];
    if (parsed.length === 0) throw new Error("MDA HTML had no parseable stocker or slaughter print");
    if (parsed.some((row) => !row.source.includes(MO_DATA_POLICY_DISCLAIMER) || !row.sourceUrl)) {
      throw new Error("refusing to emit an MDA row without the State of Missouri disclaimer");
    }
    rows.push(...parsed);
    sources.push("MDA_MO Missouri Stocker Formula");
    sources.push("MDA_MO Missouri Weekly Direct Slaughter");
  } catch (err) {
    failed.push({
      id: "mda_mo",
      source: "MDA_MO Missouri Dept of Agriculture Market News",
      sourceUrl: MDA_STOCKER_URL,
      reason: err instanceof Error ? err.message : String(err),
    });
  }
}

function shouldCollectProducers(): boolean {
  const only = env("TICKS_AMS_ONLY_SLUGS")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (/^(1|true|yes)$/i.test(env("TICKS_AMS_LEFTOVERS_ONLY")) && only.length === 0) return false;
  if (only.length === 0) return true;
  return only.some((s) => s === "jerome" || s === "vale" || s === "producers");
}

async function collectProducers(
  rows: AmsTick[],
  failed: AmsFailed[],
  sources: string[],
  tmpDir: string,
): Promise<void> {
  let posts: { barn: ProducerBarnId; postUrl: string }[] = [];
  try {
    posts = producerLatestPosts(await fetchText(PRODUCERS_INDEX));
  } catch (err) {
    failed.push({
      id: "private_producers",
      source: "Producers Livestock market reports",
      sourceUrl: PRODUCERS_INDEX,
      reason: err instanceof Error ? err.message : String(err),
    });
    return;
  }
  failed.push(...producerMissingPostFailures(posts));
  for (const post of posts) {
    const market = PRODUCER_BARNS[post.barn].market;
    try {
      const postHtml = await fetchText(post.postUrl);
      const pdfUrl = producerPdfUrl(postHtml);
      if (!pdfUrl) throw new Error(`no PDF on ${post.postUrl}`);
      const fetched = await fetchBytes(pdfUrl);
      if (!isPdf(fetched.bytes)) throw new Error(`not a PDF (${fetched.contentType || "unknown"})`);
      const pdfPath = join(tmpDir, `producers-${post.barn}.pdf`);
      writeFileSync(pdfPath, fetched.bytes);
      const parsed = parseProducersLivestockReport(pdfToText(pdfPath), post.barn, pdfUrl);
      if (parsed.length === 0) throw new Error("PDF had no parseable $/cwt print");
      if (parsed.some((row) => !row.source || !row.sourceUrl)) {
        throw new Error("refusing to emit a producers row without source and sourceUrl");
      }
      rows.push(...parsed);
      sources.push(market);
    } catch (err) {
      failed.push({
        id: `private_producers_${post.barn}`,
        source: market,
        sourceUrl: post.postUrl,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }
}

export const TREASURE_VALLEY_INDEX = "https://www.treasurevalleylivestock.com/";
export const TREASURE_VALLEY_MARKET = "Treasure Valley Livestock Auction, Caldwell ID";
export const TREASURE_VALLEY_SOURCE = "Treasure Valley / Caldwell ID";

export type TreasureValleySheet = "friday-beef" | "friday-dairy" | "feeder-special" | "saturday";

const TREASURE_VALLEY_SHEET_ORDER: readonly TreasureValleySheet[] = [
  "friday-beef",
  "friday-dairy",
  "feeder-special",
  "saturday",
];

const TREASURE_VALLEY_SHEET_LABEL: Record<TreasureValleySheet, string> = {
  "friday-beef": "Friday beef",
  "friday-dairy": "Friday dairy",
  "feeder-special": "Feeder special",
  saturday: "Saturday",
};

const TV_ROW_RE =
  /^(\d+)\s+hd\s+(\d+)\s+to\s+(\d+)\s+lbs?\s+\(([\d,]+)\)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})\s+(cwt|hd)\b/i;

function treasureValleySheet(href: string, label: string): TreasureValleySheet | null {
  const blob = `${href} ${label}`.toLowerCase();
  if (/dairy/.test(blob)) return "friday-dairy";
  if (/beef/.test(blob)) return "friday-beef";
  if (/feeder/.test(blob)) return "feeder-special";
  if (/saturday/.test(blob)) return "saturday";
  return null;
}

/** Current hub buttons only. href is the live PDF; title= often still points at an old file. */
export function treasureValleyPdfPosts(html: string): { sheet: TreasureValleySheet; pdfUrl: string; label: string }[] {
  const section = html.split(/Full Market Reports/i)[1]?.split(/Latest Updates/i)[0] ?? "";
  const out: { sheet: TreasureValleySheet; pdfUrl: string; label: string }[] = [];
  const seen = new Set<TreasureValleySheet>();
  for (const match of section.matchAll(/<a\b([^>]*)>([^<]*)<\/a>/gi)) {
    const attrs = match[1] ?? "";
    const label = (match[2] ?? "").replace(/\s+/g, " ").trim();
    const href = attrs.match(/\bhref="([^"]+)"/i)?.[1] ?? "";
    if (!href || /caldwelllivestock\.com/i.test(href)) continue;
    if (!/^https?:\/\/(?:www\.)?treasurevalleylivestock\.com\/wp-content\/uploads\/.+\.pdf(?:$|\?)/i.test(href)) continue;
    const sheet = treasureValleySheet(href, label);
    if (!sheet || seen.has(sheet)) continue;
    seen.add(sheet);
    out.push({ sheet, pdfUrl: href.replace(/^http:\/\//i, "https://"), label });
  }
  return out.sort(
    (a, b) => TREASURE_VALLEY_SHEET_ORDER.indexOf(a.sheet) - TREASURE_VALLEY_SHEET_ORDER.indexOf(b.sheet),
  );
}

function tvMoney(raw: string): number {
  return Number(raw.replace(/,/g, ""));
}

function tvDate(text: string): string | null {
  const m = text.match(/Date:\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/i);
  if (!m) return null;
  const year = Number(m[3]);
  if (year < 1990 || year > 2100) return null;
  return `${m[3]}-${m[1].padStart(2, "0")}-${m[2].padStart(2, "0")}`;
}

function tvClass(
  sheet: TreasureValleySheet,
  cls: string,
): { group: AmsGroup; kind: string; commodity: string } | null {
  const name = cls.replace(/\s+/g, " ").trim().toLowerCase();
  if (/pair|stk|stock|baby|goat/.test(name)) return null;
  if (sheet === "saturday") {
    if (name === "lambs" || name === "lamb") return { group: "sheep", kind: "lamb", commodity: "Lambs" };
    if (name === "ewes" || name === "ewe") return { group: "sheep", kind: "ewe", commodity: "Ewes" };
    if (name === "wethers" || name === "wether") return { group: "sheep", kind: "wether", commodity: "Wethers" };
    if (name === "bucks" || name === "buck") return { group: "sheep", kind: "buck", commodity: "Bucks" };
    return null;
  }
  const dairy = sheet === "friday-dairy";
  if (name === "steers" || name === "steer") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-steer" : "feeder-steer",
      commodity: dairy ? "Dairy steers" : "Steers",
    };
  }
  if (name === "heifers" || name === "heifer") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-heifer" : "feeder-heifer",
      commodity: dairy ? "Dairy heifers" : "Heifers",
    };
  }
  if (name === "cows" || name === "cow") {
    return { group: "cattle", kind: dairy ? "dairy-cow" : "cow", commodity: dairy ? "Dairy cows" : "Cows" };
  }
  if (name === "bulls" || name === "bull") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-bull" : "slaughter-bull",
      commodity: dairy ? "Dairy bulls" : "Bulls",
    };
  }
  if (name === "heiferettes" || name === "heiferette") {
    return { group: "cattle", kind: "heiferette", commodity: "Heiferettes" };
  }
  if (name === "steer calfs" || name === "steer calves" || name === "steer calf") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-steer-calf" : "steer-calf",
      commodity: dairy ? "Dairy steer calves" : "Steer calves",
    };
  }
  if (name === "heifer calfs" || name === "heifer calves" || name === "heifer calf") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-heifer-calf" : "heifer-calf",
      commodity: dairy ? "Dairy heifer calves" : "Heifer calves",
    };
  }
  if (name === "bull calfs" || name === "bull calves" || name === "bull calf") {
    return {
      group: "cattle",
      kind: dairy ? "dairy-bull-calf" : "bull-calf",
      commodity: dairy ? "Dairy bull calves" : "Bull calves",
    };
  }
  return null;
}

/**
 * Treasure Valley (Caldwell ID) sale sheets. $/cwt rows only — pairs, stock
 * cows, baby calves, and $/head goats stay off, same custody as Jerome and Vale.
 */
export function parseTreasureValleyReport(
  text: string,
  sheet: TreasureValleySheet,
  sourceUrl: string,
): AmsTick[] {
  const asOf = tvDate(text);
  if (!asOf) return [];
  const sale = TREASURE_VALLEY_SHEET_LABEL[sheet];
  const sheetId = sheet.replace(/-/g, "_");
  const out: AmsTick[] = [];
  let cls = "";
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line) continue;
    const classHit = line.match(/^Class:\s+(.+)$/i);
    if (classHit) {
      cls = classHit[1].trim();
      continue;
    }
    if (/^\d+\s+total\b/i.test(line)) {
      cls = "";
      continue;
    }
    if (!cls) continue;
    const row = line.match(TV_ROW_RE);
    if (!row) continue;
    if (!/^cwt$/i.test(row[8])) continue;
    const spec = tvClass(sheet, cls);
    if (!spec) continue;
    const head = Number(row[1]);
    const wtLo = Number(row[2]);
    const wtHi = Number(row[3]);
    const avgWt = tvMoney(row[4]);
    const lo = tvMoney(row[5]);
    const price = tvMoney(row[6]);
    const hi = tvMoney(row[7]);
    const wtMin = spec.group === "sheep" ? 40 : 150;
    const wtMax = spec.group === "sheep" ? 500 : 3200;
    if (!Number.isFinite(price) || price < 20 || price > 900) continue;
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo < 20 || hi > 900 || lo > hi) continue;
    if (!Number.isFinite(avgWt) || avgWt < wtMin || avgWt > wtMax) continue;
    if (!Number.isFinite(wtLo) || !Number.isFinite(wtHi) || wtLo > wtHi) continue;
    const id = ["cattle", "private_treasure_valley_caldwell", sheetId, spec.kind, `${wtLo}_${wtHi}`].join(".");
    const tickId = spec.group === "sheep" ? id.replace(/^cattle\./, "sheep.") : id;
    out.push({
      id: tickId,
      group: spec.group,
      commodity: spec.commodity,
      label: `${TREASURE_VALLEY_MARKET} ${sale} ${spec.commodity} ${wtLo}-${wtHi} lb`,
      market: TREASURE_VALLEY_MARKET,
      classGrade: `${sale}, ${spec.commodity}, ${wtLo}-${wtHi} lb, avg wt ${avgWt}, ${head} head, ${lo}-${hi}`,
      unit: "$/cwt",
      price: roundMoney(price),
      lo: roundMoney(lo),
      hi: roundMoney(hi),
      asOf,
      source: TREASURE_VALLEY_SOURCE,
      sourceUrl,
      reportDate: asOf,
      series: tickId,
      internalSourceOnly: true,
    });
  }
  return dedupeTicks(out);
}

function shouldCollectTreasureValley(): boolean {
  const only = env("TICKS_AMS_ONLY_SLUGS")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (/^(1|true|yes)$/i.test(env("TICKS_AMS_LEFTOVERS_ONLY")) && only.length === 0) return false;
  if (only.length === 0) return true;
  return only.some((s) =>
    ["treasure", "treasure-valley", "caldwell", "tvla", "private_treasure_valley_caldwell"].includes(s),
  );
}

async function fetchTreasureValleyPdf(pdfUrl: string): Promise<{ url: string; bytes: Uint8Array }> {
  const httpsUrl = pdfUrl.replace(/^http:\/\//i, "https://");
  const httpUrl = httpsUrl.replace(/^https:\/\//i, "http://");
  let last = "";
  for (const url of httpsUrl === httpUrl ? [httpsUrl] : [httpsUrl, httpUrl]) {
    try {
      const fetched = await fetchBytes(url);
      if (!isPdf(fetched.bytes)) throw new Error(`not a PDF (${fetched.contentType || "unknown"})`);
      return { url, bytes: fetched.bytes };
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
  }
  throw new Error(last || `${pdfUrl} no PDF`);
}

async function collectTreasureValley(
  rows: AmsTick[],
  failed: AmsFailed[],
  sources: string[],
  tmpDir: string,
): Promise<void> {
  let posts: { sheet: TreasureValleySheet; pdfUrl: string; label: string }[] = [];
  try {
    posts = treasureValleyPdfPosts(await fetchText(TREASURE_VALLEY_INDEX));
    if (posts.length === 0) throw new Error("no current market-report PDFs on the hub");
  } catch (err) {
    failed.push({
      id: "private_treasure_valley_caldwell",
      source: TREASURE_VALLEY_SOURCE,
      sourceUrl: TREASURE_VALLEY_INDEX,
      reason: err instanceof Error ? err.message : String(err),
    });
    return;
  }
  for (const post of posts) {
    const label = `${TREASURE_VALLEY_SOURCE} ${TREASURE_VALLEY_SHEET_LABEL[post.sheet]}`;
    try {
      const fetched = await fetchTreasureValleyPdf(post.pdfUrl);
      const pdfPath = join(tmpDir, `treasure-valley-${post.sheet}.pdf`);
      writeFileSync(pdfPath, fetched.bytes);
      const parsed = parseTreasureValleyReport(pdfToText(pdfPath), post.sheet, fetched.url);
      if (parsed.length === 0) throw new Error("PDF had no parseable $/cwt print");
      if (parsed.some((row) => !row.source || !row.sourceUrl || row.internalSourceOnly !== true)) {
        throw new Error("refusing to emit a Treasure Valley row without source, sourceUrl, and internalSourceOnly");
      }
      if (parsed.some((row) => /caldwelllivestock\.com/i.test(row.sourceUrl))) {
        throw new Error("refusing caldwelllivestock.com (Texas barn)");
      }
      rows.push(...parsed);
      sources.push(label);
    } catch (err) {
      failed.push({
        id: `private_treasure_valley_caldwell_${post.sheet.replace(/-/g, "_")}`,
        source: label,
        sourceUrl: post.pdfUrl,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }
}


export async function collectAmsNational(opts?: { dir?: string; pauseMs?: number }): Promise<AmsSnapshot> {
  const dir = opts?.dir ?? amsNationalDir();
  const pauseMs = opts?.pauseMs ?? Number(env("TICKS_AMS_PAUSE_MS") || "1200");
  const reports = collectReportFilter();
  const rows: AmsTick[] = [];
  const failed: AmsFailed[] = [];
  const sources: string[] = [];
  mkdirSync(dir, { recursive: true });
  const tmpDir = join(dir, "tmp");
  mkdirSync(tmpDir, { recursive: true });

  for (const report of reports) {
    const label = `AMS_${report.slug} ${report.title}`;
    const candidates = await officialPdfCandidates(report);
    let parsed: AmsTick[] = [];
    let usedUrl = candidates[0] ?? MNREPORTS_PDF(report.slug);
    let lastErr = "";
    for (const pdfUrl of candidates) {
      try {
        const fetched = await fetchBytes(pdfUrl);
        if (!isPdf(fetched.bytes)) {
          lastErr = `official host did not return a PDF (content-type ${fetched.contentType || "unknown"})`;
          continue;
        }
        const pdfPath = join(tmpDir, `AMS_${report.slug}.pdf`);
        writeFileSync(pdfPath, fetched.bytes);
        const text = pdfToText(pdfPath);
        parsed = parseAmsReportText(text, report, pdfUrl);
        usedUrl = pdfUrl;
        if (parsed.length > 0) break;
        const liveMn = /\/mnreports\//i.test(pdfUrl) && !/esmis\.nal\.usda\.gov/i.test(pdfUrl);
        if (liveMn && cattleReportIntentionalEmpty(text)) {
          lastErr = "official PDF reported no trades / not established this week";
          break;
        }
        lastErr = "official PDF had no parseable hay/cattle/sheep/grain/wool/dairy/hogs/produce/egg/cold-storage/chicken/grocery-retail/cotton/grass-fed/production-cost/ag-energy/feedstuff/ethanol/rice/by-product/actual-slaughter print";
      } catch (err) {
        lastErr = err instanceof Error ? err.message : String(err);
      }
    }
    if (parsed.length > 0) {
      rows.push(...parsed);
      sources.push(label);
    } else {
      failed.push({
        id: `ams_${report.slug}`,
        source: label,
        sourceUrl: usedUrl,
        reason: lastErr || "no official PDF body",
      });
    }
    if (pauseMs > 0) await pause(pauseMs);
  }

  if (shouldCollectProducers()) {
    await collectProducers(rows, failed, sources, tmpDir);
  }
  const collectMdaThisPass = shouldCollectMda();
  if (collectMdaThisPass) {
    await collectMda(rows, failed, sources);
  }

  if (shouldCollectTreasureValley()) {
    await collectTreasureValley(rows, failed, sources, tmpDir);
  }

  let mbSnap: MbSnapshot | null = null;
  if (shouldCollectMbCattle()) {
    try {
      mbSnap = await collectMbCattle();
      if (mbSnap.killed || mbSnap.rows.length === 0) {
        failed.push(
          ...mbSnap.failed.map((row) => ({
            id: row.id,
            source: row.source,
            sourceUrl: row.sourceUrl,
            reason: row.reason,
          })),
        );
      }
    } catch (err) {
      failed.push({
        id: "mb_ag",
        source: MB_SOURCE_NAME,
        sourceUrl: MB_SOURCE_PAGE,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  }

  const asOf = rows.map((r) => r.asOf).sort().at(-1) ?? null;
  let snap: AmsSnapshot = finishSnapshot({
    ok: true,
    product: PRODUCT_ID,
    fetchedAt: new Date().toISOString(),
    asOf,
    rows,
    failed,
    sources,
  });
  const filteredSlugs = [
    ...reports.map((r) => r.slug),
    ...(shouldCollectProducers() ? ["private_producers_jerome", "private_producers_vale"] : []),
    ...(shouldCollectTreasureValley() ? ["private_treasure_valley_caldwell"] : []),
    ...(collectMdaThisPass ? ["mda_mo"] : []),
  ];
  const prev = readAmsSnapshot(dir);
  if (prev && prev.rows.length > 0) {
    if (reports.length < AMS_NATIONAL_REPORTS.length) {
      snap = mergePartialAmsSnapshot(prev, snap, filteredSlugs);
    } else if (failed.length > 0) {
      snap = mergeFailedAmsSlugs(prev, snap);
    }
  }
  if (mbSnap) {
    const folded = foldMbIntoRows(snap.rows, mbSnap);
    const droppedMb = mbSnap.killed != null;
    const addedMb = !droppedMb && mbSnap.rows.length > 0;
    snap = {
      ...snap,
      rows: folded,
      sources: droppedMb
        ? snap.sources.filter((label) => label !== MB_SOURCE_NAME)
        : addedMb && !snap.sources.includes(MB_SOURCE_NAME)
          ? [...snap.sources, MB_SOURCE_NAME]
          : snap.sources,
    };
  }
  snap = {
    ...snap,
    tickCount: snap.rows.length,
    sourceCount: publicTicksCatalog(snap.rows).sourceCount,
    asOf: snap.rows.map((row) => row.asOf).sort().at(-1) ?? snap.asOf,
  };
  writeAmsSnapshot(snap, dir);
  return snap;
}

function isMain(): boolean {
  const entry = process.argv[1] ? resolve(process.argv[1]) : "";
  return Boolean(entry && import.meta.url === `file://${entry}`);
}

if (isMain()) {
  collectAmsNational()
    .then((snap) => {
      console.log(
        JSON.stringify(
          {
            product: snap.product,
            fetchedAt: snap.fetchedAt,
            asOf: snap.asOf,
            tickCount: snap.tickCount,
            sourceCount: snap.sourceCount,
            sources: snap.sources,
            failed: snap.failed,
            snapshot: amsSnapshotPath(),
            ids: snap.rows.map((r) => r.id),
          },
          null,
          2,
        ),
      );
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

