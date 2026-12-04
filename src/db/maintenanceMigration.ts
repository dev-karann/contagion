import type postgres from 'postgres'

const DEFAULT_COMING_SOON_HTML = `<div style="min-height: 100vh; background: #081330; color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 24px; font-family: 'Manrope', -apple-system, sans-serif; text-align: center; box-sizing: border-box;">
  <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(255, 252, 106, 0.12); border: 1px solid rgba(255, 252, 106, 0.35); padding: 6px 14px; border-radius: 999px; margin-bottom: 24px;">
    <span style="width: 8px; height: 8px; border-radius: 50%; background: #fffc6a; box-shadow: 0 0 10px #fffc6a;"></span>
    <span style="font-family: 'DM Mono', monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #fffc6a; font-weight: 600;">Cohort 1 Admissions • Launching Soon</span>
  </div>
  
  <h1 style="font-size: clamp(32px, 5vw, 56px); font-weight: 800; color: #ffffff; margin: 0 0 18px; line-height: 1.15; max-width: 820px; letter-spacing: -0.02em;">
    The next era of AI Product Design is coming to Pune.
  </h1>
  
  <p style="font-size: 16px; color: #9fb0cc; max-width: 600px; line-height: 1.6; margin: 0 0 36px;">
    Studio Incubator's 12-week intensive programme in Shivajinagar. We are currently performing scheduled platform upgrades and onboarding Cohort 1 candidates.
  </p>
  
  <div style="display: flex; gap: 14px; flex-wrap: wrap; justify-content: center;">
    <a href="mailto:hello@studioincubator.com" style="display: inline-flex; align-items: center; gap: 8px; background: #fffc6a; color: #132855; font-weight: 700; font-size: 14px; padding: 13px 26px; border-radius: 12px; text-decoration: none;">
      Contact Admissions Desk &rarr;
    </a>
    <a href="tel:+917030508811" style="display: inline-flex; align-items: center; gap: 8px; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.15); color: #ffffff; font-weight: 600; font-size: 14px; padding: 13px 26px; border-radius: 12px; text-decoration: none;">
      Call Studio (+91 70305 08811)
    </a>
  </div>
  
  <p style="margin-top: 48px; font-size: 12px; color: #5a6178; font-family: 'DM Mono', monospace;">
    Shivajinagar, Pune 411005 &bull; Studio Incubator &bull; Qquench Learning Studio
  </p>
</div>`

export async function ensureMaintenanceSchema(sql: postgres.Sql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS custom_site_maintenance (
      id SERIAL PRIMARY KEY,
      is_enabled BOOLEAN NOT NULL DEFAULT false,
      position TEXT NOT NULL DEFAULT 'page',
      headline TEXT DEFAULT 'Under Scheduled Maintenance',
      html_content TEXT NOT NULL DEFAULT '',
      custom_css TEXT DEFAULT '',
      allow_admin_bypass BOOLEAN NOT NULL DEFAULT true,
      dismissable BOOLEAN NOT NULL DEFAULT false,
      is_sticky BOOLEAN NOT NULL DEFAULT false,
      hide_chrome_on_page BOOLEAN NOT NULL DEFAULT true,
      status_code INTEGER NOT NULL DEFAULT 503,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `

  // Insert default record if not present
  await sql`
    INSERT INTO custom_site_maintenance (id, is_enabled, position, headline, html_content)
    SELECT 1, false, 'page', 'Under Scheduled Maintenance', ${DEFAULT_COMING_SOON_HTML}::text
    WHERE NOT EXISTS (SELECT 1 FROM custom_site_maintenance WHERE id = 1);
  `

  // Defensive column additions for existing tables
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS headline TEXT DEFAULT 'Under Scheduled Maintenance';`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS html_content TEXT NOT NULL DEFAULT '';`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS custom_css TEXT DEFAULT '';`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS allow_admin_bypass BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS dismissable BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS is_sticky BOOLEAN NOT NULL DEFAULT false;`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS hide_chrome_on_page BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_site_maintenance ADD COLUMN IF NOT EXISTS status_code INTEGER NOT NULL DEFAULT 503;`
}
