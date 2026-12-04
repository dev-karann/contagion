import type postgres from 'postgres'

export const DEFAULT_COOKIE_CATEGORIES = [
  {
    id: 'necessary',
    name: 'Strictly Necessary',
    description: 'Essential for authentication sessions, CSRF protection, and application navigation. Cannot be disabled.',
    isRequired: true,
    defaultEnabled: true,
  },
  {
    id: 'analytics',
    name: 'Analytics & Performance',
    description: 'Helps us measure site traffic, cohort page engagement, and applicant funnel drop-offs (via Google Tag Manager & GA4).',
    isRequired: false,
    defaultEnabled: true,
  },
  {
    id: 'functional',
    name: 'Functional & AI Assistant',
    description: 'Powers SIA (Studio Incubator AI Assistant) context memory, interactive code previews, and UI theme preferences.',
    isRequired: false,
    defaultEnabled: true,
  },
  {
    id: 'marketing',
    name: 'Marketing & Outreach',
    description: 'Allows anonymous conversion measurement for applicant discovery campaigns on Google & LinkedIn.',
    isRequired: false,
    defaultEnabled: false,
  },
]

export async function ensureCookieSchema(sql: postgres.Sql): Promise<void> {
  const jsonLiteral = JSON.stringify(DEFAULT_COOKIE_CATEGORIES)

  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS custom_cookie_settings (
      id SERIAL PRIMARY KEY,
      is_enabled BOOLEAN NOT NULL DEFAULT true,
      layout_position TEXT NOT NULL DEFAULT 'bottom_right',
      is_floating BOOLEAN NOT NULL DEFAULT true,
      theme_mode TEXT NOT NULL DEFAULT 'midnight',
      title TEXT NOT NULL DEFAULT 'We respect your privacy',
      description TEXT NOT NULL DEFAULT 'We use cookies and essential tokens to optimize your learning portal experience, analyze website traffic, and power our SIA AI Assistant. You can customize your preferences anytime.',
      privacy_policy_url TEXT NOT NULL DEFAULT '/privacy',
      accept_all_label TEXT NOT NULL DEFAULT 'Accept All',
      reject_label TEXT NOT NULL DEFAULT 'Essential Only',
      customize_label TEXT NOT NULL DEFAULT 'Customize',
      save_label TEXT NOT NULL DEFAULT 'Save Preferences',
      show_reopen_badge BOOLEAN NOT NULL DEFAULT true,
      badge_position TEXT NOT NULL DEFAULT 'bottom_left',
      categories JSONB NOT NULL DEFAULT '${jsonLiteral}'::jsonb,
      custom_css TEXT DEFAULT '',
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
  `)

  // Insert singleton default record if not present
  await sql.unsafe(`
    INSERT INTO custom_cookie_settings (
      id,
      is_enabled,
      layout_position,
      is_floating,
      theme_mode,
      title,
      description,
      privacy_policy_url,
      accept_all_label,
      reject_label,
      customize_label,
      save_label,
      show_reopen_badge,
      badge_position,
      categories
    )
    SELECT
      1,
      true,
      'bottom_right',
      true,
      'midnight',
      'We respect your privacy',
      'We use cookies and essential tokens to optimize your learning portal experience, analyze website traffic, and power our SIA AI Assistant. You can customize your preferences anytime.',
      '/privacy',
      'Accept All',
      'Essential Only',
      'Customize',
      'Save Preferences',
      true,
      'bottom_left',
      '${jsonLiteral}'::jsonb
    WHERE NOT EXISTS (SELECT 1 FROM custom_cookie_settings WHERE id = 1);
  `)

  // Defensive column additions for upgrades
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS is_enabled BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS banner_mode TEXT NOT NULL DEFAULT 'simple';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS layout_position TEXT NOT NULL DEFAULT 'bottom_right';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS is_floating BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS theme_mode TEXT NOT NULL DEFAULT 'canvas';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT 'Welcome to Studio Incubator!';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT 'We use cookies to ensure you get the best Experience on our website.';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS privacy_policy_url TEXT NOT NULL DEFAULT '/privacy';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS privacy_policy_label TEXT NOT NULL DEFAULT 'Cookie Policy';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS continue_button_label TEXT NOT NULL DEFAULT 'Continue →';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS accept_all_label TEXT NOT NULL DEFAULT 'Accept All';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS reject_label TEXT NOT NULL DEFAULT 'Essential Only';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS customize_label TEXT NOT NULL DEFAULT 'Customize';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS save_label TEXT NOT NULL DEFAULT 'Save Preferences';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS show_reopen_badge BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS badge_position TEXT NOT NULL DEFAULT 'bottom_left';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS badge_text TEXT NOT NULL DEFAULT 'Privacy First';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS privacy_policy_label TEXT NOT NULL DEFAULT 'Privacy Policy';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS show_reject_button BOOLEAN NOT NULL DEFAULT true;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS button_style TEXT NOT NULL DEFAULT 'rounded';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS accent_color TEXT NOT NULL DEFAULT 'yellow';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS icon_type TEXT NOT NULL DEFAULT 'cookie';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS reopen_badge_style TEXT NOT NULL DEFAULT 'pill';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_bg_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_text_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_subtext_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_link_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_btn_bg TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_btn_text TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_border_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_icon_color TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_icon_bg TEXT;`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS card_padding TEXT NOT NULL DEFAULT 'comfortable';`
  await sql.unsafe(`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS categories JSONB NOT NULL DEFAULT '${jsonLiteral}'::jsonb;`)
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS custom_css TEXT DEFAULT '';`
  await sql`ALTER TABLE custom_cookie_settings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();`
}
