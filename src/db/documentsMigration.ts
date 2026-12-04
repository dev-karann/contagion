import type postgres from 'postgres'

/**
 * Database schema migration & initialization for the Document Deliveries & Download Links system.
 */
export async function ensureDocumentsSchema(sql: postgres.Sql): Promise<void> {
  // 1. Downloadable Documents Registry
  await sql`
    CREATE TABLE IF NOT EXISTS custom_downloadable_documents (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      file_url TEXT NOT NULL,
      file_name TEXT NOT NULL DEFAULT 'Document.pdf',
      description TEXT,
      category TEXT NOT NULL DEFAULT 'brochure',
      expiry_hours INTEGER NOT NULL DEFAULT 168,
      max_downloads INTEGER,
      variable_key TEXT NOT NULL UNIQUE,
      variable_tag TEXT NOT NULL,
      allow_download BOOLEAN NOT NULL DEFAULT true,
      is_enabled BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`ALTER TABLE custom_downloadable_documents ADD COLUMN IF NOT EXISTS allow_download BOOLEAN NOT NULL DEFAULT true;`
  await sql`CREATE INDEX IF NOT EXISTS idx_downloadable_docs_slug ON custom_downloadable_documents (slug);`
  await sql`CREATE INDEX IF NOT EXISTS idx_downloadable_docs_var_key ON custom_downloadable_documents (variable_key);`

  // 2. Issued Unique Time-Expiring Document Access Links
  await sql`
    CREATE TABLE IF NOT EXISTS custom_document_access_links (
      id SERIAL PRIMARY KEY,
      token TEXT NOT NULL UNIQUE,
      document_id INTEGER NOT NULL,
      document_slug TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      recipient_phone TEXT,
      recipient_name TEXT,
      lead_id INTEGER,
      source TEXT DEFAULT 'website_form',
      expires_at TIMESTAMP NOT NULL,
      download_count INTEGER NOT NULL DEFAULT 0,
      last_downloaded_at TIMESTAMP,
      last_ip TEXT,
      last_user_agent TEXT,
      is_revoked BOOLEAN NOT NULL DEFAULT false,
      is_dispatched BOOLEAN NOT NULL DEFAULT false,
      dispatched_at TIMESTAMP,
      dispatched_by TEXT,
      dispatch_channel TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  await sql`ALTER TABLE custom_document_access_links ADD COLUMN IF NOT EXISTS is_dispatched BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_document_access_links ADD COLUMN IF NOT EXISTS dispatched_at TIMESTAMP;`
  await sql`ALTER TABLE custom_document_access_links ADD COLUMN IF NOT EXISTS dispatched_by TEXT;`
  await sql`ALTER TABLE custom_document_access_links ADD COLUMN IF NOT EXISTS dispatch_channel TEXT;`

  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_token ON custom_document_access_links (token);`
  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_doc_slug ON custom_document_access_links (document_slug);`
  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_email ON custom_document_access_links (recipient_email);`
  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_expires ON custom_document_access_links (expires_at);`
  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_lead_id ON custom_document_access_links (lead_id);`
  await sql`CREATE INDEX IF NOT EXISTS idx_doc_access_dispatched ON custom_document_access_links (is_dispatched);`

  // 3. Seed initial "AI Programme Guide" document if table is empty
  const countRes = await sql`SELECT count(*)::int as count FROM custom_downloadable_documents;`
  const docCount = Number(countRes[0]?.count || 0)

  if (docCount === 0) {
    await sql`
      INSERT INTO custom_downloadable_documents (
        title, slug, file_url, file_name, description, category, expiry_hours, variable_key, variable_tag, allow_download, is_enabled
      ) VALUES (
        'AI Programme Guide (PDF)',
        'programme_guide',
        'https://www.studioincubator.com/downloads/Studio-Incubator-AI-Programme-Guide.pdf',
        'Studio-Incubator-AI-Programme-Guide.pdf',
        'Official 12-week AI Product Design and Agentic AI programme curriculum & admissions brochure.',
        'brochure',
        168,
        'programme_guide_url',
        '{{programme_guide_url}}',
        false,
        true
      ) ON CONFLICT (slug) DO NOTHING;
    `
  }

  // Update default expiry to 168h (7 days) for existing documents where default was 48h
  await sql`
    UPDATE custom_downloadable_documents
    SET expiry_hours = 168
    WHERE slug = 'programme_guide' AND expiry_hours = 48;
  `

  // Update existing programme_guide to allow_download = false (View-Only mode) if user requested view-only
  await sql`
    UPDATE custom_downloadable_documents
    SET allow_download = false
    WHERE slug = 'programme_guide' AND allow_download = true;
  `

  // 4. Ensure global variables exist for programme guide, view-only links, and webhook trigger dispatches
  const varsToSeed = [
    {
      key: 'programme_guide_url',
      label: 'Programme Guide Secure Link',
      value: 'https://www.studioincubator.com/d/sample-preview',
      desc: 'Unique, time-expiring secure link for the AI Programme Guide PDF. Automatically generated per lead.',
    },
    {
      key: 'programme_guide_view_url',
      label: 'Programme Guide View-Only Link',
      value: 'https://www.studioincubator.com/d/sample-preview',
      desc: 'Protected in-browser view-only reader link for Programme Guide (no save/download).',
    },
    {
      key: 'view_url',
      label: 'Active Document View Link (alias)',
      value: 'https://www.studioincubator.com/d/sample-preview',
      desc: 'Context-aware view-only reader link for requested document.',
    },
    {
      key: 'viewUrl',
      label: 'Active Document View Link (camelCase)',
      value: 'https://www.studioincubator.com/d/sample-preview',
      desc: 'Context-aware view-only reader link alias.',
    },
    {
      key: 'programme_guide_trigger_url',
      label: 'Programme Guide Webhook Trigger URL',
      value: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email',
      desc: 'One-click webhook URL to dispatch PDF email/WhatsApp to candidate.',
    },
    {
      key: 'trigger_dispatch_url',
      label: 'Webhook Trigger URL (alias)',
      value: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email',
      desc: 'Context-aware webhook URL to dispatch document to candidate.',
    },
    {
      key: 'triggerDispatchUrl',
      label: 'Webhook Trigger URL (camelCase)',
      value: 'https://www.studioincubator.com/api/documents/trigger-dispatch?token=sample-token&channel=email',
      desc: 'Context-aware webhook URL alias for n8n/automations.',
    },
  ]

  for (const v of varsToSeed) {
    await sql`
      INSERT INTO custom_global_variables (key, label, category, value, default_value, description, is_system)
      VALUES (
        ${v.key},
        ${v.label},
        'programme',
        ${v.value},
        ${v.value},
        ${v.desc},
        true
      ) ON CONFLICT (key) DO UPDATE SET
        label = EXCLUDED.label,
        description = EXCLUDED.description;
    `
  }
}
