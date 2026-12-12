# `ad-library-research-skill`

**100% Read-Only Competitor Ad Creative Research — Meta Ad Library, Google Ads Transparency & TikTok Creative Center — `SKILL.md` + MCP Bridge** for Claude Code, Cursor, OpenAI Codex, Windsurf, and OpenClaw.

- **Zero Runtime Dependencies**: Lightweight ESM package (`Node.js >= 18`), works instantly via `npx`.
- **100% Strictly Read-Only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`)**: Exposes 8 read-only research tools with local input validation (country codes, numeric IDs, lookback windows, and SSRF-safe advertiser domains). Zero publishing, editing, budget, or campaign operations; every request is an HTTP `GET`.
- **Full Rival Teardown for About `$0.03`**: Resolve a Meta advertiser (`$0.0020`), pull its active ads (`$0.0040`), check its Google Ads Transparency creatives (`$0.0040`), and sample TikTok winners (`$0.0040`) in compact LLM Markdown (`format=md`).
- **`$0/mo` Non-Expiring PAYG + `$0.00` Zero-Key Sandbox**: Test immediately with `--sandbox` (`$0.00`), or claim `$0.25` free trial credits at **[AgentAPIGate.ai](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill)**.

---

## Quick Start

### 1. Install `SKILL.md` into Claude Code, Cursor, Codex, or Antigravity

Using the open `skills` CLI (`skills.sh` compatible):
```bash
npx skills add agentapigate-dev/ad-library-research-skill
```

Or install directly via `npx` into `.agents/skills/` and `.claude/skills/`:
```bash
npx -y ad-library-research-skill install-skill
```

### 2. Instant `$0.00` Zero-Key Sandbox Test
Sandbox mode replays a recorded fixture for each tool (it ignores your query), so use it to check connectivity and inspect response shapes, then switch to a key for live data.

```bash
npx -y ad-library-research-skill meta-search "ai agent" --sandbox
npx -y ad-library-research-skill meta-advertiser "Notion" --sandbox
npx -y ad-library-research-skill google-ads "notion.so" --sandbox
npx -y ad-library-research-skill tiktok-top "skincare" --period 30 --sandbox
npx -y ad-library-research-skill tiktok-hashtags --sandbox
```

### 3. Get Your Read-Only API Key (`$0.25` Free Trial Credit)
1. Sign in at **[https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill)** to receive `$0.25` in free live trial credits (`$0/month` subscription; `$0.00` charged on empty or failed requests).
2. Recommended safety best practice: mint a scoped `aag_agent_*` sub-key locked to `read_only=true` and a daily USD cap (e.g. `$2.00/day`).
3. Export your key:
```bash
export AGENTAPIGATE_API_KEY="aag_agent_your_read_only_key"
# optional: reject any call priced above this USD ceiling before it runs
export AGENTAPIGATE_MAX_COST="0.005"
```

---

## Mounting as an MCP Server

### Claude Code CLI (1 Command)
```bash
claude mcp add ad-library-research -e AGENTAPIGATE_API_KEY=$AGENTAPIGATE_API_KEY -- npx -y ad-library-research-skill mcp
```

Or connect directly over stateless Streamable HTTP with zero local process:
```bash
claude mcp add --transport http commerce \
  "https://mcp.agentapigate.ai/mcp/commerce-mcp" \
  --header "Authorization: Bearer $AGENTAPIGATE_API_KEY"
```

### Cursor / Claude Desktop / Windsurf (`mcp.json`)
```json
{
  "mcpServers": {
    "ad-library-research": {
      "command": "npx",
      "args": ["-y", "ad-library-research-skill", "mcp"],
      "env": {
        "AGENTAPIGATE_API_KEY": "aag_agent_your_read_only_key"
      }
    }
  }
}
```

---

## Exposed Read-Only Tools

| Tool Name | Underlying Endpoint | Price (PAYG) | Description |
| :--- | :--- | :---: | :--- |
| `meta_ad_search` | `GET /v1/ads/meta/search` | `$0.0040 / call` | Facebook and Instagram ads by keyword and country: copy, call-to-action, landing URL, format, run dates. |
| `meta_advertiser_search` | `GET /v1/ads/meta/advertisers_search` | `$0.0020 / call` | Resolve a brand name to official Meta Ad Library page IDs with category and Instagram handle. |
| `meta_advertiser_ads` | `GET /v1/ads/meta/company_ads` | `$0.0040 / call` | Active ad creatives for one advertiser, by page ID or company name. |
| `google_domain_ads` | `GET /v1/ads/google/company_ads` | `$0.0040 / call` | Google Ads Transparency creatives, formats, and first/last-shown dates for a domain. |
| `tiktok_top_ads` | `GET /v1/ads/tiktok/top_ads` | `$0.0040 / call` | Top-performing TikTok ads by keyword, country, and 7/30/180-day window. |
| `tiktok_creative_center_ads` | `GET /v1/ads/tiktok/creative_center_ads` | `$0.0030 / call` | Browse TikTok Creative Center top ads with click-through rate, spend tier, and objective. |
| `tiktok_ad_detail` | `GET /v1/ads/tiktok/ad_detail` | `$0.0030 / call` | One TikTok ad: click-through rate, engagement counts, landing page, keywords. |
| `tiktok_trending_hashtags` | `GET /v1/ads/tiktok/trending_keywords` | `$0.0040 / call` | Surging commercial hashtags with video counts and rank movement (7/30/120 days). |

Empty result sets, HTTP 4xx/5xx errors, and `sandbox: true` calls always settle at **`$0.0000`**. Keyless x402 USDC payment has a `$0.002` floor per call; the prices above are API-key balance prices.

---

## License

MIT © `agentapigate-dev`
