# FDA CBER biologics review text — x402 door

Official **FDA CBER Summary Basis for Regulatory Action** text extracted from public PDFs on `www.fda.gov` (`/media/{id}/download`). Twin of `/cder-reviews`. Work of the United States Government. **17 USC 105.** Does not invent review text. Does not sell the BLA approval index, approval letters, or CDER Integrated Reviews.

Always listed on well-known / OpenAPI / llms.txt / shop catalog. Unpaid `GET /cber-reviews` is HTTP 402. MCP at `/mcp` generates a `cber-reviews` tool from live well-known.

v1 seeds **4** official SBRAs: WASKYRA (BLA 125846, 2025-12-09), FESILTY (BLA 125833, 2025-12-16), ITVISMA (BLA 125856, 2025-11-24), and QIVIGY (BLA 125822, 2025-09-26). The proper name stays in the paid body, the same way `/cder-reviews` keeps the INN off the free card.

## Paths

| Path | Auth | Price |
|---|---|---|
| `GET /cber-reviews` | unpaid → **HTTP 402** | default newest 10 **$0.05** (`50000` atomic); `?id=` one official text **$0.02** (`20000` atomic) |
| `GET /cber-reviews/manifest.json` | free | HTTP 200 id / proprietary name / BLA / sponsor / action date. No proper name. No review text. No PDF URL. `?q=` searches those catalog fields only. |

Receive USDC on Base at **`0xf59621FC406D266e18f314Ae18eF0a33b8401004`**.

## Source of truth

- Official approval index (not sold): https://www.fda.gov/vaccines-blood-biologics/development-approval-process-cber/2025-biological-license-application-approvals
- Official SBRA PDFs: `https://www.fda.gov/media/{id}/download`
- Attribution: **FDA CBER**
- License: **17 USC 105**

Free manifest cards omit `body`, `properName`, and `sourceUrl`. A free `?q=` does not match the proper name or the media URL. Paid `GET /cber-reviews` keeps the review text and the official PDF URL.

`data/cber-reviews/` is gitignored. The repo ships a bundled seed at `src/fixtures/cber-reviews/seed-snapshot.json` used when `CBER_REVIEWS_DIR` is unset.

This repo does **not** own the bnm.farm lander card. Paste the card below after the door host is updated. Count hydrates from `GET /cber-reviews/manifest.json` (`cardCount`).

```html
<article class="card">
  <p class="kicker">Product</p>
  <h2 class="product">CBER Reviews</h2>
  <p class="facts" id="cber-reviews-facts">FDA CBER Summary Basis for Regulatory Action text. Live: <strong>…</strong> official texts. $0.02 one text / $0.05 newest 10.</p>
  <a class="primary" href="https://ticks.bnm.farm/cber-reviews">Endpoint</a>
  <a href="https://ticks.bnm.farm/cber-reviews/manifest.json">Manifest</a>
</article>
```

## Apollo apply

Build + restart **only** `idaho-ticks-x402.service`. Do not touch hay data files. Do not restart any other unit.

```bash
cd ~/projects/mcp-proxy
export CBER_REVIEWS_DIR=$HOME/projects/mcp-proxy/data/cber-reviews
mkdir -p "$CBER_REVIEWS_DIR"
# first apply can copy the bundled seed into the writable cache
# cp src/fixtures/cber-reviews/seed-snapshot.json "$CBER_REVIEWS_DIR/snapshot.json"
npm run build
sudo systemctl restart idaho-ticks-x402.service
```

Collector (later growth; not required for the seeded bag):

```bash
export CBER_REVIEWS_DIR=$HOME/projects/mcp-proxy/data/cber-reviews
CBER_REVIEWS_LIMIT=8 npm run collect:cber-reviews
```
