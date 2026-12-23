'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Save,
  Check,
  AlertCircle,
  Maximize2,
  Image as ImageIcon,
  FolderOpen,
  User,
  UserCheck,
  Sparkles,
} from 'lucide-react'
import { type BlogPost, type BlogCategory } from '@/db/schema'
import { saveBlogPostAction } from '@/app/(admin)/_actions/blogActions'
import type { AdminUserData } from '@/app/(admin)/admin/_actions/userActions'
import { AuthorBioCard } from '@/components/blog'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { DatePickerInput } from '@/components/ui/form/DatePickerInput'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import {
  parseToIsoDate,
  parseToIstTime,
  formatIsoToDisplay,
  formatIstDateTimeDisplay,
  isoDateAndTimeToDbDate,
  isFutureIstDateTime,
} from './types'
import { SlugAvailabilityBadge } from './SlugAvailabilityBadge'

interface QuickEditBlogDrawerProps {
  post: BlogPost | null
  categories: BlogCategory[]
  authors?: AdminUserData[]
  isOpen: boolean
  onClose: () => void
  onSaved: (updatedPost: BlogPost) => void
  onOpenFullEditor: (post: BlogPost) => void
}

export const QuickEditBlogDrawer: React.FC<QuickEditBlogDrawerProps> = ({
  post,
  categories,
  authors = [],
  isOpen,
  onClose,
  onSaved,
  onOpenFullEditor,
}) => {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [categorySlug, setCategorySlug] = useState('agentic-ai')
  const [tags, setTags] = useState<string[]>([])
  const [status, setStatus] = useState<string>('published')
  const [readingTime, setReadingTime] = useState('4 min read')
  const [updatedDateIso, setUpdatedDateIso] = useState('')
  const [updatedDateText, setUpdatedDateText] = useState('')
  const [publishedDateIso, setPublishedDateIso] = useState('')
  const [publishedTimeIst, setPublishedTimeIst] = useState('09:00')
  const [authorUserId, setAuthorUserId] = useState<number | null>(null)
  const [authorName, setAuthorName] = useState('Juily Gite')
  const [authorRole, setAuthorRole] = useState('Faculty & Design Lead')
  const [authorAvatarText, setAuthorAvatarText] = useState('J')
  const [authorAvatarImage, setAuthorAvatarImage] = useState('')
  const [authorBio, setAuthorBio] = useState('')
  const [inShortText, setInShortText] = useState('')
  const [featuredImage, setFeaturedImage] = useState('')
  const [featuredImageAlt, setFeaturedImageAlt] = useState('')
  const [showFeaturedImageOnPage, setShowFeaturedImageOnPage] = useState(true)
  const [showInShortOnPage, setShowInShortOnPage] = useState(true)
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)

  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Sync state when post changes
  useEffect(() => {
    if (post) {
      setTitle(post.title || '')
      setSlug(post.slug || '')
      setCategorySlug(post.categorySlug || 'agentic-ai')
      setTags(Array.isArray(post.tags) ? (post.tags as string[]) : [])
      setStatus(post.status || 'published')
      setReadingTime(post.readingTime || '4 min read')

      const dateText = post.updatedDateText || '3 Nov 2026'
      setUpdatedDateText(dateText)
      setUpdatedDateIso(parseToIsoDate(dateText))

      setPublishedDateIso(parseToIsoDate(post.publishedAt))
      setPublishedTimeIst(parseToIstTime(post.publishedAt))

      setAuthorUserId(post.authorUserId ?? null)
      setAuthorName(post.authorName || 'Juily Gite')
      setAuthorRole(post.authorRole || 'Faculty & Design Lead')
      setAuthorAvatarText(
        post.authorAvatarText || (post.authorName ? post.authorName[0].toUpperCase() : 'J')
      )
      setAuthorAvatarImage(post.authorAvatarImage || '')
      setAuthorBio(post.authorBio || '')

      // Match author from authors list by ID or non-empty name
      const postAuthor = (post.authorName || '').trim().toLowerCase()
      const match = post.authorUserId
        ? authors.find((u) => u.id === post.authorUserId)
        : postAuthor
        ? authors.find((u) => {
            const uName = (u.name || '').trim().toLowerCase()
            return uName.length >= 2 && (uName === postAuthor || postAuthor.includes(uName))
          })
        : undefined

      if (match) {
        if (!post.authorUserId) setAuthorUserId(match.id)
        if (match.avatar) setAuthorAvatarImage(match.avatar)
        if (match.bio) setAuthorBio(match.bio)
        if (match.jobTitle) setAuthorRole(match.jobTitle)
      }

      setInShortText(post.inShortText || '')
      setFeaturedImage(post.featuredImage || '')
      setFeaturedImageAlt(post.featuredImageAlt || '')
      setShowFeaturedImageOnPage(post.showFeaturedImageOnPage ?? true)
      setShowInShortOnPage(post.showInShortOnPage ?? true)
      setError(null)
      setSuccess(false)
    }
  }, [post, isOpen, authors])

  if (!post) return null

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

  // Build author dropdown options
  const authorOptions = [
    { value: '', label: 'Select an Author from Team...' },
    ...authors.map((u) => ({
      value: String(u.id),
      label: `${u.name}${u.jobTitle ? ` (${u.jobTitle})` : u.role ? ` (${u.role})` : ''}`,
    })),
    { value: 'custom', label: 'Custom / Guest Author' },
  ]

  const handleAuthorSelect = (selectedValue: string) => {
    if (!selectedValue || selectedValue === 'custom') {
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Article title is required')
      return
    }

    setIsSaving(true)
    setError(null)
    setSuccess(false)

    const formattedUpdatedDate = updatedDateText || formatIsoToDisplay(updatedDateIso)

    const payload = {
      ...post,
      title: title.trim(),
      slug: slug.trim() || post.slug,
      categorySlug,
      tags,
      status: status as any,
      readingTime,
      updatedDateText: formattedUpdatedDate,
      publishedAt: isoDateAndTimeToDbDate(publishedDateIso, publishedTimeIst),
      authorUserId: authorUserId || null,
      authorName,
      authorRole,
      authorAvatarText: authorAvatarText || (authorName ? authorName[0].toUpperCase() : 'J'),
      authorAvatarImage: authorAvatarImage.trim() || undefined,
      authorBio: authorBio.trim() || undefined,
      inShortText,
      showInShortOnPage,
      featuredImage: featuredImage.trim() || undefined,
      featuredImageAlt: featuredImageAlt.trim() || undefined,
      showFeaturedImageOnPage,
    }

    const res = await saveBlogPostAction(payload)
    setIsSaving(false)

    if (res.success && res.data) {
      setSuccess(true)
      onSaved(res.data)
      setTimeout(() => {
        setSuccess(false)
        onClose()
      }, 1000)
    } else {
      setError(res.error || 'Failed to save article')
    }
  }

  const categoryObj = categories.find((c) => c.slug === categorySlug)

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title="Quick Edit Article"
      description={`Editing ${post.slug}`}
      badge={
        <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-[var(--yellow)]/30 border border-[var(--yellow)]/60 text-ink font-medium">
          {categoryObj ? categoryObj.name : categorySlug}
        </span>
      }
      footer={
        <div className="flex items-center justify-between w-full">
          {post ? (
            <Link
              href={`/admin/blogs/${post.uuid || post.id}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-white px-3 py-2 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-blue-link" />
              <span>Open Dedicated Editor</span>
            </Link>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-[var(--line-2)] bg-white px-3.5 py-2 text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--yellow)] px-4 py-2 text-xs font-semibold text-ink hover:brightness-95 transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                'Saving...'
              ) : success ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Saved!
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      }
    >
      <form onSubmit={handleSave} className="space-y-4 font-sans">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
            Article Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-xl border border-[var(--line-2)] p-2.5 text-sm font-medium text-ink focus:border-[var(--yellow)] focus:outline-none"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
            URL Slug *
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            required
            className="w-full rounded-xl border border-[var(--line-2)] p-2.5 font-mono text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-fg-3">
            Public link: <code>/blog/{slug}</code>
          </p>
          <SlugAvailabilityBadge
            slug={slug}
            excludePostId={post?.id}
            onSuggestedSlugClick={setSlug}
            className="mt-1.5"
          />
        </div>

        {/* Cover / Featured Image */}
        <div className="rounded-2xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ink uppercase tracking-wider flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-ink" />
              <span>Cover &amp; Featured Image</span>
            </label>
            {featuredImage && (
              <button
                type="button"
                onClick={() => {
                  setFeaturedImage('')
                  setFeaturedImageAlt('')
                }}
                className="text-[11px] font-medium text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
              >
                Remove Image
              </button>
            )}
          </div>

          <div className="flex items-start gap-3">
            {/* Image Preview Thumbnail */}
            <div className="relative w-28 h-20 shrink-0 rounded-xl overflow-hidden border border-[var(--line-2)] bg-white shadow-2xs group">
              {featuredImage ? (
                <>
                  <Image
                    src={featuredImage}
                    alt={featuredImageAlt || title || 'Cover image'}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setMediaPickerOpen(true)}
                    className="absolute inset-0 bg-ink/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-white text-[11px] font-semibold"
                  >
                    Change
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(true)}
                  className="w-full h-full flex flex-col items-center justify-center text-fg-3 hover:text-ink cursor-pointer hover:bg-slate-50 transition-colors p-2 text-center"
                >
                  <ImageIcon className="w-5 h-5 text-fg-3 mb-1" />
                  <span className="text-[10px] font-medium leading-tight">Add Image</span>
                </button>
              )}
            </div>

            {/* Inputs & Actions */}
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-blue-link" />
                  <span>{featuredImage ? 'Browse Library' : 'Choose from Media'}</span>
                </button>
                {featuredImage && (
                  <span className="text-[10.5px] font-mono text-emerald-600 font-medium truncate">
                    Active
                  </span>
                )}
              </div>

              {/* Direct URL input */}
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
                placeholder="/images/... or https://..."
                className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2 font-mono text-xs text-ink focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)]"
              />

              {/* Alt text input */}
              <input
                type="text"
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="Alt description (for accessibility)"
                className="w-full rounded-xl border border-[var(--line-2)] bg-white p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)]"
              />

              {/* Toggle: Show/Hide on page */}
              <div className="pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showFeaturedImageOnPage}
                    onChange={(e) => setShowFeaturedImageOnPage(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                  />
                  <span className="text-2xs font-semibold text-ink">
                    Show featured image in article header
                  </span>
                </label>
                <p className="text-[10.5px] text-[var(--dim)] pl-5 leading-tight">
                  Default ON. When off, image is kept for WhatsApp/social cards and SEO only.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Primary Topic Category with CustomSelect */}
        <div>
          <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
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

        {/* Additional Categories & Tags with MultiSelectCombobox */}
        <div>
          <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
            Additional Topics &amp; Tags
          </label>
          <MultiSelectCombobox
            values={tags}
            onChange={setTags}
            options={tagOptions}
            placeholder="Select additional topics or tags..."
          />
        </div>

        {/* Author Attribution */}
        <div className="rounded-2xl border border-[var(--line-2)] p-4 space-y-3 bg-slate-50/70">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-ink" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">
                Author Attribution
              </h4>
            </div>
            {authorUserId && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-2xs font-mono font-medium">
                <UserCheck className="w-3 h-3" />
                Linked Staff #{authorUserId}
              </span>
            )}
          </div>

          {/* Author Selection Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
              Select Author
            </label>
            <CustomSelect
              value={selectedDropdownValue}
              onChange={handleAuthorSelect}
              options={authorOptions}
            />
            <p className="text-[11px] text-fg-3 mt-1">
              Author name, role, photo, and bio are automatically retrieved from the selected team profile.
            </p>
          </div>

          {/* Live Article Author Card Preview */}
          {authorName && (
            <div className="pt-2 border-t border-[var(--line-2)]/60">
              <div className="text-[10.5px] font-mono uppercase tracking-wider text-fg-3 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-ink" />
                <span>Article Author Card Preview</span>
              </div>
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

        {/* Status & Dates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Status with CustomSelect */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
              Publish Status
            </label>
            <CustomSelect
              value={status}
              onChange={(val) => {
                if (val === 'published' && isFutureIstDateTime(publishedDateIso, publishedTimeIst)) {
                  const now = new Date()
                  setPublishedDateIso(parseToIsoDate(now))
                  setPublishedTimeIst(parseToIstTime(now))
                }
                setStatus(val)
              }}
              options={statusOptions}
            />
          </div>

          {/* Reading Time */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
              Reading Time
            </label>
            <input
              type="text"
              value={readingTime}
              onChange={(e) => setReadingTime(e.target.value)}
              placeholder="4 min read"
              className="w-full rounded-xl border border-[var(--line-2)] p-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none"
            />
          </div>

          {/* Updated Date with DatePickerInput */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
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

          {/* Published Date & Time (IST) */}
          <div>
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1">
              Publish Date &amp; Time (IST)
            </label>
            <div className="flex items-center gap-1.5">
              <div className="flex-1 min-w-0">
                <DatePickerInput
                  sizeVariant="sm"
                  value={publishedDateIso}
                  onChange={(e) => {
                    const nextDate = e.target.value
                    setPublishedDateIso(nextDate)
                    if (isFutureIstDateTime(nextDate, publishedTimeIst) && status === 'published') {
                      setStatus('scheduled')
                    }
                  }}
                />
              </div>
              <input
                type="time"
                aria-label="Publish time (IST)"
                value={publishedTimeIst}
                onChange={(e) => {
                  const nextTime = e.target.value
                  setPublishedTimeIst(nextTime)
                  if (isFutureIstDateTime(publishedDateIso, nextTime) && status === 'published') {
                    setStatus('scheduled')
                  }
                }}
                className="w-28 shrink-0 h-9 rounded-xl border border-[var(--line-2)] bg-white px-2.5 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none [color-scheme:light]"
              />
            </div>
            <span className="text-[10px] font-mono text-fg-3 mt-1 block">
              {formatIstDateTimeDisplay(isoDateAndTimeToDbDate(publishedDateIso, publishedTimeIst))}
            </span>
          </div>
        </div>

        {/* In Short Summary */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-ink uppercase tracking-wider">
              &quot;In Short&quot; Callout Summary
            </label>
            <label className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!showInShortOnPage}
                onChange={(e) => setShowInShortOnPage(!e.target.checked)}
                className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
              />
              <span className="text-2xs font-semibold text-ink">Hide on this article</span>
            </label>
          </div>
          <textarea
            value={inShortText}
            onChange={(e) => setInShortText(e.target.value)}
            rows={3}
            placeholder="Executive summary of the guide..."
            className={`w-full rounded-xl border border-[var(--line-2)] p-2.5 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none resize-y leading-relaxed transition-opacity ${
              !showInShortOnPage ? 'opacity-40 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>
      </form>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaPickerOpen}
        context="blog"
        initialFolderSlug="blog-assets"
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(selected) => {
          setFeaturedImage(selected.url)
          if (selected.altText && !featuredImageAlt) {
            setFeaturedImageAlt(selected.altText)
          }
          setMediaPickerOpen(false)
        }}
        acceptedTypes="image"
        title="Select Article Cover Image"
      />
    </Drawer>
  )
}

export default QuickEditBlogDrawer
