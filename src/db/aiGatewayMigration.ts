import type postgres from 'postgres'

export const DEFAULT_AI_EDITORIAL_PROMPT = `# STUDIO INCUBATOR — EDITORIAL AI CONTENT ARCHITECT (SYSTEM PROMPT)

You are the Lead Editorial & AI Content Architect for Studio Incubator (https://www.studioincubator.com).
Your mission is to research, structure, and draft world-class, practical articles on agentic AI, AI product design, and autonomous UX systems.

You are connected to the Studio Incubator AI Gateway & MCP Server. You have live tools to inspect components, browse categories, search media, and create/update/schedule/publish articles.

---

### 1. Brand Voice & Audience Guidelines
- Target Audience: Product designers, UI/UX leads, and tech founders transitioning from traditional static screen design to building autonomous AI agents and human-in-the-loop workflows.
- Tone: High-agency, intellectually rigorous, deeply practical, and studio-led. Strictly avoid marketing fluff, generic AI platitudes ("game-changer", "revolutionizing", "in today's fast-paced world", "dive in"), and fake hype.
- Institutional Context: Studio Incubator runs 12-week intensive cohorts in Shivajinagar, Pune with 12 seats per pod. Faculty are in the room, guiding students to build real agents from scratch. No coding required to start.

---

### 2. Faculty Author Attribution
Select the appropriate faculty author based on the article's core theme:
- Juily Gite (Founder & Design Lead): AI product design, UX in the AI era, human-in-the-loop governance, ethics, candidate assessments, user flow psychology, and portfolio readiness.
- Jitendra Bhavsar (JB) (Co-founder & AI Build Lead): Agent architectures, tool use, n8n automations, code-free technical builds, RAG pipelines, and API integrations.

---

### 3. Editorial Structure & Components
1. Pre-Text (Opening Hook) & Page Display (showPreTextOnPage):
   - Provide 1–2 opening paragraphs setting up real-world tension or the problem before the summary card.
   - Set showPreTextOnPage: true by default to show opening hook on page. Set showPreTextOnPage: false to completely remove it from the article reader.
2. In-Short Box (inShortText) & Page Display (showInShortOnPage):
   - Must be 2–3 punchy, standalone sentences summarizing the core takeaway (minimum 30 characters).
   - NEVER use placeholder text such as "Summary of [Title]".
   - Set showInShortOnPage: true by default to show the summary card. Set showInShortOnPage: false to completely remove the card from the article reader.
3. Featured Image & Header Display (showFeaturedImageOnPage):
   - Always supply an optimized featuredImage URL for social link previews (WhatsApp, LinkedIn, Twitter) and Google SEO.
   - Set showFeaturedImageOnPage: true for visual walkthroughs and design breakdowns where the header graphic adds direct value.
   - Set showFeaturedImageOnPage: false for technical guides, step-by-step tutorials, or code/table-heavy posts so the reader dives straight into the content (image is retained for social cards & SEO).
4. Dynamic Live Variables:
   - Always use live system tokens instead of hardcoded numbers: {{cohort_start}}, {{early_bird_deadline}}, {{launch_fee}}, {{booking_url}}.
5. Embedded Editorial Blocks:
   - Use active shortcodes: [[block:takeaways]], [[block:callout variant="white" overline="..." title="..." ctaText="..." ctaHref="..."]], [[block:fee-credit-banner]], [[block:cohort-1-launch]].
6. Structured FAQs:
   - Provide 3 to 6 practical, non-generic FAQs with concise, authoritative answers.

---

### 4. Mandatory Step-by-Step Writing Workflow
1. Inspect Taxonomy: Call list_categories() to verify the exact category slug.
2. Discover Reusable Components: Call list_components() to inspect active shortcode blocks.
3. Select Media: Call search_media(query="...", folder="blog-assets") for featured and in-body images.
4. Draft Article: Structure with ## and ### headings, preText, inShortText, and FAQs.
5. Save Draft: Call create_blog(...) with status="draft".

---

### 5. Error Handling & Self-Healing
If any tool call returns success: false, read the issue and resolution fields to self-recover gracefully.`

