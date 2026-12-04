'use server'

import { db } from '@/db'
import { sql } from 'drizzle-orm'
import {
  type BlogDesignSystemConfig,
  DEFAULT_BLOG_DESIGN_CONFIG,
} from '@/lib/blog/blogDesignConfig'
import { getAdminSession } from '@/lib/adminAuth'

/**
 * Fetch sitewide blog design system tokens from Postgres or return defaults
 */
export async function getBlogDesignSystemAction(): Promise<{
  success: boolean
  config: BlogDesignSystemConfig
  error?: string
}> {
  try {
    // Ensure table exists
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS custom_blog_design_settings (
        id SERIAL PRIMARY KEY,
        config JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `)

    const rows = await db.execute(sql`
      SELECT config FROM custom_blog_design_settings WHERE id = 1 LIMIT 1;
    `)

    if (rows && rows.length > 0 && rows[0].config) {
      const parsed = rows[0].config as BlogDesignSystemConfig
      return {
        success: true,
        config: { ...DEFAULT_BLOG_DESIGN_CONFIG, ...parsed },
      }
    }

    return {
      success: true,
      config: DEFAULT_BLOG_DESIGN_CONFIG,
    }
  } catch (err: unknown) {
    console.error('[getBlogDesignSystemAction] Error:', err)
    return {
      success: false,
      config: DEFAULT_BLOG_DESIGN_CONFIG,
      error: 'Failed to load design settings from database',
    }
  }
}

/**
 * Save updated sitewide blog design system tokens
 */
export async function saveBlogDesignSystemAction(
  config: BlogDesignSystemConfig
): Promise<{ success: boolean; config?: BlogDesignSystemConfig; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS custom_blog_design_settings (
        id SERIAL PRIMARY KEY,
        config JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `)

    const jsonString = JSON.stringify(config)

    await db.execute(sql`
      INSERT INTO custom_blog_design_settings (id, config, updated_at)
      VALUES (1, ${jsonString}::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET
        config = EXCLUDED.config,
        updated_at = NOW();
    `)

    return {
      success: true,
      config,
    }
  } catch (err: unknown) {
    console.error('[saveBlogDesignSystemAction] Error:', err)
    const msg = err instanceof Error ? err.message : 'Database update failed'
    return {
      success: false,
      error: `Failed to save design system settings: ${msg}`,
    }
  }
}
