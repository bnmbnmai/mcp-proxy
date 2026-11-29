# NIOSH Fire Fighter Fatality Investigation reports — x402 door

Official **NIOSH Fire Fighter Fatality Investigation and Prevention Program (FFFIPP)** investigation-report text extracted from public PDFs on `www.cdc.gov` (`/niosh/firefighters/programs/pdfs/…pdf`). Work of the United States Government. **17 USC 105.** Does not invent investigation text. Report slides (`*RS.pdf`) are not this SKU.

Always listed on well-known / OpenAPI / llms.txt / shop catalog. Unpaid `GET /niosh-fffipp` is HTTP 402. MCP at `/mcp` generates a `niosh-fffipp` tool from live well-known.

v1 seeds **3** official reports: F2024-04 (Kansas, February 2025), F2025-04 (Maryland, March 2026), and F2025-12 (Indiana, April 2026).

## Paths

| Path | Auth | Price |
|---|---|---|
| `GET /niosh-fffipp` | unpaid → **HTTP 402** | default newest 10 **$0.05** (`50000` atomic); `?id=` one official text **$0.02** (`20000` atomic) |
| `GET /niosh-fffipp/manifest.json` | free | HTTP 200 report id / title / state / report month. No narrative. No PDF URL. `?q=` searches those catalog fields only. |

Receive USDC on Base at **`0xf59621FC406D266e18f314Ae18eF0a33b8401004`**.

## Source of truth

- Official program index (not sold): https://www.cdc.gov/niosh/firefighters/fffipp/
- Official report PDFs: `https://www.cdc.gov/niosh/firefighters/programs/pdfs/`
- Attribution: **National Institute for Occupational Safety and Health. Work of the United States Government; 17 U.S.C. § 105.**
- License: **17 USC 105**

## Egress

`cdc.gov` often returns **HTTP 403** (Akamai) from cloud-VM egress. `fetchNioshBytes` raises `NIOSH_EGRESS_BLOCKED` on HTTP 401/403 and does not invent report text. A blocked live collect keeps any cards already cached and records the egress error on the snapshot.

Collect this door from **media-box egress** (the door host), the same way other doors read a local cache. Tests use `src/fixtures/niosh-fffipp/` and do not call `cdc.gov`. With `NIOSH_FFFIPP_HTML_DIR` or `NIOSH_FFFIPP_DIR` set to fixtures, `fetchedPdfs` stays 0.

Free manifest cards omit `body` and `sourceUrl`. A free `?q=` does not match the narrative or the PDF filename. The program index URL may stay on `sources.index`. Paid `GET /niosh-fffipp` keeps the report text and the official PDF URL.

`data/niosh-fffipp/` is gitignored. The repo ships a bundled seed at `src/fixtures/niosh-fffipp/seed-snapshot.json` used when `NIOSH_FFFIPP_DIR` is unset, so a restart serves the three seeded reports before a media-box collect.

This repo does **not** own the bnm.farm lander card. Paste the card below after the door host is updated. Count hydrates from `GET /niosh-fffipp/manifest.json` (`cardCount`).

```html
<article class="card">
  <p class="kicker">Product</p>
  <h2 class="product">NIOSH FFFIPP</h2>
  <p class="facts" id="niosh-fffipp-facts">NIOSH Fire Fighter Fatality Investigation report text. Live: <strong>…</strong> official texts. $0.02 one text / $0.05 newest 10.</p>
  <a class="primary" href="https://ticks.bnm.farm/niosh-fffipp">Endpoint</a>
  <a href="https://ticks.bnm.farm/niosh-fffipp/manifest.json">Manifest</a>
</article>
```

## Apollo apply

Build + restart **only** `idaho-ticks-x402.service`. Do not touch hay data files. Do not restart any other unit. Do not collect from a cloud VM; `cdc.gov` 403s there.

```bash
cd ~/projects/mcp-proxy
export NIOSH_FFFIPP_DIR=$HOME/projects/mcp-proxy/data/niosh-fffipp
mkdir -p "$NIOSH_FFFIPP_DIR"
# first apply can copy the bundled seed into the writable cache
# cp src/fixtures/niosh-fffipp/seed-snapshot.json "$NIOSH_FFFIPP_DIR/snapshot.json"
npm run build
sudo systemctl restart idaho-ticks-x402.service
```

Collector, **on the media box** (after the restart, when a larger bag is wanted):

```bash
export NIOSH_FFFIPP_DIR=$HOME/projects/mcp-proxy/data/niosh-fffipp
NIOSH_FFFIPP_LIMIT=6 npm run collect:niosh-fffipp
```

A 403 is stored as `egress` / `reason` (`NIOSH_EGRESS_BLOCKED`). It does not replace a good cache with invented cards.
