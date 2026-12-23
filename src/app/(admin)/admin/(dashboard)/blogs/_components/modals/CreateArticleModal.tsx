'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Lock,
  Unlock,
  X,
  ArrowRight,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { type BlogCategory } from '@/db/schema'
import { createDraftBlogPostAction } from '@/app/(admin)/_actions/blogActions'
import { CustomSelect, type CustomSelectOption } from '@/components/ui/form/CustomSelect'
import { SlugAvailabilityBadge } from '../SlugAvailabilityBadge'

interface CreateArticleModalProps {
  isOpen: boolean
  onClose: () => void
  categories: BlogCategory[]
}

export const CreateArticleModal: React.FC<CreateArticleModalProps> = ({
  isOpen,
  onClose,
  categories,
}) => {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || 'agentic-ai')
  const [isSlugLocked, setIsSlugLocked] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Format category options with hierarchy and badges for CustomSelect
  const categoryOptions = useMemo<CustomSelectOption[]>(() => {
    return categories.map((c) => {
      const parent = c.parentId ? categories.find((p) => p.id === c.parentId) : undefined
      return {
        value: c.slug,
        label: parent ? `${parent.name} → ${c.name}` : c.name,
        badge: parent ? 'sub' : undefined,
      }
    })
  }, [categories])

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle('')
      setSlug('')
      setCategorySlug(categories[0]?.slug || 'agentic-ai')
      setIsSlugLocked(true)
      setIsSubmitting(false)
      setErrorMessage(null)
    }
  }, [isOpen, categories])

  if (!isOpen) return null

  // Auto-slugify title if slug is still locked to title
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle)
    if (isSlugLocked) {
      const generatedSlug = newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
      setSlug(generatedSlug)
    }
  }

  const handleSlugChange = (newSlug: string) => {
    setSlug(
      newSlug
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    const trimmedTitle = title.trim()
    if (!trimmedTitle || trimmedTitle.length < 3) {
      setErrorMessage('Please enter an article title with at least 3 characters.')
      return
    }

    const trimmedSlug = slug.trim()
    if (!trimmedSlug) {
      setErrorMessage('Please provide a URL slug for the article.')
      return
    }

    setIsSubmitting(true)

    try {
      let res: { success: boolean; data?: any; error?: string }

      try {
        res = await createDraftBlogPostAction({
          title: trimmedTitle,
          slug: trimmedSlug,
          categorySlug,
        })
      } catch (actionErr: any) {
        // Fallback to REST API if server action hash is stale (e.g. dev server recompile)
        const apiRes = await fetch('/api/admin/blogs/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: trimmedTitle,
            slug: trimmedSlug,
            categorySlug,
          }),
        })
        res = await apiRes.json()
      }

      if (res.success && res.data) {
        onClose()
        // Navigate on the same page into the new article editor
        const targetUrl = `/admin/blogs/${res.data.uuid || res.data.id}`
        router.push(targetUrl)
      } else {
        setErrorMessage(res.error || 'Failed to create article draft.')
        setIsSubmitting(false)
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred while creating article.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl border border-[var(--line-2)] bg-white shadow-2xl relative my-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-slate-50/70 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--yellow)] border border-yellow/60 grid place-items-center text-ink shadow-3xs shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink tracking-tight">Create New Article</h3>
              <p className="text-2xs text-fg-3">Set your headline, URL slug, and topic category</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form id="create-article-form" onSubmit={handleSubmit}>
          <div className="p-6 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Article Title */}
            <div className="space-y-1.5">
              <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
                Article Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                autoFocus
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. What is Agentic AI? A Guide for Designers"
                className="w-full h-10 px-3.5 rounded-xl border border-[var(--line-2)] bg-white text-xs text-ink placeholder:text-[var(--dim)] transition-colors focus:border-[var(--yellow)] focus:outline-none"
              />
            </div>

            {/* URL Slug with Lock/Unlock */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
                  URL Slug <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsSlugLocked(!isSlugLocked)}
                  className="inline-flex items-center gap-1.5 text-2xs font-mono px-2 py-0.5 rounded-md border border-[var(--line-2)] bg-white hover:bg-slate-50 text-fg-2 transition-colors cursor-pointer"
                  title={isSlugLocked ? 'Click to customize slug manually' : 'Click to lock and auto-generate from title'}
                >
                  {isSlugLocked ? (
                    <>
                      <Lock className="w-2.5 h-2.5 text-fg-3" />
                      <span>Auto Slug</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-2.5 h-2.5 text-blue-link" />
                      <span className="text-blue-link font-medium">Custom Slug</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center rounded-xl border border-[var(--line-2)] bg-white overflow-hidden focus-within:border-[var(--yellow)] transition-colors h-10">
                <span className="h-full px-3 text-xs font-mono text-[var(--dim)] bg-slate-50 border-r border-[var(--line-2)] flex items-center select-none shrink-0">
                  /blog/
                </span>
                <input
                  type="text"
                  required
                  value={slug}
                  readOnly={isSlugLocked}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="article-slug"
                  className={`w-full h-full px-3.5 text-xs font-mono text-ink bg-transparent focus:outline-none ${
                    isSlugLocked ? 'cursor-not-allowed bg-slate-50/40 text-fg-2' : ''
                  }`}
                />
              </div>
              <SlugAvailabilityBadge
                slug={slug}
                isLocked={isSlugLocked}
                onUnlockAndEdit={() => setIsSlugLocked(false)}
                onSuggestedSlugClick={(next) => {
                  setIsSlugLocked(false)
                  setSlug(next)
                }}
              />
            </div>

            {/* Topic Category using CustomSelect with Search */}
            <div className="space-y-1.5">
              <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
                Topic Category
              </label>
              <CustomSelect
                value={categorySlug}
                onChange={(val) => setCategorySlug(String(val))}
                options={categoryOptions}
                searchable
                searchPlaceholder="Search category..."
                placeholder="Select category..."
                sizeVariant="md"
                className="w-full"
              />
            </div>
          </div>

          {/* Action Footer */}
          <div className="px-6 py-3.5 border-t border-[var(--line-2)] bg-slate-50/70 rounded-b-2xl flex items-center justify-end gap-2.5 w-full">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-fg-2 transition-colors cursor-pointer shadow-3xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim()}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-yellow hover:opacity-90 border border-yellow text-xs font-bold text-ink transition-opacity shadow-2xs cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <span>Create &amp; Open Editor</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
