'use client'

import React, { useState, useMemo, useEffect } from 'react'
import Image from 'next/image'
import {
  RefreshCw,
  FolderOpen,
  Lock,
  Unlock,
  AlertTriangle,
  Calendar,
  Clock,
  Sparkles,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MultiSelectCombobox } from '@/components/ui/form/MultiSelectCombobox'
import { DatePickerInput } from '@/components/ui/form/DatePickerInput'
import { type AdminUserData } from '@/app/(admin)/admin/_actions/userActions'
import {
  calculateReadingTime,
  formatIsoToDisplay,
  formatIstDateTimeDisplay,
  isBlogScheduled,
  isFutureIstDateTime,
  isoDateAndTimeToDbDate,
  parseToIsoDate,
  parseToIstTime,
} from '../types'
import type { StudioCohortWidget } from '@/components/blog/BlogRightSidebar'
import { SlugAvailabilityBadge } from '../SlugAvailabilityBadge'
import { getBlogTagsAction } from '@/app/(admin)/_actions/blogTagActions'

export interface MetaTabProps {
  postId?: number
  title: string
  handleTitleChange?: (val: string) => void
  slug: string
  setSlug: (val: string) => void
  categorySlug: string
  setCategorySlug: (val: string) => void
  categoryOptions: { value: string; label: string }[]
  tags: string[]
  setTags: (tags: string[]) => void
  onCreateCategory?: (name: string) => void | Promise<void>
  readingTime: string
  setReadingTime: (val: string) => void
  setAutoCalcReadingTime: (val: boolean) => void
  contentMarkdown: string
  updatedDateIso: string
  setUpdatedDateIso: (val: string) => void
  updatedDateText?: string
  setUpdatedDateText: (val: string) => void
  publishedDateIso: string
  setPublishedDateIso: (val: string) => void
  publishedTimeIst: string
  setPublishedTimeIst: (val: string) => void
  status: 'draft' | 'published' | 'scheduled'
  setStatus: (val: 'draft' | 'published' | 'scheduled') => void
  authors?: AdminUserData[]
  authorUserId: number | null
  setAuthorUserId: (val: number | null) => void
  authorName: string
  setAuthorName: (val: string) => void
  authorRole: string
  setAuthorRole: (val: string) => void
  authorBio: string
  setAuthorBio: (val: string) => void
  authorAvatarText: string
  setAuthorAvatarText: (val: string) => void
  authorAvatarImage: string
  setAuthorAvatarImage: (val: string) => void
  featuredImage: string
  setFeaturedImage: (val: string) => void
  featuredImageAlt: string
  setFeaturedImageAlt: (val: string) => void
  showFeaturedImageOnPage?: boolean
  setShowFeaturedImageOnPage?: (val: boolean) => void
  showPreTextOnPage?: boolean
  setShowPreTextOnPage?: (val: boolean) => void
  showInShortOnPage?: boolean
  setShowInShortOnPage?: (val: boolean) => void
  onOpenMediaPicker: () => void
  inShortLabel: string
  setInShortLabel: (val: string) => void
  inShortText: string
  setInShortText: (val: string) => void
  preText: string
  setPreText: (val: string) => void
  sidebarCohortOverride?: Record<string, unknown> | null
  setSidebarCohortOverride?: (val: any) => void
  upcomingCohortWidget?: StudioCohortWidget
}

