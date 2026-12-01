import assert from "node:assert/strict";
import {
  firstOfficialPdf,
  isPdfContentType,
  isPdfMagic,
  looksLikePdfUrl,
  officialDocumentCandidates,
} from "./official-index-door.js";

const NSIA_HOSTS = ["nsia.no"];
const TAIC_HOSTS = ["taic.org.nz"];
const USDA_HOSTS = ["oig.usda.gov"];

const NSIA_PAGE = `<html><body>
  <img src="/Aviation/Aviation/Published-reports/2026-08?iid=42096&amp;pid=SHT-Report-Files.Native-InnerFile-File&amp;adjust=1&amp;x=500&amp;y=296" alt="LN-AZE.jpg">
  <div class="report-info-section">
    <h4>Downloads</h4>
    <a href="/Aviation/Aviation/Published-reports/2026-08?pid=SHT-Report-ReportFile&amp;attach=1" class="report-file-attachment" rel="nofollow">
      <div class="pdf-icon">Report on aviation incident at Skien Airport</div>
    </a>
  </div>
</body></html>`;

const TAIC_PAGE = `<html><body>
  <div class="download-reports-container">
    <div class="download-report">
      <span class="download-report__label">Download full report</span>
      <a href="/sites/default/files/reports/2026-11/RO-2025-108%20Final%20Report.pdf" class="btn btn--primary">
        Full report (PDF 7.32 MB)
      </a>
    </div>
  </div>
  <a href="https://taic.org.nz/sites/default/files/inquiry/documents/RO-2022-103%20Final%20Report.pdf">related earlier inquiry</a>
</body></html>`;

const EXISTING_PDF_PAGE = `<html><body>
  <a href="/reports/audit-2026.pdf">Audit report</a>
  <a href="/reports/audit-2026?pid=SHT-Report-ReportFile&amp;attach=1">also an attach link</a>
</body></html>`;

async function main(): Promise<void> {
  assert.equal(isPdfMagic(new TextEncoder().encode("%PDF-1.7 rest")), true);
  assert.equal(isPdfMagic(new TextEncoder().encode("<html>")), false);
  assert.equal(isPdfMagic(new Uint8Array()), false);
  assert.equal(isPdfContentType("application/pdf"), true);
  assert.equal(isPdfContentType("application/pdf; charset=binary"), true);
  assert.equal(isPdfContentType("text/html"), false);
  assert.equal(isPdfContentType(null), false);

  assert.equal(looksLikePdfUrl("https://taic.org.nz/sites/default/files/reports/2026-11/RO-2025-108%20Final%20Report.pdf"), true);
  assert.equal(looksLikePdfUrl("https://www.nsia.no/Aviation/Aviation/Published-reports/2026-08?pid=SHT-Report-ReportFile&attach=1"), false);
  assert.equal(looksLikePdfUrl("https://oig.usda.gov/files/report.pdf"), true);

  const nsiaPage = "https://www.nsia.no/Aviation/Aviation/Published-reports/2026-08";
  assert.equal(
    firstOfficialPdf(NSIA_PAGE, nsiaPage, NSIA_HOSTS),
    null,
    "NSIA report pages have no .pdf href; firstOfficialPdf stays null",
  );
  const nsiaCands = officialDocumentCandidates(NSIA_PAGE, nsiaPage, NSIA_HOSTS);
  assert.deepEqual(nsiaCands, [
    "https://www.nsia.no/Aviation/Aviation/Published-reports/2026-08?pid=SHT-Report-ReportFile&attach=1",
  ]);
  assert.equal(
    nsiaCands.some((url) => /Native-InnerFile-File/i.test(url)),
    false,
    "NSIA image module links are not document candidates",
  );

  const taicPage = "https://www.taic.org.nz/inquiry/ro-2025-108";
  assert.equal(
    firstOfficialPdf(TAIC_PAGE, taicPage, TAIC_HOSTS),
    "https://www.taic.org.nz/sites/default/files/reports/2026-11/RO-2025-108%20Final%20Report.pdf",
    "TAIC full-report hrefs with %20 in the filename are official PDFs",
  );

  const usdaPage = "https://www.oig.usda.gov/reports/list/audit";
  assert.equal(
    firstOfficialPdf(EXISTING_PDF_PAGE, usdaPage, USDA_HOSTS),
    "https://www.oig.usda.gov/reports/audit-2026.pdf",
    "existing doors still resolve a .pdf href first, even when an attach link is also present",
  );
  assert.deepEqual(
    officialDocumentCandidates(EXISTING_PDF_PAGE, usdaPage, USDA_HOSTS),
    ["https://www.oig.usda.gov/reports/audit-2026?pid=SHT-Report-ReportFile&attach=1"],
  );

  const skipped = firstOfficialPdf(
    `<a href="/files/semiannual-report.pdf">semiannual</a><a href="/files/real.pdf">real</a>`,
    usdaPage,
    USDA_HOSTS,
  );
  assert.equal(skipped, "https://www.oig.usda.gov/files/real.pdf");

  console.log("official-index-door resolver tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
