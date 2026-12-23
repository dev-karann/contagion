# Studio Incubator — ChatGPT Setup Guide (Custom GPT Actions, MCP & 1-Click Import)

This guide explains how to connect **ChatGPT** to your live Studio Incubator Blog CMS using **Custom GPT Actions (REST API)**, **ChatGPT MCP Connector**, or **Zero-Key 1-Click AI Import**.

> **Security Rule**: Never paste your real API key (`studio_ai_live_...`) inside a regular ChatGPT conversation. Only enter it inside the **Custom GPT Authentication** box or **Connector settings** so OpenAI stores it encrypted outside chat history.

---

## Step 1: Create a Dedicated ChatGPT API Key

1. Open your live Admin Console: `https://studioincubator.com/admin/ai/gateway`
2. Go to the **API Key Vault** tab -> click **Generate New Key** and name it `ChatGPT Editorial Writer`.
3. Select **least-privilege scopes**:
   - **Recommended (Draft-only editorial workflow)**:
     - `blogs:read`, `blogs:create`, `blogs:update`
     - `components:read`, `categories:read`, `media:read`
     - *(Optional)* `media:upload`, `blogs:schedule`, `seo:read`
   - **Leave unchecked** unless intentionally needed: `blogs:publish`, `blogs:delete`, `seo:write`
4. Copy the generated key (`studio_ai_live_...`) — you can also reveal or copy it anytime later from the **API Key Vault** tab.
5. Under **Master Killswitches**, keep **Allow Direct Publishing** and **Allow Deletion** toggled **OFF** so AI-created articles always save as drafts for human review.

---

## Step 2: Choose Your ChatGPT Integration

### Option A: Custom GPT Actions (Recommended for ChatGPT Plus / Team / Enterprise)

ChatGPT Custom GPTs connect cleanly to your REST API (`https://studioincubator.com/api/gateway/v1`):

1. In ChatGPT, click **Explore GPTs -> Create** (top right) -> switch to the **Configure** tab.
2. **Name**: `Studio Incubator Blog Architect`
3. **Instructions**: Open `https://studioincubator.com/admin/ai/blog-engine` -> click **1-Click Kickoff Prompt** -> **Copy Master Prompt**, and paste it into **Instructions**.
4. Scroll down to **Actions -> Create new action**.
5. **Authentication**:
   - Click the gear icon -> select **API Key**.
   - **Auth Type**: `Bearer`
   - **API Key**: Paste your `studio_ai_live_...` key -> click **Save**.
