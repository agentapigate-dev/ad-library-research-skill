#!/usr/bin/env node
/**
 * ad-library-research-skill CLI & Stdio JSON-RPC 2.0 MCP Server (100% Read-Only).
 */
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import {
  ATTRIBUTION_URL,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  READONLY_TOOLS,
  callReadOnlyTool,
} from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

function printHelp() {
  console.log(
    [
      `${PACKAGE_NAME} v${PACKAGE_VERSION} — 100% Read-Only Meta, Google & TikTok Ad Library Research Skill + MCP Bridge`,
      '',
      'Usage:',
      `  npx ${PACKAGE_NAME} mcp                                       Start JSON-RPC 2.0 MCP server on stdio`,
      `  npx ${PACKAGE_NAME} install-skill                             Install SKILL.md into .agents/skills & .claude/skills`,
      `  npx ${PACKAGE_NAME} meta-search "<keyword>" [--sandbox]        Search Meta (Facebook/Instagram) ads by keyword`,
      `  npx ${PACKAGE_NAME} meta-advertiser "<brand>" [--sandbox]      Resolve a brand to Meta Ad Library page IDs`,
      `  npx ${PACKAGE_NAME} meta-ads "<page_id|name>" [--sandbox]      List one advertiser's active Meta ads`,
      `  npx ${PACKAGE_NAME} google-ads "<domain>" [--sandbox]          List a domain's Google Ads Transparency creatives`,
      `  npx ${PACKAGE_NAME} tiktok-top "<keyword>" [--sandbox]         Top TikTok ads for a keyword`,
      `  npx ${PACKAGE_NAME} tiktok-browse [--sandbox]                  Browse TikTok Creative Center top ads`,
      `  npx ${PACKAGE_NAME} tiktok-detail "<ads_id>" [--sandbox]       One TikTok ad's metrics & landing page`,
      `  npx ${PACKAGE_NAME} tiktok-hashtags [--sandbox]                Surging commercial hashtags`,
      '',
      'Flags:',
      '  --sandbox                 Execute against $0.00 recorded fixtures (no API key required)',
      '  --format md|compact|json  Output format (default: md)',
      '  --limit <n>               Max items returned',
      '  --page <n>                Page number (tiktok-browse)',
      '  --country <code_2>        ISO-2 country / region code (default: US)',
      '  --period <days>           Lookback window in days (tiktok-top / tiktok-browse / tiktok-hashtags)',
      '  --cursor <token>          Pagination cursor from a previous response',
      '',
      `Get $0.25 free trial credits & a read-only API key: ${ATTRIBUTION_URL}`,
    ].join('\n')
  );
}

const VALUE_FLAGS = new Set(['--format', '--limit', '--page', '--country', '--period', '--cursor']);

function parseFlags(argv) {
  const positional = [];
  const flags = { sandbox: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--sandbox') {
      flags.sandbox = true;
      continue;
    }
    const eq = a.indexOf('=');
    const key = eq > 0 ? a.slice(0, eq) : a;
    if (VALUE_FLAGS.has(key)) {
      const val = eq > 0 ? a.slice(eq + 1) : argv[i + 1];
      if (eq < 0) i += 1;
      flags[key.slice(2)] = val;
    } else {
      positional.push(a);
    }
  }
  return { positional, flags };
}

function installSkillFiles(cwd = process.cwd()) {
  const content = fs.readFileSync(path.join(PKG_ROOT, 'SKILL.md'), 'utf8');
  const targets = [
    path.join(cwd, '.agents', 'skills', PACKAGE_NAME, 'SKILL.md'),
    path.join(cwd, '.claude', 'skills', PACKAGE_NAME, 'SKILL.md'),
  ];
  for (const dst of targets) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, content, 'utf8');
  }
  console.log(`Installed read-only SKILL.md to:\n  - ${targets[0]}\n  - ${targets[1]}`);
}

