/**
 * Blog Revision Types & Defaults
 * Separated from Server Actions to comply with Next.js 'use server' boundary constraints.
 */

export interface BlogRevisionSettings {
  autosave_enabled: boolean
  autosave_interval_seconds: number
  max_revisions_to_keep: number
  hourly_snapshot_enabled: boolean
  protect_manual_saves: boolean
}

export const DEFAULT_REVISION_SETTINGS: BlogRevisionSettings = {
  autosave_enabled: true,
  autosave_interval_seconds: 60,
  max_revisions_to_keep: 30,
  hourly_snapshot_enabled: true,
  protect_manual_saves: true,
}

export interface BlogRevisionItem {
  id: number
  postId: number
  postSlug: string
  revisionType: 'autosave' | 'manual' | 'hourly_snapshot' | 'published'
  title: string
  contentMarkdown: string
  metadataSnapshot: Record<string, any>
  wordCount: number
  charCount: number
  diffSummary?: string | null
  authorName: string
  createdAt: string
}
