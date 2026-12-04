'use server'

import { db } from '@/db'
import { sql } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'
import {
  type BlogRevisionSettings,
  type BlogRevisionItem,
  DEFAULT_REVISION_SETTINGS,
} from '@/lib/blog/blogRevisionTypes'

export type { BlogRevisionSettings, BlogRevisionItem }

/**
 * Ensures the revisions and revision settings tables exist without touching schema.ts
 */
async function ensureRevisionTables() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS custom_blog_revisions (
        id SERIAL PRIMARY KEY,
        post_id INTEGER NOT NULL,
        post_slug TEXT NOT NULL,
        revision_type VARCHAR(32) NOT NULL DEFAULT 'autosave',
        title TEXT NOT NULL,
        content_markdown TEXT NOT NULL,
        metadata_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
        word_count INTEGER NOT NULL DEFAULT 0,
        char_count INTEGER NOT NULL DEFAULT 0,
        diff_summary TEXT,
        author_name TEXT NOT NULL DEFAULT 'Author',
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_custom_blog_revisions_post_id
        ON custom_blog_revisions(post_id);

      CREATE INDEX IF NOT EXISTS idx_custom_blog_revisions_created_at
        ON custom_blog_revisions(created_at DESC);

      CREATE TABLE IF NOT EXISTS custom_blog_revision_settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        autosave_enabled BOOLEAN NOT NULL DEFAULT true,
        autosave_interval_seconds INTEGER NOT NULL DEFAULT 60,
        max_revisions_to_keep INTEGER NOT NULL DEFAULT 30,
        hourly_snapshot_enabled BOOLEAN NOT NULL DEFAULT true,
        protect_manual_saves BOOLEAN NOT NULL DEFAULT true
      );

      INSERT INTO custom_blog_revision_settings (id, autosave_enabled, autosave_interval_seconds, max_revisions_to_keep, hourly_snapshot_enabled, protect_manual_saves)
      VALUES (1, true, 60, 30, true, true)
      ON CONFLICT (id) DO NOTHING;
    `)
  } catch (err) {
    console.error('Error ensuring revision tables:', err)
  }
}

/**
 * Retrieve global auto-save & revision settings
 */
export async function getBlogRevisionSettingsAction(): Promise<{
  success: boolean
  settings: BlogRevisionSettings
}> {
  try {
    await ensureRevisionTables()
    const rows = (await db.execute(sql`
      SELECT autosave_enabled, autosave_interval_seconds, max_revisions_to_keep, hourly_snapshot_enabled, protect_manual_saves
      FROM custom_blog_revision_settings
      WHERE id = 1
      LIMIT 1;
    `)) as unknown as { rows: any[] }

    if (rows?.rows && rows.rows.length > 0) {
      const r = rows.rows[0]
      return {
        success: true,
        settings: {
          autosave_enabled: Boolean(r.autosave_enabled),
          autosave_interval_seconds: Number(r.autosave_interval_seconds) || 60,
          max_revisions_to_keep: Number(r.max_revisions_to_keep) || 30,
          hourly_snapshot_enabled: Boolean(r.hourly_snapshot_enabled),
          protect_manual_saves: Boolean(r.protect_manual_saves),
        },
      }
    }

    return { success: true, settings: DEFAULT_REVISION_SETTINGS }
  } catch (err: any) {
    console.error('getBlogRevisionSettingsAction error:', err)
    return { success: false, settings: DEFAULT_REVISION_SETTINGS }
  }
}

/**
 * Update global auto-save & revision settings
 */
export async function saveBlogRevisionSettingsAction(
  settings: Partial<BlogRevisionSettings>
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }

    await ensureRevisionTables()
    const merged = { ...DEFAULT_REVISION_SETTINGS, ...settings }

    await db.execute(sql`
      INSERT INTO custom_blog_revision_settings (
        id, autosave_enabled, autosave_interval_seconds, max_revisions_to_keep, hourly_snapshot_enabled, protect_manual_saves
      )
      VALUES (
        1,
        ${merged.autosave_enabled},
        ${merged.autosave_interval_seconds},
        ${merged.max_revisions_to_keep},
        ${merged.hourly_snapshot_enabled},
        ${merged.protect_manual_saves}
      )
      ON CONFLICT (id) DO UPDATE SET
        autosave_enabled = EXCLUDED.autosave_enabled,
        autosave_interval_seconds = EXCLUDED.autosave_interval_seconds,
        max_revisions_to_keep = EXCLUDED.max_revisions_to_keep,
        hourly_snapshot_enabled = EXCLUDED.hourly_snapshot_enabled,
        protect_manual_saves = EXCLUDED.protect_manual_saves;
    `)

    return { success: true }
  } catch (err: any) {
    console.error('saveBlogRevisionSettingsAction error:', err)
    return { success: false, error: err.message || 'Failed to save revision settings' }
  }
}

/**
 * Save a revision snapshot (autosave, manual, hourly_snapshot, or published)
 */
export async function saveBlogRevisionAction(input: {
  postId: number
  postSlug: string
  revisionType: 'autosave' | 'manual' | 'hourly_snapshot' | 'published'
  title: string
  contentMarkdown: string
  metadataSnapshot?: Record<string, any>
  authorName?: string
  diffSummary?: string
}): Promise<{ success: boolean; revisionId?: number; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }
    if (!input.postId || !input.contentMarkdown) {
      return { success: false, error: 'Post ID and content are required' }
    }

    await ensureRevisionTables()

    const wordCount = input.contentMarkdown.trim()
      ? input.contentMarkdown.trim().split(/\s+/).length
      : 0
    const charCount = input.contentMarkdown.length
    const authorName = input.authorName || 'Author'
    const metaJson = JSON.stringify(input.metadataSnapshot || {})

    const insertRes = (await db.execute(sql`
      INSERT INTO custom_blog_revisions (
        post_id, post_slug, revision_type, title, content_markdown, metadata_snapshot, word_count, char_count, diff_summary, author_name, created_at
      )
      VALUES (
        ${input.postId},
        ${input.postSlug || 'untitled'},
        ${input.revisionType},
        ${input.title || 'Untitled Article'},
        ${input.contentMarkdown},
        ${metaJson}::jsonb,
        ${wordCount},
        ${charCount},
        ${input.diffSummary || null},
        ${authorName},
        NOW()
      )
      RETURNING id;
    `)) as unknown as { rows: any[] }

    const revisionId = insertRes?.rows?.[0]?.id

    // Intelligent Pruning: Only prune rolling 'autosave' records exceeding max_revisions_to_keep.
    // Manual saves, hourly snapshots, and published releases are NEVER pruned.
    if (input.revisionType === 'autosave') {
      const settingsRes = await getBlogRevisionSettingsAction()
      const maxKeep = settingsRes.settings.max_revisions_to_keep || 30

      await db.execute(sql`
        DELETE FROM custom_blog_revisions
        WHERE id IN (
          SELECT id FROM custom_blog_revisions
          WHERE post_id = ${input.postId} AND revision_type = 'autosave'
          ORDER BY created_at DESC
          OFFSET ${maxKeep}
        );
      `)
    }

    return { success: true, revisionId }
  } catch (err: any) {
    console.error('saveBlogRevisionAction error:', err)
    return { success: false, error: err.message || 'Failed to record revision' }
  }
}

/**
 * Retrieve all revisions for a blog post
 */
export async function getBlogRevisionsAction(postId: number): Promise<{
  success: boolean
  revisions: BlogRevisionItem[]
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, revisions: [], error: 'Unauthorized: Admin session required' }
    }
    if (!postId) return { success: true, revisions: [] }
    await ensureRevisionTables()

    const res = (await db.execute(sql`
      SELECT id, post_id, post_slug, revision_type, title, content_markdown, metadata_snapshot, word_count, char_count, diff_summary, author_name, created_at
      FROM custom_blog_revisions
      WHERE post_id = ${postId}
      ORDER BY created_at DESC
      LIMIT 60;
    `)) as unknown as { rows: any[] }

    const revisions: BlogRevisionItem[] = (res.rows || []).map((r: any) => ({
      id: r.id,
      postId: r.post_id,
      postSlug: r.post_slug,
      revisionType: r.revision_type,
      title: r.title,
      contentMarkdown: r.content_markdown,
      metadataSnapshot: r.metadata_snapshot || {},
      wordCount: r.word_count,
      charCount: r.char_count,
      diffSummary: r.diff_summary,
      authorName: r.author_name,
      createdAt: new Date(r.created_at).toISOString(),
    }))

    return { success: true, revisions }
  } catch (err: any) {
    console.error('getBlogRevisionsAction error:', err)
    return { success: false, revisions: [], error: err.message }
  }
}

/**
 * Retrieve a specific revision to restore
 */
export async function restoreBlogRevisionAction(revisionId: number): Promise<{
  success: boolean
  revision?: BlogRevisionItem
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin session required' }
    }
    await ensureRevisionTables()

    const res = (await db.execute(sql`
      SELECT id, post_id, post_slug, revision_type, title, content_markdown, metadata_snapshot, word_count, char_count, diff_summary, author_name, created_at
      FROM custom_blog_revisions
      WHERE id = ${revisionId}
      LIMIT 1;
    `)) as unknown as { rows: any[] }

    if (!res.rows || res.rows.length === 0) {
      return { success: false, error: 'Revision not found' }
    }

    const r = res.rows[0]
    return {
      success: true,
      revision: {
        id: r.id,
        postId: r.post_id,
        postSlug: r.post_slug,
        revisionType: r.revision_type,
        title: r.title,
        contentMarkdown: r.content_markdown,
        metadataSnapshot: r.metadata_snapshot || {},
        wordCount: r.word_count,
        charCount: r.char_count,
        diffSummary: r.diff_summary,
        authorName: r.author_name,
        createdAt: new Date(r.created_at).toISOString(),
      },
    }
  } catch (err: any) {
    console.error('restoreBlogRevisionAction error:', err)
    return { success: false, error: err.message }
  }
}