6. **Schema (OpenAPI 3.1.0)**: Paste this minimal schema covering blogs, components, media, taxonomy, and audits:

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Studio Incubator Blog CMS Gateway",
    "version": "1.0.0"
  },
  "servers": [
    { "url": "https://studioincubator.com/api/gateway/v1" }
  ],
  "paths": {
    "/blogs": {
      "get": {
        "operationId": "listBlogs",
        "summary": "List blog articles",
        "parameters": [
          { "name": "search", "in": "query", "schema": { "type": "string" } },
          { "name": "categorySlug", "in": "query", "schema": { "type": "string" } },
          { "name": "status", "in": "query", "schema": { "type": "string" } },
          { "name": "limit", "in": "query", "schema": { "type": "integer" } }
        ],
        "responses": { "200": { "description": "Blog list" } }
      },
      "post": {
        "operationId": "createBlog",
        "summary": "Create a new blog draft",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": ["title", "contentMarkdown"],
                "properties": {
                  "title": { "type": "string" },
                  "slug": { "type": "string" },
                  "categorySlug": { "type": "string" },
                  "tags": { "type": "array", "items": { "type": "string" } },
                  "status": { "type": "string", "default": "draft" },
                  "authorName": { "type": "string" },
                  "featuredImage": { "type": "string" },
                  "featuredImageAlt": { "type": "string" },
                  "showFeaturedImageOnPage": { "type": "boolean" },
                  "preText": { "type": "string" },
                  "showPreTextOnPage": { "type": "boolean" },
                  "inShortLabel": { "type": "string" },
                  "inShortText": { "type": "string" },
                  "showInShortOnPage": { "type": "boolean" },
                  "contentMarkdown": { "type": "string" },
                  "faqTitle": { "type": "string" },
                  "faqs": { "type": "array", "items": { "type": "object" } },
                  "metaTitle": { "type": "string" },
                  "metaDescription": { "type": "string" },
                  "keywords": { "type": "string" },
                  "sidebarCohortOverride": { "type": "object" }
                }
              }
            }
          }
        },
        "responses": { "200": { "description": "Created blog" } }
      }
    },
    "/blogs/{id}": {
      "get": {
        "operationId": "getBlog",
        "summary": "Get blog by id, uuid, or slug",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Blog post" } }
      },
      "patch": {
        "operationId": "updateBlog",
        "summary": "Update an existing blog post",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "requestBody": {
          "required": true,
          "content": { "application/json": { "schema": { "type": "object" } } }
        },
        "responses": { "200": { "description": "Updated blog" } }
      }
    },
    "/blogs/{id}/audit": {
      "get": {
        "operationId": "auditBlog",
        "summary": "Run 13-point editorial quality audit",
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Audit result" } }
      }
    },
    "/components": {
      "get": {
        "operationId": "listComponents",
        "summary": "List registered [[block:...]] components",
        "responses": { "200": { "description": "Component list" } }
      }
    },
    "/media": {
      "get": {
        "operationId": "searchMedia",
        "summary": "Search studio media library",
        "parameters": [
          { "name": "q", "in": "query", "schema": { "type": "string" } },
          { "name": "folder", "in": "query", "schema": { "type": "string", "default": "blog-assets" } }
        ],
        "responses": { "200": { "description": "Media assets" } }
      }
    },
    "/taxonomy": {
      "get": {
        "operationId": "listTaxonomy",
        "summary": "List categories or tags (?type=tags)",
        "parameters": [
          { "name": "type", "in": "query", "schema": { "type": "string" } }
        ],
        "responses": { "200": { "description": "Categories or tags" } }
      }
    }
  }
}
```

7. Click **Save** (choose **Only me** or **Anyone in your workspace** — never **GPT Store / Everyone**).

> **Important**: Always use `https://studioincubator.com/api/gateway/v1` (without `www.`) so Cloudflare does not return a `301` redirect.

---

### Option B: ChatGPT MCP Connector (If Developer Mode / Custom MCP is Enabled on Your Plan)

1. In ChatGPT, go to **Settings -> Connectors** (or **Apps & Connectors -> Create**).
2. **MCP Server URL**: `https://studioincubator.com/api/mcp`
   - If custom headers are supported: set `Authorization: Bearer YOUR_STUDIO_AI_API_KEY`.
   - If only a URL field is shown: use `https://studioincubator.com/api/mcp?apiKey=YOUR_STUDIO_AI_API_KEY`.
3. Enable the connector in chat and paste the **1-Click Kickoff Prompt** from `/admin/ai/blog-engine`.

---

### Option C: Zero-Key Workflow (ChatGPT + 1-Click AI Import)

If you don't want to configure Actions or API keys at all:

1. Open `https://studioincubator.com/admin/ai/blog-engine` -> click **1-Click Kickoff Prompt** -> **Copy Master Prompt**.
2. Paste it into a **ChatGPT Project** or Custom GPT **Instructions** (without Actions).
3. Ask ChatGPT to write an article — it outputs a complete JSON block.
4. Open `/admin/blogs` -> **1-Click AI Import** -> paste the JSON to create the draft and open the dedicated editor.

---

## Quick Verification (`curl`)

```bash
curl -X GET "https://studioincubator.com/api/gateway/v1/blogs?limit=3" \
  -H "Authorization: Bearer YOUR_STUDIO_AI_API_KEY"
```

### Troubleshooting
- `MISSING_API_KEY`: Ensure URL is `https://studioincubator.com/...` (no `www.`) and Auth Type is `Bearer`.
- `SCOPE_NOT_GRANTED`: Add the required scope in `/admin/ai/gateway -> API Key Vault`.
- `MASTER_KILLSWITCH_BLOCKED`: Enable the corresponding toggle in `/admin/ai/gateway -> Master Killswitches` (or keep `status: "draft"`).
- `API_KEY_INACTIVITY_TIMEOUT`: Toggle the key back ON in **API Key Vault** (or set **Auto-pause: OFF (24/7)**).
