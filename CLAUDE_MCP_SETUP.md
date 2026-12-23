# Studio Incubator — Claude MCP Configuration Guide

This guide explains how to connect **Claude Web / Mobile (`claude.ai`)** or **Claude Desktop** to your live Studio Incubator Blog CMS & AI Gateway using MCP (Model Context Protocol).

> **Security Rule**: Never paste your real API key (`studio_ai_live_...`) inside a chat prompt or commit it to Git. Only enter it inside Claude's Connector settings or your machine-local Desktop config file.

---

## Step 1: Create a Dedicated Claude API Key

1. Open your live Admin Console: `https://studioincubator.com/admin/ai/gateway`
2. Click **Generate API Key** and name it something specific like `Claude Editorial Writer`.
3. Choose **least-privilege scopes**:
   - **Recommended (Draft-only editorial workflow)**:
     - `blogs:read`, `blogs:create`, `blogs:update`
     - `components:read`, `categories:read`, `media:read`
     - *(Optional)* `media:upload`, `blogs:schedule`, `seo:read`
   - **Leave unchecked** unless intentionally needed: `blogs:publish`, `blogs:delete`, `seo:write`
4. Copy the generated key immediately (`studio_ai_live_...`) — it is shown only once.
5. Verify **Master Toggles** on `/admin/ai/gateway`:
   - Keep **Allow Direct Publishing** and **Allow Deletion** toggled **OFF** so AI-created articles always land safely as drafts for human review.
   - *(Optional)* Enable **Auto-Pause** on the key if you want automatic deactivation after 30 minutes of inactivity.

---

## Step 2: Choose Your Claude Setup

### Option A: Claude Desktop App (`claude_desktop_config.json`)

1. Open **Claude Desktop**.
2. Go to **Settings -> Developer -> Edit Config** (this opens `claude_desktop_config.json`):
   - **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
   - **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
3. Add `"studioIncubator"` under `"mcpServers"` (replace `YOUR_STUDIO_AI_API_KEY` with your generated key):

```json
{
  "mcpServers": {
    "studioIncubator": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://studioincubator.com/api/mcp",
        "--header",
        "Authorization: Bearer YOUR_STUDIO_AI_API_KEY"
      ]
    }
  }
}
```

> **Important**: Always use `https://studioincubator.com/api/mcp` (**without** `www.`). Cloudflare 301-redirects `www.studioincubator.com` to `studioincubator.com`, and `mcp-remote` rejects cross-origin `POST` redirects (`redirectPolicy: 'same-origin'`).

4. Save the file and **fully quit and restart Claude Desktop**.
5. Open a new chat and check the **tools / connector icon** in the composer bar to confirm `studioIncubator` tools are active.

---

### Option B: Claude Web / Mobile (`claude.ai` Custom Connector)

1. Sign in at [claude.ai](https://claude.ai).
2. Navigate to **Settings** (or **Customize**) **-> Connectors -> Add (`+`) -> Add custom connector**.
   - *Note for Team / Enterprise plans*: An Organization Owner must first add the custom connector under **Organization settings -> Connectors** before members can toggle it on.
3. Enter the connector details:
   - **Name**: `Studio Incubator Blog CMS`
   - **Remote MCP Server URL**: `https://studioincubator.com/api/mcp`
4. Configure authentication:
   - **If Request Headers / Advanced Settings is available**: Select **No sign in** (static header) and add:
     - **Header Name**: `Authorization`
     - **Header Value**: `Bearer YOUR_STUDIO_AI_API_KEY`
   - **If only a Remote MCP URL box is shown (no custom header option)**: Append the key via query parameter instead (supported natively by `authMiddleware`):
     - `https://studioincubator.com/api/mcp?apiKey=YOUR_STUDIO_AI_API_KEY`
5. Click **Add** to save.
6. In any Claude conversation, click the **`+` / Search & tools** icon in the message input and toggle **Studio Incubator Blog CMS** **ON**.

---

### Option C: Zero-Key Workflow (Claude Project + 1-Click AI Import)

If you prefer **no API key anywhere** (or if your Claude plan restricts custom connectors without OAuth):

1. Open `/admin/ai/blog-engine` -> click **1-Click Kickoff Prompt** -> **Copy Master Prompt**.
2. Create a **Claude Project** in `claude.ai` and paste the copied prompt into **Project Instructions**.
3. Ask Claude to write an article — it outputs a complete JSON payload.
4. Go to `/admin/blogs` -> **1-Click AI Import** -> paste the JSON to save the draft cleanly and open the dedicated editor.

---

## Step 3: Load the Editorial Guidelines into Claude

So Claude knows your exact categories, shortcodes (`[[block:...]]`), live global variables (`{{cohort_start_date}}`, `{{studio_phone}}`, etc.), visibility flags (`showFeaturedImageOnPage`, `showPreTextOnPage`, `showInShortOnPage`), and FAQ contract:

1. Visit `https://studioincubator.com/admin/ai/blog-engine`
2. Click **1-Click Kickoff Prompt** -> **Copy Master Prompt**.
3. Paste that into your **Claude Project Instructions** (recommended) or at the start of a new chat.

With MCP connected, Claude can also call these read tools dynamically before writing:
- `list_categories()` — active category slugs
- `list_components()` — registered `[[block:...]]` blocks
- `list_variables()` — curated live Cohort, Studio, Pricing, Alumni, and Custom DB variables
- `search_media(folderSlug="blog-assets")` — verified images in your media library

---

## Step 4: Quick Verification & Troubleshooting

### Test Endpoint Directly (`curl`)

```bash
curl -X POST https://studioincubator.com/api/mcp \
  -H "Authorization: Bearer YOUR_STUDIO_AI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "list_variables",
      "arguments": {}
    }
  }'
```

### Common Error Codes Returned by the Gateway

| Error Code | Cause | Fix |
| :--- | :--- | :--- |
| `MISSING_API_KEY` | Header stripped on redirect or omitted | Use `https://studioincubator.com/api/mcp` and check `Authorization: Bearer ...` |
| `INVALID_API_KEY` | Typo, wrong key, or key deleted | Generate a fresh key in `/admin/ai/gateway` |
| `API_KEY_INACTIVITY_TIMEOUT` | Key had **Auto-Pause** enabled and sat idle > 30 mins | Re-enable the key in `/admin/ai/gateway` |
| `SCOPE_NOT_GRANTED` | Key lacks scope for that tool | Edit key permissions in `/admin/ai/gateway` |
| `MASTER_KILLSWITCH_BLOCKED` | Global toggle disabled (e.g. `blogs:publish` or `blogs:delete`) | Save as `"draft"` or review Master Toggles in `/admin/ai/gateway` |

### Activity Monitoring
Every request (MCP or REST) is recorded under **AI Gateway & MCP -> Audit Logs** (`/admin/ai/gateway`). You can revoke or pause Claude's API key in one click anytime.
