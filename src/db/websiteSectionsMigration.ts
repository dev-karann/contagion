import type { Sql } from 'postgres'

export async function ensureWebsiteSectionsSchema(sql: Sql): Promise<void> {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS custom_website_sections (
        id TEXT PRIMARY KEY,
        label TEXT,
        title TEXT,
        subtitle TEXT,
        config JSONB DEFAULT '{}'::jsonb,
        items JSONB NOT NULL DEFAULT '[]'::jsonb,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `
  } catch (err) {
    console.warn('[ensureWebsiteSectionsSchema] Migration notice:', err)
  }
}
