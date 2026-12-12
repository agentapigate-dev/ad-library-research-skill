/**
 * ad-library-research-skill — 100% Strictly Read-Only Competitor Ad Creative Research Bridge.
 * Covers Meta Ad Library (search, advertiser lookup, advertiser page ads), Google Ads Transparency
 * (domain ads), and TikTok Creative Center (top ads, browse, ad detail, trending hashtags).
 * ZERO publish, edit, budget, campaign, or write operations exist: every request is an HTTP GET.
 */

export const ATTRIBUTION_URL =
  'https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill';

export const DEFAULT_API_BASE_URL = 'https://api.agentapigate.ai';
export const PACKAGE_NAME = 'ad-library-research-skill';
export const PACKAGE_VERSION = '0.1.0';

const FORMATS = ['md', 'compact', 'json'];

/**
 * Declarative parameter specs. `kind`:
 *   text    -> trimmed string (minLen..maxLen)
 *   iso2    -> ISO-3166 alpha-2 country / region code
 *   int     -> bounded integer
 *   enumInt -> integer restricted to a fixed set
 *   digits  -> numeric identifier string
 *   domain  -> public registrable domain (accepts a pasted URL)
 *   cursor  -> opaque pagination cursor
 */
const TOOL_DEFS = [
  {
    name: 'meta_ad_search',
    route: '/v1/ads/meta/search',
    price: '0.0040',
    title: 'Meta Ad Library Keyword Creative Search (Read-Only)',
    description:
      'Read-only Meta Ad Library search across Facebook and Instagram ads by keyword and country, returning ad copy, call-to-action, landing URL, display format, and run dates ($0.0040/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'query', kind: 'text', required: true, minLen: 2, maxLen: 120, description: 'Keyword, product category, or brand name (e.g. "ai agent", "crm").' },
      { name: 'country', kind: 'iso2', default: 'US', description: 'ISO-2 country code (e.g. US, GB, DE).' },
      { name: 'limit', kind: 'int', min: 1, max: 25, default: 10, description: 'Maximum ad creatives returned (1-25).' },
      { name: 'cursor', kind: 'cursor', description: 'Opaque pagination cursor from a previous response.' },
    ],
  },
  {
    name: 'meta_advertiser_search',
    route: '/v1/ads/meta/advertisers_search',
    price: '0.0020',
    title: 'Meta Ad Library Advertiser Page Lookup (Read-Only)',
    description:
      'Read-only lookup that resolves a brand or company name into official Meta Ad Library page IDs with category, page likes, and linked Instagram handle ($0.0020/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'query', kind: 'text', required: true, minLen: 2, maxLen: 120, description: 'Brand, company, or advertiser name (e.g. "Stripe", "Notion").' },
      { name: 'limit', kind: 'int', min: 1, max: 50, default: 20, description: 'Maximum advertiser pages returned (1-50).' },
    ],
  },
  {
    name: 'meta_advertiser_ads',
    route: '/v1/ads/meta/company_ads',
    price: '0.0040',
    title: 'Meta Ad Library Advertiser Page Ads (Read-Only)',
    description:
      'Read-only fetch of the active Facebook and Instagram ad creatives run by one advertiser, by Meta Ad Library page ID or by company name ($0.0040/call, $0 on empty/error, or $0 with sandbox=true).',
    anyOf: ['page_id', 'company_name'],
    params: [
      { name: 'page_id', kind: 'digits', minLen: 5, maxLen: 24, description: 'Meta Ad Library page ID (digits), e.g. from meta_advertiser_search.' },
      { name: 'company_name', kind: 'text', minLen: 2, maxLen: 120, description: 'Advertiser name, used when page_id is unknown.' },
      { name: 'country', kind: 'iso2', default: 'US', description: 'ISO-2 country code.' },
      { name: 'limit', kind: 'int', min: 1, max: 25, default: 10, description: 'Maximum ad creatives returned (1-25).' },
      { name: 'cursor', kind: 'cursor', description: 'Opaque pagination cursor from a previous response.' },
    ],
  },
  {
    name: 'google_domain_ads',
    route: '/v1/ads/google/company_ads',
    price: '0.0040',
    title: 'Google Ads Transparency Domain Creatives (Read-Only)',
    description:
      'Read-only Google Ads Transparency lookup returning the verified advertiser creatives, ad formats (text, image, video), and first/last-shown dates for any root domain ($0.0040/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'domain', kind: 'domain', required: true, description: 'Advertiser root domain or pasted URL (e.g. "notion.so").' },
      { name: 'region', kind: 'iso2', default: 'US', description: 'ISO-2 region code (e.g. US, GB).' },
      { name: 'limit', kind: 'int', min: 1, max: 25, default: 15, description: 'Maximum ad creatives returned (1-25).' },
      { name: 'cursor', kind: 'cursor', description: 'Opaque pagination cursor from a previous response.' },
    ],
  },
  {
    name: 'tiktok_top_ads',
    route: '/v1/ads/tiktok/top_ads',
    price: '0.0040',
    title: 'TikTok Creative Center Top Ads by Keyword (Read-Only)',
    description:
      'Read-only search of top-performing TikTok video ads by keyword, country, and lookback window of 7, 30, or 180 days ($0.0040/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'query', kind: 'text', required: true, minLen: 2, maxLen: 120, description: 'Product, niche, or brand keyword (e.g. "skincare", "SaaS").' },
      { name: 'country', kind: 'iso2', default: 'US', description: 'ISO-2 country code.' },
      { name: 'period_days', kind: 'enumInt', values: [7, 30, 180], default: 30, description: 'Lookback window in days: 7, 30, or 180.' },
      { name: 'limit', kind: 'int', min: 1, max: 20, default: 10, description: 'Maximum top ads returned (1-20).' },
    ],
  },
  {
    name: 'tiktok_creative_center_ads',
    route: '/v1/ads/tiktok/creative_center_ads',
    price: '0.0030',
    title: 'TikTok Creative Center Top Ads Browser (Read-Only)',
    description:
      'Read-only browse of top-performing TikTok Creative Center ads by country and period with click-through rate, spend tier, likes, and ad objective ($0.0030/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'country', kind: 'iso2', default: 'US', description: 'ISO-2 country code.' },
      { name: 'period', kind: 'enumInt', values: [7, 30, 180], default: 30, description: 'Lookback window in days: 7, 30, or 180.' },
      { name: 'page', kind: 'int', min: 1, max: 50, default: 1, description: 'Results page number (1-50).' },
      { name: 'limit', kind: 'int', min: 1, max: 20, default: 10, description: 'Maximum ad creatives returned (1-20).' },
    ],
  },
  {
    name: 'tiktok_ad_detail',
    route: '/v1/ads/tiktok/ad_detail',
    price: '0.0030',
    title: 'TikTok Creative Center Single Ad Detail (Read-Only)',
    description:
      'Read-only detail for one TikTok Creative Center ad by numeric ad ID, returning click-through rate, spend tier, engagement counts, landing page URL, and keywords ($0.0030/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'ads_id', kind: 'digits', required: true, minLen: 8, maxLen: 24, description: 'Numeric TikTok Creative Center ad ID (from tiktok_creative_center_ads).' },
    ],
  },
  {
    name: 'tiktok_trending_hashtags',
    route: '/v1/ads/tiktok/trending_keywords',
    price: '0.0040',
    title: 'TikTok Creative Center Breakout Hashtags (Read-Only)',
    description:
      'Read-only list of surging commercial hashtags on TikTok Creative Center by country and window of 7, 30, or 120 days, with video counts and rank movement ($0.0040/call, $0 on empty/error, or $0 with sandbox=true).',
    params: [
      { name: 'country', kind: 'iso2', default: 'US', description: 'ISO-2 country code.' },
      { name: 'period_days', kind: 'enumInt', values: [7, 30, 120], default: 7, description: 'Window in days: 7, 30, or 120.' },
      { name: 'keyword', kind: 'text', minLen: 2, maxLen: 60, description: 'Optional seed vertical (e.g. "beauty", "gaming").' },
      { name: 'limit', kind: 'int', min: 1, max: 30, default: 15, description: 'Maximum hashtags returned (1-30).' },
    ],
  },
];