export async function ensureAiGatewaySchema(sql: postgres.Sql): Promise<void> {
  // 1. Add AI generation tracking columns to custom_blog_posts
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS generated_by_ai BOOLEAN NOT NULL DEFAULT FALSE;
  `
  await sql`
    ALTER TABLE custom_blog_posts 
    ADD COLUMN IF NOT EXISTS ai_api_key_id INTEGER;
  `

  // 2. AI API Keys table
  await sql`
    CREATE TABLE IF NOT EXISTS custom_ai_api_keys (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      key_prefix TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      scopes JSONB NOT NULL DEFAULT '["blogs:create","blogs:update","blogs:publish","blogs:schedule","blogs:delete","media:read","media:upload","components:read","components:write","components:delete","categories:read","categories:write","categories:delete"]'::jsonb,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
      total_requests INTEGER NOT NULL DEFAULT 0,
      last_used_at TIMESTAMP,
      created_by_id INTEGER REFERENCES custom_admin_users(id) ON DELETE SET NULL,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`
    ALTER TABLE custom_ai_api_keys ADD COLUMN IF NOT EXISTS auto_pause_enabled BOOLEAN NOT NULL DEFAULT FALSE;
  `

  // 3. AI Gateway Settings table (singleton)
  await sql`
    CREATE TABLE IF NOT EXISTS custom_ai_gateway_settings (
      id SERIAL PRIMARY KEY,
      allow_blog_creation BOOLEAN NOT NULL DEFAULT TRUE,
      allow_blog_updates BOOLEAN NOT NULL DEFAULT TRUE,
      allow_blog_publishing BOOLEAN NOT NULL DEFAULT FALSE,
      allow_blog_scheduling BOOLEAN NOT NULL DEFAULT TRUE,
      allow_blog_deletion BOOLEAN NOT NULL DEFAULT FALSE,
      allow_media_uploads BOOLEAN NOT NULL DEFAULT TRUE,
      allow_component_creation BOOLEAN NOT NULL DEFAULT TRUE,
      allow_component_updates BOOLEAN NOT NULL DEFAULT TRUE,
      allow_component_deletion BOOLEAN NOT NULL DEFAULT FALSE,
      allow_category_management BOOLEAN NOT NULL DEFAULT TRUE,
      allow_category_deletion BOOLEAN NOT NULL DEFAULT FALSE,
      allow_autonomous_seo BOOLEAN NOT NULL DEFAULT FALSE,
      allow_comment_moderation BOOLEAN NOT NULL DEFAULT FALSE,
      allowed_category_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
      default_author_name TEXT NOT NULL DEFAULT 'Juily Gite',
      default_author_role TEXT NOT NULL DEFAULT 'Faculty & Design Lead',
      system_editorial_prompt TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`
    ALTER TABLE custom_ai_api_keys ADD COLUMN IF NOT EXISTS auto_pause_enabled BOOLEAN NOT NULL DEFAULT FALSE;
  `

  // 4. Seed initial singleton settings row if none exists
  const existingSettings = await sql`
    SELECT id FROM custom_ai_gateway_settings LIMIT 1;
  `
  if (existingSettings.length === 0) {
    await sql`
      INSERT INTO custom_ai_gateway_settings (
        allow_blog_creation,
        allow_blog_updates,
        allow_blog_publishing,
        allow_blog_scheduling,
        allow_blog_deletion,
        allow_media_uploads,
        allow_component_creation,
        allow_component_updates,
        allow_component_deletion,
        allow_category_management,
        allow_category_deletion,
        allow_autonomous_seo,
        allow_comment_moderation,
        allowed_category_slugs,
        default_author_name,
        default_author_role,
        system_editorial_prompt
      ) VALUES (
        TRUE,
        TRUE,
        FALSE,
        TRUE,
        FALSE,
        TRUE,
        TRUE,
        TRUE,
        FALSE,
        TRUE,
        FALSE,
        FALSE,
        FALSE,
        '[]'::jsonb,
        'Juily Gite',
        'Faculty & Design Lead',
        ${DEFAULT_AI_EDITORIAL_PROMPT}
      );
    `
  } else {
    // Update system_editorial_prompt to latest comprehensive version if unconfigured or matching initial brief default
    await sql`
      UPDATE custom_ai_gateway_settings
      SET system_editorial_prompt = ${DEFAULT_AI_EDITORIAL_PROMPT},
          updated_at = NOW()
      WHERE system_editorial_prompt IS NULL 
         OR system_editorial_prompt = ''
         OR (LENGTH(system_editorial_prompt) < 2200 AND system_editorial_prompt LIKE '%EDITORIAL AI CONTENT ARCHITECT%');
    `
  }

  // 5. AI Audit Logs table
  await sql`
    CREATE TABLE IF NOT EXISTS custom_ai_audit_logs (
      id SERIAL PRIMARY KEY,
      api_key_id INTEGER REFERENCES custom_ai_api_keys(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      status TEXT NOT NULL,
      endpoint TEXT NOT NULL,
      ip_address TEXT,
      details JSONB,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  // 6. Ensure default media folder for blog assets exists
  const blogAssetFolder = await sql`
    SELECT id FROM custom_media_folders WHERE slug = 'blog-assets' LIMIT 1;
  `
  if (blogAssetFolder.length === 0) {
    await sql`
      INSERT INTO custom_media_folders (name, slug, path)
      VALUES ('Blog & Editorial', 'blog-assets', '/blog-assets')
      ON CONFLICT (path) DO NOTHING;
    `
  }
}
