import { createServer } from "node:http";
import { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import {
  handleRequest,
  LLMS_PATH,
  MCP_PATH,
  OPENAPI_PATH,
  TICKS_PATH,
  WELL_KNOWN_PATH,
} from "./ticks-door.js";
import {
  assertNoForbiddenExtras,
  extraMcpToolNames,
  FIRM_CHECK_TOOL_NAME,
  findLiveSku,
  handleMcpJsonRpc,
  LIVE_ORIGIN,
  livePaidNames,
  livePaidPaths,
  MCP_CONNECT,
  mcpDiscovery,
  mcpToolDescriptors,
  resolveMcpCatalog,
  skusFromWellKnown,
} from "./ticks-mcp.js";

/** Must-have live doors. Count is taken from well-known, not hardcoded. */
const LIVE_WELL_KNOWN_REQUIRED = [
  "/ticks",
  "/import-alerts",
  "/mariners",
  "/mariners-d11",
  "/mariners-d7",
  "/mariners-d8",
  "/warning-letters",
  "/untitled-letters",
  "/awa",
  "/swisspar",
  "/pcac",
  "/ftc-wl",
  "/cfpb-orders",
  "/occ-cd",
  "/fdic-orders",
  "/frb-orders",
  "/ncua-orders",
  "/fincen-orders",
  "/ferc-orders",
  "/ofac-orders",
  "/bis-orders",
  "/cftc-orders",
  "/fifra-orders",
  "/denovo-orders",
  "/ttb-oic",
  "/air-letters",
  "/superfund-rods",
  "/ico-mpn",
  "/cma-ca98",
  "/ema-referrals",
  "/cder-reviews",
  "/npdes-permits",
  "/ofsted-inspections",
  "/form-483",
  "/gmp",
  "/gmp-md",
] as const;

async function withServer(
  envPatch: Record<string, string | undefined>,
  fn: (base: string) => Promise<void>,
): Promise<void> {
  const prev: Record<string, string | undefined> = {};
  const patch = {
    FORM_483_DIR: join(tmpdir(), "form-483-absent-mcp-"),
    GMP_DIR: join(tmpdir(), "gmp-absent-mcp-"),
    GMP_MD_DIR: join(tmpdir(), "gmp-md-absent-mcp-"),
    SHOP_REQUEST_LOG: "0",
    // MCP search fetches discoveryOrigin(). A host X402_RESOURCE_URL would send that
    // fetch at the live shop instead of this listener.
    X402_RESOURCE_URL: undefined,
    ...envPatch,
  };
  for (const [k, v] of Object.entries(patch)) {
    prev[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  const server = createServer((req, res) => {
    void handleRequest(req, res, 0);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

async function main(): Promise<void> {
  const liveWk = await fetch(`${LIVE_ORIGIN}${WELL_KNOWN_PATH}`);
  assert.equal(liveWk.status, 200, "live well-known must be reachable");
  const wk = (await liveWk.json()) as { resources: string[] };
  const livePaths = wk.resources.map((url) => new URL(url).pathname);
  assert.ok(livePaths.length >= 1, "live well-known lists paid GETs");
  for (const path of LIVE_WELL_KNOWN_REQUIRED) {
    assert.ok(livePaths.includes(path), `live well-known lists ${path}`);
  }
  assert.ok(!livePaths.includes("/sample"), "/sample is free discovery, not a paid MCP tool");
  assert.ok(livePaths.includes("/cma-ca98"), "live well-known lists /cma-ca98");
  assert.ok(livePaths.includes("/cder-reviews"), "live well-known lists /cder-reviews");
  assert.ok(livePaths.includes("/npdes-permits"), "live well-known lists /npdes-permits");
  assert.ok(livePaths.includes("/ofsted-inspections"), "live well-known lists /ofsted-inspections");

  const fromLive = skusFromWellKnown(wk);
  assert.deepEqual(livePaidPaths(fromLive), livePaths, "MCP tools === well-known resources");
  assert.equal(findLiveSku("cma-ca98", fromLive)?.path, "/cma-ca98");
  assert.equal(findLiveSku("/cma-ca98", fromLive)?.name, "cma-ca98");
  assert.equal(findLiveSku("economic_indicators", fromLive), undefined);
  assertNoForbiddenExtras(livePaidNames(fromLive));
  assertNoForbiddenExtras(livePaidPaths(fromLive));
  assert.ok(!livePaidNames(fromLive).includes("fred"));
  assert.ok(!livePaidNames(fromLive).includes("wasde"));
  assert.equal(fromLive[0]?.priceUsdc, "0.05");
  assert.ok(fromLive.every((sku) => sku.priceUsdc === "0.05"));
  assert.equal(
    mcpToolDescriptors(LIVE_ORIGIN, fromLive).length,
    livePaths.length + extraMcpToolNames().length,
    "one tool per live paid GET plus free search / firm-check and paid get-one / get-page",
  );
  assert.equal(MCP_CONNECT, `npx -y mcp-remote ${LIVE_ORIGIN}${MCP_PATH}`);

  const listed = await handleMcpJsonRpc(
    { jsonrpc: "2.0", id: 1, method: "tools/list" },
    { wellKnown: wk },
  );
  const tools = (listed as { result: { tools: { name: string }[] } }).result.tools;
  const extras = new Set(extraMcpToolNames());
  const paidTools = tools.filter((t) => !extras.has(t.name));
    assert.equal(paidTools.length, livePaths.length);
    assert.ok(tools.some((t) => t.name === "ema-referrals"));
    assert.ok(tools.some((t) => t.name === "cder-reviews"));
    assert.ok(tools.some((t) => t.name === "npdes-permits"));
    assert.ok(tools.some((t) => t.name === "ofsted-inspections"));
  assert.deepEqual(paidTools.map((t) => `/${t.name}`), livePaths);
  assert.ok(tools.some((t) => t.name === "search"));
  assert.ok(tools.some((t) => t.name === FIRM_CHECK_TOOL_NAME));
  assert.ok(tools.some((t) => t.name === "get-page"));
  assert.ok(tools.some((t) => t.name === "get-one"));
  assert.ok(tools.some((t) => t.name === "cma-ca98"));

  const unknown = await handleMcpJsonRpc(
    {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "not-a-shop-door", arguments: {} },
    },
    { wellKnown: wk },
  );
  assert.ok((unknown as { error?: { message?: string } }).error?.message?.includes("Unknown tool"));

  const futureWk = {
    resources: [...wk.resources, `${LIVE_ORIGIN}/future-door`],
  };
  const future = skusFromWellKnown(futureWk);
  assert.ok(future.some((sku) => sku.name === "future-door"), "new well-known SKU becomes a tool");
  assert.ok(future.some((sku) => sku.name === "cma-ca98"), "CMA stays a tool when well-known lists it");
  const futureList = await handleMcpJsonRpc(
    { jsonrpc: "2.0", id: 5, method: "tools/list" },
    { wellKnown: futureWk },
  );
  const futureTools = (futureList as { result: { tools: { name: string }[] } }).result.tools;
  assert.ok(futureTools.some((t) => t.name === "future-door"));
  assert.ok(futureTools.some((t) => t.name === "cma-ca98"));
  assert.ok(!livePaths.includes("/future-door"));
  assert.ok(livePaths.includes("/cma-ca98"));

  await withServer(
    { X402_SKIP_SETTLE: "1", X402_USDC_ATOMIC: "" },
    async (base) => {
      const shop = (await (await fetch(`${base}/`)).json()) as {
        mcp?: string;
        products: { path: string }[];
      };
      assert.equal(shop.mcp, MCP_PATH);
      assert.ok(!shop.products.some((p) => p.path === MCP_PATH), "/mcp is not a paid SKU");
      assert.ok(shop.products.some((p) => p.path === "/cma-ca98"));
      assert.ok(shop.products.some((p) => p.path === "/ema-referrals"));
      assert.ok(shop.products.some((p) => p.path === "/cder-reviews"));
      assert.ok(shop.products.some((p) => p.path === "/npdes-permits"));
      assert.ok(shop.products.some((p) => p.path === "/ofsted-inspections"));
      assert.ok(shop.products.some((p) => p.path === "/ofwat-enforcement"));
      assert.ok(shop.products.some((p) => p.path === "/ofgem-enforcement"));
      assert.ok(shop.products.some((p) => p.path === "/gain"));
      assert.ok(shop.products.some((p) => p.path === "/orr-enforcement"));
      assert.ok(shop.products.some((p) => p.path === "/phmsa-orders"));
      assert.ok(shop.products.some((p) => p.path === "/aaib-reports"));
      assert.ok(shop.products.some((p) => p.path === "/csb-reports"));
      assert.ok(shop.products.some((p) => p.path === "/hhs-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/eis-reports"));
      assert.ok(shop.products.some((p) => p.path === "/fsis-humane"));
      assert.ok(shop.products.some((p) => p.path === "/epa-cafo"));
      assert.ok(shop.products.some((p) => p.path === "/fmshrc-orders"));
      assert.ok(shop.products.some((p) => p.path === "/msha-fatals"));
      assert.ok(shop.products.some((p) => p.path === "/bsee-reports"));
      assert.ok(shop.products.some((p) => p.path === "/oshrc-orders"));
      assert.ok(shop.products.some((p) => p.path === "/epa-alj"));
      assert.ok(shop.products.some((p) => p.path === "/epa-eab"));
      assert.ok(shop.products.some((p) => p.path === "/faa-civil-penalty"));
      assert.ok(shop.products.some((p) => p.path === "/stb-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/oalj-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/fmc-orders"));
      assert.ok(shop.products.some((p) => p.path === "/ftc-orders"));
      assert.ok(shop.products.some((p) => p.path === "/nlrb-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/flra-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/ecab-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/fcc-eb-orders"));
      assert.ok(shop.products.some((p) => p.path === "/nmb-determinations"));
      assert.ok(shop.products.some((p) => p.path === "/eeoc-appellate"));
      assert.ok(shop.products.some((p) => p.path === "/ttab-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/ibla-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/ccb-determinations"));
      assert.ok(shop.products.some((p) => p.path === "/uscg-alj-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/cbca-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/mspb-decisions"));
      assert.ok(shop.products.some((p) => p.path === "/ferc-issuances"));
      assert.ok(shop.products.some((p) => p.path === "/cftc-reparations"));
      assert.ok(shop.products.some((p) => p.path === "/pma-ssed"));
      assert.ok(shop.products.some((p) => p.path === "/cber-reviews"));
      assert.ok(shop.products.some((p) => p.path === "/niosh-fffipp"));
      assert.ok(shop.products.some((p) => p.path === "/dhs-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/dot-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/doj-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/treasury-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/ntsb-orders"));
      assert.ok(shop.products.some((p) => p.path === "/doi-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/dol-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/doe-oha-psh"));
      assert.ok(shop.products.some((p) => p.path === "/osc-disclosures"));
      assert.ok(shop.products.some((p) => p.path === "/jtsb-reports"));
      assert.ok(shop.products.some((p) => p.path === "/usda-oig-reports"));
      assert.ok(shop.products.some((p) => p.path === "/nsia-reports"));
      assert.ok(shop.products.some((p) => p.path === "/taic-reports"));

      const wellKnown = (await (await fetch(`${base}${WELL_KNOWN_PATH}`)).json()) as {
        mcp?: string;
        resources: string[];
        instructions?: string;
      };
      assert.ok(wellKnown.mcp?.endsWith(MCP_PATH));
      assert.ok(!wellKnown.resources.some((r) => r.includes(MCP_PATH)));
      assert.ok((wellKnown.instructions ?? "").includes("/mcp"));
      const localPaths = wellKnown.resources.map((url) => new URL(url).pathname);
      assert.ok(localPaths.includes("/cma-ca98"));
      assert.ok(localPaths.includes("/ema-referrals"), "local well-known lists /ema-referrals");
      assert.ok(localPaths.includes("/cder-reviews"), "local well-known lists /cder-reviews");
      assert.ok(localPaths.includes("/npdes-permits"), "local well-known lists /npdes-permits");
      assert.ok(localPaths.includes("/ofsted-inspections"), "local well-known lists /ofsted-inspections");
      assert.ok(localPaths.includes("/ofwat-enforcement"), "local well-known lists /ofwat-enforcement");
      assert.ok(localPaths.includes("/ofgem-enforcement"), "local well-known lists /ofgem-enforcement");
      assert.ok(localPaths.includes("/gain"), "local well-known lists /gain");
      assert.ok(localPaths.includes("/orr-enforcement"), "local well-known lists /orr-enforcement");
      assert.ok(localPaths.includes("/phmsa-orders"), "local well-known lists /phmsa-orders");
      assert.ok(localPaths.includes("/aaib-reports"), "local well-known lists /aaib-reports");
      assert.ok(localPaths.includes("/csb-reports"), "local well-known lists /csb-reports");
      assert.ok(localPaths.includes("/hhs-oig-reports"), "local well-known lists /hhs-oig-reports");
      assert.ok(localPaths.includes("/eis-reports"), "local well-known lists /eis-reports");
      assert.ok(localPaths.includes("/fsis-humane"), "local well-known lists /fsis-humane");
      assert.ok(localPaths.includes("/epa-cafo"), "local well-known lists /epa-cafo");
      assert.ok(localPaths.includes("/fmshrc-orders"), "local well-known lists /fmshrc-orders");
      assert.ok(localPaths.includes("/msha-fatals"), "local well-known lists /msha-fatals");
      assert.ok(localPaths.includes("/bsee-reports"), "local well-known lists /bsee-reports");
      assert.ok(localPaths.includes("/oshrc-orders"), "local well-known lists /oshrc-orders");
      assert.ok(localPaths.includes("/epa-alj"), "local well-known lists /epa-alj");
      assert.ok(localPaths.includes("/epa-eab"), "local well-known lists /epa-eab");
      assert.ok(localPaths.includes("/faa-civil-penalty"), "local well-known lists /faa-civil-penalty");
      assert.ok(localPaths.includes("/stb-decisions"), "local well-known lists /stb-decisions");
      assert.ok(localPaths.includes("/oalj-decisions"), "local well-known lists /oalj-decisions");
      assert.ok(localPaths.includes("/fmc-orders"), "local well-known lists /fmc-orders");
      assert.ok(localPaths.includes("/ftc-orders"), "local well-known lists /ftc-orders");
      assert.ok(localPaths.includes("/nlrb-decisions"), "local well-known lists /nlrb-decisions");
      assert.ok(localPaths.includes("/flra-decisions"), "local well-known lists /flra-decisions");
      assert.ok(localPaths.includes("/ecab-decisions"), "local well-known lists /ecab-decisions");
      assert.ok(localPaths.includes("/fcc-eb-orders"), "local well-known lists /fcc-eb-orders");
      assert.ok(localPaths.includes("/nmb-determinations"), "local well-known lists /nmb-determinations");
      assert.ok(localPaths.includes("/eeoc-appellate"), "local well-known lists /eeoc-appellate");
      assert.ok(localPaths.includes("/ttab-decisions"), "local well-known lists /ttab-decisions");
      assert.ok(localPaths.includes("/ibla-decisions"), "local well-known lists /ibla-decisions");
      assert.ok(localPaths.includes("/ccb-determinations"), "local well-known lists /ccb-determinations");
      assert.ok(localPaths.includes("/uscg-alj-decisions"), "local well-known lists /uscg-alj-decisions");
      assert.ok(localPaths.includes("/cbca-decisions"), "local well-known lists /cbca-decisions");
      assert.ok(localPaths.includes("/mspb-decisions"), "local well-known lists /mspb-decisions");
      assert.ok(localPaths.includes("/ferc-issuances"), "local well-known lists /ferc-issuances");
      assert.ok(localPaths.includes("/cftc-reparations"), "local well-known lists /cftc-reparations");
      assert.ok(localPaths.includes("/pma-ssed"), "local well-known lists /pma-ssed");
      assert.ok(localPaths.includes("/cber-reviews"), "local well-known lists /cber-reviews");
      assert.ok(localPaths.includes("/niosh-fffipp"), "local well-known lists /niosh-fffipp");
      assert.ok(localPaths.includes("/dhs-oig-reports"), "local well-known lists /dhs-oig-reports");
      assert.ok(localPaths.includes("/dot-oig-reports"), "local well-known lists /dot-oig-reports");
      assert.ok(localPaths.includes("/doj-oig-reports"), "local well-known lists /doj-oig-reports");
      assert.ok(localPaths.includes("/treasury-oig-reports"), "local well-known lists /treasury-oig-reports");
      assert.ok(localPaths.includes("/ntsb-orders"), "local well-known lists /ntsb-orders");
      assert.ok(localPaths.includes("/doi-oig-reports"), "local well-known lists /doi-oig-reports");
      assert.ok(localPaths.includes("/dol-oig-reports"), "local well-known lists /dol-oig-reports");
      assert.ok(localPaths.includes("/doe-oha-psh"), "local well-known lists /doe-oha-psh");
      assert.ok(localPaths.includes("/osc-disclosures"), "local well-known lists /osc-disclosures");
      assert.ok(localPaths.includes("/jtsb-reports"), "local well-known lists /jtsb-reports");
      assert.ok(localPaths.includes("/usda-oig-reports"), "local well-known lists /usda-oig-reports");
      assert.ok(localPaths.includes("/nsia-reports"), "local well-known lists /nsia-reports");
      assert.ok(localPaths.includes("/taic-reports"), "local well-known lists /taic-reports");

      const llms = await (await fetch(`${base}${LLMS_PATH}`)).text();
      assert.ok(llms.includes("GET/POST /mcp"));
      assert.ok(llms.includes("npx -y mcp-remote https://ticks.bnm.farm/mcp"));
      assert.ok(llms.includes("generated at request time"));
      assert.ok(llms.includes("Not Bazaar-indexed"));
      assert.ok(!llms.includes("WASDE"));
      assert.ok(!llms.toLowerCase().includes("openfda"));

      const spec = (await (await fetch(`${base}${OPENAPI_PATH}`)).json()) as {
        paths: Record<string, { get?: { "x-payment-info"?: unknown }; post?: { "x-payment-info"?: unknown } }>;
      };
      assert.ok(spec.paths[MCP_PATH]?.get);
      assert.ok(spec.paths[MCP_PATH]?.post);
      assert.equal(spec.paths[MCP_PATH]?.get?.["x-payment-info"], undefined, "/mcp is free discovery");
      assert.equal(spec.paths[MCP_PATH]?.post?.["x-payment-info"], undefined);

      const discover = await fetch(`${base}${MCP_PATH}`);
      assert.equal(discover.status, 200);
      const card = (await discover.json()) as {
        url?: string;
        tools?: number;
        connect?: string;
        paidGets?: string[];
        source?: string;
      };
      assert.equal(card.source, WELL_KNOWN_PATH);
      assert.deepEqual(card.paidGets, localPaths);
      assert.equal(card.tools, localPaths.length);
      assert.ok(card.connect?.includes("mcp-remote"));
      assert.ok(card.url?.endsWith(MCP_PATH));
      const fromLocal = await resolveMcpCatalog({ origin: base, wellKnown });
      assert.deepEqual(livePaidPaths(fromLocal), localPaths);
      assert.equal(mcpDiscovery(base, fromLocal).tools, localPaths.length);

      const init = await fetch(`${base}${MCP_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      });
      assert.equal(init.status, 200);
      const initBody = (await init.json()) as { result?: { serverInfo?: { name?: string }; instructions?: string } };
      assert.equal(initBody.result?.serverInfo?.name, "bnm-data-shop");
      assert.ok(initBody.result?.instructions?.includes(WELL_KNOWN_PATH));

      const list = await fetch(`${base}${MCP_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
      });
      const listBody = (await list.json()) as { result: { tools: { name: string }[] } };
      assert.deepEqual(
        listBody.result.tools.filter((t) => !extraMcpToolNames().includes(t.name)).map((t) => t.name),
        livePaidNames(fromLocal),
      );
      assert.ok(listBody.result.tools.some((t) => t.name === "search"));
      assert.ok(listBody.result.tools.some((t) => t.name === FIRM_CHECK_TOOL_NAME));
      assert.ok(listBody.result.tools.some((t) => t.name === "get-page"));
      assert.ok(listBody.result.tools.some((t) => t.name === "get-one"));
      assert.ok(listBody.result.tools.some((t) => t.name === "cma-ca98"));
      assert.ok(listBody.result.tools.some((t) => t.name === "ema-referrals"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "cder-reviews"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "npdes-permits"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ofsted-inspections"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ofwat-enforcement"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ofgem-enforcement"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "gain"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "orr-enforcement"), "MCP tools come from local well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "phmsa-orders"), "MCP tools include /phmsa-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "aaib-reports"), "MCP tools include /aaib-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "csb-reports"), "MCP tools include /csb-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "hhs-oig-reports"), "MCP tools include /hhs-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "eis-reports"), "MCP tools include /eis-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "fsis-humane"), "MCP tools include /fsis-humane from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "epa-cafo"), "MCP tools include /epa-cafo from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "fmshrc-orders"), "MCP tools include /fmshrc-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "msha-fatals"), "MCP tools include /msha-fatals from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "bsee-reports"), "MCP tools include /bsee-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "oshrc-orders"), "MCP tools include /oshrc-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "epa-alj"), "MCP tools include /epa-alj from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "epa-eab"), "MCP tools include /epa-eab from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "faa-civil-penalty"), "MCP tools include /faa-civil-penalty from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "stb-decisions"), "MCP tools include /stb-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "oalj-decisions"), "MCP tools include /oalj-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "fmc-orders"), "MCP tools include /fmc-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ftc-orders"), "MCP tools include /ftc-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "nlrb-decisions"), "MCP tools include /nlrb-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "flra-decisions"), "MCP tools include /flra-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ecab-decisions"), "MCP tools include /ecab-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "fcc-eb-orders"), "MCP tools include /fcc-eb-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "nmb-determinations"), "MCP tools include /nmb-determinations from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "eeoc-appellate"), "MCP tools include /eeoc-appellate from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ttab-decisions"), "MCP tools include /ttab-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ibla-decisions"), "MCP tools include /ibla-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ccb-determinations"), "MCP tools include /ccb-determinations from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "uscg-alj-decisions"), "MCP tools include /uscg-alj-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "cbca-decisions"), "MCP tools include /cbca-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "mspb-decisions"), "MCP tools include /mspb-decisions from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ferc-issuances"), "MCP tools include /ferc-issuances from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "cftc-reparations"), "MCP tools include /cftc-reparations from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "pma-ssed"), "MCP tools include /pma-ssed from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "cber-reviews"), "MCP tools include /cber-reviews from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "niosh-fffipp"), "MCP tools include /niosh-fffipp from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "dhs-oig-reports"), "MCP tools include /dhs-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "dot-oig-reports"), "MCP tools include /dot-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "doj-oig-reports"), "MCP tools include /doj-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "treasury-oig-reports"), "MCP tools include /treasury-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "ntsb-orders"), "MCP tools include /ntsb-orders from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "doi-oig-reports"), "MCP tools include /doi-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "dol-oig-reports"), "MCP tools include /dol-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "doe-oha-psh"), "MCP tools include /doe-oha-psh from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "osc-disclosures"), "MCP tools include /osc-disclosures from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "jtsb-reports"), "MCP tools include /jtsb-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "usda-oig-reports"), "MCP tools include /usda-oig-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "nsia-reports"), "MCP tools include /nsia-reports from well-known");
      assert.ok(listBody.result.tools.some((t) => t.name === "taic-reports"), "MCP tools include /taic-reports from well-known");

      const unpaid = await fetch(`${base}${MCP_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 3,
          method: "tools/call",
          params: { name: "ticks", arguments: {} },
        }),
      });
      const unpaidBody = (await unpaid.json()) as { result: { content: { text: string }[] } };
      assert.ok(unpaidBody.result.content[0]?.text.includes("HTTP 402"));
      assert.ok(unpaidBody.result.content[0]?.text.includes(TICKS_PATH));

      const paid = await fetch(`${base}${MCP_PATH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 4,
          method: "tools/call",
          params: { name: "ticks", arguments: { x_payment: "test" } },
        }),
      });
      const paidBody = (await paid.json()) as { result: { content: { text: string }[] } };
      assert.ok(paidBody.result.content[0]?.text.includes("HTTP 200"));
      assert.ok(paidBody.result.content[0]?.text.includes("idaho-hay-feeder-ticks"));
    },
  );

  console.log("ticks-mcp tests ok");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
