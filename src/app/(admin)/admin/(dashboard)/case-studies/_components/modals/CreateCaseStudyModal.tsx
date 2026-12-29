'use client'

import React, { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react'
import {
  checkCaseStudySlugAction,
  createCaseStudyAction,
} from '@/app/(admin)/_actions/caseStudyActions'
import { CASE_STUDY_PRESETS } from '@/components/case-study/sections/presets'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import {
  WORK_TYPE_OPTIONS,
  type CaseStudyCategorySummary,
  type CaseStudyWorkType,
} from '../types'

interface CreateCaseStudyModalProps {
  isOpen: boolean
  onClose: () => void
  categories: CaseStudyCategorySummary[]
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

export function CreateCaseStudyModal({
  isOpen,
  onClose,
  categories,
}: CreateCaseStudyModalProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [clientName, setClientName] = useState('')
  const [workType, setWorkType] = useState<CaseStudyWorkType>('commissioned')
  const [primaryCategorySlug, setPrimaryCategorySlug] = useState(categories[0]?.slug || '')
  const [presetId, setPresetId] = useState(CASE_STUDY_PRESETS[0].id)
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slugTouched) {
      setSlug(toSlug(title))
    }
  }, [title, slugTouched])

  useEffect(() => {
    if (!isOpen) return
    const clean = toSlug(slug)
    if (!clean) {
      setSlugStatus('idle')
      return
    }
    setSlugStatus('checking')
    const timer = setTimeout(async () => {
      const res = await checkCaseStudySlugAction(clean)
      setSlugStatus(res.available ? 'available' : 'taken')
    }, 280)
    return () => clearTimeout(timer)
  }, [slug, isOpen])

  if (!isOpen) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!title.trim()) {
      setError('Please enter a case study title.')
      return
    }
    if (!toSlug(slug)) {
      setError('Please enter a valid URL slug.')
      return
    }
    if (slugStatus === 'taken') {
      setError('That URL slug is already in use.')
      return
    }

    startTransition(async () => {
      const res = await createCaseStudyAction({
        title: title.trim(),
        slug: toSlug(slug),
        clientName: clientName.trim() || undefined,
        workType,
        primaryCategorySlug: primaryCategorySlug || undefined,
        presetId,
      })

      if (!res.success || !res.data) {
        setError(res.error || 'Failed to create case study.')
        return
      }

      onClose()
      router.push(`/admin/case-studies/${res.data.id}`)
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--ink)]" />
            <h2 className="text-base font-bold text-[var(--ink)]">New Case Study</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
              Case Study Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Atomique Brand Reinvention"
              className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] bg-white"
              autoFocus
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[var(--ink)]">URL Slug *</label>
              {slugStatus === 'checking' && (
                <span className="text-[11px] font-mono text-[var(--fg-3)]">Checking...</span>
              )}
              {slugStatus === 'available' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" /> Available
                </span>
              )}
              {slugStatus === 'taken' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-red-600">
                  <AlertCircle className="w-3 h-3" /> Already taken
                </span>
              )}
            </div>
            <div className="flex items-center rounded-xl border border-[var(--line-2)] overflow-hidden bg-slate-50">
              <span className="px-3 py-2.5 text-xs font-mono text-[var(--fg-3)] border-r border-[var(--line-2)]">
                /case-study/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(e.target.value)
                }}
                placeholder="atomique-brand-reinvention"
                className="flex-1 bg-white px-3 py-2.5 text-sm font-mono text-[var(--ink)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                Client Name
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Atomique"
                className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2.5 text-sm text-[var(--ink)] bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                Work Type
              </label>
              <CustomSelect
                value={workType}
                onChange={(val) => setWorkType((val as CaseStudyWorkType) || 'commissioned')}
                options={WORK_TYPE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
              Primary Discipline
            </label>
            <CustomSelect
              value={primaryCategorySlug}
              onChange={(val) => setPrimaryCategorySlug(val)}
              options={[
                { value: '', label: 'None' },
                ...categories.map((c) => ({ value: c.slug, label: c.name })),
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
              Starter Section Preset
            </label>
            <div className="space-y-2">
              {CASE_STUDY_PRESETS.map((preset) => (
                <label
                  key={preset.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    presetId === preset.id
                      ? 'border-[var(--ink)] bg-slate-50'
                      : 'border-[var(--line-2)] hover:bg-slate-50/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="preset"
                    value={preset.id}
                    checked={presetId === preset.id}
                    onChange={() => setPresetId(preset.id)}
                    className="mt-0.5 accent-[var(--ink)]"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">{preset.name}</p>
                    <p className="text-[11px] text-[var(--fg-3)] mt-0.5">{preset.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || slugStatus === 'taken'}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Create &amp; Build Sections</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