export async function handleMcpJsonRpcMessage(msg, options = {}) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  // Notifications have no `id` and expect no response
  if (id === undefined || id === null) {
    return null;
  }

  if (method === 'initialize') {
    const clientVersion = params?.protocolVersion || '2024-11-05';
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: clientVersion,
        capabilities: { tools: {} },
        serverInfo: { name: PACKAGE_NAME, version: PACKAGE_VERSION },
        instructions: `100% read-only competitor ad research across Meta Ad Library, Google Ads Transparency, and TikTok Creative Center. Get an API key ($0.25 free credit) at ${ATTRIBUTION_URL}`,
      },
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id, result: {} };
  }

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: READONLY_TOOLS } };
  }

  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};
    try {
      const res = await callReadOnlyTool(name, args, options);
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: res.text }],
          isError: Boolean(res.isError),
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: `[${PACKAGE_NAME}] Error: ${err?.message || err}` }],
          isError: true,
        },
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

function startMcpStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      process.stdout.write(
        JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }) + '\n'
      );
      return;
    }
    const resp = await handleMcpJsonRpcMessage(parsed);
    if (resp) {
      process.stdout.write(JSON.stringify(resp) + '\n');
    }
  });
}

/** Maps a CLI sub-command + parsed flags onto a read-only tool call. */
export function buildCliToolCall(sub, positional, flags) {
  const common = { sandbox: flags.sandbox, format: flags.format || 'md' };
  const withOpt = (obj, entries) => {
    for (const [k, v] of entries) if (v !== undefined && v !== '') obj[k] = v;
    return obj;
  };
  const first = positional.join(' ').trim();

  switch (sub) {
    case 'meta-search':
      return ['meta_ad_search', withOpt({ query: first, ...common }, [['country', flags.country], ['limit', flags.limit], ['cursor', flags.cursor]])];
    case 'meta-advertiser':
      return ['meta_advertiser_search', withOpt({ query: first, ...common }, [['limit', flags.limit]])];
    case 'meta-ads': {
      const isId = /^[0-9]+$/.test(first);
      return [
        'meta_advertiser_ads',
        withOpt({ ...(isId ? { page_id: first } : { company_name: first }), ...common }, [['country', flags.country], ['limit', flags.limit], ['cursor', flags.cursor]]),
      ];
    }
    case 'google-ads':
      return ['google_domain_ads', withOpt({ domain: positional[0] || '', ...common }, [['region', flags.country], ['limit', flags.limit], ['cursor', flags.cursor]])];
    case 'tiktok-top':
      return ['tiktok_top_ads', withOpt({ query: first, ...common }, [['country', flags.country], ['period_days', flags.period], ['limit', flags.limit]])];
    case 'tiktok-browse':
      return ['tiktok_creative_center_ads', withOpt({ ...common }, [['country', flags.country], ['period', flags.period], ['page', flags.page], ['limit', flags.limit]])];
    case 'tiktok-detail':
      return ['tiktok_ad_detail', { ads_id: positional[0] || '', ...common }];
    case 'tiktok-hashtags':
      return ['tiktok_trending_hashtags', withOpt({ ...common }, [['country', flags.country], ['period_days', flags.period], ['keyword', first], ['limit', flags.limit]])];
    default:
      return null;
  }
}

async function main() {
  const rawArgs = process.argv.slice(2);
  const sub = rawArgs[0];

  if (!sub && !process.stdin.isTTY) {
    startMcpStdioServer();
    return;
  }
  if (!sub || sub === '--help' || sub === '-h' || sub === 'help') {
    printHelp();
    return;
  }
  if (sub === 'mcp' || sub === 'serve') {
    startMcpStdioServer();
    return;
  }
  if (sub === 'install-skill') {
    installSkillFiles();
    return;
  }

  const { positional, flags } = parseFlags(rawArgs.slice(1));
  const call = buildCliToolCall(sub, positional, flags);
  if (!call) {
    printHelp();
    process.exitCode = 1;
    return;
  }
  try {
    const res = await callReadOnlyTool(call[0], call[1]);
    console.log(res.text);
    process.exitCode = res.ok ? 0 : 1;
  } catch (err) {
    console.error(`[${PACKAGE_NAME}] ${err?.message || err}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`[${PACKAGE_NAME}] Fatal: ${err?.message || err}`);
    process.exit(1);
  });
}