export const MetaTab: React.FC<MetaTabProps> = ({
  postId,
  title,
  handleTitleChange,
  slug,
  setSlug,
  categorySlug,
  setCategorySlug,
  categoryOptions,
  tags,
  setTags,
  onCreateCategory,
  readingTime,
  setReadingTime,
  setAutoCalcReadingTime,
  contentMarkdown,
  updatedDateIso,
  setUpdatedDateIso,
  updatedDateText,
  setUpdatedDateText,
  publishedDateIso,
  setPublishedDateIso,
  publishedTimeIst,
  setPublishedTimeIst,
  status,
  setStatus,
  authors = [],
  authorUserId,
  setAuthorUserId,
  authorName,
  setAuthorName,
  authorRole,
  setAuthorRole,
  authorBio,
  setAuthorBio,
  authorAvatarText,
  setAuthorAvatarText,
  authorAvatarImage,
  setAuthorAvatarImage,
  featuredImage,
  setFeaturedImage,
  featuredImageAlt,
  setFeaturedImageAlt,
  showFeaturedImageOnPage = true,
  setShowFeaturedImageOnPage,
  showPreTextOnPage = true,
  setShowPreTextOnPage,
  showInShortOnPage = true,
  setShowInShortOnPage,
  onOpenMediaPicker,
  inShortLabel,
  setInShortLabel,
  inShortText,
  setInShortText,
  preText,
  setPreText,
  sidebarCohortOverride,
  setSidebarCohortOverride,
  upcomingCohortWidget,
}) => {
  // Slug lock state & confirmation dialog
  const [isSlugLocked, setIsSlugLocked] = useState(true)
  const [showSlugConfirmModal, setShowSlugConfirmModal] = useState(false)
  const [managedTagNames, setManagedTagNames] = useState<string[]>([
    'Agentic AI',
    'AI Agents',
    'AI Product Design',
    'For Designers',
    'Career Guide',
    'Pune Studio',
    'Tutorial',
    'Case Study',
  ])

  useEffect(() => {
    let active = true
    getBlogTagsAction()
      .then((res) => {
        if (!active || !res.success || !res.data?.length) return
        setManagedTagNames(res.data.map((t) => t.name))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Detect future publish date/time for automatic scheduled tagging
  const isFutureScheduled = isBlogScheduled(status, publishedDateIso, publishedTimeIst)

  const wordCount = useMemo(() => {
    return contentMarkdown ? contentMarkdown.trim().split(/\s+/).filter(Boolean).length : 0
  }, [contentMarkdown])

  // Build compact author options
  const authorOptions = [
    { value: '', label: 'Default: Article Creator (Auto)' },
    ...authors.map((u) => ({
      value: String(u.id),
      label: `${u.name}${u.jobTitle ? ` (${u.jobTitle})` : ''}`,
    })),
    { value: 'custom', label: 'Custom Guest Author' },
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
    : authorName.trim()
    ? authors.find((u) => {
        const uName = (u.name || '').trim().toLowerCase()
        const aName = authorName.trim().toLowerCase()
        return uName.length >= 2 && (uName === aName || aName.includes(uName))
      })
    : undefined

  const selectedDropdownValue = matchedAuthor
    ? String(matchedAuthor.id)
    : authorUserId
    ? String(authorUserId)
    : authorName
    ? 'custom'
    : ''

  return (
    <div className="space-y-3.5">
      {/* 1. Article Title & Taxonomy Card */}
      <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 space-y-3 shadow-3xs">
        {/* Article Title */}
        <div>
          <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
            Article Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange?.(e.target.value)}
            placeholder="e.g. What is agentic AI? A plain guide for designers"
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-bold text-ink focus:border-[var(--yellow)] focus:outline-none bg-white shadow-3xs"
          />
        </div>

        {/* URL Slug with Dedicated Lock/Unlock & 301 Protection + Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-2xs font-bold text-ink uppercase tracking-wider font-mono">
                URL Slug
              </label>
              {isSlugLocked ? (
                <button
                  type="button"
                  onClick={() => setShowSlugConfirmModal(true)}
                  className="inline-flex items-center gap-1 text-2xs font-semibold text-blue-link hover:underline cursor-pointer"
                  title="Unlock to edit URL slug"
                >
                  <Lock className="w-2.5 h-2.5" />
                  <span>Unlock &amp; Edit</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSlugLocked(true)}
                  className="inline-flex items-center gap-1 text-2xs font-semibold text-amber-700 hover:underline cursor-pointer"
                  title="Lock slug"
                >
                  <Unlock className="w-2.5 h-2.5 text-amber-600" />
                  <span>Lock Slug</span>
                </button>
              )}
            </div>

            <div
              className={`flex items-center rounded-xl border px-3 py-1.5 transition-colors ${
                isSlugLocked
                  ? 'border-[var(--line-2)]/80 bg-slate-100/70 text-fg-3'
                  : 'border-amber-300 bg-amber-50/50 text-ink ring-1 ring-amber-200'
              }`}
            >
              <span className="text-xs text-fg-3 select-none">/post/</span>
              <input
                type="text"
                value={slug}
                readOnly={isSlugLocked}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="article-slug"
                className={`w-full bg-transparent text-xs font-mono ml-0.5 focus:outline-none ${
                  isSlugLocked ? 'cursor-not-allowed text-fg-3' : 'text-ink font-semibold'
                }`}
              />
              {isSlugLocked && (
                <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
              )}
            </div>
            <SlugAvailabilityBadge
              slug={slug}
              excludePostId={postId}
              isLocked={isSlugLocked}
              onUnlockAndEdit={() => setIsSlugLocked(false)}
              onSuggestedSlugClick={(next) => {
                setIsSlugLocked(false)
                setSlug(next)
              }}
              className="mt-1.5"
            />
          </div>

          <div>
            <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
              Topic Category
            </label>
            <CustomSelect
              value={categorySlug}
              onChange={(val) => setCategorySlug(val)}
              searchable
              searchPlaceholder="Search or create category..."
              options={categoryOptions}
              placeholder="Select category"
              onCreateOption={onCreateCategory}
              createOptionLabel={(q) => `+ Create category "${q}"`}
            />
          </div>
        </div>

        {/* Topics & Tags */}
        <div>
          <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
            Topics &amp; Tags
          </label>
          <MultiSelectCombobox
            options={managedTagNames}
            values={tags}
            onChange={(newTags) => setTags(newTags)}
            placeholder="Assign topic pills or type to create..."
            searchPlaceholder="Search or type new tag..."
            allowCustom
          />
        </div>
      </div>

      {/* 2. Publication Details & Featured Image Side-by-Side (2/3 + 1/3 Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Left (2/3): Publication Details, Author, Read Time & Timing */}
        <div className="lg:col-span-2 rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 shadow-3xs flex flex-col justify-between space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Row 1: Publish Date & Time (IST) & Status */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-2xs font-bold text-ink uppercase tracking-wider font-mono flex items-center gap-1">
                  <span>Publish Date &amp; Time (IST)</span>
                </label>
                {isFutureScheduled && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-purple-100 text-purple-800 border border-purple-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                    Scheduled
                  </span>
                )}
              </div>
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

            <div>
              <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
                Status
              </label>
              <CustomSelect
                value={isFutureScheduled && status !== 'draft' ? 'scheduled' : status}
                onChange={(val) => {
                  if (val === 'published' && isFutureIstDateTime(publishedDateIso, publishedTimeIst)) {
                    const now = new Date()
                    setPublishedDateIso(parseToIsoDate(now))
                    setPublishedTimeIst(parseToIstTime(now))
                  }
                  setStatus(val as any)
                }}
                options={[
                  { value: 'published', label: 'Published (Live)', dotColor: '#10b981' },
                  { value: 'draft', label: 'Draft (Internal)', dotColor: '#f59e0b' },
                  { value: 'scheduled', label: 'Scheduled (Future)', dotColor: '#a855f7' },
                ]}
              />
            </div>

            {/* Row 2: Author & Display Date */}
            <div>
              <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
                Author
              </label>
              <CustomSelect
                value={selectedDropdownValue}
                onChange={handleAuthorSelect}
                options={authorOptions}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-2xs font-bold text-ink uppercase tracking-wider font-mono">
                  Display Date (Updated)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setUpdatedDateIso(publishedDateIso)
                    setUpdatedDateText(formatIsoToDisplay(publishedDateIso))
                  }}
                  className="text-blue-link hover:underline text-[10px] font-mono cursor-pointer"
                  title="Set updated date same as publish date"
                >
                  Same as publish
                </button>
              </div>
              <DatePickerInput
                sizeVariant="sm"
                value={updatedDateIso}
                onChange={(e) => {
                  const iso = e.target.value
                  setUpdatedDateIso(iso)
                  setUpdatedDateText(formatIsoToDisplay(iso))
                }}
              />
              <span className="text-[10px] font-mono text-fg-3 mt-1 block">
                Display: Updated {updatedDateText || formatIsoToDisplay(updatedDateIso)}
              </span>
            </div>

            {/* Row 3: Read Time (in the blank space) & Article Metrics */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-2xs font-bold text-ink uppercase tracking-wider font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-fg-3" />
                  <span>Read Time</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const recalculated = calculateReadingTime(contentMarkdown)
                    setReadingTime(recalculated)
                  }}
                  className="text-blue-link hover:underline inline-flex items-center gap-0.5 cursor-pointer text-2xs font-semibold"
                  title="Recalculate reading time"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>Recalc</span>
                </button>
              </div>
              <input
                type="text"
                value={readingTime}
                onChange={(e) => {
                  setReadingTime(e.target.value)
                  setAutoCalcReadingTime(false)
                }}
                placeholder="e.g. 4 min read"
                className="w-full h-9 rounded-xl border border-[var(--line-2)] bg-white px-3 text-xs font-semibold text-ink focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-2xs font-bold text-ink uppercase tracking-wider mb-1 font-mono">
                Article Metrics
              </label>
              <div className="w-full h-9 rounded-xl border border-[var(--line-2)] bg-white px-3 flex items-center justify-between text-xs font-mono">
                <span className="text-ink font-semibold">{wordCount} words</span>
                <span className="text-2xs px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-semibold border border-amber-200">
                  ~{readingTime || '1 min read'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right (1/3): Featured Blog Image */}
        <div className="lg:col-span-1 rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 shadow-3xs flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-2xs font-bold uppercase tracking-wider text-ink font-mono">
              Featured Image
            </label>
            {featuredImage && (
              <button
                type="button"
                onClick={() => {
                  setFeaturedImage('')
                  setFeaturedImageAlt('')
                }}
                className="text-2xs text-rose-600 hover:text-rose-700 hover:underline cursor-pointer font-semibold"
              >
                Remove
              </button>
            )}
          </div>

          {/* Thumbnail / Drop card */}
          {featuredImage ? (
            <div className="relative aspect-video max-h-40 w-full rounded-xl border border-[var(--line-2)] bg-slate-200 overflow-hidden group">
              <Image
                src={featuredImage}
                alt={featuredImageAlt || title}
                fill
                className="object-cover"
              />
              {/* Replace Icon Button at Top-Right of thumbnail */}
              <button
                type="button"
                onClick={onOpenMediaPicker}
                className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-white/95 hover:bg-white text-ink text-2xs font-bold shadow-md border border-[var(--line-2)]/60 flex items-center gap-1.5 transition-all cursor-pointer hover:shadow-lg backdrop-blur-xs hover:scale-105"
                title="Replace Featured Image"
              >
                <FolderOpen className="w-3 h-3 text-amber-500" />
                <span>Replace</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenMediaPicker}
              className="w-full aspect-video max-h-40 rounded-xl border border-dashed border-[var(--line-2)] bg-white/60 hover:bg-white grid place-items-center text-fg-3 hover:text-ink transition-colors cursor-pointer p-4 group"
            >
              <div className="flex flex-col items-center gap-1.5 text-center">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 group-hover:scale-105 transition-transform">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-ink">Choose Cover Image</span>
                <span className="text-[10px] text-fg-3">Browse media library</span>
              </div>
            </button>
          )}

          {/* Alt text only (No separate replace button below!) */}
          <input
            type="text"
            value={featuredImageAlt}
            onChange={(e) => setFeaturedImageAlt(e.target.value)}
            placeholder="Alt text description (SEO & accessibility)"
            className="w-full h-9 rounded-xl border border-[var(--line-2)] bg-white px-3 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none"
          />

          {/* Toggle: Show/Hide featured image on article page */}
          {setShowFeaturedImageOnPage && (
            <div className="pt-1.5 border-t border-[var(--line-2)]/60">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showFeaturedImageOnPage}
                  onChange={(e) => setShowFeaturedImageOnPage(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                />
                <span className="text-xs font-semibold text-ink">
                  Show featured image in article header
                </span>
              </label>
              <p className="text-[11px] text-[var(--dim)] pl-6 mt-0.5 leading-tight">
                Default is ON. When turned off, the image is hidden from the article page but retained for WhatsApp, LinkedIn, Twitter previews and Google SEO.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3. Pre-Text & In-Short Side-by-Side (2-Column Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Left Column: Pre-Text / Opening Hook */}
        <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-2 bg-slate-50/70 shadow-3xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <label className="block text-2xs font-bold text-ink uppercase tracking-wider font-mono">
                  Pre-Text / Opening Hook
                </label>
                <span className="text-2xs font-mono text-[var(--dim)]">Optional</span>
              </div>
              {setShowPreTextOnPage && (
                <label className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!showPreTextOnPage}
                    onChange={(e) => setShowPreTextOnPage(!e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                  />
                  <span className="text-2xs font-semibold text-ink">Hide on this article</span>
                </label>
              )}
            </div>
            <p className="text-2xs text-fg-3 leading-tight">
              Introductory prose rendered directly below the featured image and above the In-Short card.
            </p>
          </div>
          <textarea
            value={preText}
            onChange={(e) => setPreText(e.target.value)}
            rows={4}
            placeholder="e.g. Your biryani arrives forty minutes late and cold. You open the app, start typing an angry message..."
            className={`w-full flex-1 rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none resize-none leading-relaxed transition-opacity ${
              !showPreTextOnPage ? 'opacity-40 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>

        {/* Right Column: In Short Callout Summary */}
        <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-2 bg-slate-50/70 shadow-3xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-2xs font-bold text-ink uppercase tracking-wider font-mono">
                &quot;In Short&quot; Callout Summary
              </label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setInShortLabel('In short · ' + (title || 'Article'))}
                  className="text-2xs text-blue-link hover:underline font-mono cursor-pointer"
                  title="Reset heading to default"
                >
                  Reset Heading
                </button>
                {setShowInShortOnPage && (
                  <label className="flex items-center gap-1.5 shrink-0 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={!showInShortOnPage}
                      onChange={(e) => setShowInShortOnPage(!e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
                    />
                    <span className="text-2xs font-semibold text-ink">Hide on this article</span>
                  </label>
                )}
              </div>
            </div>
            <input
              type="text"
              value={inShortLabel}
              onChange={(e) => setInShortLabel(e.target.value)}
              placeholder="e.g. In short · What is agentic AI?"
              className={`w-full rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1 text-xs font-bold text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-opacity ${
                !showInShortOnPage ? 'opacity-40 pointer-events-none' : 'opacity-100'
              }`}
            />
          </div>
          <textarea
            value={inShortText}
            onChange={(e) => setInShortText(e.target.value)}
            rows={3}
            placeholder="3-sentence plain language summary rendered in the top answer card..."
            className={`w-full flex-1 rounded-xl border border-[var(--line-2)] bg-white p-2.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none resize-none leading-relaxed transition-opacity ${
              !showInShortOnPage ? 'opacity-40 pointer-events-none' : 'opacity-100'
            }`}
          />
        </div>
      </div>

      {/* Confirmation Modal for Unlocking Slug */}
      {showSlugConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-[var(--line-2)] space-y-4">
            <div className="flex items-center gap-2.5 text-amber-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-sm text-ink">Change Article URL Slug?</h3>
            </div>
            <p className="text-xs text-fg-2 leading-relaxed">
              Changing the URL slug will modify the public web address of this article.
            </p>
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-2xs text-amber-900 space-y-1">
              <span className="font-bold flex items-center gap-1">
                ✓ Automatic 301 Redirect Protection
              </span>
              <p>
                Studio Incubator will automatically create a permanent 301 redirect from{' '}
                <code className="font-mono font-bold">/post/{slug}</code> to your new slug when you save, so existing bookmarks and search engine rankings will not break.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowSlugConfirmModal(false)}
                className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Keep Locked
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSlugLocked(false)
                  setShowSlugConfirmModal(false)
                }}
                className="px-3.5 py-1.5 rounded-xl bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 transition-opacity cursor-pointer shadow-3xs"
              >
                Unlock &amp; Edit Slug
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
