import type { Sql } from 'postgres'
import { ALL_GLOBAL_VARIABLES } from '../lib/globalVariables'

/**
 * Strict set of fixed global variables and assets.
 * Dynamic cohort schedule, admission seats, and calculated tuition metrics are
 * excluded here as they are dynamically managed under Cohorts & Pricing and student assessments.
 *
 * Blog editorial variables (article_category, article_title, author_name, reading_time)
 * are managed directly in the Blog CMS, and {{year}} is dynamically resolved.
 * Technical CDN paths (email_assets_url) and pre-baked HTML code (<a href...>) are omitted.
 */
export const FIXED_GLOBAL_VARIABLE_KEYS = new Set([
  // 1. Programme & Site Navigation URLs (Full Canonical URLs)
  'site_url',
  'programme_url',
  'booking_url',
  'student_work_url',
  'fees_url',
  'apply_url',
  'faqs_url',
  'portal_url',
  'login_url',
  'assessment_url',
  'privacy_url',
  'terms_url',

  // 2. Studio Campus & Contact
  'studio_name',
  'tagline',
  'studio_phone',
  'studio_whatsapp',
  'whatsapp_link',
  'studio_email',
  'studio_address',
  'campus_city',
  'landmark_notice',
  'maps_url',
  'studio_hours',
  'enquiries_hours',

  // 3. Social Media Profiles
  'linkedin_url',
  'instagram_url',
  'facebook_url',
  'youtube_url',
  'twitter_url',

  // 4. Brand & Orientation Assets
  'video_url',
  'video_title',
  'logo_url',
  'programme_schedule',
  'duration',

  // 5. Alumni & Community
  'alumni_open_studio_date',
  'alumni_open_studio_time',
  'alumni_open_studio_location',
  'alumni_whatsapp_cta_text',
  'alumni_url',
])

export async function ensureGlobalVariablesSchema(sql: Sql): Promise<void> {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS custom_global_variables (
        id SERIAL PRIMARY KEY,
        key TEXT NOT NULL UNIQUE,
        label TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'programme',
        value TEXT NOT NULL DEFAULT '',
        default_value TEXT NOT NULL DEFAULT '',
        description TEXT,
        is_system BOOLEAN NOT NULL DEFAULT true,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `

    await sql`
      CREATE INDEX IF NOT EXISTS idx_custom_global_variables_category ON custom_global_variables(category);
    `

    // Remove obsolete calculation, blog defaults, HTML tags, and technical CDN paths
    await sql`
      DELETE FROM custom_global_variables
      WHERE is_system = true
        AND (
          key NOT IN (
            'site_url', 'programme_url', 'booking_url', 'student_work_url', 'fees_url',
            'apply_url', 'faqs_url', 'portal_url', 'login_url', 'assessment_url',
            'privacy_url', 'terms_url',
            'studio_name', 'tagline', 'studio_phone', 'studio_whatsapp', 'whatsapp_link',
            'studio_email', 'studio_address', 'campus_city', 'landmark_notice',
            'maps_url', 'studio_hours', 'enquiries_hours',
            'linkedin_url', 'instagram_url', 'facebook_url', 'youtube_url', 'twitter_url',
            'video_url', 'video_title', 'logo_url', 'programme_schedule', 'duration'
          )
          OR key IN (
            'privacy_link', 'terms_link', 'privacy_policy', 'terms_and_conditions',
            'email_assets_url', 'year', 'article_category', 'article_title', 'author_name', 'reading_time'
          )
        );
    `

    // Standardize any relative URLs in existing rows to full canonical URLs
    await sql`
      UPDATE custom_global_variables
      SET value = 'https://www.studioincubator.com' || value
      WHERE value LIKE '/%' AND (key LIKE '%_url' OR key = 'site_url');
    `
    await sql`
      UPDATE custom_global_variables
      SET default_value = 'https://www.studioincubator.com' || default_value
      WHERE default_value LIKE '/%' AND (key LIKE '%_url' OR key = 'site_url');
    `

    // Seed all true fixed variables with full canonical URLs and clean categories
    for (const v of ALL_GLOBAL_VARIABLES) {
      if (!FIXED_GLOBAL_VARIABLE_KEYS.has(v.key)) continue

      // Map category for clean UI grouping
      let cleanCat = v.category
      if (['video_url', 'video_title', 'logo_url', 'programme_schedule', 'duration'].includes(v.key)) {
        cleanCat = 'brand' as any
      } else if (v.key.includes('url') || v.key.includes('link')) {
        if (!['linkedin_url', 'instagram_url', 'facebook_url', 'youtube_url', 'twitter_url', 'maps_url', 'whatsapp_link'].includes(v.key)) {
          cleanCat = 'urls' as any
        }
      }

      // Ensure canonical default
      let canonicalDefault = v.defaultValue
      if (canonicalDefault.startsWith('/') && !canonicalDefault.startsWith('//')) {
        canonicalDefault = `https://www.studioincubator.com${canonicalDefault}`
      }

      await sql`
        INSERT INTO custom_global_variables (key, label, category, value, default_value, description, is_system)
        VALUES (${v.key}, ${v.label}, ${cleanCat}, ${canonicalDefault}, ${canonicalDefault}, ${v.description || ''}, true)
        ON CONFLICT (key) DO UPDATE
        SET category = EXCLUDED.category,
            label = EXCLUDED.label,
            default_value = EXCLUDED.default_value,
            description = EXCLUDED.description;
      `
    }
  } catch (err) {
    console.warn('[ensureGlobalVariablesSchema] Migration notice:', err)
  }
}
