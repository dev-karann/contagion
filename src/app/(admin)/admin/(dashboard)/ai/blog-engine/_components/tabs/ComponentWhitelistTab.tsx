'use client'

import React, { useState } from 'react'
import { Boxes, FolderTree, Check, Copy, AlertCircle, Save } from 'lucide-react'
import { type BlogCategory, type ContentBlock } from '@/db/schema'
import { updateAllowedCategories } from '@/app/(admin)/_actions/aiSettingsActions'
import { getSnippetForBlock } from '@/lib/blog/snippetHelper'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'

interface ComponentWhitelistTabProps {
  categories: BlogCategory[]
  contentBlocks: ContentBlock[]
  initialAllowedCategories: string[]
}

export function ComponentWhitelistTab({
  categories,
  contentBlocks,
  initialAllowedCategories,
}: ComponentWhitelistTabProps) {
  const [allowedCategories, setAllowedCategories] = useState<string[]>(initialAllowedCategories || [])
  const [isSaving, setIsSaving] = useState(false)
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  const handleToggleCategory = (slug: string) => {
    setAllowedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    )
  }

  const handleAllowAll = () => {
    setAllowedCategories([])
  }

  const handleSaveCategories = async () => {
    setIsSaving(true)
    try {
      const res = await updateAllowedCategories(allowedCategories)
      if (res.success) {
        setStatusMsg('Category guardrails saved successfully!')
        setTimeout(() => setStatusMsg(null), 3000)
      } else {
        setConfirmDialog({
          isOpen: true,
          title: 'Failed to Save Categories',
          description: res.error || 'Failed to save category guardrails.',
          confirmLabel: 'Dismiss',
          cancelLabel: '',
          variant: 'danger',
          onConfirm: () => {},
        })
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopySnippet = (slug: string, block: ContentBlock) => {
    const snippet = getSnippetForBlock(block)
    navigator.clipboard.writeText(snippet)
    setCopiedSlug(slug)
    setTimeout(() => setCopiedSlug(null), 2000)
  }

  return (
    <div className="space-y-6">
      {/* 1. Category Guardrails */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <FolderTree className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Category Whitelist & Guardrails</h2>
              <p className="text-xs text-slate-500">
                Restrict AI agent article generation to designated topic categories.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAllowAll}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Allow All Categories
            </button>
            <button
              type="button"
              onClick={handleSaveCategories}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? 'Saving...' : 'Save Whitelist'}
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            {statusMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {categories.map((cat) => {
            const isChecked = allowedCategories.includes(cat.slug)
            return (
              <label
                key={cat.id}
                className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                  isChecked
                    ? 'bg-amber-50/40 border-amber-300 shadow-xs'
                    : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => handleToggleCategory(cat.slug)}
                  className="mt-0.5 rounded text-ink border-slate-300"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-xs text-ink">{cat.name}</div>
                  <code className="text-2xs font-mono text-slate-500">{cat.slug}</code>
                </div>
              </label>
            )
          })}
        </div>

        <p className="text-2xs text-slate-400">
          {allowedCategories.length === 0
            ? 'ℹ️ All categories are currently enabled for AI generation.'
            : `🔒 Restricted to ${allowedCategories.length} specific category/categories.`}
        </p>
      </div>

      {/* 2. Reusable Shortcodes & Components Catalog */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
              <Boxes className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Active Component Library</h2>
              <p className="text-xs text-slate-500">
                Shortcodes exposed to AI agents for insertion into Markdown bodies.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-500">{contentBlocks.length} blocks available</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {contentBlocks.map((block) => (
            <div
              key={block.id}
              className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/90 flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{block.name}</span>
                  <span className="px-2 py-0.5 rounded text-2xs font-mono bg-slate-200 text-slate-700">
                    {block.blockMode === 'global_synced' ? '⚡ Global Synced' : '📝 Local Template'}
                  </span>
                </div>
                {block.description && (
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{block.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                <code className="text-xs font-mono font-semibold text-blue-700">
                  [[block:{block.slug}]]
                </code>
                <button
                  type="button"
                  onClick={() => handleCopySnippet(block.slug, block)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-2xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors shadow-2xs"
                >
                  {copiedSlug === block.slug ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedSlug === block.slug ? 'Copied' : 'Copy Shortcode'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
