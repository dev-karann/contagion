import type postgres from 'postgres'

const DEFAULT_CASE_STUDY_CATEGORIES = [
  {
    slug: 'brand-strategy',
    name: 'Brand Strategy',
    description: 'Positioning, research, architecture, and brand foundations.',
    display_order: 1,
  },
  {
    slug: 'identity',
    name: 'Identity',
    description: 'Visual identity systems, guidelines, and brand worlds.',
    display_order: 2,
  },
  {
    slug: 'logos-typography',
    name: 'Logos & Typography',
    description: 'Wordmarks, symbols, and bespoke typographic systems.',
    display_order: 3,
  },
  {
    slug: 'packaging',
    name: 'Packaging',
    description: 'Structural packaging, labels, and shelf systems.',
    display_order: 4,
  },
  {
    slug: 'campaigns',
    name: 'Campaigns',
    description: 'Integrated launch campaigns and advertising systems.',
    display_order: 5,
  },
  {
    slug: 'film-motion',
    name: 'Film & Motion',
    description: 'Brand films, kinetic identities, and moving stories.',
    display_order: 6,
  },
  {
    slug: 'digital',
    name: 'Digital',
    description: 'Websites, product interfaces, and interactive experiences.',
    display_order: 7,
  },
  {
    slug: 'ai-native',
    name: 'AI-Native',
    description: 'AI-assisted production, systems, and interactive workflows.',
    display_order: 8,
  },
  {
    slug: 'concepts',
    name: 'Concepts',
    description: 'Self-initiated explorations and experimental studies.',
    display_order: 9,
  },
]

export async function ensureCaseStudySchema(sql: postgres.Sql): Promise<void> {
  // 1. Case Study Categories
  await sql`
    CREATE TABLE IF NOT EXISTS custom_case_study_categories (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `

  for (const cat of DEFAULT_CASE_STUDY_CATEGORIES) {
    await sql`
      INSERT INTO custom_case_study_categories (slug, name, description, display_order)
      VALUES (${cat.slug}, ${cat.name}, ${cat.description}, ${cat.display_order})
      ON CONFLICT (slug) DO NOTHING;
    `
  }

  // 2. Case Study Metadata Registry (for hardcoded /case-study/<slug>/page.tsx routes)
  await sql`
    CREATE TABLE IF NOT EXISTS custom_case_studies (
      id SERIAL PRIMARY KEY,
      uuid TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      route_path TEXT NOT NULL,
      title TEXT NOT NULL,
      client_name TEXT,
      excerpt TEXT,
      primary_category_slug TEXT,
      cover_image TEXT,
      cover_image_alt TEXT,
      hover_image TEXT,
      work_type TEXT NOT NULL DEFAULT 'commissioned',
      year TEXT,
      deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
      status TEXT NOT NULL DEFAULT 'draft',
      is_featured BOOLEAN NOT NULL DEFAULT false,
      display_order INTEGER NOT NULL DEFAULT 0,
      exists_in_fs BOOLEAN NOT NULL DEFAULT true,
      last_synced_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMP
    );
  `

  // 2b. Reconcile pre-existing legacy custom_case_studies tables non-destructively
  await sql`
    ALTER TABLE custom_case_studies
      ADD COLUMN IF NOT EXISTS uuid TEXT,
      ADD COLUMN IF NOT EXISTS route_path TEXT,
      ADD COLUMN IF NOT EXISTS client_name TEXT,
      ADD COLUMN IF NOT EXISTS excerpt TEXT,
      ADD COLUMN IF NOT EXISTS primary_category_slug TEXT,
      ADD COLUMN IF NOT EXISTS cover_image TEXT,
      ADD COLUMN IF NOT EXISTS cover_image_alt TEXT,
      ADD COLUMN IF NOT EXISTS hover_image TEXT,
      ADD COLUMN IF NOT EXISTS work_type TEXT NOT NULL DEFAULT 'commissioned',
      ADD COLUMN IF NOT EXISTS year TEXT,
      ADD COLUMN IF NOT EXISTS deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft',
      ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS exists_in_fs BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS last_synced_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS sections JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS meta_title TEXT,
      ADD COLUMN IF NOT EXISTS meta_description TEXT,
      ADD COLUMN IF NOT EXISTS og_image TEXT,
      ADD COLUMN IF NOT EXISTS canonical_url TEXT,
      ADD COLUMN IF NOT EXISTS published_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP;
  `

  // Backfill route_path, excerpt, is_featured from legacy columns when present
  await sql`
    UPDATE custom_case_studies
    SET route_path = '/case-study/' || slug
    WHERE route_path IS NULL;
  `
  await sql`
    DO $$ BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'custom_case_studies' AND column_name = 'summary'
      ) THEN
        UPDATE custom_case_studies SET excerpt = summary WHERE excerpt IS NULL AND summary IS NOT NULL;
      END IF;
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'custom_case_studies' AND column_name = 'featured'
      ) THEN
        UPDATE custom_case_studies SET is_featured = featured WHERE is_featured = false AND featured = true;
      END IF;
    END $$;
  `
  await sql`
    ALTER TABLE custom_case_studies
    ALTER COLUMN route_path SET NOT NULL;
  `

  await sql`
    UPDATE custom_case_studies
    SET uuid = gen_random_uuid()::text
    WHERE uuid IS NULL;
  `

  // 3. Many-to-Many Join Table
  await sql`
    CREATE TABLE IF NOT EXISTS custom_case_study_category_map (
      case_study_id INTEGER NOT NULL REFERENCES custom_case_studies(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES custom_case_study_categories(id) ON DELETE CASCADE,
      PRIMARY KEY (case_study_id, category_id)
    );
  `

  // 4. Case Study Revisions
  await sql`
    CREATE TABLE IF NOT EXISTS custom_case_study_revisions (
      id SERIAL PRIMARY KEY,
      case_study_id INTEGER NOT NULL REFERENCES custom_case_studies(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      slug TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      sections JSONB NOT NULL DEFAULT '[]'::jsonb,
      meta_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
      change_summary TEXT,
      author_name TEXT,
      author_email TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `
  await sql`
    CREATE INDEX IF NOT EXISTS idx_cs_revisions_cs_id
    ON custom_case_study_revisions(case_study_id, created_at DESC);
  `
}