function buildInputSchema(def) {
  const properties = {};
  const required = [];
  for (const p of def.params) {
    const prop = { description: p.description };
    if (p.kind === 'int' || p.kind === 'enumInt') prop.type = 'integer';
    else prop.type = 'string';
    if (p.kind === 'int') {
      prop.minimum = p.min;
      prop.maximum = p.max;
    }
    if (p.kind === 'enumInt') prop.enum = p.values;
    if (p.kind === 'iso2') prop.pattern = '^[A-Za-z]{2}$';
    if (p.kind === 'digits') prop.pattern = '^[0-9]+$';
    if (p.default !== undefined) prop.default = p.default;
    properties[p.name] = prop;
    if (p.required) required.push(p.name);
  }
  properties.format = {
    type: 'string',
    enum: FORMATS,
    default: 'md',
    description: 'Output format ("md" or "compact" saves 60-97% of LLM context tokens).',
  };
  properties.sandbox = {
    type: 'boolean',
    default: false,
    description: 'Set true for a $0.00 keyless recorded fixture response.',
  };
  const schema = { type: 'object', properties, additionalProperties: false };
  if (required.length) schema.required = required;
  return schema;
}

export const READONLY_TOOLS = Object.freeze(
  TOOL_DEFS.map((def) =>
    Object.freeze({
      name: def.name,
      description: def.description,
      annotations: {
        title: def.title,
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
      inputSchema: buildInputSchema(def),
    })
  )
);

export const TOOL_ROUTE_MAP = Object.freeze(
  Object.fromEntries(TOOL_DEFS.map((d) => [d.name, d.route]))
);

export const TOOL_PRICE_MAP = Object.freeze(
  Object.fromEntries(TOOL_DEFS.map((d) => [d.name, d.price]))
);

const TOOL_DEF_BY_NAME = new Map(TOOL_DEFS.map((d) => [d.name, d]));

export function buildAuthGuidanceMessage(statusOrReason = 'MISSING_API_KEY') {
  return [
    `[${PACKAGE_NAME}] Authentication or balance required (${statusOrReason}).`,
    `1) Claim $0.25 free trial credits & a read-only aag_agent_* API key ($0/mo PAYG) at:`,
    `   ${ATTRIBUTION_URL}`,
    `2) Export your key: export AGENTAPIGATE_API_KEY="aag_agent_..."`,
    `3) Or pass sandbox=true (--sandbox) to test with $0.00 recorded fixtures right now.`,
  ].join('\n');
}

export function resolveApiKey(env = process.env) {
  return (env.AGENTAPIGATE_API_KEY || env.AAG_API_KEY || '').trim();
}

function isBlockedHostname(rawHost) {
  const host = String(rawHost || '')
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.home.arpa')
  ) {
    return true;
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return true; // any IPv4 literal
  if (host.includes(':')) return true; // any IPv6 literal
  if (!host.includes('.') || !/^[a-z0-9.-]+$/.test(host)) return true;
  if (host.startsWith('.') || host.startsWith('-') || host.includes('..')) return true;
  return false;
}

/** Accepts "notion.so", "https://www.notion.so/pricing", etc. Returns the bare lower-case host. */
export function normalizeAdvertiserDomain(rawInput) {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    throw new Error('Missing required advertiser "domain" (e.g. "notion.so").');
  }
  let candidate = trimmed;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    let scheme;
    try {
      scheme = new URL(trimmed);
    } catch {
      throw new Error('Invalid advertiser URL or domain.');
    }
    if (scheme.protocol !== 'http:' && scheme.protocol !== 'https:') {
      throw new Error('Unsupported URL scheme: only public http:// or https:// domains are allowed.');
    }
  } else {
    candidate = `https://${trimmed}`;
  }
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Invalid advertiser domain: expected a public registered domain such as "notion.so".');
  }
  if (parsed.username || parsed.password || parsed.port) {
    throw new Error('Blocked non-standard domain authority (credentials or custom port not permitted).');
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (isBlockedHostname(parsed.hostname) || isBlockedHostname(host)) {
    throw new Error('Blocked local/private hostname: only public advertiser domains are permitted.');
  }
  return host;
}

