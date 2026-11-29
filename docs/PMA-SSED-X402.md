# FDA CDRH PMA SSED and approval-order text — x402 door

Official **FDA CDRH Premarket Approval Summary of Safety and Effectiveness Data ("B" PDFs) and approval-order ("A" PDFs)** extracted from public PDFs on `www.accessdata.fda.gov` (`/cdrh_docs/pdfYY/P######A.pdf` and `P######B.pdf`). Work of the United States Government. **17 USC 105.** Does not invent order or SSED text. Does not sell labeling ("C"/"D"), the PMA database HTML, or the openFDA `device/pma` index (that index has no review body).

Always listed on well-known / OpenAPI / llms.txt / shop catalog. Unpaid `GET /pma-ssed` is HTTP 402. MCP at `/mcp` generates a `pma-ssed` tool from live well-known.

v1 seeds **6** official texts: approval order and SSED for P250015 (PerQseal Elite, 2026-10-16), P260007 (Autus valve, 2026-10-01), and P250051 (Juveena, 2026-09-28). Each PDF is its own card, so `?id=` buys one document.

## Paths

| Path | Auth | Price |
|---|---|---|
| `GET /pma-ssed` | unpaid → **HTTP 402** | default newest 10 **$0.05** (`50000` atomic); `?id=` one official text **$0.02** (`20000` atomic) |
| `GET /pma-ssed/manifest.json` | free | HTTP 200 id / PMA number / device / applicant / date / product code / kind. No SSED or approval-order text. No PDF URL. `?q=` searches those catalog fields only. |

Receive USDC on Base at **`0xf59621FC406D266e18f314Ae18eF0a33b8401004`**.

## Source of truth

- Official PMA database (not sold): https://www.accessdata.fda.gov/scripts/cdrh/cfdocs/cfpma/pma.cfm
- Approval order: `https://www.accessdata.fda.gov/cdrh_docs/pdfYY/P######A.pdf`
- Summary of Safety and Effectiveness: `https://www.accessdata.fda.gov/cdrh_docs/pdfYY/P######B.pdf`
- Attribution: **FDA CDRH / Premarket Approval database**
- License: **17 USC 105**

Free manifest cards omit `body` and `sourceUrl`. A free `?q=` does not match review text or the PDF path. Paid `GET /pma-ssed` keeps the text and the official PDF URL.

`data/pma-ssed/` is gitignored. The repo ships a bundled seed at `src/fixtures/pma-ssed/seed-snapshot.json` used when `PMA_SSED_DIR` is unset.

This repo does **not** own the bnm.farm lander card. Paste the card below after the door host is updated. Count hydrates from `GET /pma-ssed/manifest.json` (`cardCount`).

```html
<article class="card">
  <p class="kicker">Product</p>
  <h2 class="product">PMA SSED</h2>
  <p class="facts" id="pma-ssed-facts">FDA CDRH PMA Summary of Safety and Effectiveness and approval-order text. Live: <strong>…</strong> official texts. $0.02 one text / $0.05 newest 10.</p>
  <a class="primary" href="https://ticks.bnm.farm/pma-ssed">Endpoint</a>
  <a href="https://ticks.bnm.farm/pma-ssed/manifest.json">Manifest</a>
</article>
```

## Apollo apply

Build + restart **only** `idaho-ticks-x402.service`. Do not touch hay data files. Do not restart any other unit.

```bash
cd ~/projects/mcp-proxy
export PMA_SSED_DIR=$HOME/projects/mcp-proxy/data/pma-ssed
mkdir -p "$PMA_SSED_DIR"
# first apply can copy the bundled seed into the writable cache
# cp src/fixtures/pma-ssed/seed-snapshot.json "$PMA_SSED_DIR/snapshot.json"
npm run build
sudo systemctl restart idaho-ticks-x402.service
```

Collector (later growth; not required for the seeded bag):

```bash
export PMA_SSED_DIR=$HOME/projects/mcp-proxy/data/pma-ssed
PMA_SSED_LIMIT=6 npm run collect:pma-ssed
```
