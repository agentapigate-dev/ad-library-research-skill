---
name: ad-library-research-skill
description: Read-only competitor ad creative research across Meta Ad Library (Facebook and Instagram), Google Ads Transparency, and TikTok Creative Center for marketers, growth teams, and research agents. Finds what a rival runs, how long it runs, and which creatives perform. Strictly read-only — zero publishing, editing, budget, or campaign actions.
---

# Ad Library Research Skill (100% Read-Only)

Use this skill whenever the user or task needs **competitor ad creative research**: which ads a brand is running on **Meta (Facebook and Instagram)**, which verified creatives a domain shows in **Google Ads Transparency**, or which videos and hashtags are winning on **TikTok Creative Center**.

## Safety & Read-Only Contract
- **100% Read-Only**: Every request is an HTTP `GET` to a public ad-library data endpoint (`ads.meta.search`, `ads.meta.advertisers_search`, `ads.meta.company_ads`, `ads.google.company_ads`, `ads.tiktok.top_ads`, `ads.tiktok.creative_center_ads`, `ads.tiktok.ad_detail`, `ads.tiktok.trending_keywords`). The package contains **no** publishing, editing, budget, bidding, campaign, or account-management capability.
- **Local Input Validation**: Country codes, numeric IDs, windows, and advertiser domains are validated before any network call. Private, localhost, and IP-literal hosts are rejected.
- **Token-Efficient Output**: Always request `format=md` or `format=compact`. Ad libraries return large payloads; compact output keeps a 10-creative result to roughly `500–1,000` tokens.
- **Scoped Budget Key Recommended**: Authenticate with `AGENTAPIGATE_API_KEY` (or `AAG_API_KEY`) using a read-only `aag_agent_*` sub-key with a daily USD ceiling (for example `$1–$5/day`). Optionally set `AGENTAPIGATE_MAX_COST` (for example `0.005`) to reject any call priced above that ceiling before it runs.
- **Get an API Key ($0.25 Free Trial Credit, $0/mo PAYG)**: [https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill](https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill)

## Zero-Key `$0.00` Sandbox Smoke Test
Check connectivity and inspect real response shapes before setting a key by passing `--sandbox` (or header `X-Sandbox: 1`):

```bash
npx -y ad-library-research-skill meta-search "ai agent" --sandbox
```

## Standard Competitor Ad Teardown Workflow

### 1. Resolve the brand to a Meta page ID (`$0.0020/call`)
```bash
npx -y ad-library-research-skill meta-advertiser "Notion" --format md
```

### 2. List that advertiser's active Meta ads (`$0.0040/call`)
Accepts a numeric page ID, or a company name when the ID is unknown:
```bash
npx -y ad-library-research-skill meta-ads "108824017345866" --country US --limit 10
```

### 3. Search Meta ads by keyword across advertisers (`$0.0040/call`)
```bash
npx -y ad-library-research-skill meta-search "crm software" --country US --limit 10
```

### 4. See a domain's Google Ads Transparency creatives (`$0.0040/call`)
Pass a bare domain or a pasted URL:
```bash
npx -y ad-library-research-skill google-ads "notion.so" --country US
```

### 5. Find winning TikTok ads (`$0.0040/call`, browse `$0.0030/call`, detail `$0.0030/call`)
```bash
npx -y ad-library-research-skill tiktok-top "skincare" --period 30 --limit 10
npx -y ad-library-research-skill tiktok-browse --country US --period 30 --page 1
npx -y ad-library-research-skill tiktok-detail "7702178496903102484"
```

### 6. Spot rising commercial hashtags on TikTok (`$0.0040/call`)
```bash
npx -y ad-library-research-skill tiktok-hashtags --period 7 --country US
```

Direct REST equivalent:
```bash
curl -sS "https://api.agentapigate.ai/v1/ads/meta/search?query=ai+agent&country=US&limit=10&format=md" \
  -H "Authorization: Bearer $AGENTAPIGATE_API_KEY" \
  -H "X-AAG-Max-Cost: 0.0050"
```

## How to Read the Results
- **Run length is the signal**: a Meta or Google creative that has run for weeks is usually profitable; a creative live for two days is a test.
- **Landing URL + call-to-action** show the funnel the rival is pushing; compare them across a brand's active ads.
- **TikTok click-through rate and spend tier** rank creatives within one country and window; do not compare tiers across countries.
- Ad libraries show what is public. They do not reveal a rival's budget, targeting, or conversion rate.

## Mounting as an MCP Server (Stdio or Stateless Streamable HTTP)

### Option A: Local `npx` Stdio Bridge
```json
{
  "mcpServers": {
    "ad-library-research": {
      "command": "npx",
      "args": ["-y", "ad-library-research-skill", "mcp"],
      "env": {
        "AGENTAPIGATE_API_KEY": "aag_agent_YOUR_READ_ONLY_KEY"
      }
    }
  }
}
```

### Option B: Zero-Install Remote Streamable HTTP MCP
```bash
claude mcp add --transport http commerce \
  "https://mcp.agentapigate.ai/mcp/commerce-mcp" \
  --header "Authorization: Bearer $AGENTAPIGATE_API_KEY"
```

If `AGENTAPIGATE_API_KEY` is missing or returns `401`/`402`, claim `$0.25` free trial credits or top up a non-expiring PAYG balance from `$5+` at:
https://agentapigate.ai/?utm_source=npm_skill&utm_medium=readme&utm_campaign=skills_matrix_ad-library-research-skill
