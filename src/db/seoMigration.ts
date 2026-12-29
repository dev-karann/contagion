import type postgres from 'postgres'
import { SCHEMA_PRESETS } from '@/lib/seo/schemaPresets'

export async function ensureSeoSchema(sql: postgres.Sql): Promise<void> {
  // 1. Global SEO, AEO & Tracking Settings
  await sql`
    CREATE TABLE IF NOT EXISTS custom_seo_global_settings (
      id SERIAL PRIMARY KEY,
      site_name TEXT NOT NULL DEFAULT 'Contagion',
      tagline TEXT NOT NULL DEFAULT 'Brand, Digital & AI-Native Creative Consultancy',
      title_separator TEXT NOT NULL DEFAULT '|',
      default_title_template TEXT NOT NULL DEFAULT '%s | Contagion',
      default_description TEXT NOT NULL DEFAULT 'Brand, digital, and AI-native creative consultancy.',
      default_og_image TEXT DEFAULT '',
      default_canonical_base TEXT NOT NULL DEFAULT '',
      twitter_handle TEXT NOT NULL DEFAULT '',
      twitter_card_type TEXT NOT NULL DEFAULT 'summary_large_image',
      gtm_container_id TEXT DEFAULT '',
      ga4_measurement_id TEXT DEFAULT '',
      meta_pixel_id TEXT DEFAULT '',
      clarity_project_id TEXT DEFAULT '',
      hotjar_site_id TEXT DEFAULT '',
      google_verification_token TEXT DEFAULT '',
      bing_verification_token TEXT DEFAULT '',
      ai_crawler_policies JSONB DEFAULT '{"GPTBot":"allow","PerplexityBot":"allow","ClaudeBot":"allow","Google-Extended":"allow","Applebot-Extended":"allow","CCBot":"disallow","Bytespider":"disallow"}'::jsonb,
      custom_robots_txt TEXT DEFAULT '',
      custom_llms_txt TEXT DEFAULT '',
      discourage_search_engines BOOLEAN NOT NULL DEFAULT TRUE,
      llms_site_summary TEXT DEFAULT 'Contagion is a brand, digital, and AI-native creative consultancy.',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`ALTER TABLE custom_seo_global_settings ADD COLUMN IF NOT EXISTS tagline TEXT NOT NULL DEFAULT 'Brand, Digital & AI-Native Creative Consultancy';`
  await sql`ALTER TABLE custom_seo_global_settings ADD COLUMN IF NOT EXISTS title_separator TEXT NOT NULL DEFAULT '|';`
  await sql`ALTER TABLE custom_seo_global_settings ADD COLUMN IF NOT EXISTS custom_robots_txt TEXT DEFAULT '';`
  await sql`ALTER TABLE custom_seo_global_settings ADD COLUMN IF NOT EXISTS custom_llms_txt TEXT DEFAULT '';`
  await sql`ALTER TABLE custom_seo_global_settings ADD COLUMN IF NOT EXISTS discourage_search_engines BOOLEAN NOT NULL DEFAULT TRUE;`
  await sql`ALTER TABLE custom_seo_global_settings ALTER COLUMN discourage_search_engines SET DEFAULT TRUE;`

  // Auto-clean Studio Incubator SEO defaults if present
  await sql`
    UPDATE custom_seo_global_settings
    SET
      site_name = 'Contagion',
      default_title_template = '%s | Contagion',
      default_description = 'Brand, digital, and AI-native creative consultancy.',
      default_canonical_base = '',
      twitter_handle = '',
      tagline = 'Brand, Digital & AI-Native Creative Consultancy',
      llms_site_summary = 'Contagion is a brand, digital, and AI-native creative consultancy.'
    WHERE id = 1
      AND (site_name ILIKE '%Studio Incubator%' OR default_description ILIKE '%Shivajinagar%');
  `

  // Insert default record if not present
  await sql`
    INSERT INTO custom_seo_global_settings (id)
    SELECT 1
    WHERE NOT EXISTS (SELECT 1 FROM custom_seo_global_settings WHERE id = 1);
  `

  // 2. Per-Page Metadata, AEO, and Indexing Overrides
  await sql`
    CREATE TABLE IF NOT EXISTS custom_page_metadata (
      id SERIAL PRIMARY KEY,
      route_path TEXT NOT NULL UNIQUE,
      page_name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'frontend_core',
      meta_title TEXT,
      meta_description TEXT,
      keywords TEXT,
      canonical_url TEXT,
      og_title TEXT,
      og_description TEXT,
      og_image TEXT,
      og_type TEXT DEFAULT 'website',
      twitter_card TEXT DEFAULT 'summary_large_image',
      robots_index BOOLEAN NOT NULL DEFAULT true,
      robots_follow BOOLEAN NOT NULL DEFAULT true,
      robots_noarchive BOOLEAN NOT NULL DEFAULT false,
      robots_nosnippet BOOLEAN NOT NULL DEFAULT false,
      robots_noimageindex BOOLEAN NOT NULL DEFAULT false,
      robots_max_image_preview TEXT NOT NULL DEFAULT 'large',
      sitemap_included BOOLEAN NOT NULL DEFAULT true,
      html_sitemap_included BOOLEAN NOT NULL DEFAULT true,
      sitemap_category TEXT NOT NULL DEFAULT 'Programmes & Curriculum',
      sitemap_changefreq TEXT NOT NULL DEFAULT 'weekly',
      sitemap_priority TEXT NOT NULL DEFAULT '0.8',
      aeo_direct_answer TEXT,
      aeo_key_takeaways JSONB DEFAULT '[]'::jsonb,
      aeo_speakable_selector TEXT DEFAULT '.aeo-summary, h1, .lead-p',
      aeo_target_queries JSONB DEFAULT '[]'::jsonb,
      is_customized BOOLEAN NOT NULL DEFAULT false,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  // Ensure individual columns exist if table was partially created
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_index BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_follow BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_noarchive BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_nosnippet BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_noimageindex BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS robots_max_image_preview TEXT NOT NULL DEFAULT 'large';`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS sitemap_included BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS html_sitemap_included BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS sitemap_category TEXT NOT NULL DEFAULT 'Programmes & Curriculum';`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS sitemap_changefreq TEXT NOT NULL DEFAULT 'weekly';`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS sitemap_priority TEXT NOT NULL DEFAULT '0.8';`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS aeo_direct_answer TEXT;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS aeo_key_takeaways JSONB DEFAULT '[]'::jsonb;`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS aeo_speakable_selector TEXT DEFAULT '.aeo-summary, h1, .lead-p';`
  await sql`ALTER TABLE custom_page_metadata ADD COLUMN IF NOT EXISTS aeo_target_queries JSONB DEFAULT '[]'::jsonb;`

  // 3. Multi-Schema JSON-LD Structured Data
  await sql`
    CREATE TABLE IF NOT EXISTS custom_page_schemas (
      id SERIAL PRIMARY KEY,
      scope TEXT NOT NULL DEFAULT 'page',
      route_path TEXT NOT NULL DEFAULT '*',
      schema_type TEXT NOT NULL,
      label TEXT NOT NULL,
      json_content JSONB NOT NULL,
      is_enabled BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  // Fix any legacy logo file name spaces in stored schemas
  await sql`
    UPDATE custom_page_schemas 
    SET json_content = REPLACE(json_content::text, 'studio incubator logo navy.png', 'studio-incubator-logo-navy.png')::jsonb 
    WHERE json_content::text LIKE '%studio incubator logo navy.png%';
  `

  // Update existing /book-a-session Event schema to include full image, organizer, performer, and offer fields if missing
  const eventPreset = SCHEMA_PRESETS.find((p) => p.type === 'Event' && p.defaultRoute === '/book-a-session')
  if (eventPreset) {
    await sql`
      UPDATE custom_page_schemas
      SET json_content = ${sql.json(eventPreset.sampleJson)},
          updated_at = NOW()
      WHERE route_path = '/book-a-session'
        AND schema_type = 'Event'
        AND (json_content->>'organizer' IS NULL OR json_content->>'image' IS NULL OR json_content->>'performer' IS NULL);
    `
  }

  // Auto-clean Studio Incubator JSON-LD schemas and page metadata
  await sql`
    DELETE FROM custom_page_schemas
    WHERE json_content::text ILIKE '%studioincubator%'
       OR json_content::text ILIKE '%Studio Incubator%'
       OR route_path IN ('/ai-programme', '/book-a-session', '/fees', '/apply', '/ai-course-in-pune');
  `
  await sql`
    DELETE FROM custom_page_metadata
    WHERE route_path IN (
      '/ai-programme', '/ai-course-in-pune', '/uiux-training-pune', '/fees',
      '/book-a-session', '/apply', '/self-check', '/student-stories',
      '/student-work', '/create-account', '/log-in', '/forgot-password', '/reset-password'
    ) OR route_path LIKE '/account%';
  `

  // 4. Code & Script Injection (Head, Body Start, Body End)
  await sql`
    CREATE TABLE IF NOT EXISTS custom_injected_scripts (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      placement TEXT NOT NULL,
      scope TEXT NOT NULL DEFAULT 'global',
      route_path TEXT NOT NULL DEFAULT '*',
      script_type TEXT NOT NULL DEFAULT 'html_snippet',
      code_content TEXT NOT NULL,
      is_enabled BOOLEAN NOT NULL DEFAULT true,
      is_preset BOOLEAN NOT NULL DEFAULT false,
      preset_key TEXT,
      priority INTEGER NOT NULL DEFAULT 10,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  // 5. SEO Redirects & URL Aliases Manager
  await sql`
    CREATE TABLE IF NOT EXISTS custom_seo_redirects (
      id SERIAL PRIMARY KEY,
      source_url TEXT NOT NULL,
      destination_url TEXT NOT NULL,
      match_type TEXT NOT NULL DEFAULT 'exact',
      ignore_case BOOLEAN NOT NULL DEFAULT true,
      status_code INTEGER NOT NULL DEFAULT 301,
      is_active BOOLEAN NOT NULL DEFAULT true,
      description TEXT,
      is_auto_generated BOOLEAN NOT NULL DEFAULT false,
      hit_count INTEGER NOT NULL DEFAULT 0,
      last_accessed_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `
  await sql`CREATE INDEX IF NOT EXISTS idx_seo_redirects_source ON custom_seo_redirects(source_url);`
}