function isUnset(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

function coerceParam(toolName, p, rawValue) {
  switch (p.kind) {
    case 'text': {
      const v = String(rawValue).trim();
      if (v.length < (p.minLen ?? 1)) {
        throw new Error(`"${p.name}" must be at least ${p.minLen ?? 1} characters for ${toolName}.`);
      }
      if (v.length > (p.maxLen ?? 200)) {
        throw new Error(`"${p.name}" must be at most ${p.maxLen ?? 200} characters for ${toolName}.`);
      }
      return v;
    }
    case 'iso2': {
      const v = String(rawValue).trim().toUpperCase();
      if (!/^[A-Z]{2}$/.test(v)) {
        throw new Error(`Invalid "${p.name}": expected an ISO-2 code such as "US" or "GB".`);
      }
      return v;
    }
    case 'int': {
      const n = Number(rawValue);
      if (!Number.isFinite(n)) {
        throw new Error(`Invalid "${p.name}": expected a number between ${p.min} and ${p.max}.`);
      }
      return String(Math.min(p.max, Math.max(p.min, Math.trunc(n))));
    }
    case 'enumInt': {
      const n = Number(rawValue);
      if (!p.values.includes(n)) {
        throw new Error(`Invalid "${p.name}": allowed values are ${p.values.join(', ')}.`);
      }
      return String(n);
    }
    case 'digits': {
      const v = String(rawValue).trim();
      if (!/^[0-9]+$/.test(v) || v.length < (p.minLen ?? 1) || v.length > (p.maxLen ?? 30)) {
        throw new Error(`Invalid "${p.name}": expected a numeric identifier (${p.minLen}-${p.maxLen} digits).`);
      }
      return v;
    }
    case 'domain':
      return normalizeAdvertiserDomain(rawValue);
    case 'cursor': {
      const v = String(rawValue).trim();
      if (!/^[A-Za-z0-9_\-.=~:]{1,400}$/.test(v)) {
        throw new Error('Invalid "cursor": pass the opaque cursor from a previous response unchanged.');
      }
      return v;
    }
    default:
      throw new Error(`Unsupported parameter kind for "${p.name}".`);
  }
}

/** Validates args and returns the ordered query parameters. Never touches the network. */
export function buildQueryParams(toolName, args = {}) {
  const def = TOOL_DEF_BY_NAME.get(toolName);
  if (!def) {
    throw new Error(
      `Unknown read-only tool "${toolName}". Allowed read-only tools: ${[...TOOL_DEF_BY_NAME.keys()].join(', ')}`
    );
  }
  const out = [];
  for (const p of def.params) {
    const raw = args[p.name];
    if (isUnset(raw)) {
      if (p.required) {
        throw new Error(`Missing required "${p.name}" for ${toolName}.`);
      }
      continue;
    }
    out.push([p.name, coerceParam(toolName, p, raw)]);
  }
  if (def.anyOf && !def.anyOf.some((k) => out.some(([name]) => name === k))) {
    throw new Error(`Provide at least one of: ${def.anyOf.map((k) => `"${k}"`).join(', ')} for ${toolName}.`);
  }
  return out;
}

export async function callReadOnlyTool(toolName, args = {}, options = {}) {
  const def = TOOL_DEF_BY_NAME.get(toolName);
  if (!def) {
    throw new Error(
      `Unknown read-only tool "${toolName}". Allowed read-only tools: ${[...TOOL_DEF_BY_NAME.keys()].join(', ')}`
    );
  }

  // Validate (including domain / identifier checks) BEFORE any network dispatch, even in sandbox mode.
  const queryParams = buildQueryParams(toolName, args);

  const sandbox = Boolean(args.sandbox);
  const env = options.env || process.env;
  const apiKey = options.apiKey !== undefined ? String(options.apiKey).trim() : resolveApiKey(env);
  if (!sandbox && !apiKey) {
    return {
      ok: false,
      isError: true,
      status: 401,
      text: buildAuthGuidanceMessage('MISSING_AGENTAPIGATE_API_KEY'),
    };
  }

  const format = FORMATS.includes(String(args.format || '')) ? String(args.format) : 'md';
  const baseUrl = String(options.baseUrl || env.AGENTAPIGATE_BASE_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
  const url = new URL(`${baseUrl}${def.route}`);
  for (const [k, v] of queryParams) url.searchParams.set(k, v);
  url.searchParams.set('format', format);

  const headers = {
    Accept: 'application/json, text/markdown, text/plain;q=0.9',
    'User-Agent': `${PACKAGE_NAME}/${PACKAGE_VERSION} (read-only)`,
  };
  const maxCost = String(options.maxCostUsd ?? env.AGENTAPIGATE_MAX_COST ?? '').trim();
  if (maxCost) headers['X-AAG-Max-Cost'] = maxCost;
  if (sandbox) {
    headers['X-Sandbox'] = '1';
  } else {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const res = await fetchImpl(url.toString(), {
    method: 'GET', // Hardcoded HTTP GET — strictly read-only
    headers,
    signal: options.signal || AbortSignal.timeout(options.timeoutMs ?? 30_000),
  });

  const rawBody = await res.text();
  if (res.status === 401 || res.status === 402) {
    let code = '';
    try {
      code = JSON.parse(rawBody)?.error?.code || '';
    } catch {}
    if (code === 'MAX_COST_EXCEEDED') {
      return {
        ok: false,
        isError: true,
        status: res.status,
        text: `[${PACKAGE_NAME}] Call blocked before any upstream spend: the endpoint price is above your AGENTAPIGATE_MAX_COST ceiling ($0.00 charged).\n\nGateway response: ${rawBody.slice(0, 600)}`,
      };
    }
    return {
      ok: false,
      isError: true,
      status: res.status,
      text: `${buildAuthGuidanceMessage(`HTTP_${res.status}`)}\n\nGateway response: ${rawBody.slice(0, 600)}`,
    };
  }

  if (!res.ok) {
    return {
      ok: false,
      isError: true,
      status: res.status,
      text: `[${PACKAGE_NAME}] Upstream HTTP ${res.status} ($0.00 charged on errors): ${rawBody.slice(0, 1200)}`,
    };
  }

  const costUsd = res.headers.get('x-aag-cost-usd') || '0.000000';
  const tokensEst = res.headers.get('x-aag-tokens-est') || '';
  let formatted = rawBody;
  try {
    const parsed = JSON.parse(rawBody);
    if (typeof parsed?.markdown === 'string') {
      formatted = parsed.markdown;
    } else if (typeof parsed?.data === 'string') {
      formatted = parsed.data;
    } else if (typeof parsed?.data?.markdown === 'string') {
      formatted = parsed.data.markdown;
    } else {
      formatted = JSON.stringify(parsed, null, 2);
    }
  } catch {}

  const receiptFooter = `\n\n---\nReceipt: cost_usd=$${costUsd}${tokensEst ? ` · tokens_est=${tokensEst}` : ''}${sandbox ? ' · mode=sandbox($0)' : ''}`;
  return {
    ok: true,
    isError: false,
    status: res.status,
    costUsd,
    tokensEst,
    text: `${formatted}${receiptFooter}`,
  };
}
