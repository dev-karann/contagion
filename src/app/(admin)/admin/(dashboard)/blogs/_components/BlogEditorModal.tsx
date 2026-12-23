'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import {
  X,
  Save,
  Eye,
  Sparkles,
  ImageIcon,
  Plus,
  Trash2,
  Check,
  Monitor,
  Smartphone,
  Layers,
  FileText,
  HelpCircle,
  FolderOpen,
  PanelRight,
  Columns,
  Maximize2,
  RefreshCw,
  Search,
  Globe,
  ExternalLink,
  User,
  UserCheck,
} from 'lucide-react'
import { type BlogPost, type BlogCategory } from '@/db/schema'
import { saveBlogPostAction } from '@/app/(admin)/_actions/blogActions'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import {
  detectBlogImages,
  replaceBlogImageInContent,
  type DetectedBlogImage,
} from '@/lib/blog/imageDetector'
import { ArticleHero, ArticleFaqSection, BlogSidebarLayout, AuthorBioCard } from '@/components/blog'
import type { AdminUserData } from '@/app/(admin)/admin/_actions/userActions'
import { BlogContentRenderer } from '@/lib/blog/shortcodeParser'
import BlogImportModal from './BlogImportModal'
import { resolveImportedBlogForEditor } from '@/lib/blog/importParser'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { DatePickerInput } from '@/components/ui/form/DatePickerInput'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'
import { parseToIsoDate, formatIsoToDisplay, isoDateToDbDate } from './types'

interface BlogEditorModalProps {
  isOpen: boolean
  onClose: () => void
  initialPost?: BlogPost | Partial<BlogPost> | null
  categories: BlogCategory[]
  authors?: AdminUserData[]
  onSaved: (post: BlogPost) => void
}

