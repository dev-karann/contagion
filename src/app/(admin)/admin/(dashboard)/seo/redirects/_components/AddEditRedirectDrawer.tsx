'use client'

import React, { useState, useEffect } from 'react'
import { X, Plus, Trash2, ArrowRight, ExternalLink, HelpCircle, AlertCircle } from 'lucide-react'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { Combobox } from '@/components/ui/form/Combobox'
import { SeoRedirectData, RedirectMatchType, RedirectStatusCode, PageMetadataData } from '@/lib/seo/types'
import { normalizeRedirectUrl, isExternalUrl } from '@/lib/seo/urlUtils'
import { saveRedirectAction } from '@/app/(admin)/_actions/redirectActions'

interface AddEditRedirectDrawerProps {
  isOpen: boolean
  onClose: () => void
  editingRedirect: SeoRedirectData | null
  pages: PageMetadataData[]
  onSaved: () => void
}

export function AddEditRedirectDrawer({
  isOpen,
  onClose,
  editingRedirect,
  pages,
  onSaved,
}: AddEditRedirectDrawerProps) {
  const [sources, setSources] = useState<string[]>([''])
  const [destinationPath, setDestinationPath] = useState('')
  const [destinationHash, setDestinationHash] = useState('')
  const [matchType, setMatchType] = useState<RedirectMatchType>('exact')
  const [ignoreCase, setIgnoreCase] = useState(true)
  const [statusCode, setStatusCode] = useState<RedirectStatusCode>(301)
  const [isActive, setIsActive] = useState(true)
  const [description, setDescription] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (editingRedirect) {
      setSources([editingRedirect.sourceUrl])

      const rawDest = editingRedirect.destinationUrl || ''
      const hashIdx = rawDest.indexOf('#')
      if (hashIdx !== -1) {
        setDestinationPath(rawDest.slice(0, hashIdx) || '/')
        setDestinationHash(rawDest.slice(hashIdx + 1))
      } else {
        setDestinationPath(rawDest)
        setDestinationHash('')
      }

      setMatchType(editingRedirect.matchType)
      setIgnoreCase(editingRedirect.ignoreCase)
      setStatusCode(editingRedirect.statusCode)
      setIsActive(editingRedirect.isActive)
      setDescription(editingRedirect.description || '')
    } else {
      setSources([''])
      setDestinationPath('')
      setDestinationHash('')
      setMatchType('exact')
      setIgnoreCase(true)
      setStatusCode(301)
      setIsActive(true)
      setDescription('')
    }
    setError(null)
  }, [editingRedirect, isOpen])

  const handleAddSource = () => {
    setSources((prev) => [...prev, ''])
  }

  const handleRemoveSource = (index: number) => {
    if (sources.length <= 1) return
    setSources((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSourceChange = (index: number, val: string) => {
    setSources((prev) => {
      const next = [...prev]
      next[index] = val
      return next
    })
  }

  const handleSourceBlur = (index: number) => {
    setSources((prev) => {
      const next = [...prev]
      if (next[index]?.trim()) {
        next[index] = normalizeRedirectUrl(next[index])
      }
      return next
    })
  }

  const getFullDestinationUrl = (): string => {
    const rawPath = destinationPath.trim()
    const cleanHash = destinationHash.replace(/^#+/, '').trim()

    const basePath = rawPath ? normalizeRedirectUrl(rawPath) : cleanHash ? '/' : ''
    if (!basePath && !cleanHash) return ''

    if (cleanHash) {
      const strippedPath = basePath.replace(/#.*$/, '')
      return `${strippedPath}#${cleanHash}`
    }
    return basePath
  }

  const fullDestination = getFullDestinationUrl()

  const destinationOptions = pages.map((p) => ({
    label: `${p.routePath} (${p.pageName})`,
    value: p.routePath,
    badge: p.category === 'blog' ? 'Blog' : 'Page',
  }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const cleanedSources = sources
      .map((s) => normalizeRedirectUrl(s))
      .filter(Boolean)

    if (cleanedSources.length === 0) {
      setError('Please provide at least one Source URL.')
      return
    }

    const cleanDestination = getFullDestinationUrl() || '/'

    // 410 and 451 do not strictly require destination, but for 301/302/307 it is mandatory
    if (statusCode !== 410 && statusCode !== 451 && !cleanDestination) {
      setError('Destination URL is required for redirect status codes.')
      return
    }

    setIsSubmitting(true)
    const res = await saveRedirectAction({
      id: editingRedirect?.id,
      sourceUrls: cleanedSources,
      destinationUrl: cleanDestination,
      matchType,
      ignoreCase,
      statusCode,
      isActive,
      description: description.trim(),
    })
    setIsSubmitting(false)

    if (res.success) {
      onSaved()
      onClose()
    } else {
      setError(res.message || 'Failed to save redirect.')
    }
  }

  const statusPills: Array<{ code: RedirectStatusCode; title: string; subtitle: string }> = [
    { code: 301, title: '301 Permanent Move', subtitle: 'Transfers SEO equity' },
    { code: 302, title: '302 Temporary Move', subtitle: 'Short-term campaign' },
    { code: 307, title: '307 Temporary Redirect', subtitle: 'Preserves request method' },
    { code: 410, title: '410 Content Deleted', subtitle: 'Tells search engines content is gone' },
    { code: 451, title: '451 Unavailable for Legal', subtitle: 'Legal compliance' },
  ]

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={editingRedirect ? 'Edit Redirection Rule' : 'Add Redirection'}
      description="Forward old URLs, create branded aliases, or cleanly retire outdated slugs with search engine compliance."
      footer={
        <div className="flex items-center justify-between w-full font-sans">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[var(--fg-2)] hover:text-ink hover:bg-slate-50 rounded-xl transition-colors cursor-pointer border border-transparent"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--yellow)] border border-yellow text-xs font-semibold text-ink shadow-2xs hover:brightness-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Saving...' : editingRedirect ? 'Save Changes' : 'Add Redirection'}</span>
          </button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5 font-sans">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Source URLs Block (matching image) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-ink uppercase tracking-wider">
              Source URLs *
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-[var(--fg-2)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={ignoreCase}
                  onChange={(e) => setIgnoreCase(e.target.checked)}
                  className="rounded border-[var(--line-2)] accent-ink w-3.5 h-3.5"
                />
                <span>Ignore Case</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            {sources.map((src, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    value={src}
                    onChange={(e) => handleSourceChange(idx, e.target.value)}
                    onBlur={() => handleSourceBlur(idx)}
                    placeholder={idx === 0 ? '/old-course-link or /blog/old-slug' : '/alternative-old-path'}
                    className="w-full rounded-xl border border-[var(--line-2)] bg-white px-3 py-2 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)]"
                  />
                </div>

                {idx === 0 && (
                  <div className="w-36 shrink-0">
                    <CustomSelect
                      value={matchType}
                      onChange={(val) => setMatchType(val as RedirectMatchType)}
                      options={[
                        { label: 'Exact', value: 'exact' },
                        { label: 'Prefix / Wildcard', value: 'prefix' },
                        { label: 'Regex', value: 'regex' },
                      ]}
                      sizeVariant="sm"
                    />
                  </div>
                )}

                {sources.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSource(idx)}
                    className="p-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer shrink-0"
                    title="Remove this source URL"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={handleAddSource}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-link hover:underline pt-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add another source URL</span>
          </button>
        </div>

        {/* Destination URL */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-ink uppercase tracking-wider block">
            Destination URL {statusCode !== 410 && statusCode !== 451 ? '*' : '(Optional for 410/451)'}
          </label>
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <Combobox
                  options={destinationOptions}
                  value={destinationPath}
                  onChange={(val) => {
                    const raw = (val || '').trim()
                    const hashIdx = raw.indexOf('#')
                    if (hashIdx !== -1) {
                      setDestinationPath(normalizeRedirectUrl(raw.slice(0, hashIdx) || '/'))
                      setDestinationHash(raw.slice(hashIdx + 1))
                    } else {
                      setDestinationPath(normalizeRedirectUrl(raw))
                    }
                  }}
                  placeholder="Select page, or enter custom URL (e.g. /ai-programme, https://...)"
                  searchPlaceholder="Filter site pages or type custom URL..."
                  allowCustom={true}
                  sizeVariant="sm"
                />
              </div>

              <div className="sm:col-span-1">
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-[var(--dim)] select-none pointer-events-none">
                    #
                  </span>
                  <input
                    type="text"
                    value={destinationHash}
                    onChange={(e) => setDestinationHash(e.target.value.replace(/^#+/, ''))}
                    placeholder="portfolio"
                    title="Target section anchor (e.g. portfolio, curriculum)"
                    className="w-full h-9 rounded-xl border border-[var(--line-2)] bg-white pl-6 pr-2.5 text-xs font-mono text-ink focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)]"
                  />
                </div>
              </div>
            </div>

            {/* Smart Auto-Trim & Destination Type Indicator */}
            {fullDestination.trim() && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-[var(--fg-3)]">
                {isExternalUrl(fullDestination) ? (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    ↗ External Target: {fullDestination}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    ✓ Internal Path: {fullDestination}
                  </span>
                )}
                {destinationHash.trim() && (
                  <span className="text-[10.5px] text-[var(--fg-3)] font-mono">
                    Jumps to <span className="text-ink font-semibold">#{destinationHash.trim()}</span> on arrival
                  </span>
                )}
              </div>
            )}

            {/* Helper note commented out per user request */}
            {/*
            <div className="text-[11px] text-[var(--fg-3)] pt-1">
              <span>
                Domain & local dev ports (<code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">http://localhost:3021</code>, <code className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">studioincubator.com</code>) are automatically trimmed to clean relative paths.
              </span>
            </div>
            */}
          </div>
        </div>

        {/* Redirection Type Buttons (matching image) */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-ink uppercase tracking-wider block">
            Redirection Type
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {statusPills.map((pill) => {
              const isSelected = statusCode === pill.code
              return (
                <button
                  key={pill.code}
                  type="button"
                  onClick={() => setStatusCode(pill.code)}
                  className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                      : 'bg-white border-[var(--line-2)] text-ink hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-semibold block leading-tight">{pill.title}</span>
                  <span
                    className={`text-[10px] block mt-0.5 ${
                      isSelected ? 'text-slate-300' : 'text-[var(--dim)]'
                    }`}
                  >
                    {pill.subtitle}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Status Toggle (matching image) */}
        <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3.5 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-ink block">Rule Status</span>
            <span className="text-[11px] text-[var(--dim)] block">
              {isActive ? 'Active and intercepting live incoming traffic' : 'Paused and ignored by proxy'}
            </span>
          </div>

          <div className="inline-flex items-center p-0.5 bg-white border border-[var(--line-2)] rounded-xl shadow-3xs">
            <button
              type="button"
              onClick={() => setIsActive(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-600 text-white font-semibold shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
            >
              Activate
            </button>
            <button
              type="button"
              onClick={() => setIsActive(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                !isActive
                  ? 'bg-slate-800 text-white font-semibold shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-ink'
              }`}
            >
              Deactivate
            </button>
          </div>
        </div>

        {/* Optional Notes / Description */}
        <div>
          <label className="text-xs font-semibold text-ink uppercase tracking-wider block mb-1">
            Internal Note / Campaign Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Migrated from old WordPress URL structure or 2026 Ad Campaign"
            className="w-full rounded-xl border border-[var(--line-2)] bg-white px-3 py-2 text-xs text-ink focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)]"
          />
        </div>
      </form>
    </Drawer>
  )
}
