'use client'

import React, { useState, useTransition } from 'react'
import {
  Layers,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Code,
  Globe,
  FileCode,
  Save,
  Check,
  Sparkles,
  Copy,
  ExternalLink,
  BookOpen,
  Search,
  X,
} from 'lucide-react'
import { PageSchemaData, PageMetadataData, SchemaScope } from '@/lib/seo/types'
import {
  savePageSchemaAction,
  deletePageSchemaAction,
  togglePageSchemaAction,
} from '@/app/(admin)/_actions/seoActions'
import {
  SCHEMA_PRESETS,
  SchemaPresetTemplate,
  extractSchemaTypesFromJson,
} from '@/lib/seo/schemaPresets'
import { getTargetPreviewUrl } from '@/lib/seo/postTypes'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { SchemaEditorDrawer } from './schemas/SchemaEditorDrawer'

interface MultiSchemaStudioSectionProps {
  schemas: PageSchemaData[]
  pages: PageMetadataData[]
  onUpdated: () => void
}

export function MultiSchemaStudioSection({
  schemas,
  pages,
  onUpdated,
}: MultiSchemaStudioSectionProps) {
  const [isPending, startTransition] = useTransition()
  const [editingSchema, setEditingSchema] = useState<PageSchemaData | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)
  const [filterScope, setFilterScope] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Find a sample blog post from pages for realistic /blog/* rich results testing
  const sampleBlog = pages.find((p) => p.category === 'blog' || p.routePath.startsWith('/blog/'))
  const sampleBlogPath = sampleBlog ? sampleBlog.routePath : '/blog'

  const filteredSchemas = schemas.filter((s) => {
    // 1. Filter by scope
    if (filterScope === 'global' && !(s.scope === 'global' || s.routePath === '*')) return false
    if (filterScope === 'collection_blog' && !(s.scope === 'collection_blog' || s.routePath === '/blog/*')) return false
    if (filterScope === 'page' && !(s.scope === 'page' && s.routePath !== '*' && !s.routePath.endsWith('/*'))) return false
    if (filterScope !== 'all' && filterScope !== 'global' && filterScope !== 'collection_blog' && filterScope !== 'page' && s.scope !== filterScope) return false

    // 2. Filter by search query (label, routePath, schemaType, or jsonContent)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const labelMatch = s.label?.toLowerCase().includes(q)
      const routeMatch = s.routePath?.toLowerCase().includes(q)
      const typeMatch = s.schemaType?.toLowerCase().includes(q)
      const rawJson = s.jsonContent as unknown
      const jsonString =
        typeof rawJson === 'string'
          ? rawJson.toLowerCase()
          : JSON.stringify(rawJson || {}).toLowerCase()
      const jsonMatch = jsonString.includes(q)
      return Boolean(labelMatch || routeMatch || typeMatch || jsonMatch)
    }

    return true
  })

  const globalCount = schemas.filter((s) => s.scope === 'global' || s.routePath === '*').length
  const blogCount = schemas.filter((s) => s.scope === 'collection_blog' || s.routePath === '/blog/*').length
  const pageCount = schemas.filter((s) => s.scope === 'page' && s.routePath !== '*' && !s.routePath.endsWith('/*')).length

  const [copiedSchemaId, setCopiedSchemaId] = useState<string | number | null>(null)

  const getTargetPageUrl = (targetScope: string, targetPath: string) => {
    return getTargetPreviewUrl(targetScope, targetPath, sampleBlogPath)
  }

  const getSchemaValidatorUrl = (targetScope: string, targetPath: string) => {
    const pageUrl = getTargetPageUrl(targetScope, targetPath)
    return `https://validator.schema.org/#url=${encodeURIComponent(pageUrl)}`
  }

  const getRichResultsTestUrl = (targetScope: string, targetPath: string) => {
    const pageUrl = getTargetPageUrl(targetScope, targetPath)
    return `https://search.google.com/test/rich-results?url=${encodeURIComponent(pageUrl)}`
  }

  const handleCopyPageUrl = async (id: string | number, targetScope: string, targetPath: string) => {
    const url = getTargetPageUrl(targetScope, targetPath)
    try {
      await navigator.clipboard.writeText(url)
      setCopiedSchemaId(id)
      setTimeout(() => setCopiedSchemaId(null), 2000)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }

  // Drawer Form State
  const [scope, setScope] = useState<SchemaScope>('page')
  const [routePath, setRoutePath] = useState('/')
  const [schemaType, setSchemaType] = useState('Course')
  const [label, setLabel] = useState('')
  const [jsonText, setJsonText] = useState('')
  const [jsonError, setJsonError] = useState<string | null>(null)

  const handleOpenCreate = (presetOrKey?: SchemaPresetTemplate | string) => {
    let preset: SchemaPresetTemplate | undefined
    if (typeof presetOrKey === 'object' && presetOrKey !== null) {
      preset = presetOrKey
    } else if (typeof presetOrKey === 'string') {
      preset = SCHEMA_PRESETS.find((p) => p.type === presetOrKey)
    }
    if (!preset) {
      preset = SCHEMA_PRESETS.find((p) => p.type === 'Course') || SCHEMA_PRESETS[0]
    }
    setEditingSchema(null)
    setScope(preset.defaultScope)
    setRoutePath(preset.defaultRoute === '*' ? '/' : preset.defaultRoute)
    setSchemaType(preset.type)
    setLabel(preset.label)
    setJsonText(JSON.stringify(preset.sampleJson, null, 2))
    setJsonError(null)
    setIsDrawerOpen(true)
  }

  const handleOpenEdit = (schema: PageSchemaData) => {
    setEditingSchema(schema)
    setScope(schema.scope)
    setRoutePath(schema.routePath)
    setSchemaType(schema.schemaType)
    setLabel(schema.label)
    setJsonText(JSON.stringify(schema.jsonContent, null, 2))
    setJsonError(null)
    setIsDrawerOpen(true)
  }

  const handleScopeChange = (newScope: string) => {
    setScope(newScope)
    if (newScope === 'global') {
      setRoutePath('*')
    } else if (newScope === 'collection_blog') {
      setRoutePath('/blog/*')
      if (!schemaType || schemaType === 'Course') {
        setSchemaType('BlogPosting')
      }
    } else if (newScope === 'page') {
      if (routePath === '*' || routePath.endsWith('/*')) {
        setRoutePath(pages[0]?.routePath || '/')
      }
    }
  }

  const handleValidateJson = (text: string) => {
    setJsonText(text)
    try {
      JSON.parse(text)
      setJsonError(null)
    } catch (err) {
      setJsonError((err as Error).message)
    }
  }

  const handleSaveDrawer = () => {
    try {
      const parsed = JSON.parse(jsonText)
      setJsonError(null)

      const detected = extractSchemaTypesFromJson(jsonText)
      const effectiveType = schemaType.trim() || detected.primaryType || 'Custom'
      const effectiveLabel =
        label.trim() || detected.suggestedLabel || `${effectiveType} Schema`

      const finalRoutePath =
        scope === 'global' ? '*' : scope === 'collection_blog' ? '/blog/*' : routePath

      startTransition(async () => {
        const res = await savePageSchemaAction({
          id: editingSchema ? editingSchema.id : undefined,
          scope,
          routePath: finalRoutePath,
          schemaType: effectiveType,
          label: effectiveLabel,
          jsonContent: parsed,
          isEnabled: true,
          displayOrder: 10,
        })

        if (res.success) {
          setIsDrawerOpen(false)
          setEditingSchema(null)
          setFeedback({ type: 'success', message: res.message })
          onUpdated()
        } else {
          setFeedback({ type: 'error', message: res.message })
        }
      })
    } catch (err) {
      setJsonError('Invalid JSON format. Please correct syntax errors before saving.')
    }
  }

  const handleToggle = (id: number, currentEnabled: boolean) => {
    startTransition(async () => {
      const res = await togglePageSchemaAction(id, !currentEnabled)
      if (res.success) {
        onUpdated()
      }
    })
  }

  const handleDelete = (id: number) => {
    const target = schemas.find((s) => s.id === id)
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Structured Schema',
      description: (
        <span>
          Are you sure you want to delete schema{' '}
          <strong className="text-[var(--ink)] font-semibold">{target?.label || `#${id}`}</strong>?
          The JSON-LD structured data will be removed from targeted pages.
        </span>
      ),
      confirmLabel: 'Delete Schema',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: async () => {
        const res = await deletePageSchemaAction(id)
        if (res.success) {
          onUpdated()
        }
      },
    })
  }

  // Combobox options for routes with Post Type badges
  const routeOptions = pages.map((p) => {
    const isBlog = p.category === 'blog' || p.routePath.startsWith('/blog/')
    return {
      label: `${p.routePath} (${p.pageName})`,
      value: p.routePath,
      badge: isBlog ? 'Blog Article' : 'Site Page',
    }
  })

  return (
    <div className="space-y-6 font-sans w-full">
      {feedback && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Primary Toolbar: Scope Filters & New Schema Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line-2)] pb-4">
        <div className="flex items-center gap-1.5 p-1 bg-white border border-[var(--line-2)] rounded-2xl shadow-2xs flex-wrap">
          <button
            type="button"
            onClick={() => setFilterScope('all')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              filterScope === 'all'
                ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                : 'text-[var(--fg-2)] hover:text-ink hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Schemas</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                filterScope === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {schemas.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterScope('global')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              filterScope === 'global'
                ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                : 'text-[var(--fg-2)] hover:text-ink hover:bg-slate-50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Global (Sitewide)</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                filterScope === 'global' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {globalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterScope('collection_blog')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              filterScope === 'collection_blog'
                ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                : 'text-[var(--fg-2)] hover:text-ink hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>All Blog Posts</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                filterScope === 'collection_blog' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {blogCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setFilterScope('page')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              filterScope === 'page'
                ? 'bg-slate-900 text-white shadow-2xs font-semibold'
                : 'text-[var(--fg-2)] hover:text-ink hover:bg-slate-50'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Page-Specific</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                filterScope === 'page' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {pageCount}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleOpenCreate()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Schema</span>
          </button>
        </div>
      </div>

      {/* 1-Click Schema Preset Quick Builders */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[var(--line-2)] shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--dim)] font-medium flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>1-Click Schema Preset Templates</span>
          </span>
          <span className="text-2xs text-[var(--dim)] font-mono">Click to pre-fill &amp; customize</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SCHEMA_PRESETS.map((preset) => (
            <button
              key={`${preset.type}-${preset.defaultScope}-${preset.defaultRoute}`}
              type="button"
              onClick={() => handleOpenCreate(preset)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-ink hover:bg-yellow-50/60 hover:border-yellow transition-all cursor-pointer shadow-2xs"
            >
              <Plus className="w-3 h-3 text-[var(--dim)]" />
              <span className="font-medium text-ink">{preset.type}</span>
              <span className="text-[10px] text-[var(--dim)] font-mono">({preset.defaultScope === 'collection_blog' ? 'blog' : preset.defaultScope})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Schemas List Table */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[var(--line-2)] bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-ink">Active Structured Schemas</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-200/70 text-ink font-medium">
              {filteredSchemas.length} {searchQuery.trim() ? `matching of ${schemas.length}` : 'configured'}
            </span>
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search schemas by path, type, title..."
              aria-label="Search active schemas"
              className="w-full text-xs pl-8 pr-8 py-1.5 bg-white border border-[var(--line-2)] rounded-xl text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-yellow transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-ink p-0.5 rounded-full transition-colors"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {filteredSchemas.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--dim)] space-y-2">
            {searchQuery.trim() ? (
              <>
                <p>No schemas matching &ldquo;{searchQuery}&rdquo;</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-xs text-blue-link hover:underline font-medium"
                >
                  Clear search
                </button>
              </>
            ) : (
              <p>No schemas found for this scope filter. Click &quot;New Schema&quot; above to create one.</p>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--line-2)]">
            {filteredSchemas.map((schema) => {
              const schemaInfo = extractSchemaTypesFromJson(
                typeof schema.jsonContent === 'string'
                  ? schema.jsonContent
                  : JSON.stringify(schema.jsonContent)
              )

              return (
                <div
                  key={schema.id}
                  className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-2xs font-mono font-medium px-2 py-0.5 rounded-md border ${
                          schemaInfo.kind === 'graph'
                            ? 'bg-purple-50 text-purple-900 border-purple-200'
                            : schemaInfo.kind === 'array'
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              : 'bg-slate-100 text-ink border-[var(--line-2)]'
                        }`}
                      >
                        {schema.schemaType}
                      </span>
                      {schemaInfo.isMulti && schemaInfo.allTypes.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap">
                          {schemaInfo.allTypes.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-200"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                      <span className="text-xs font-semibold text-ink truncate">
                        {schema.label}
                      </span>
                    </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--dim)] flex-wrap">
                    {schema.scope === 'global' || schema.routePath === '*' ? (
                      <span className="inline-flex items-center gap-1 font-mono text-2xs text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        <Globe className="w-3 h-3 text-slate-500" />
                        <span>Global (All Pages)</span>
                      </span>
                    ) : schema.scope === 'collection_blog' || schema.routePath === '/blog/*' ? (
                      <span className="inline-flex items-center gap-1 font-mono text-2xs text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        <BookOpen className="w-3 h-3 text-amber-600" />
                        <span>All Blog Posts (/blog/*)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-mono text-2xs text-blue-800 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                        <FileCode className="w-3 h-3 text-blue-600" />
                        <span>{schema.routePath}</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopyPageUrl(schema.id, schema.scope, schema.routePath)}
                      className="p-1 text-slate-400 hover:text-ink transition-colors cursor-pointer rounded hover:bg-slate-100"
                      title={`Copy target URL (${schema.scope === 'global' ? '/' : schema.routePath})`}
                    >
                      {copiedSchemaId === schema.id ? (
                        <Check className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto flex-wrap">
                  {/* Copy Link Button */}
                  <button
                    type="button"
                    onClick={() => handleCopyPageUrl(schema.id, schema.scope, schema.routePath)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] hover:border-slate-300 bg-white hover:bg-slate-50 text-2xs font-medium text-[var(--fg-2)] hover:text-ink transition-colors cursor-pointer shadow-3xs"
                    title={`Copy full page URL (${schema.scope === 'global' ? '/' : schema.routePath})`}
                  >
                    {copiedSchemaId === schema.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-mono">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[var(--dim)]" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  {/* Schema.org Validator Link */}
                  <a
                    href={getSchemaValidatorUrl(schema.scope, schema.routePath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/80 text-2xs font-medium text-emerald-800 hover:text-emerald-950 transition-colors cursor-pointer shadow-3xs"
                    title="Validate schema with Schema.org Validator in a new tab"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Schema.org</span>
                    <ExternalLink className="w-3 h-3 text-emerald-500" />
                  </a>

                  {/* Google Rich Results Test Link */}
                  <a
                    href={getRichResultsTestUrl(schema.scope, schema.routePath)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100/80 text-2xs font-medium text-blue-700 hover:text-blue-900 transition-colors cursor-pointer shadow-3xs"
                    title="Validate schema with Google Rich Results Test in a new tab"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Rich Results</span>
                    <ExternalLink className="w-3 h-3 text-blue-500" />
                  </a>

                  {/* Active / Paused Toggle */}
                  <button
                    type="button"
                    onClick={() => handleToggle(schema.id, schema.isEnabled)}
                    className={`px-3 py-1 rounded-full text-2xs font-mono font-medium transition-all cursor-pointer ${
                      schema.isEnabled
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-500 border border-slate-300 hover:bg-slate-200'
                    }`}
                  >
                    {schema.isEnabled ? 'Active' : 'Paused'}
                  </button>

                  {/* Edit */}
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(schema)}
                    className="p-1.5 text-slate-400 hover:text-ink transition-colors cursor-pointer rounded-lg hover:bg-slate-100"
                    title="Edit Schema"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => handleDelete(schema.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer rounded-lg hover:bg-rose-50"
                    title="Delete Schema"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })}
          </div>
        )}
      </div>

      {/* SLIDE-OVER DRAWER (Replaces centered modal popup) */}
      <SchemaEditorDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        editingSchema={editingSchema}
        scope={scope}
        routePath={routePath}
        setRoutePath={setRoutePath}
        routeOptions={routeOptions}
        schemaType={schemaType}
        setSchemaType={setSchemaType}
        label={label}
        setLabel={setLabel}
        jsonText={jsonText}
        jsonError={jsonError}
        onValidateJson={handleValidateJson}
        handleSave={handleSaveDrawer}
        handleScopeChange={handleScopeChange}
        isPending={isPending}
        copiedSchemaId={copiedSchemaId}
        onCopyPageUrl={handleCopyPageUrl}
        targetPageUrl={getTargetPageUrl(scope, routePath)}
        validatorUrl={getSchemaValidatorUrl(scope, routePath)}
        richResultsTestUrl={getRichResultsTestUrl(scope, routePath)}
      />

      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </div>
  )
}
