import type postgres from 'postgres'

/**
 * Database schema migration & initialization for the Case Studies system.
 */
export async function ensureCaseStudySchema(sql: postgres.Sql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS custom_case_studies (
      id SERIAL PRIMARY KEY,
      uuid TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      featured BOOLEAN NOT NULL DEFAULT false,
      client_name TEXT,
      industry TEXT,
      summary TEXT,
      cover_image TEXT,
      cover_image_alt TEXT,
      metrics JSONB NOT NULL DEFAULT '[]'::jsonb,
      render_mode TEXT NOT NULL DEFAULT 'blocks',
      component_key TEXT,
      blocks JSONB NOT NULL DEFAULT '[]'::jsonb,
      seo_title TEXT,
      seo_description TEXT,
      og_image TEXT,
      published_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`CREATE INDEX IF NOT EXISTS idx_case_studies_slug ON custom_case_studies (slug);`
  await sql`CREATE INDEX IF NOT EXISTS idx_case_studies_status ON custom_case_studies (status);`
}
