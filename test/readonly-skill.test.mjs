import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildCliToolCall, handleMcpJsonRpcMessage } from '../bin/cli.mjs';
import {
  ATTRIBUTION_URL,
  READONLY_TOOLS,
  TOOL_ROUTE_MAP,
  buildQueryParams,
  callReadOnlyTool,
  normalizeAdvertiserDomain,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

const EXPECTED_TOOLS = [
  'meta_ad_search',
  'meta_advertiser_search',
  'meta_advertiser_ads',
  'google_domain_ads',
  'tiktok_top_ads',
  'tiktok_creative_center_ads',
  'tiktok_ad_detail',
  'tiktok_trending_hashtags',
];

test('all 8 exposed MCP tools are strictly read-only with zero publish/edit/budget/campaign capabilities', () => {
  assert.deepEqual(READONLY_TOOLS.map((t) => t.name), EXPECTED_TOOLS);
  for (const tool of READONLY_TOOLS) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.destructiveHint, false);
    assert.equal(tool.annotations.idempotentHint, true);
    assert.doesNotMatch(
      `${tool.name} ${tool.description}`,
      /\b(publish|launch|edit|update|create|delete|remove|budget|bid|campaign|write|post|send|buy|order|checkout|mutate)\b/i
    );
  }
});

test('package source never issues a non-GET request', () => {
  for (const rel of ['src/index.mjs', 'bin/cli.mjs']) {
    const txt = fs.readFileSync(path.join(PKG_ROOT, rel), 'utf8');
    assert.doesNotMatch(txt, /method:\s*['"](POST|PUT|PATCH|DELETE)['"]/i, `${rel} must contain no write HTTP method`);
  }
  for (const route of Object.values(TOOL_ROUTE_MAP)) {
    assert.match(route, /^\/v1\/ads\/(meta|google|tiktok)\//);
  }
});

test('README.md, SKILL.md, and package.json carry exact UTM attribution URL, author, and valid SKILL.md frontmatter', () => {
  const expectedUtm =
    'https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill';
  assert.equal(ATTRIBUTION_URL, expectedUtm);

  for (const rel of ['package.json', 'README.md', 'SKILL.md', 'src/index.mjs']) {
    const txt = fs.readFileSync(path.join(PKG_ROOT, rel), 'utf8');
    assert.ok(txt.includes(expectedUtm), `${rel} must contain exact UTM attribution URL`);
  }

  const pkgJson = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8'));
  assert.equal(pkgJson.author, 'agentapigate-dev');
  assert.equal(pkgJson.name, 'ad-library-research-skill');

  const skillMd = fs.readFileSync(path.join(PKG_ROOT, 'SKILL.md'), 'utf8');
  assert.match(skillMd, /^---\nname:\s*ad-library-research-skill\ndescription:\s*.+\n---/);
});

test('missing API key and HTTP 401/402 return self-healing guidance; MAX_COST_EXCEEDED is reported distinctly', async () => {
  const noKeyRes = await callReadOnlyTool('meta_ad_search', { query: 'ai agent' }, { apiKey: '' });
  assert.equal(noKeyRes.isError, true);
  assert.equal(noKeyRes.status, 401);
  assert.ok(noKeyRes.text.includes(ATTRIBUTION_URL));

  const mock402 = async () =>
    new Response(JSON.stringify({ ok: false, error: { code: 'INSUFFICIENT_BALANCE' } }), {
      status: 402,
      headers: { 'content-type': 'application/json' },
    });
  const res402 = await callReadOnlyTool('google_domain_ads', { domain: 'notion.so' }, { apiKey: 'aag_agent_x', fetchImpl: mock402 });
  assert.equal(res402.isError, true);
  assert.equal(res402.status, 402);
  assert.ok(res402.text.includes(ATTRIBUTION_URL));

  const mockMax = async () =>
    new Response(JSON.stringify({ error: { code: 'MAX_COST_EXCEEDED' } }), { status: 402 });
  const resMax = await callReadOnlyTool('tiktok_ad_detail', { ads_id: '7702178496903102484' }, { apiKey: 'aag_agent_x', fetchImpl: mockMax });
  assert.equal(resMax.isError, true);
  assert.match(resMax.text, /ceiling/);
  assert.ok(!resMax.text.includes('Claim $0.25'), 'MAX_COST_EXCEEDED must not be shown as an auth problem');
});

test('local validation rejects bad input before any network call', async () => {
  const bad = [
    ['meta_ad_search', { query: 'a' }, /at least 2/],
    ['meta_ad_search', { query: 'crm', country: 'USA' }, /ISO-2/],
    ['meta_advertiser_ads', {}, /at least one of/],
    ['meta_advertiser_ads', { page_id: '12ab' }, /numeric identifier/],
    ['tiktok_top_ads', { query: 'skincare', period_days: 14 }, /allowed values are 7, 30, 180/],
    ['tiktok_trending_hashtags', { period_days: 180 }, /allowed values are 7, 30, 120/],
    ['tiktok_ad_detail', { ads_id: 'abc' }, /numeric identifier/],
    ['tiktok_ad_detail', {}, /Missing required "ads_id"/],
    ['meta_ad_search', { query: 'crm', cursor: 'bad cursor with spaces' }, /Invalid "cursor"/],
    ['not_a_tool', {}, /Unknown read-only tool/],
  ];
  for (const [tool, args, pattern] of bad) {
    let fetched = false;
    await assert.rejects(
      () =>
        callReadOnlyTool(tool, { ...args, sandbox: true }, {
          apiKey: '',
          fetchImpl: async () => {
            fetched = true;
            return new Response('{}', { status: 200 });
          },
        }),
      pattern,
      `${tool} ${JSON.stringify(args)}`
    );
    assert.equal(fetched, false, `no network call may fire for invalid ${tool} input`);
  }
});

test('advertiser domain guard accepts public domains and URLs and blocks local, private, IP, and non-HTTP targets', async () => {
  assert.equal(normalizeAdvertiserDomain('notion.so'), 'notion.so');
  assert.equal(normalizeAdvertiserDomain('https://www.Notion.so/pricing?x=1'), 'notion.so');

  const blocked = [
    'localhost',
    'http://127.0.0.1',
    'http://10.0.0.8',
    'http://192.168.1.1',
    'http://169.254.169.254/latest',
    'http://[::1]/',
    'https://corp.internal',
    'https://shop.local',
    'file:///etc/passwd',
    'https://example.com:8443',
    'https://user:pw@example.com',
  ];
  for (const b of blocked) {
    let fetched = false;
    await assert.rejects(
      () =>
        callReadOnlyTool('google_domain_ads', { domain: b, sandbox: true }, {
          apiKey: '',
          fetchImpl: async () => {
            fetched = true;
            return new Response('{}', { status: 200 });
          },
        }),
      /Blocked|Unsupported|Invalid/
    );
    assert.equal(fetched, false, `no network call for blocked target ${b}`);
  }
});

test('query params are normalised: ISO-2 upper-cased, limits clamped, defaults omitted', () => {
  assert.deepEqual(buildQueryParams('meta_ad_search', { query: ' ai agent ', country: 'gb', limit: 99 }), [
    ['query', 'ai agent'],
    ['country', 'GB'],
    ['limit', '25'],
  ]);
  assert.deepEqual(buildQueryParams('tiktok_creative_center_ads', {}), []);
  assert.deepEqual(buildQueryParams('meta_advertiser_ads', { company_name: 'Notion' }), [['company_name', 'Notion']]);
});

test('MCP JSON-RPC server handles initialize, tools/list, and sandbox tools/call across all 8 read-only tools', async () => {
  const initResp = await handleMcpJsonRpcMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26' },
  });
  assert.equal(initResp.result.serverInfo.name, 'ad-library-research-skill');
  assert.ok(initResp.result.instructions.includes(ATTRIBUTION_URL));

  const listResp = await handleMcpJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(listResp.result.tools.length, 8);

  const seenUrls = [];
  const seenMethods = [];
  let lastHeaders = {};
  const mock200 = async (url, init) => {
    seenUrls.push(String(url));
    seenMethods.push(init.method);
    lastHeaders = init.headers;
    return new Response(JSON.stringify({ ok: true, data: '# Ads\n- Active creatives: 10' }), {
      status: 200,
      headers: { 'content-type': 'application/json', 'x-aag-cost-usd': '0.000000', 'x-aag-tokens-est': '42' },
    });
  };

  const calls = [
    ['meta_ad_search', { query: 'ai agent', country: 'us', limit: 5, sandbox: true }],
    ['meta_advertiser_search', { query: 'Notion', limit: 3, sandbox: true }],
    ['meta_advertiser_ads', { page_id: '108824017345866', sandbox: true }],
    ['google_domain_ads', { domain: 'https://www.notion.so/', region: 'us', sandbox: true }],
    ['tiktok_top_ads', { query: 'skincare', period_days: 30, limit: 5, sandbox: true }],
    ['tiktok_creative_center_ads', { period: 7, page: 2, sandbox: true }],
    ['tiktok_ad_detail', { ads_id: '7702178496903102484', sandbox: true }],
    ['tiktok_trending_hashtags', { period_days: 7, keyword: 'beauty', sandbox: true }],
  ];
  for (const [name, args] of calls) {
    const r = await handleMcpJsonRpcMessage(
      { jsonrpc: '2.0', id: 10, method: 'tools/call', params: { name, arguments: args } },
      { fetchImpl: mock200, apiKey: '' }
    );
    assert.equal(r.result.isError, false, name);
    assert.match(r.result.content[0].text, /Active creatives: 10/);
    assert.match(r.result.content[0].text, /mode=sandbox\(\$0\)/);
  }

  assert.equal(seenUrls.length, 8);
  assert.ok(seenMethods.every((m) => m === 'GET'));
  assert.equal(lastHeaders['X-Sandbox'], '1');
  assert.equal(lastHeaders.Authorization, undefined);
  assert.match(seenUrls[0], /\/v1\/ads\/meta\/search\?query=ai\+agent&country=US&limit=5&format=md$/);
  assert.match(seenUrls[1], /\/v1\/ads\/meta\/advertisers_search\?query=Notion&limit=3&format=md$/);
  assert.match(seenUrls[2], /\/v1\/ads\/meta\/company_ads\?page_id=108824017345866&format=md$/);
  assert.match(seenUrls[3], /\/v1\/ads\/google\/company_ads\?domain=notion\.so&region=US&format=md$/);
  assert.match(seenUrls[4], /\/v1\/ads\/tiktok\/top_ads\?query=skincare&period_days=30&limit=5&format=md$/);
  assert.match(seenUrls[5], /\/v1\/ads\/tiktok\/creative_center_ads\?period=7&page=2&format=md$/);
  assert.match(seenUrls[6], /\/v1\/ads\/tiktok\/ad_detail\?ads_id=7702178496903102484&format=md$/);
  assert.match(seenUrls[7], /\/v1\/ads\/tiktok\/trending_keywords\?period_days=7&keyword=beauty&format=md$/);
});

test('authenticated calls send a Bearer key and optional X-AAG-Max-Cost, and never send the key in sandbox mode', async () => {
  let headers = {};
  const mock = async (_url, init) => {
    headers = init.headers;
    return new Response('{"ok":true,"data":"ok"}', { status: 200 });
  };
  await callReadOnlyTool('meta_advertiser_search', { query: 'Notion' }, { apiKey: 'aag_agent_test', fetchImpl: mock, maxCostUsd: '0.005' });
  assert.equal(headers.Authorization, 'Bearer aag_agent_test');
  assert.equal(headers['X-AAG-Max-Cost'], '0.005');

  await callReadOnlyTool('meta_advertiser_search', { query: 'Notion', sandbox: true }, { apiKey: 'aag_agent_test', fetchImpl: mock });
  assert.equal(headers.Authorization, undefined);
  assert.equal(headers['X-Sandbox'], '1');
});

test('CLI sub-commands map onto the right read-only tool and arguments', () => {
  assert.deepEqual(buildCliToolCall('meta-ads', ['108824017345866'], { sandbox: true, country: 'GB' }), [
    'meta_advertiser_ads',
    { page_id: '108824017345866', sandbox: true, format: 'md', country: 'GB' },
  ]);
  assert.deepEqual(buildCliToolCall('meta-ads', ['Notion'], { sandbox: false })[1].company_name, 'Notion');
  assert.equal(buildCliToolCall('tiktok-top', ['skin', 'care'], { sandbox: true, period: '30' })[1].query, 'skin care');
  assert.equal(buildCliToolCall('google-ads', ['notion.so'], { sandbox: true, country: 'US' })[1].region, 'US');
  assert.equal(buildCliToolCall('tiktok-browse', [], { sandbox: true, page: '2' })[0], 'tiktok_creative_center_ads');
  assert.equal(buildCliToolCall('publish-ad', [], {}), null);
});
