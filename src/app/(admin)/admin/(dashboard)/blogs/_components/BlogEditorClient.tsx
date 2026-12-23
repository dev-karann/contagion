'use client'

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Layers,
  ImageIcon,
  HelpCircle,
  Sparkles,
} from 'lucide-react'
import { type ContentBlock } from '@/db/schema'
import { saveBlogPostAction, saveBlogCategoryAction } from '@/app/(admin)/_actions/blogActions'
import { detectBlogImages, replaceBlogImageInContent } from '@/lib/blog/imageDetector'
import { type TocItem } from '@/components/blog'
import {
  BlogEditorTab, FaqItem, BlogEditorClientProps, calculateReadingTime,
  parseToIsoDate, parseToIstTime, formatIsoToDisplay, isoDateAndTimeToDbDate, isBlogScheduled,
} from './types'
import { BlogEditorHeader } from './BlogEditorHeader'
import { BlogEditorBanners } from './BlogEditorBanners'
import { ContentTab } from './tabs/ContentTab'
import { MetaTab } from './tabs/MetaTab'
import { ImagesTab } from './tabs/ImagesTab'
import { FaqsTab } from './tabs/FaqsTab'
import { SeoTab } from './tabs/SeoTab'
import { BlogPreviewPane } from './BlogPreviewPane'
import { getBlogDesignSystemAction } from '@/app/(admin)/_actions/blogDesignActions'
import { type BlogDesignSystemConfig, DEFAULT_BLOG_DESIGN_CONFIG } from '@/lib/blog/blogDesignConfig'
import { useBlogAutoSave } from './useBlogAutoSave'
import { EditorModalsContainer } from './modals/EditorModalsContainer'
import { getSnippetForBlock } from './modals/ComponentPickerModal'
import { saveBlogRevisionAction } from '@/app/(admin)/_actions/blogRevisionActions'
import { type BlogRevisionItem } from '@/lib/blog/blogRevisionTypes'
import { computeEditorSnapshot } from '../_utils/blogEditorSnapshot'
import { resolveImportedBlogForEditor, type ImportedBlogPostData } from '@/lib/blog/importParser'
import { type BlogImportSubmitMeta } from './BlogImportModal'
import { useSplitResizer } from '../_hooks/useSplitResizer'
import { useBlogFaqs } from '../_hooks/useBlogFaqs'
import { useBlogSnippetInserter } from '../_hooks/useBlogSnippetInserter'
import { useBlogLockHeartbeat } from '../_hooks/useBlogLockHeartbeat'
import { releaseBlogLockAction } from '@/app/(admin)/_actions/blogLockActions'
import { extractTocFromMarkdown } from '@/lib/blog/tocExtractor'

