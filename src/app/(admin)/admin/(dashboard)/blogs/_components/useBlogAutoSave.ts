'use client'

import { useState, useEffect, useRef } from 'react'
import {
  type BlogRevisionItem,
  type BlogRevisionSettings,
} from '@/lib/blog/blogRevisionTypes'
import {
  saveBlogRevisionAction,
  getBlogRevisionSettingsAction,
} from '@/app/(admin)/_actions/blogRevisionActions'

export interface UseBlogAutoSaveOptions {
  postId?: number
  slug: string
  title: string
  contentMarkdown: string
  metadataSnapshot: Record<string, any>
  authorName: string
  isDirty: boolean
  onRestoreState: (rev: BlogRevisionItem) => void
  showToast: (type: 'success' | 'error', message: string) => void
}

export function useBlogAutoSave({
  postId,
  slug,
  title,
  contentMarkdown,
  metadataSnapshot,
  authorName,
  isDirty,
  onRestoreState,
  showToast,
}: UseBlogAutoSaveOptions) {
  const [isRevisionsDrawerOpen, setIsRevisionsDrawerOpen] = useState(false)
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'unsaved' | 'idle'>('idle')
  const [lastAutoSavedText, setLastAutoSavedText] = useState<string>('')
  const [revisionSettings, setRevisionSettings] = useState<BlogRevisionSettings | null>(null)
  const lastHourlySnapshotTime = useRef<number>(Date.now())

  // Load revision settings on mount
  useEffect(() => {
    let isMounted = true
    getBlogRevisionSettingsAction()
      .then((res) => {
        if (isMounted && res.success) {
          setRevisionSettings(res.settings)
        }
      })
      .catch((err) => console.error('Error loading revision settings:', err))
    return () => {
      isMounted = false
    }
  }, [])

  // Auto-Save interval timer: strictly active while author is editing in editor (never 24x7)
  useEffect(() => {
    if (!postId || !isDirty) return
    const isAutoSaveActive = revisionSettings ? revisionSettings.autosave_enabled : true
    if (!isAutoSaveActive) return

    const intervalSeconds = revisionSettings?.autosave_interval_seconds || 60
    const timer = setInterval(async () => {
      try {
        setAutoSaveStatus('saving')
        const now = Date.now()
        // Check if 60 minutes of active editing has passed for an hourly milestone snapshot
        const isHourlyDue =
          (revisionSettings?.hourly_snapshot_enabled ?? true) &&
          now - lastHourlySnapshotTime.current >= 3600000

        const revType = isHourlyDue ? 'hourly_snapshot' : 'autosave'

        const res = await saveBlogRevisionAction({
          postId,
          postSlug: slug,
          revisionType: revType,
          title: title || 'Untitled Article',
          contentMarkdown,
          metadataSnapshot,
          authorName: authorName || 'Juily Gite',
        })

        if (res.success) {
          if (isHourlyDue) {
            lastHourlySnapshotTime.current = now
          }
          setAutoSaveStatus('saved')
          const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          setLastAutoSavedText(`Auto-saved ${timeStr}`)
        }
      } catch (err) {
        console.error('Background auto-save failed:', err)
        setAutoSaveStatus('unsaved')
      }
    }, intervalSeconds * 1000)

    return () => clearInterval(timer)
  }, [
    postId,
    isDirty,
    revisionSettings,
    slug,
    title,
    contentMarkdown,
    metadataSnapshot,
    authorName,
  ])

  const handleRestoreRevision = async (rev: BlogRevisionItem) => {
    // Safety snapshot of current draft before restoring
    if (postId && isDirty) {
      await saveBlogRevisionAction({
        postId,
        postSlug: slug,
        revisionType: 'manual',
        title: `${title} (Pre-restore backup)`,
        contentMarkdown,
        metadataSnapshot,
        authorName: authorName || 'Juily Gite',
      }).catch((err) => console.error('Failed to create pre-restore backup:', err))
    }

    onRestoreState(rev)
    showToast('success', `Restored version from ${new Date(rev.createdAt).toLocaleTimeString()}`)
  }

  return {
    isRevisionsDrawerOpen,
    setIsRevisionsDrawerOpen,
    autoSaveStatus,
    lastAutoSavedText,
    handleRestoreRevision,
  }
}