function calculateReadingTime(markdown: string): string {
  if (!markdown) return '1 min read'
  const clean = markdown
    .replace(/:::[\s\S]*?:::/g, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/[#*_`]/g, '')
    .trim()
  const words = clean.split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}



export const BlogEditorModal: React.FC<BlogEditorModalProps> = ({
  isOpen,
  onClose,
  initialPost,
  categories,
  authors = [],
  onSaved,
}) => {
  const activeBaseUrl = getSiteBaseUrl()
  const activeDisplayHost = activeBaseUrl.replace(/^https?:\/\//, '')

  // Tabs in Left Pane
  const [activeTab, setActiveTab] = useState<'content' | 'header' | 'images' | 'faqs' | 'seo'>('content')

  // Split view, View Mode, and Resizer
  const [viewMode, setViewMode] = useState<'split' | 'editor' | 'preview'>('split')
  const [splitPercent, setSplitPercent] = useState<number>(50)
  const [isDragging, setIsDragging] = useState(false)
  const [showPreviewSidebars, setShowPreviewSidebars] = useState(false) // Hidden by default!
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop')

  const containerRef = useRef<HTMLDivElement>(null)

  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  // Media Picker state (Browse library vs direct Upload)
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)
  const [mediaPickerTab, setMediaPickerTab] = useState<'browse' | 'upload'>('browse')
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'cursor' | { oldUrl: string } | null>(null)

  // 1-Click Import modal state
  const [importModalOpen, setImportModalOpen] = useState(false)

  const [currentPostId, setCurrentPostId] = useState<number | undefined>(initialPost?.id)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [categorySlug, setCategorySlug] = useState('agentic-ai')
  const [tags, setTags] = useState<string[]>([])
  const [status, setStatus] = useState<'draft' | 'published' | 'scheduled' | 'archived'>('published')

  const [readingTime, setReadingTime] = useState('4 min read')
  const [autoCalcReadingTime, setAutoCalcReadingTime] = useState(true)

  const [updatedDateIso, setUpdatedDateIso] = useState(new Date().toISOString().split('T')[0])
  const [updatedDateText, setUpdatedDateText] = useState('3 Nov 2026')
  const [publishedDateIso, setPublishedDateIso] = useState(new Date().toISOString().split('T')[0])

  const [authorUserId, setAuthorUserId] = useState<number | null>(null)
  const [authorName, setAuthorName] = useState('Juily Gite')
  const [authorRole, setAuthorRole] = useState('Faculty & Design Lead')
  const [authorAvatarText, setAuthorAvatarText] = useState('J')
  const [authorAvatarImage, setAuthorAvatarImage] = useState('')
  const [authorBio, setAuthorBio] = useState('')

  const [featuredImage, setFeaturedImage] = useState('/images/ux-ui-designer-ai-product-design-course-pune.jpg')
  const [featuredImageAlt, setFeaturedImageAlt] = useState('What is agentic AI - A plain guide for designers')
  const [showFeaturedImageOnPage, setShowFeaturedImageOnPage] = useState(true)
  const [showInShortOnPage, setShowInShortOnPage] = useState(true)
  const [inShortLabel, setInShortLabel] = useState('In short · What is agentic AI?')
  const [inShortText, setInShortText] = useState(
    'Agentic AI is AI that is given a goal, not just a question. It plans the steps, uses tools, remembers what has happened and acts on its own, checking in with a person when it should. For designers, the job shifts from designing screens to designing what the AI is allowed to do.'
  )

  const [contentMarkdown, setContentMarkdown] = useState('')
  const [faqs, setFaqs] = useState<Array<{ id: string; question: string; answer: string }>>([])
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [canonicalUrl, setCanonicalUrl] = useState('')
  const [serpDevice, setSerpDevice] = useState<'desktop' | 'mobile'>('desktop')

  // Resizer mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const newWidth = ((e.clientX - rect.left) / rect.width) * 100
      if (newWidth >= 25 && newWidth <= 80) {
        setSplitPercent(Math.round(newWidth))
      }
    }

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false)
    }

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging])

  // Load post when opening or changing
  useEffect(() => {
    if (initialPost) {
      setTitle(initialPost.title || '')
      setSlug(initialPost.slug || '')
      setCategorySlug(initialPost.categorySlug || 'agentic-ai')
      setTags(Array.isArray(initialPost.tags) ? (initialPost.tags as string[]) : [])
      setStatus((initialPost.status as any) || 'published')
      setReadingTime(initialPost.readingTime || '4 min read')

      const dateText = initialPost.updatedDateText || '3 Nov 2026'
      setUpdatedDateText(dateText)
      setUpdatedDateIso(parseToIsoDate(dateText))

      if (initialPost.publishedAt) {
        setPublishedDateIso(parseToIsoDate(initialPost.publishedAt))
      }

      setAuthorUserId(initialPost.authorUserId ?? null)
      setAuthorName(initialPost.authorName || 'Juily Gite')
      setAuthorRole(initialPost.authorRole || 'Faculty & Design Lead')
      setAuthorAvatarText(initialPost.authorAvatarText || 'J')
      setAuthorAvatarImage(initialPost.authorAvatarImage || '')
      setAuthorBio(initialPost.authorBio || '')

      setCurrentPostId(initialPost.id)
      // Match author from authors list by ID or non-empty name
      const postAuthor = (initialPost.authorName || '').trim().toLowerCase()
      const match = initialPost.authorUserId
        ? authors.find((u) => u.id === initialPost.authorUserId)
        : postAuthor
        ? authors.find((u) => {
            const uName = (u.name || '').trim().toLowerCase()
            return uName.length >= 2 && (uName === postAuthor || postAuthor.includes(uName))
          })
        : undefined

      if (match) {
        if (!initialPost.authorUserId) setAuthorUserId(match.id)
        if (match.avatar) setAuthorAvatarImage(match.avatar)
        if (match.bio) setAuthorBio(match.bio)
        if (match.jobTitle) setAuthorRole(match.jobTitle)
      }
      setFeaturedImage(initialPost.featuredImage || '/images/ux-ui-designer-ai-product-design-course-pune.jpg')
      setFeaturedImageAlt(initialPost.featuredImageAlt || '')
      setShowFeaturedImageOnPage(initialPost.showFeaturedImageOnPage ?? true)
      setShowInShortOnPage(initialPost.showInShortOnPage ?? true)
      setInShortLabel(initialPost.inShortLabel || 'In short · ' + initialPost.title)
      setInShortText(initialPost.inShortText || '')
      setContentMarkdown(initialPost.contentMarkdown || '')
      setFaqs(Array.isArray(initialPost.faqs) ? (initialPost.faqs as any) : [])
      setMetaTitle(initialPost.metaTitle || '')
      setMetaDescription(initialPost.metaDescription || '')
      setCanonicalUrl(initialPost.canonicalUrl || '')
    } else {
      // Defaults for new article
      setCurrentPostId(undefined)
      setTitle('')
      setSlug('')
      setCategorySlug('agentic-ai')
      setTags([])
      setStatus('draft')
      setReadingTime('4 min read')
      const todayIso = new Date().toISOString().split('T')[0]
      setUpdatedDateIso(todayIso)
      setUpdatedDateText(formatIsoToDisplay(todayIso))
      setPublishedDateIso(todayIso)

      setAuthorUserId(null)
      setAuthorName('Juily Gite')
      setAuthorRole('Faculty & Design Lead')
      setAuthorAvatarText('J')
      setAuthorAvatarImage('')
      setAuthorBio('')
      setFeaturedImage('/images/ux-ui-designer-ai-product-design-course-pune.jpg')
      setFeaturedImageAlt('')
      setShowFeaturedImageOnPage(true)
      setShowInShortOnPage(true)
      setInShortLabel('In short · What is agentic AI?')
      setInShortText('')
      setContentMarkdown('## Overview\n\nStart writing your article prose here...\n\n[[block:cohort-1-launch]]')
      setFaqs([])
      setMetaTitle('')
      setMetaDescription('')
      setCanonicalUrl('')
    }
  }, [initialPost, isOpen, authors])

  if (!isOpen) return null

  // Auto-slugify title
  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (!initialPost || !slug) {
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

  // Media Picker Selection Handler
  const handleMediaSelect = (selected: { url: string; altText: string; filename: string }) => {
    if (mediaTarget === 'featured') {
      setFeaturedImage(selected.url)
      if (selected.altText && !featuredImageAlt) {
        setFeaturedImageAlt(selected.altText)
      }
    } else if (mediaTarget === 'cursor') {
      const imageSnippet = `![${selected.altText || selected.filename}](${selected.url})\n`
      setContentMarkdown((prev) => prev + '\n' + imageSnippet)
    } else if (mediaTarget && typeof mediaTarget === 'object' && 'oldUrl' in mediaTarget) {
      const updated = replaceBlogImageInContent(contentMarkdown, mediaTarget.oldUrl, selected.url, selected.altText)
      setContentMarkdown(updated)
      if (featuredImage === mediaTarget.oldUrl) {
        setFeaturedImage(selected.url)
      }
    }
    setMediaPickerOpen(false)
    setMediaTarget(null)
  }

  // Insert shortcode template into markdown
  const insertShortcode = (type: 'callout-white' | 'callout-navy' | 'takeaways') => {
    let snippet = ''
    if (type === 'callout-white') {
      snippet = `\n:::callout{variant="white" overline="Learn it by building it" title="Build your own AI agent in 12 weeks, in Pune." ctaText="See the programme" ctaHref="/ai-programme" imageSrc="/images/card-designers-ai-product-design-course-pune.jpg"}\nStudio-led, faculty in the room, no coding to start. Cohort 1 begins {{cohort_start_date}}, with {{seat_capacity}} seats.\n:::\n`
    } else if (type === 'callout-navy') {
      snippet = `\n:::callout{variant="navy" overline="Before you pay a rupee" title="Create a free account and get ₹2,000 credit." ctaText="Create free account" ctaHref="/create-account"}\nSee the full module plan, take the five-minute self-check, and earn up to ₹8,000 in credits towards your fee.\n:::\n`
    } else if (type === 'takeaways') {
      snippet = `\n:::takeaways{title="Key takeaways"}\n- Agentic AI is given a goal and acts; a chatbot mostly answers.\n- Goal, tools, memory, steps and hand-offs make something an agent.\n- Designing an agent is designing trust: what it may do, when it asks, how it recovers.\n- You don't need to code to design or prototype one.\n:::\n`
    }
    handleContentChange(contentMarkdown + snippet)
  }

  // Build author dropdown options
  const authorOptions = [
    { value: '', label: 'Select an Author from Team...' },
    ...authors.map((u) => ({
      value: String(u.id),
      label: `${u.name}${u.jobTitle ? ` (${u.jobTitle})` : u.role ? ` (${u.role})` : ''}`,
    })),
  ]

  const handleAuthorSelect = (selectedValue: string) => {
    if (!selectedValue) {
      setAuthorUserId(null)
      return
    }

    const selectedUser = authors.find((u) => String(u.id) === selectedValue)
    if (selectedUser) {
      setAuthorUserId(selectedUser.id)
      setAuthorName(selectedUser.name)
      setAuthorRole(selectedUser.jobTitle || 'Faculty & Design Lead')
      setAuthorBio(selectedUser.bio || '')
      setAuthorAvatarText(selectedUser.name ? selectedUser.name[0].toUpperCase() : 'J')
      setAuthorAvatarImage(selectedUser.avatar || '')
    }
  }

  const matchedAuthor = authorUserId
    ? authors.find((u) => u.id === authorUserId)
    : authors.find(
        (u) =>
          u.name.trim().toLowerCase() === authorName.trim().toLowerCase() ||
          authorName.trim().toLowerCase().includes(u.name.trim().toLowerCase())
      )

  const selectedDropdownValue = matchedAuthor
    ? String(matchedAuthor.id)
    : authorUserId
    ? String(authorUserId)
    : authorName
    ? 'custom'
    : ''

  // Save Post to DB
  const handleSave = async (publishStatus?: 'published' | 'draft') => {
    if (isSaving) return
    setIsSaving(true)
    setSaveError(null)
    setSaveSuccess(false)

    const finalStatus = publishStatus || status

    const payload = {
      id: currentPostId,
      title,
      slug: slug || 'article-' + Date.now(),
      categorySlug,
      tags,
      status: finalStatus,
      readingTime,
      updatedDateText: updatedDateText || formatIsoToDisplay(updatedDateIso),
      publishedAt: isoDateToDbDate(publishedDateIso),
      authorName,
      authorRole,
      authorAvatarText: authorAvatarText || (authorName ? authorName[0] : 'J'),
      featuredImage,
      featuredImageAlt,
      showFeaturedImageOnPage,
      showInShortOnPage,
      inShortLabel: inShortLabel || (title ? 'In short · ' + title : undefined),
      inShortText: inShortText.trim() || undefined,
      contentMarkdown,
      faqs,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || undefined,
      canonicalUrl: canonicalUrl.trim() || undefined,
    }

    const res = await saveBlogPostAction(payload)
    setIsSaving(false)

    if (res.success && res.data) {
      if (res.data.id) setCurrentPostId(res.data.id)
      setSaveSuccess(true)
      setStatus(finalStatus)
      onSaved(res.data)
      setTimeout(() => setSaveSuccess(false), 2500)
    } else {
      setSaveError(res.error || 'Failed to save blog post')
    }
  }

  const selectedCategoryObj = categories.find((c) => c.slug === categorySlug)
  const categoryDisplayName = selectedCategoryObj ? selectedCategoryObj.name : 'Agentic AI'

  // Format categories for CustomSelect
  const categoryOptions = categories.map((cat) => {
    const parent = cat.parentId ? categories.find((c) => c.id === cat.parentId) : undefined
    return {
      value: cat.slug,
      label: parent ? `${parent.name} → ${cat.name}` : cat.name,
      badge: parent ? 'sub' : undefined,
    }
  })

  // Format tags for MultiSelectCombobox
  const tagOptions = categories.map((cat) => ({
    value: cat.slug,
    label: cat.name,
  }))

  const statusOptions = [
    { value: 'published', label: 'Published', dotColor: '#10b981' },
    { value: 'draft', label: 'Draft', dotColor: '#f59e0b' },
    { value: 'scheduled', label: 'Scheduled', dotColor: '#3b82f6' },
    { value: 'archived', label: 'Archived', dotColor: '#94a3b8' },
  ]

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-150">
      {/* Top Application Bar */}
      <div className="flex h-14 items-center justify-between border-b border-slate-700 bg-slate-900 px-4 sm:px-6 shrink-0">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--yellow)]">
            Editorial CMS
          </span>
          <span className="text-slate-500">/</span>
          <span className="text-sm font-medium text-white truncate max-w-[240px]">
            {title || 'Untitled Article'}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10.5px] font-mono uppercase tracking-wider ${
              status === 'published'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}
          >
            {status}
          </span>
        </div>

        {/* View Mode Switcher: Split vs Full Editor vs Full Preview */}
        <div className="hidden md:flex items-center gap-1 rounded-lg bg-slate-800 p-0.5 border border-slate-700">
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'split' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Split view: Editor & Live Preview side by side"
          >
            Split View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'editor' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Full Editor: Text editor takes all available width"
          >
            Full Editor
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
              viewMode === 'preview' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Full Preview: Preview takes full width"
          >
            Full Preview
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setImportModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[var(--yellow)]" />
            1-Click AI Import
          </button>

          {saveSuccess && (
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 animate-in fade-in">
              <Check className="w-3.5 h-3.5" /> Saved!
            </span>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer"
          >
            Save Draft
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--yellow)] px-4 py-1.5 text-xs font-bold text-ink hover:brightness-95 transition-all shadow-xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Publish Live
          </button>

          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Split-Pane Workspace with Resizer */}
      <div ref={containerRef} className="relative flex flex-1 overflow-hidden select-none">
        {/* ================= LEFT PANE: FORM & EDITOR ================= */}
        <div
          style={{
            width: viewMode === 'split' ? `${splitPercent}%` : viewMode === 'editor' ? '100%' : '0%',
            display: viewMode === 'preview' ? 'none' : 'flex',
          }}
          className="flex-col border-r border-slate-200 bg-white overflow-hidden min-w-[320px]"
        >
          {/* Editor Sub-Navigation Tabs */}
          <div className="flex items-center border-b border-slate-200 bg-slate-50 px-4 shrink-0">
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
              onClick={() => setActiveTab('header')}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === 'header'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Header &amp; Author
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('images')}
              className={`relative flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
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
              <Globe className="w-3.5 h-3.5" />
              SEO &amp; Social
            </button>
          </div>

          {/* Form Content Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {saveError && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                {saveError}
              </div>
            )}

            {/* TAB 1: CONTENT & BODY */}
            {activeTab === 'content' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                    Article Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. What is agentic AI? A plain guide for designers"
                    className="w-full rounded-xl border border-[var(--line-2)] p-3 text-sm font-medium text-ink focus:border-[var(--yellow)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="what-is-agentic-ai"
                      className="w-full rounded-xl border border-[var(--line-2)] p-2.5 font-mono text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                    />
                  </div>

                  {/* Primary Category using CustomSelect */}
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Primary Topic Category
                    </label>
                    <CustomSelect
                      value={categorySlug}
                      onChange={(val) => setCategorySlug(val)}
                      searchable
                      searchPlaceholder="Search category..."
                      options={categoryOptions}
                    />
                  </div>
                </div>

                {/* Additional Categories & Tags using MultiSelectCombobox */}
                <div>
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                    Additional Topics &amp; Tags (Multi-Select)
                  </label>
                  <MultiSelectCombobox
                    values={tags}
                    onChange={setTags}
                    options={tagOptions}
                    placeholder="Select multiple tags or secondary topics..."
                  />
                </div>

                {/* Status using CustomSelect */}
                <div className="w-full sm:w-60">
                  <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                    Publish Status
                  </label>
                  <CustomSelect
                    value={status}
                    onChange={(val) => setStatus(val)}
                    options={statusOptions}
                  />
                </div>

                {/* Markdown Prose Editor with Shortcode Inserters */}
                <div>
                  <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                    <label className="text-xs font-bold text-ink uppercase tracking-wider">
                      Article Body (Markdown &amp; Components)
                    </label>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => {
                          setMediaTarget('cursor')
                          setMediaPickerTab('browse')
                          setMediaPickerOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <ImageIcon className="w-3 h-3 text-blue-link" />
                        + Insert Image
                      </button>
                      <button
                        type="button"
                        onClick={() => insertShortcode('callout-white')}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        + Callout (White)
                      </button>
                      <button
                        type="button"
                        onClick={() => insertShortcode('callout-navy')}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        + Callout (Navy)
                      </button>
                      <button
                        type="button"
                        onClick={() => insertShortcode('takeaways')}
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        + Takeaways
                      </button>
                    </div>
                  </div>

                  <textarea
                    value={contentMarkdown}
                    onChange={(e) => handleContentChange(e.target.value)}
                    rows={18}
                    placeholder="Write markdown here. Headings like ## Heading 2 automatically create the Left Sidebar Table of Contents."
                    className="w-full rounded-xl border border-[var(--line-2)] p-3 font-mono text-xs leading-relaxed text-ink focus:border-[var(--yellow)] focus:outline-none resize-y"
                  />
                  <p className="mt-1 text-[11px] text-fg-3">
                    Tip: Any <code>## Heading</code> or <code>### Subheading</code> automatically generates your sticky Left Sidebar Table of Contents.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: HEADER & AUTHOR */}
            {activeTab === 'header' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {/* Reading Time with Auto Calculation */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-ink uppercase tracking-wider">
                        Reading Time
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const auto = calculateReadingTime(contentMarkdown)
                          setReadingTime(auto)
                          setAutoCalcReadingTime(true)
                        }}
                        className={`inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded cursor-pointer ${
                          autoCalcReadingTime
                            ? 'bg-emerald-100 text-emerald-800 font-semibold'
                            : 'bg-slate-100 text-fg-3 hover:text-ink'
                        }`}
                        title="Click to calculate automatically based on words"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                        {autoCalcReadingTime ? 'Auto' : 'Sync'}
                      </button>
                    </div>
                    <input
                      type="text"
                      value={readingTime}
                      onChange={(e) => {
                        setReadingTime(e.target.value)
                        setAutoCalcReadingTime(false)
                      }}
                      placeholder="4 min read"
                      className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                    />
                  </div>

                  {/* Updated Date with DatePickerInput */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-ink uppercase tracking-wider">
                        Updated Date
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setUpdatedDateIso(publishedDateIso)
                          setUpdatedDateText(formatIsoToDisplay(publishedDateIso))
                        }}
                        className="text-[10px] text-blue-link hover:underline font-mono cursor-pointer"
                        title="Set updated date same as publish date"
                      >
                        Same as publish
                      </button>
                    </div>
                    <DatePickerInput
                      sizeVariant="sm"
                      value={updatedDateIso}
                      onChange={(e) => {
                        setUpdatedDateIso(e.target.value)
                        setUpdatedDateText(formatIsoToDisplay(e.target.value))
                      }}
                    />
                    <span className="text-[10px] font-mono text-fg-3 mt-1 block">
                      Display: Updated {updatedDateText || formatIsoToDisplay(updatedDateIso)}
                    </span>
                  </div>

                  {/* Publish Date with DatePickerInput */}
                  <div>
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider mb-1">
                      Publish Date
                    </label>
                    <DatePickerInput
                      sizeVariant="sm"
                      value={publishedDateIso}
                      onChange={(e) => setPublishedDateIso(e.target.value)}
                    />
                    <span className="text-[10px] font-mono text-fg-3 mt-1 block">
                      {formatIsoToDisplay(publishedDateIso)}
                    </span>
                  </div>
                </div>

                {/* Author Attribution */}
                <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-ink" />
                      Author Attribution
                    </span>
                    {authorUserId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-2xs font-mono font-medium">
                        <UserCheck className="w-3 h-3" />
                        Staff #{authorUserId}
                      </span>
                    )}
                  </div>

                  {/* Author Dropdown */}
                  <div>
                    <label className="block text-[11px] text-fg-3 mb-1">Select Author</label>
                    <CustomSelect
                      value={selectedDropdownValue}
                      onChange={handleAuthorSelect}
                      options={authorOptions}
                    />
                    <p className="text-2xs text-fg-3 mt-1">
                      Author name, role, photo, and bio are automatically retrieved from their staff profile.
                    </p>
                  </div>

                  {authorName && (
                    <div className="pt-2 border-t border-[var(--line-2)]/60">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-fg-3 block mb-1">
                        Article Author Card Preview
                      </span>
                      <AuthorBioCard
                        name={authorName}
                        role={authorRole}
                        bio={authorBio}
                        avatarText={authorAvatarText}
                        avatarImage={authorAvatarImage}
                      />
                    </div>
                  )}
                </div>

                {/* Featured Blog Image with Media Library Picker */}
                <div className="rounded-xl border border-[var(--line-2)] p-3.5 bg-slate-50/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                      Featured Blog Image
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setMediaTarget('featured')
                          setMediaPickerTab('browse')
                          setMediaPickerOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-2)] bg-white px-2 py-1 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                      >
                        <FolderOpen className="w-3.5 h-3.5 text-blue-link" />
                        Browse
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMediaTarget('featured')
                          setMediaPickerTab('upload')
                          setMediaPickerOpen(true)
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--yellow)] px-2 py-1 text-xs font-bold text-ink hover:brightness-95 transition-all cursor-pointer shadow-2xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Upload
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-[var(--line-2)] bg-slate-200">
                      {featuredImage ? (
                        <Image src={featuredImage} alt="Featured" fill className="object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-xs text-slate-400">
                          No Image
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <input
                        type="text"
                        value={featuredImage}
                        onChange={(e) => setFeaturedImage(e.target.value)}
                        placeholder="/images/..."
                        className="w-full rounded-lg border border-[var(--line-2)] p-1.5 font-mono text-[11px] text-ink bg-white focus:border-[var(--yellow)] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={featuredImageAlt}
                        onChange={(e) => setFeaturedImageAlt(e.target.value)}
                        placeholder="Alt text description"
                        className="w-full rounded-lg border border-[var(--line-2)] p-1.5 text-[11px] text-fg-2 bg-white focus:border-[var(--yellow)] focus:outline-none"
                      />
                      <label className="flex items-center gap-2 cursor-pointer select-none pt-0.5">
                        <input
                          type="checkbox"
                          checked={showFeaturedImageOnPage}
                          onChange={(e) => setShowFeaturedImageOnPage(e.target.checked)}
                          className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                        />
                        <span className="text-[11px] font-semibold text-ink">
                          Show featured image in article header
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* In Short Box */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-ink uppercase tracking-wider">
                      &quot;In Short&quot; Callout Summary
                    </label>
                    <label className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={!showInShortOnPage}
                        onChange={(e) => setShowInShortOnPage(!e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                      />
                      <span className="text-[11px] font-semibold text-ink">Hide on this article</span>
                    </label>
                  </div>
                  <textarea
                    value={inShortText}
                    onChange={(e) => setInShortText(e.target.value)}
                    rows={3}
                    placeholder="Short 2-3 sentence answer to the core question..."
                    className={`w-full rounded-xl border border-[var(--line-2)] p-3 text-xs leading-relaxed text-ink focus:border-[var(--yellow)] focus:outline-none transition-opacity ${
                      !showInShortOnPage ? 'opacity-40 pointer-events-none' : 'opacity-100'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* TAB 3: IMAGES IN POST (DETECTED & REPLACEABLE) */}
            {activeTab === 'images' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink">
                      Images Detected in Post ({detectedImages.length})
                    </h4>
                    <p className="text-[11px] text-fg-3">
                      1-click replace or upload any image using assets from your Media Library.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMediaTarget('cursor')
                        setMediaPickerTab('browse')
                        setMediaPickerOpen(true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-2)] bg-white px-2 py-1 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-2xs"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-blue-link" />
                      Browse Library
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMediaTarget('cursor')
                        setMediaPickerTab('upload')
                        setMediaPickerOpen(true)
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--yellow)] px-2.5 py-1 text-xs font-bold text-ink hover:brightness-95 transition-all cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Upload New
                    </button>
                  </div>
                </div>

                {detectedImages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[var(--line-2)] p-8 text-center text-xs text-fg-3">
                    No images detected in this post yet. Insert markdown images or shortcodes to manage them here.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {detectedImages.map((img) => (
                      <div
                        key={img.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3 hover:border-ink/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--line-2)] bg-slate-200">
                            <Image
                              src={img.originalUrl}
                              alt={img.altText || 'Image'}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-ink text-xs block truncate">
                                {img.label}
                              </span>
                              <span className="rounded bg-slate-200/80 px-1.5 py-0.2 text-[9.5px] font-mono uppercase text-fg-2">
                                {img.type}
                              </span>
                            </div>
                            <span className="font-mono text-[10.5px] text-fg-3 block truncate">
                              {img.originalUrl}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setMediaTarget({ oldUrl: img.originalUrl })
                              setMediaPickerTab('browse')
                              setMediaPickerOpen(true)
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-2)] bg-white px-2 py-1 text-xs font-semibold text-ink hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs"
                            title="Pick replacement from Media Library"
                          >
                            <FolderOpen className="w-3 h-3 text-blue-link" />
                            Browse
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setMediaTarget({ oldUrl: img.originalUrl })
                              setMediaPickerTab('upload')
                              setMediaPickerOpen(true)
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--yellow)] px-2 py-1 text-xs font-bold text-ink hover:brightness-95 transition-all cursor-pointer shadow-2xs"
                            title="Upload new image to replace this one"
                          >
                            <Plus className="w-3 h-3" />
                            Upload &amp; Replace
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: FAQS */}
            {activeTab === 'faqs' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink">
                      Accordion FAQs ({faqs.length})
                    </h4>
                    <p className="text-[11px] text-fg-3">
                      Automatically emits Google-compliant FAQPage JSON-LD schema.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs((prev) => [
                        ...prev,
                        {
                          id: `faq-${Date.now()}`,
                          question: 'New question here?',
                          answer: 'Answer to the question goes here...',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--yellow)] px-2.5 py-1 text-xs font-bold text-ink hover:brightness-95 cursor-pointer shadow-2xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add FAQ
                  </button>
                </div>

                <div className="space-y-3">
                  {faqs.map((faq, index) => (
                    <div
                      key={faq.id || index}
                      className="rounded-xl border border-[var(--line-2)] p-3 bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const updated = [...faqs]
                            updated[index].question = e.target.value
                            setFaqs(updated)
                          }}
                          placeholder="Question..."
                          className="w-full rounded-lg border border-[var(--line-2)] p-2 text-xs font-semibold text-ink bg-white focus:border-[var(--yellow)] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== index))}
                          className="grid h-7 w-7 shrink-0 place-items-center rounded text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        value={faq.answer}
                        onChange={(e) => {
                          const updated = [...faqs]
                          updated[index].answer = e.target.value
                          setFaqs(updated)
                        }}
                        rows={2}
                        placeholder="Answer..."
                        className="w-full rounded-lg border border-[var(--line-2)] p-2 text-xs text-fg-2 bg-white focus:border-[var(--yellow)] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: SEO & SOCIAL PREVIEWS */}
            {activeTab === 'seo' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">
                      Search Engine Optimization &amp; Social Previews
                    </h4>
                    <p className="text-[11px] text-fg-3">
                      Configure SERP snippet tags, OpenGraph metadata, and canonical links.
                    </p>
                  </div>
                  <a
                    href="/admin/seo/pages"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors shadow-2xs"
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-link" />
                    <span>Open in SEO Suite</span>
                    <ExternalLink className="w-3 h-3 text-fg-3" />
                  </a>
                </div>

                {/* Google SERP Live Snippet Card */}
                <div className="rounded-2xl border border-[var(--line-2)] bg-slate-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-ink uppercase tracking-wider">
                      Google SERP Snippet Preview
                    </span>
                    <div className="flex items-center gap-1 rounded-lg border border-[var(--line-2)] bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setSerpDevice('desktop')}
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer ${
                          serpDevice === 'desktop'
                            ? 'bg-ink text-white'
                            : 'text-fg-3 hover:text-ink'
                        }`}
                      >
                        <Monitor className="w-3 h-3" />
                        Desktop
                      </button>
                      <button
                        type="button"
                        onClick={() => setSerpDevice('mobile')}
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer ${
                          serpDevice === 'mobile'
                            ? 'bg-ink text-white'
                            : 'text-fg-3 hover:text-ink'
                        }`}
                      >
                        <Smartphone className="w-3 h-3" />
                        Mobile
                      </button>
                    </div>
                  </div>

                  {/* Rendered Google Result Simulation */}
                  <div className="rounded-xl border border-[var(--line-2)] bg-white p-3.5 shadow-xs font-sans">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="grid h-4 w-4 place-items-center rounded-full bg-slate-100 text-[9px] font-mono font-medium text-ink">
                        S
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[11px] text-ink font-medium leading-none">Studio Incubator</span>
                        <span className="text-[10px] text-fg-3 font-mono leading-tight truncate">
                          {activeBaseUrl} › blog › {slug || 'article-slug'}
                        </span>
                      </div>
                    </div>

                    {/* Evaluated Title */}
                    {(() => {
                      const displayTitle = metaTitle.trim() || (title.trim() ? `${title.trim()} | Studio Incubator Pune` : 'Article Title | Studio Incubator Pune')
                      const charLimit = serpDevice === 'desktop' ? 60 : 70
                      const isOver = displayTitle.length > charLimit
                      const truncated = isOver ? displayTitle.slice(0, charLimit).trim() + '...' : displayTitle
                      return (
                        <h5 className="text-[14px] text-[#1a0dab] font-normal leading-snug hover:underline cursor-pointer">
                          {truncated}
                        </h5>
                      )
                    })()}

                    {/* Evaluated Description */}
                    {(() => {
                      const displayDesc = metaDescription.trim() || inShortText.trim() || 'Comprehensive guide and tactical takeaways from Studio Incubator in Pune.'
                      const charLimit = serpDevice === 'desktop' ? 160 : 125
                      const isOver = displayDesc.length > charLimit
                      const truncated = isOver ? displayDesc.slice(0, charLimit).trim() + '...' : displayDesc
                      return (
                        <p className="mt-1 text-[12px] text-fg-2 leading-relaxed">
                          {truncated}
                        </p>
                      )
                    })()}
                  </div>
                </div>

                {/* Form Inputs: Meta Title */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-ink uppercase tracking-wider">
                      Meta Title
                    </label>
                    <span
                      className={`text-[10.5px] font-mono ${
                        metaTitle.length >= 50 && metaTitle.length <= 60
                          ? 'text-emerald-600 font-medium'
                          : metaTitle.length > 60
                          ? 'text-amber-600 font-medium'
                          : 'text-fg-3'
                      }`}
                    >
                      {metaTitle.length}/60 chars
                    </span>
                  </div>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    placeholder={title ? `${title} | Studio Incubator Pune` : 'Meta title...'}
                    className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                  />
                  <p className="mt-1 text-[10.5px] text-fg-3">
                    Recommended 50–60 characters. Defaults to article title with studio branding if left blank.
                  </p>
                </div>

                {/* Form Inputs: Meta Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-ink uppercase tracking-wider">
                      Meta Description
                    </label>
                    <span
                      className={`text-[10.5px] font-mono ${
                        metaDescription.length >= 130 && metaDescription.length <= 160
                          ? 'text-emerald-600 font-medium'
                          : metaDescription.length > 160
                          ? 'text-amber-600 font-medium'
                          : 'text-fg-3'
                      }`}
                    >
                      {metaDescription.length}/160 chars
                    </span>
                  </div>
                  <textarea
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    rows={3}
                    placeholder={inShortText || 'Snippet appearing under search results...'}
                    className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none resize-y leading-relaxed"
                  />
                  <p className="mt-1 text-[10.5px] text-fg-3">
                    Recommended 130–160 characters. Defaults to the &quot;In Short&quot; summary if left blank.
                  </p>
                </div>

                {/* Canonical URL Override */}
                <div>
                  <label className="block text-[11px] font-semibold text-ink uppercase tracking-wider mb-1">
                    Canonical URL Override
                  </label>
                  <input
                    type="url"
                    value={canonicalUrl}
                    onChange={(e) => setCanonicalUrl(e.target.value)}
                    placeholder={`${activeBaseUrl}/blog/${slug || 'article-slug'}`}
                    className="w-full rounded-xl border border-[var(--line-2)] p-2.5 font-mono text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
                  />
                  <p className="mt-1 text-[10.5px] text-fg-3">
                    Leave blank to automatically canonicalize to <code>/blog/{slug || '...'}</code>.
                  </p>
                </div>

                {/* Social Card Preview */}
                <div className="rounded-2xl border border-[var(--line-2)] bg-slate-50/70 p-4 space-y-2">
                  <span className="text-[11px] font-semibold text-ink uppercase tracking-wider block">
                    Social Share Card Preview (OpenGraph / Twitter)
                  </span>
                  <div className="rounded-xl border border-[var(--line-2)] bg-white overflow-hidden shadow-xs max-w-sm">
                    <div className="relative h-32 w-full bg-slate-200">
                      {featuredImage ? (
                        <Image src={featuredImage} alt="Social preview" fill className="object-cover" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-xs text-slate-400">
                          Featured Image
                        </div>
                      )}
                    </div>
                    <div className="p-3 space-y-1">
                      <span className="text-[10px] font-mono text-fg-3 uppercase block">{activeDisplayHost}</span>
                      <h6 className="text-xs font-semibold text-ink line-clamp-1">
                        {metaTitle || title || 'Article Title'}
                      </h6>
                      <p className="text-[11px] text-fg-2 line-clamp-2">
                        {metaDescription || inShortText || 'Article summary'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================= DRAGGABLE RESIZER ================= */}
        {viewMode === 'split' && (
          <div
            onMouseDown={handleMouseDown}
            onDoubleClick={() => setSplitPercent(50)}
            className={`group relative z-30 w-1.5 hover:w-2 bg-slate-200 hover:bg-[var(--yellow)] cursor-col-resize transition-all select-none flex items-center justify-center shrink-0 ${
              isDragging ? 'bg-[var(--yellow)] w-2' : ''
            }`}
            title="Drag to resize split view (double-click to reset to 50%)"
          >
            <div className="h-8 w-1 rounded-full bg-slate-400 group-hover:bg-ink pointer-events-none" />
          </div>
        )}

        {/* ================= RIGHT PANE: LIVE PREVIEW ================= */}
        <div
          style={{
            width: viewMode === 'split' ? `${100 - splitPercent}%` : viewMode === 'preview' ? '100%' : '0%',
            display: viewMode === 'editor' ? 'none' : 'flex',
          }}
          className="flex-col bg-[#f0f2f7] overflow-hidden min-w-[320px]"
        >
          {/* Preview Viewport Switcher & Sidebar Toggle */}
          <div className="flex h-10 items-center justify-between border-b border-slate-200 bg-white px-4 shrink-0">
            <span className="font-mono text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              Live WYSIWYG Preview
            </span>

            <div className="flex items-center gap-2">
              {/* Sidebar Visibility Toggle Button (Hidden by default) */}
              {previewViewport === 'desktop' && (
                <button
                  type="button"
                  onClick={() => setShowPreviewSidebars(!showPreviewSidebars)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    showPreviewSidebars
                      ? 'bg-ink text-[var(--yellow)] shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:text-ink'
                  }`}
                  title="Toggle Left TOC and Right sidebars in preview"
                >
                  <PanelRight className="w-3.5 h-3.5" />
                  <span>{showPreviewSidebars ? 'Hide Sidebars' : 'Show Sidebars'}</span>
                </button>
              )}

              {/* Viewport switch: Desktop vs Mobile */}
              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setPreviewViewport('desktop')}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    previewViewport === 'desktop'
                      ? 'bg-white text-ink shadow-xs'
                      : 'text-slate-500 hover:text-ink'
                  }`}
                >
                  <Monitor className="w-3 h-3" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewViewport('mobile')}
                  className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                    previewViewport === 'mobile'
                      ? 'bg-white text-ink shadow-xs'
                      : 'text-slate-500 hover:text-ink'
                  }`}
                >
                  <Smartphone className="w-3 h-3" />
                  Mobile
                </button>
              </div>
            </div>
          </div>

          {/* Preview Canvas */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
            <div
              className={`w-full bg-[#f4f4f4] rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6 transition-all duration-300 ${
                previewViewport === 'desktop' ? 'max-w-[1360px]' : 'max-w-[420px]'
              }`}
            >
              {previewViewport === 'desktop' ? (
                showPreviewSidebars ? (
                  // Full Desktop Layout with Sidebars
                  <BlogSidebarLayout>
                    <ArticleHero
                      category={categoryDisplayName}
                      readTime={readingTime}
                      updatedDate={updatedDateText}
                      title={title || 'What is agentic AI? A plain guide for designers'}
                      inShortLabel={inShortLabel || 'In short · What is agentic AI?'}
                      inShortText={showInShortOnPage ? inShortText : undefined}
                      author={{
                        name: authorName,
                        byline: authorRole,
                        avatarText: authorAvatarText,
                      }}
                      featuredImage={
                        showFeaturedImageOnPage && featuredImage
                          ? {
                              src: featuredImage,
                              alt: featuredImageAlt || title,
                            }
                          : undefined
                      }
                    />

                    <BlogContentRenderer content={contentMarkdown} />

                    {faqs.length > 0 && (
                      <ArticleFaqSection
                        title="Questions about agentic AI"
                        items={faqs}
                      />
                    )}
                  </BlogSidebarLayout>
                ) : (
                  // Centered Full-Width Clean Article (Sidebars Hidden by Default for comfortable reading)
                  <div className="w-full max-w-[800px] mx-auto flex flex-col gap-7">
                    <ArticleHero
                      category={categoryDisplayName}
                      readTime={readingTime}
                      updatedDate={updatedDateText}
                      title={title || 'What is agentic AI? A plain guide for designers'}
                      inShortLabel={inShortLabel || 'In short · What is agentic AI?'}
                      inShortText={showInShortOnPage ? inShortText : undefined}
                      author={{
                        name: authorName,
                        byline: authorRole,
                        avatarText: authorAvatarText,
                      }}
                      featuredImage={
                        showFeaturedImageOnPage && featuredImage
                          ? {
                              src: featuredImage,
                              alt: featuredImageAlt || title,
                            }
                          : undefined
                      }
                    />

                    <BlogContentRenderer content={contentMarkdown} />

                    {faqs.length > 0 && (
                      <ArticleFaqSection
                        title="Questions about agentic AI"
                        items={faqs}
                      />
                    )}
                  </div>
                )
              ) : (
                // Mobile Viewport
                <div className="flex flex-col gap-6">
                  <ArticleHero
                    category={categoryDisplayName}
                    readTime={readingTime}
                    updatedDate={updatedDateText}
                    title={title || 'What is agentic AI? A plain guide for designers'}
                    inShortLabel={inShortLabel}
                    inShortText={showInShortOnPage ? inShortText : undefined}
                    author={{
                      name: authorName,
                      avatarText: authorAvatarText,
                    }}
                    featuredImage={
                      showFeaturedImageOnPage && featuredImage
                        ? {
                            src: featuredImage,
                            alt: featuredImageAlt || title,
                          }
                        : undefined
                    }
                  />

                  <BlogContentRenderer content={contentMarkdown} />

                  {faqs.length > 0 && (
                    <ArticleFaqSection
                      title="Questions about agentic AI"
                      items={faqs}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Media Picker Modal Integration */}
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        context="blog"
        initialFolderSlug="blog-assets"
        onClose={() => {
          setMediaPickerOpen(false)
          setMediaTarget(null)
        }}
        onSelect={handleMediaSelect}
        acceptedTypes="image"
        title="Select Asset from Media Library"
        initialTab={mediaPickerTab}
      />

      {/* 1-Click AI Import Modal */}
      <BlogImportModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        warnOnReplace={true}
        currentArticleTitle={title}
        onImport={(imported) => {
          const r = resolveImportedBlogForEditor(imported, categories, authors)
          setTitle(r.title); setSlug(r.slug); setCategorySlug(r.categorySlug); setTags(r.tags)
          setStatus(r.status); setReadingTime(r.readingTime); setAutoCalcReadingTime(false)
          setUpdatedDateText(r.updatedDateText); setUpdatedDateIso(parseToIsoDate(r.updatedDateText))
          if (r.publishedAt) setPublishedDateIso(parseToIsoDate(r.publishedAt))
          setAuthorUserId(r.authorUserId); setAuthorName(r.authorName); setAuthorRole(r.authorRole)
          setAuthorBio(r.authorBio); setAuthorAvatarText(r.authorAvatarText); setAuthorAvatarImage(r.authorAvatarImage)
          setFeaturedImage(r.featuredImage); setFeaturedImageAlt(r.featuredImageAlt)
          setShowFeaturedImageOnPage(r.showFeaturedImageOnPage)
          setInShortLabel(r.inShortLabel); setInShortText(r.inShortText); setShowInShortOnPage(r.showInShortOnPage)
          setContentMarkdown(r.contentMarkdown); setFaqs(r.faqs)
          setMetaTitle(r.metaTitle); setMetaDescription(r.metaDescription); setCanonicalUrl(r.canonicalUrl)
        }}
      />
    </div>
  )
}

export default BlogEditorModal