export function BlogEditorClient({
  initialPost,
  categories,
  contentBlocks = [],
  authors = [],
  currentUserId,
  activeCohort,
}: BlogEditorClientProps) {
  const router = useRouter()
  const [currentPostId, setCurrentPostId] = useState<number | undefined>(initialPost?.id)

  // Maintain active heartbeat and auto-release lock on exit
  useBlogLockHeartbeat({
    postId: currentPostId,
    currentUserId,
  })

  const [activeTab, setActiveTab] = useState<BlogEditorTab>('content')
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [toastFeedback, setToastFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const showToast = (type: 'success' | 'error', message: string) => {
    setToastFeedback({ type, message })
    setTimeout(() => setToastFeedback(null), 4000)
  }

  const [isImportOpen, setIsImportOpen] = useState(false)
  const [importNotices, setImportNotices] = useState<string[]>([])
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false)
  const [isDesignDrawerOpen, setIsDesignDrawerOpen] = useState(false)
  const [blogDesignConfig, setBlogDesignConfig] = useState<BlogDesignSystemConfig>(DEFAULT_BLOG_DESIGN_CONFIG)

  useEffect(() => {
    const keySuffix = initialPost?.uuid || initialPost?.id
    if (!keySuffix || typeof window === 'undefined') return
    try {
      const storageKey = `si_blog_import_warnings_${keySuffix}`
      const raw = window.sessionStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setImportNotices(parsed.map(String))
        }
        window.sessionStorage.removeItem(storageKey)
      }
    } catch {
      // Ignore storage read issues
    }
  }, [initialPost?.uuid, initialPost?.id])

  // Load sitewide blog design system settings
  useEffect(() => {
    let isMounted = true
    getBlogDesignSystemAction()
      .then((res) => {
        if (isMounted && res.success && res.config) {
          setBlogDesignConfig(res.config)
        }
      })
      .catch((err) => console.error('Failed to load blog design system:', err))
    return () => {
      isMounted = false
    }
  }, [])

  // Map of synced blocks from DB for live preview resolution
  const syncedBlocksMap = useMemo(() => {
    const map: Record<string, any> = {}
    contentBlocks.forEach((b) => {
      map[b.slug] = b
    })
    return map
  }, [contentBlocks])

  // View Mode: 'split' (side by side), 'editor' (100% editor), 'preview' (100% preview)
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split')
  const [showPreviewSidebars, setShowPreviewSidebars] = useState(false)

  // Resizer state hook
  const { splitPercent, isDragging, containerRef, handleMouseDown } = useSplitResizer(50)

  // Form Fields
  const [title, setTitle] = useState(initialPost?.title || '')
  const [slug, setSlug] = useState(initialPost?.slug || '')
  const [categorySlug, setCategorySlug] = useState(initialPost?.categorySlug || 'agentic-ai')
  const [tags, setTags] = useState<string[]>(
    Array.isArray(initialPost?.tags) ? (initialPost?.tags as string[]) : []
  )
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled'>(
    (initialPost?.status as any) || 'published'
  )
  const [keywords, setKeywords] = useState<string>((initialPost as any)?.keywords || '')
  const [readingTime, setReadingTime] = useState(initialPost?.readingTime || '4 min read')
  const [autoCalcReadingTime, setAutoCalcReadingTime] = useState(true)

  const initialDateText = initialPost?.updatedDateText || '3 Nov 2026'
  const [updatedDateText, setUpdatedDateText] = useState(initialDateText)
  const [updatedDateIso, setUpdatedDateIso] = useState(parseToIsoDate(initialDateText))

  const [publishedDateIso, setPublishedDateIso] = useState(
    parseToIsoDate(initialPost?.publishedAt)
  )
  const [publishedTimeIst, setPublishedTimeIst] = useState(
    parseToIstTime(initialPost?.publishedAt)
  )

  const [authorName, setAuthorName] = useState(initialPost?.authorName || 'Juily Gite')
  const [authorRole, setAuthorRole] = useState(initialPost?.authorRole || 'Faculty & Design Lead')
  const [authorAvatarText, setAuthorAvatarText] = useState(initialPost?.authorAvatarText || 'J')
  const [authorAvatarImage, setAuthorAvatarImage] = useState(initialPost?.authorAvatarImage || '')
  const [authorBio, setAuthorBio] = useState(initialPost?.authorBio || '')
  const [authorUserId, setAuthorUserId] = useState<number | null>(initialPost?.authorUserId ?? null)

  const [featuredImage, setFeaturedImage] = useState(
    initialPost?.featuredImage || '/images/ux-ui-designer-ai-product-design-course-pune.jpg'
  )
  const [featuredImageAlt, setFeaturedImageAlt] = useState(
    initialPost?.featuredImageAlt || 'What is agentic AI - A plain guide for designers'
  )
  const [showFeaturedImageOnPage, setShowFeaturedImageOnPage] = useState<boolean>(
    initialPost?.showFeaturedImageOnPage ?? true
  )
  const [showPreTextOnPage, setShowPreTextOnPage] = useState<boolean>(
    initialPost?.showPreTextOnPage ?? true
  )
  const [showInShortOnPage, setShowInShortOnPage] = useState<boolean>(
    initialPost?.showInShortOnPage ?? true
  )
  const [inShortLabel, setInShortLabel] = useState(
    initialPost?.inShortLabel || 'In short · ' + (initialPost?.title || 'What is agentic AI?')
  )
  const [inShortText, setInShortText] = useState(
    initialPost?.inShortText ||
      'Agentic AI is AI that is given a goal, not just a question. It plans the steps, uses tools, remembers what has happened and acts on its own, checking in with a person when it should. For designers, the job shifts from designing screens to designing what the AI is allowed to do.'
  )
  const [preText, setPreText] = useState<string>((initialPost as any)?.preText || '')
  const [faqTitle, setFaqTitle] = useState<string>((initialPost as any)?.faqTitle || '')
  const [sidebarCohortOverride, setSidebarCohortOverride] = useState<Record<string, unknown> | null>(
    (initialPost as any)?.sidebarCohortOverride || {}
  )

  const resolvedCohortWidget = null

  const [contentMarkdown, setContentMarkdown] = useState(
    initialPost?.contentMarkdown ||
      '## Overview\n\nStart writing your article prose here...\n\n[[block:cohort-1-launch]]\n'
  )

  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { faqs, setFaqs, handleAddFaq, handleUpdateFaq, handleDeleteFaq } = useBlogFaqs(
    Array.isArray(initialPost?.faqs) ? (initialPost?.faqs as any) : []
  )
  const [metaTitle, setMetaTitle] = useState(initialPost?.metaTitle || '')
  const [metaDescription, setMetaDescription] = useState(initialPost?.metaDescription || '')

  // Track saved snapshot to accurately detect unsaved changes
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    computeEditorSnapshot({
      title: initialPost?.title || '',
      slug: initialPost?.slug || '',
      categorySlug: initialPost?.categorySlug || 'agentic-ai',
      tags: Array.isArray(initialPost?.tags) ? (initialPost?.tags as string[]) : [],
      contentMarkdown: initialPost?.contentMarkdown || '',
      preText: (initialPost as any)?.preText || '',
      inShortLabel: initialPost?.inShortLabel || 'In short · ' + (initialPost?.title || 'What is agentic AI?'),
      inShortText: initialPost?.inShortText || '',
      authorName: initialPost?.authorName || 'Juily Gite',
      authorRole: initialPost?.authorRole || 'Faculty & Design Lead',
      authorBio: initialPost?.authorBio || '',
      authorUserId: initialPost?.authorUserId ?? null,
      featuredImage: initialPost?.featuredImage || '',
      featuredImageAlt: initialPost?.featuredImageAlt || '',
      showFeaturedImageOnPage: initialPost?.showFeaturedImageOnPage ?? true,
      showPreTextOnPage: initialPost?.showPreTextOnPage ?? true,
      showInShortOnPage: initialPost?.showInShortOnPage ?? true,
      faqs: Array.isArray(initialPost?.faqs) ? (initialPost?.faqs as any) : [],
      faqTitle: (initialPost as any)?.faqTitle || '',
      metaTitle: initialPost?.metaTitle || '',
      metaDescription: initialPost?.metaDescription || '',
      keywords: (initialPost as any)?.keywords || '',
      status: (initialPost?.status as any) || 'published',
      sidebarCohortOverride: (initialPost as any)?.sidebarCohortOverride || {},
      updatedDateText: initialDateText,
      publishedDateIso: parseToIsoDate(initialPost?.publishedAt),
      publishedTimeIst: parseToIstTime(initialPost?.publishedAt),
    })
  )
  const [lastSavedText, setLastSavedText] = useState<string>('')

  // Determine if there are unsaved changes
  const currentSnapshot = computeEditorSnapshot({
    title, slug, categorySlug, tags, contentMarkdown,
    preText, showPreTextOnPage,
    inShortLabel, inShortText, showInShortOnPage,
    authorName, authorRole, authorBio, authorUserId,
    featuredImage, featuredImageAlt, showFeaturedImageOnPage,
    faqs, faqTitle, metaTitle, metaDescription, keywords,
    status, sidebarCohortOverride, updatedDateText, publishedDateIso, publishedTimeIst,
  })

  const isDirty = currentSnapshot !== savedSnapshot

  // Warn on native browser tab close if dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  // Auto-Save & Revision Engine Hook
  const handleRestoreState = (rev: BlogRevisionItem) => {
    setTitle(rev.title)
    setContentMarkdown(rev.contentMarkdown)
    if (rev.metadataSnapshot) {
      if (rev.metadataSnapshot.categorySlug) setCategorySlug(rev.metadataSnapshot.categorySlug)
      if (rev.metadataSnapshot.tags) setTags(rev.metadataSnapshot.tags)
      if (rev.metadataSnapshot.featuredImage) setFeaturedImage(rev.metadataSnapshot.featuredImage)
      if (rev.metadataSnapshot.inShortLabel) setInShortLabel(rev.metadataSnapshot.inShortLabel)
      if (rev.metadataSnapshot.inShortText) setInShortText(rev.metadataSnapshot.inShortText)
      if (rev.metadataSnapshot.preText !== undefined) setPreText(rev.metadataSnapshot.preText)
      if (rev.metadataSnapshot.showPreTextOnPage !== undefined) setShowPreTextOnPage(rev.metadataSnapshot.showPreTextOnPage)
      if (rev.metadataSnapshot.showInShortOnPage !== undefined) setShowInShortOnPage(rev.metadataSnapshot.showInShortOnPage)
      if (rev.metadataSnapshot.keywords !== undefined) setKeywords(rev.metadataSnapshot.keywords)
      if (rev.metadataSnapshot.faqTitle !== undefined) setFaqTitle(rev.metadataSnapshot.faqTitle)
      if (rev.metadataSnapshot.sidebarCohortOverride !== undefined) {
        setSidebarCohortOverride(rev.metadataSnapshot.sidebarCohortOverride)
      }
      if (rev.metadataSnapshot.updatedDateText) {
        setUpdatedDateText(rev.metadataSnapshot.updatedDateText)
        setUpdatedDateIso(parseToIsoDate(rev.metadataSnapshot.updatedDateText))
      }
      if (rev.metadataSnapshot.publishedDateIso) {
        setPublishedDateIso(rev.metadataSnapshot.publishedDateIso)
      }
      if (rev.metadataSnapshot.publishedTimeIst) {
        setPublishedTimeIst(rev.metadataSnapshot.publishedTimeIst)
      }
    }
  }

  const {
    isRevisionsDrawerOpen,
    setIsRevisionsDrawerOpen,
    autoSaveStatus,
    lastAutoSavedText,
    handleRestoreRevision,
  } = useBlogAutoSave({
    postId: currentPostId,
    slug,
    title,
    contentMarkdown,
    metadataSnapshot: {
      categorySlug, tags, featuredImage, showFeaturedImageOnPage,
      inShortLabel, inShortText, showInShortOnPage,
      preText, showPreTextOnPage, keywords, faqTitle,
      status, sidebarCohortOverride, updatedDateText, publishedDateIso, publishedTimeIst,
    },
    authorName: authorName || 'Juily Gite',
    isDirty,
    onRestoreState: handleRestoreState,
    showToast,
  })

  const handleCloseTab = () => {
    if (currentPostId) {
      releaseBlogLockAction(currentPostId, currentUserId).catch(() => {})
    }
    if (typeof window !== 'undefined') {
      window.close()
      setTimeout(() => {
        router.push('/admin/blogs')
      }, 150)
    }
  }

  const handleCancelClick = () => {
    if (isDirty) {
      setShowCancelModal(true)
    } else {
      handleCloseTab()
    }
  }

  // Auto-slugify title
  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (
      !initialPost ||
      !slug ||
      initialPost.title === 'Untitled Article' ||
      slug.startsWith('untitled-article-')
    ) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
      setSlug(autoSlug)
    }
  }

  // Handle Markdown content change with auto reading time calculation
  const handleContentChange = (val: string) => {
    setContentMarkdown(val)
    if (autoCalcReadingTime) {
      setReadingTime(calculateReadingTime(val))
    }
  }

  // Detect images in post
  const detectedImages = detectBlogImages(contentMarkdown, featuredImage)

  const {
    copiedSnippet,
    mediaPickerOpen,
    setMediaPickerOpen,
    mediaTarget,
    setMediaTarget,
    componentPickerOpen,
    setComponentPickerOpen,
    handleCopyTag,
    insertSnippetAtCursor,
    handleMediaSelect,
    insertComponentBlock,
    recordCursorPosition,
  } = useBlogSnippetInserter({
    contentMarkdown,
    handleContentChange,
    textareaRef,
    featuredImage,
    setFeaturedImage,
    featuredImageAlt,
    setFeaturedImageAlt,
  })

  // Scan contentMarkdown for all embedded [[block:...]] tags
  const detectedBlocks = useMemo(() => {
    const regex = /\[\[block:([a-zA-Z0-9_-]+)/g
    const found: string[] = []
    let m
    while ((m = regex.exec(contentMarkdown)) !== null) {
      if (!found.includes(m[1])) {
        found.push(m[1])
      }
    }
    return found
  }, [contentMarkdown])

  // Save Post to DB (guarded against rapid double clicks)
  const handleSave = async (publishStatus?: 'published' | 'draft' | 'scheduled') => {
    if (isSaving) return
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    const computedPublishedAt = isoDateAndTimeToDbDate(publishedDateIso, publishedTimeIst)
    const finalStatus: 'draft' | 'published' | 'scheduled' =
      publishStatus === 'draft'
        ? 'draft'
        : publishStatus === 'scheduled'
        ? 'scheduled'
        : publishStatus === 'published'
        ? computedPublishedAt.getTime() > Date.now()
          ? 'scheduled'
          : 'published'
        : status

    const payload = {
      id: currentPostId,
      title,
      slug: slug || 'article-' + Date.now(),
      categorySlug,
      tags,
      status: finalStatus,
      readingTime,
      updatedDateText: updatedDateText || formatIsoToDisplay(updatedDateIso),
      publishedAt: computedPublishedAt,
      authorUserId: authorUserId || null,
      authorName,
      authorRole,
      authorBio: authorBio || null,
      authorAvatarText: authorAvatarText || (authorName ? authorName[0] : 'J'),
      authorAvatarImage: authorAvatarImage || null,
      featuredImage,
      featuredImageAlt,
      showFeaturedImageOnPage,
      preText,
      showPreTextOnPage,
      inShortLabel: inShortLabel || (title ? 'In short · ' + title : undefined),
      inShortText: inShortText.trim() || undefined,
      showInShortOnPage,
      contentMarkdown,
      faqs,
      faqTitle,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || undefined,
      keywords,
      sidebarCohortOverride,
    }

    const res = await saveBlogPostAction(payload)
    setIsSaving(false)

    if (res.success && res.data) {
      setSaveSuccess(true)
      setStatus(finalStatus)
      const newSnapshot = computeEditorSnapshot({
        title, slug: slug || res.data.slug, categorySlug, tags, contentMarkdown,
        preText, showPreTextOnPage,
        inShortLabel, inShortText, showInShortOnPage,
        authorName, authorRole, authorBio, authorUserId,
        featuredImage, featuredImageAlt, showFeaturedImageOnPage,
        faqs, faqTitle, metaTitle, metaDescription, keywords,
        status: finalStatus, sidebarCohortOverride,
        updatedDateText: updatedDateText || formatIsoToDisplay(updatedDateIso),
        publishedDateIso,
        publishedTimeIst,
      })
      setSavedSnapshot(newSnapshot)
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      setLastSavedText(`Saved ${timeStr}`)

      if (!currentPostId && res.data.id) {
        setCurrentPostId(res.data.id)
        router.replace(`/admin/blogs/${res.data.uuid || res.data.id}`)
      }
      const targetId = currentPostId || res.data.id
      if (targetId) {
        saveBlogRevisionAction({
          postId: targetId,
          postSlug: slug || 'article-' + Date.now(),
          revisionType: finalStatus === 'published' ? 'published' : 'manual',
          title: title || 'Untitled Article',
          contentMarkdown,
          metadataSnapshot: {
            categorySlug, tags, featuredImage, showFeaturedImageOnPage,
            inShortLabel, inShortText, showInShortOnPage,
            preText, showPreTextOnPage, keywords, faqTitle,
            status: finalStatus, sidebarCohortOverride,
            updatedDateText: updatedDateText || formatIsoToDisplay(updatedDateIso),
            publishedDateIso,
            publishedTimeIst,
          },
          authorName: authorName || 'Juily Gite',
        }).catch((err) => console.error('Failed to record save revision:', err))
      }
      setTimeout(() => setSaveSuccess(false), 3500)
    } else {
      setSaveError(res.error || 'Failed to save article')
    }
  }

  const [categoriesList, setCategoriesList] = useState(categories)

  const handleCreateCategory = async (name: string) => {
    try {
      const generatedSlug = name
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')

      const res = await saveBlogCategoryAction({ name, slug: generatedSlug })
      if (res.success && res.data) {
        setCategoriesList((prev) => [...prev, res.data])
        setCategorySlug(res.data.slug)
        showToast('success', `Category "${res.data.name}" created and selected!`)
      } else {
        showToast('error', res.error || 'Failed to create category')
      }
    } catch (err) {
      console.error('Failed to quick-create category:', err)
      showToast('error', 'Failed to create category')
    }
  }

  const activeCategory = categoriesList.find((c) => c.slug === categorySlug)
  const categoryDisplayName = activeCategory ? activeCategory.name : categorySlug
  const defaultFaqTitle = `Questions about ${categoryDisplayName.toLowerCase()}`

  // Dynamic Live TOC for preview left sidebar
  const liveTocItems: TocItem[] = useMemo(() => {
    const extracted: TocItem[] = extractTocFromMarkdown(contentMarkdown || '').map((item) => ({
      id: item.id,
      title: item.title,
      level: item.level as 2 | 3,
    }))
    if (faqs.length > 0) {
      extracted.push({
        id: 'faqs',
        title: faqTitle || defaultFaqTitle,
        level: 2,
      })
    }
    return extracted.length > 0
      ? extracted
      : [
          {
            id: 'overview',
            title: title ? `${title.slice(0, 40)}${title.length > 40 ? '...' : ''}` : 'Article Overview',
            level: 2,
          },
        ]
  }, [contentMarkdown, faqs.length, defaultFaqTitle, faqTitle, title])

  // Category Options
  const categoryOptions = categoriesList.map((cat) => ({
    value: cat.slug,
    label: cat.parentId
      ? `${categoriesList.find((p) => p.id === cat.parentId)?.name || 'Parent'} → ${cat.name}`
      : cat.name,
  }))

  const handleApplyImport = (imported: ImportedBlogPostData, meta?: BlogImportSubmitMeta) => {
    const r = resolveImportedBlogForEditor(imported, categoriesList, authors)
    setTitle(r.title); setSlug(meta?.slugOverride || r.slug); setCategorySlug(r.categorySlug); setTags(r.tags)
    setStatus(r.status); setUpdatedDateText(r.updatedDateText)
    setUpdatedDateIso(parseToIsoDate(r.updatedDateText))
    if (r.publishedAt) {
      setPublishedDateIso(parseToIsoDate(r.publishedAt))
      setPublishedTimeIst(parseToIstTime(r.publishedAt))
    }
    setReadingTime(r.readingTime); setAutoCalcReadingTime(false)
    setAuthorUserId(r.authorUserId); setAuthorName(r.authorName); setAuthorRole(r.authorRole)
    setAuthorBio(r.authorBio); setAuthorAvatarText(r.authorAvatarText); setAuthorAvatarImage(r.authorAvatarImage)
    setFeaturedImage(r.featuredImage); setFeaturedImageAlt(r.featuredImageAlt)
    setShowFeaturedImageOnPage(r.showFeaturedImageOnPage)
    setPreText(r.preText); setShowPreTextOnPage(r.showPreTextOnPage)
    setInShortLabel(r.inShortLabel); setInShortText(r.inShortText); setShowInShortOnPage(r.showInShortOnPage)
    setContentMarkdown(r.contentMarkdown); setFaqTitle(r.faqTitle); setFaqs(r.faqs)
    setMetaTitle(r.metaTitle); setMetaDescription(r.metaDescription); setKeywords(r.keywords)
    setSidebarCohortOverride(r.sidebarCohortOverride); setIsImportOpen(false)
    setImportNotices(meta?.parseWarnings || [])
    showToast('success', 'Full article imported & replaced! Review and save changes.')
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden w-screen h-screen">
      {/* Header Bar */}
      <BlogEditorHeader
        title={title}
        onTitleChange={handleTitleChange}
        slug={slug}
        status={status}
        publishedDateIso={publishedDateIso}
        publishedTimeIst={publishedTimeIst}
        isDirty={isDirty}
        isSaving={isSaving}
        viewMode={viewMode}
        setViewMode={setViewMode}
        showPreviewSidebars={showPreviewSidebars}
        setShowPreviewSidebars={setShowPreviewSidebars}
        onCancelClick={handleCancelClick}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenDesignSystem={() => setIsDesignDrawerOpen(true)}
        onOpenRevisions={() => setIsRevisionsDrawerOpen(true)}
        autoSaveStatus={autoSaveStatus}
        lastAutoSavedText={lastAutoSavedText}
        lastSavedText={lastSavedText}
        onSave={handleSave}
        initialPost={initialPost}
      />

      <BlogEditorBanners
        saveSuccess={saveSuccess}
        saveError={saveError}
        slug={slug}
        status={status}
        isScheduled={isBlogScheduled(status, publishedDateIso, publishedTimeIst)}
        previewUuid={initialPost?.uuid}
        importNotices={importNotices}
        onDismissImportNotices={() => setImportNotices([])}
        toastFeedback={toastFeedback}
        onDismissToast={() => setToastFeedback(null)}
      />

      {/* Split Workspace Body with Dynamic Drag Resizer */}
      <div ref={containerRef} className="flex-1 min-h-0 flex overflow-hidden relative select-none">
        {/* Left Pane: Form Editor */}
        <div
          style={{
            width: viewMode === 'editor' ? '100%' : viewMode === 'preview' ? '0%' : `${splitPercent}%`,
            display: viewMode === 'preview' ? 'none' : 'flex',
          }}
          className="flex flex-col min-h-0 border-r border-[var(--line-2)] bg-white overflow-hidden select-text"
        >
          {/* Editor Tabs Navigation */}
          <div className="flex items-center gap-1 border-b border-[var(--line-2)] bg-slate-50/50 px-4 shrink-0 overflow-x-auto [scrollbar-width:none]">
            <button
              type="button"
              onClick={() => setActiveTab('content')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'content'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Content &amp; Body
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('meta')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'meta'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Settings &amp; Author
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('images')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'images'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Images ({detectedImages.length})
              {detectedImages.length > 0 && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('faqs')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'faqs'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              FAQs ({faqs.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'seo'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              SEO &amp; Social
            </button>
          </div>

          {/* Tab Body Content */}
          <div
            className={`flex-1 min-h-0 ${
              activeTab === 'content'
                ? 'flex flex-col p-4 sm:p-5 overflow-hidden'
                : 'overflow-y-auto p-4 sm:p-5'
            }`}
          >
            {activeTab === 'content' && (
              <ContentTab
                contentBlocks={contentBlocks}
                onOpenComponentPicker={() => {
                  recordCursorPosition()
                  setComponentPickerOpen(true)
                }}
                onOpenMediaPicker={() => {
                  recordCursorPosition()
                  setMediaTarget('cursor')
                  setMediaPickerOpen(true)
                }}
                onOpenVideoModal={() => {
                  recordCursorPosition()
                  setIsVideoModalOpen(true)
                }}
                onInsertSpacer={(size, line) => {
                  recordCursorPosition()
                  const snippet = line
                    ? `[[block:spacer size="${size}" line="true" /]]`
                    : `[[block:spacer size="${size}" /]]`
                  insertSnippetAtCursor(snippet)
                }}
                onRecordCursor={recordCursorPosition}
                detectedBlocks={detectedBlocks}
                copiedSnippet={copiedSnippet}
                handleCopyTag={handleCopyTag}
                textareaRef={textareaRef}
                contentMarkdown={contentMarkdown}
                handleContentChange={handleContentChange}
              />
            )}

            {activeTab === 'meta' && (
              <MetaTab
                postId={currentPostId}
                title={title} handleTitleChange={handleTitleChange}
                slug={slug} setSlug={setSlug}
                categorySlug={categorySlug} setCategorySlug={setCategorySlug}
                categoryOptions={categoryOptions} tags={tags} setTags={setTags}
                onCreateCategory={handleCreateCategory}
                readingTime={readingTime} setReadingTime={setReadingTime}
                setAutoCalcReadingTime={setAutoCalcReadingTime}
                contentMarkdown={contentMarkdown}
                updatedDateIso={updatedDateIso} setUpdatedDateIso={setUpdatedDateIso}
                updatedDateText={updatedDateText} setUpdatedDateText={setUpdatedDateText}
                publishedDateIso={publishedDateIso} setPublishedDateIso={setPublishedDateIso}
                publishedTimeIst={publishedTimeIst} setPublishedTimeIst={setPublishedTimeIst}
                status={status} setStatus={setStatus}
                authors={authors} authorUserId={authorUserId} setAuthorUserId={setAuthorUserId}
                authorName={authorName} setAuthorName={setAuthorName}
                authorRole={authorRole} setAuthorRole={setAuthorRole}
                authorBio={authorBio} setAuthorBio={setAuthorBio}
                authorAvatarText={authorAvatarText} setAuthorAvatarText={setAuthorAvatarText}
                authorAvatarImage={authorAvatarImage} setAuthorAvatarImage={setAuthorAvatarImage}
                featuredImage={featuredImage} setFeaturedImage={setFeaturedImage}
                featuredImageAlt={featuredImageAlt} setFeaturedImageAlt={setFeaturedImageAlt}
                showFeaturedImageOnPage={showFeaturedImageOnPage}
                setShowFeaturedImageOnPage={setShowFeaturedImageOnPage}
                showPreTextOnPage={showPreTextOnPage}
                setShowPreTextOnPage={setShowPreTextOnPage}
                showInShortOnPage={showInShortOnPage}
                setShowInShortOnPage={setShowInShortOnPage}
                onOpenMediaPicker={() => {
                  setMediaTarget('featured')
                  setMediaPickerOpen(true)
                }}
                inShortLabel={inShortLabel} setInShortLabel={setInShortLabel}
                inShortText={inShortText} setInShortText={setInShortText}
                preText={preText} setPreText={setPreText}
                sidebarCohortOverride={sidebarCohortOverride}
                setSidebarCohortOverride={setSidebarCohortOverride}
                upcomingCohortWidget={undefined}
              />
            )}

            {activeTab === 'images' && (
              <ImagesTab
                detectedImages={detectedImages}
                contentMarkdown={contentMarkdown}
                featuredImage={featuredImage}
                onContentUpdate={(newMarkdown, newFeaturedImage) => {
                  setContentMarkdown(newMarkdown)
                  if (newFeaturedImage !== undefined && newFeaturedImage !== null) {
                    setFeaturedImage(newFeaturedImage)
                  }
                }}
                onInsertImage={() => {
                  setMediaTarget('cursor')
                  setMediaPickerOpen(true)
                }}
                onReplaceImage={(oldUrl) => {
                  setMediaTarget({ oldUrl })
                  setMediaPickerOpen(true)
                }}
                onNotify={(type, message) => {
                  showToast(type, message)
                }}
              />
            )}

            {activeTab === 'faqs' && (
              <FaqsTab
                faqs={faqs}
                faqTitle={faqTitle}
                defaultFaqTitle={defaultFaqTitle}
                onUpdateFaqTitle={setFaqTitle}
                onAddFaq={handleAddFaq}
                onDeleteFaq={handleDeleteFaq}
                onUpdateFaq={handleUpdateFaq}
              />
            )}

            {activeTab === 'seo' && (
              <SeoTab
                metaTitle={metaTitle}
                setMetaTitle={setMetaTitle}
                title={title}
                metaDescription={metaDescription}
                setMetaDescription={setMetaDescription}
                inShortText={inShortText}
                keywords={keywords}
                setKeywords={setKeywords}
              />
            )}
          </div>
        </div>

        {/* Resizer Splitter Bar (Visible in Split View) */}
        {viewMode === 'split' && (
          <div
            onMouseDown={handleMouseDown}
            className={`w-2.5 hover:w-3 cursor-col-resize flex items-center justify-center transition-all shrink-0 z-20 ${
              isDragging
                ? 'bg-[var(--yellow)]'
                : 'bg-slate-200 hover:bg-slate-300 border-x border-[var(--line-2)]/60'
            }`}
            title="Drag to resize editor and preview panes"
          >
            <div className="w-0.5 h-8 bg-slate-400 rounded-full" />
          </div>
        )}

        {/* Right Pane: Live WYSIWYG Preview */}
        <BlogPreviewPane
          viewMode={viewMode}
          splitPercent={splitPercent}
          previewDevice={previewDevice}
          setPreviewDevice={setPreviewDevice}
          showPreviewSidebars={showPreviewSidebars}
          liveTocItems={liveTocItems}
          title={title}
          slug={slug}
          tags={tags}
          categoryDisplayName={categoryDisplayName}
          readingTime={readingTime}
          updatedDateText={updatedDateText}
          inShortLabel={inShortLabel}
          inShortText={inShortText}
          showInShortOnPage={showInShortOnPage}
          authorName={authorName}
          authorRole={authorRole}
          authorAvatarText={authorAvatarText}
          authorAvatarImage={authorAvatarImage}
          authorBio={authorBio}
          featuredImage={featuredImage}
          featuredImageAlt={featuredImageAlt}
          showFeaturedImageOnPage={showFeaturedImageOnPage}
          contentMarkdown={contentMarkdown}
          syncedBlocksMap={syncedBlocksMap}
          faqs={faqs}
          faqTitle={faqTitle}
          onFaqTitleChange={setFaqTitle}
          designConfig={blogDesignConfig}
          preText={preText}
          showPreTextOnPage={showPreTextOnPage}
          cohort={resolvedCohortWidget}
          onPreTextChange={setPreText}
          onInShortLabelChange={setInShortLabel}
          onContentChange={handleContentChange}
          onTitleChange={handleTitleChange}
          onInShortChange={setInShortText}
        />
      </div>

      {/* Modular Drawers & Modals Container */}
      <EditorModalsContainer
        isRevisionsDrawerOpen={isRevisionsDrawerOpen}
        setIsRevisionsDrawerOpen={setIsRevisionsDrawerOpen}
        postId={currentPostId}
        contentMarkdown={contentMarkdown}
        onRestoreRevision={handleRestoreRevision}
        isDesignDrawerOpen={isDesignDrawerOpen}
        setIsDesignDrawerOpen={setIsDesignDrawerOpen}
        blogDesignConfig={blogDesignConfig}
        setBlogDesignConfig={setBlogDesignConfig}
        isImportOpen={isImportOpen}
        setIsImportOpen={setIsImportOpen}
        onImport={handleApplyImport}
        articleTitle={title}
        mediaPickerOpen={mediaPickerOpen}
        setMediaPickerOpen={setMediaPickerOpen}
        onSelectMedia={handleMediaSelect}
        showCancelModal={showCancelModal}
        setShowCancelModal={setShowCancelModal}
        onConfirmDiscard={() => {
          setShowCancelModal(false)
          handleCloseTab()
        }}
        componentPickerOpen={componentPickerOpen}
        setComponentPickerOpen={setComponentPickerOpen}
        contentBlocks={contentBlocks}
        onInsertBlock={insertComponentBlock}
        copiedSnippet={copiedSnippet}
        onCopySnippet={handleCopyTag}
        showToast={showToast}
        isVideoModalOpen={isVideoModalOpen}
        setIsVideoModalOpen={setIsVideoModalOpen}
        onInsertVideo={(snippet) => insertSnippetAtCursor(snippet)}
      />
    </div>
  )
}

export default BlogEditorClient
