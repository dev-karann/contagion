'use client'

import React, { useMemo, useEffect } from 'react'
import {
  Save,
  Globe,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  ExternalLink,
  Check,
} from 'lucide-react'
import { PageSchemaData, SchemaScope } from '@/lib/seo/types'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { Combobox } from '@/components/ui/form/Combobox'
import { getAllScopeOptions } from '@/lib/seo/postTypes'
import { CodeEditor } from '@/components/ui/CodeEditor'
import { extractSchemaTypesFromJson } from '@/lib/seo/schemaPresets'

export interface SchemaEditorDrawerProps {
  isOpen: boolean
  onClose: () => void
  editingSchema: PageSchemaData | null
  scope: SchemaScope
  routePath: string
  setRoutePath: (val: string) => void
  routeOptions: Array<{ value: string; label: string; badge?: string }>
  schemaType: string
  setSchemaType: (val: string) => void
  label: string
  setLabel: (val: string) => void
  jsonText: string
  jsonError: string | null
  onValidateJson: (val: string) => void
  handleSave: () => void
  handleScopeChange: (val: string) => void
  isPending: boolean
  copiedSchemaId: string | number | null
  onCopyPageUrl: (id: string | number, scope: string, path: string) => void
  targetPageUrl: string
  validatorUrl: string
  richResultsTestUrl: string
}

export function SchemaEditorDrawer({
  isOpen,
  onClose,
  editingSchema,
  scope,
  routePath,
  setRoutePath,
  routeOptions,
  schemaType,
  setSchemaType,
  label,
  setLabel,
  jsonText,
  jsonError,
  onValidateJson,
  handleSave,
  handleScopeChange,
  isPending,
  copiedSchemaId,
  onCopyPageUrl,
  targetPageUrl,
  validatorUrl,
  richResultsTestUrl,
}: SchemaEditorDrawerProps) {
  // Auto-detect schema types from current JSON-LD code
  const detectedSchema = useMemo(() => {
    return extractSchemaTypesFromJson(jsonText)
  }, [jsonText])

  // Automatically sync schemaType from detected JSON code
  useEffect(() => {
    if (detectedSchema.primaryType && detectedSchema.primaryType !== schemaType) {
      setSchemaType(detectedSchema.primaryType)
    }
  }, [detectedSchema.primaryType, schemaType, setSchemaType])

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="3xl"
      title={editingSchema ? 'Edit Structured Schema' : 'Create Structured Schema'}
      description="Configure rich JSON-LD data for Google Search rich snippets, Course listings, and AI answer citations."
      footer={
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full font-sans">
          {/* Left: Respective Target Route & External Validation Tools */}
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-x-auto py-0.5">
            <div className="flex items-center gap-1.5 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-ink shrink-0 max-w-[210px] sm:max-w-[260px]">
              <Globe className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-[10px] text-[var(--dim)] shrink-0">Page URL:</span>
              <span className="font-mono text-xs text-ink truncate" title={targetPageUrl}>
                {targetPageUrl.replace(/^https?:\/\/[^/]+/, '') || '/'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onCopyPageUrl('drawer', scope, routePath)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-ink transition-colors cursor-pointer shadow-3xs"
                title={`Copy full page URL: ${targetPageUrl}`}
              >
                {copiedSchemaId === 'drawer' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700 font-mono text-[11px]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[var(--dim)]" />
                    <span className="text-[11px]">Copy Link</span>
                  </>
                )}
              </button>

              <a
                href={validatorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-xs font-medium text-emerald-800 transition-colors cursor-pointer shadow-3xs"
                title="Verify rendered structured data in Schema.org Validator"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span className="text-[11px]">Schema.org</span>
                <ExternalLink className="w-2.5 h-2.5 text-emerald-500" />
              </a>

              <a
                href={richResultsTestUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-xs font-medium text-blue-700 transition-colors cursor-pointer shadow-3xs"
                title="Verify rendered structured data in Google Rich Results Test"
              >
                <Sparkles className="w-3 h-3 text-blue-600" />
                <span className="text-[11px]">Rich Results</span>
                <ExternalLink className="w-2.5 h-2.5 text-blue-500" />
              </a>
            </div>
          </div>

          {/* Right: Cancel & Save Action */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[var(--fg-2)] hover:text-ink cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isPending || !!jsonError}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--yellow)] border border-yellow text-ink font-semibold text-xs shadow-2xs hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isPending ? 'Saving...' : 'Save Schema'}</span>
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-3.5 flex flex-col h-full font-sans">
        {/* Top Control Bar: Scope, Target Route (if page), and Human Label */}
        <div
          className={`grid gap-3.5 ${
            scope === 'page' ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          <div>
            <label className="text-xs font-semibold text-ink block mb-1.5">Scope</label>
            <CustomSelect
              options={getAllScopeOptions().map((opt) => ({
                label: opt.label,
                value: opt.value,
                description: opt.description,
                badge: opt.badge,
              }))}
              value={scope}
              onChange={(val) => handleScopeChange(val)}
              sizeVariant="md"
            />
          </div>

          {scope === 'page' && (
            <div>
              <label className="text-xs font-semibold text-ink block mb-1.5">
                Target Route
              </label>
              <Combobox
                options={routeOptions}
                value={routePath}
                onChange={(val) => setRoutePath(val)}
                placeholder="Select target route..."
                searchPlaceholder="Filter routes (e.g. /fees, /blog)..."
                sizeVariant="sm"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-ink block mb-1.5">Human Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder={detectedSchema.suggestedLabel || 'e.g. Cohort 1 Pricing & Course Schema'}
              className="w-full text-xs py-2.5 px-3 rounded-xl border border-[var(--line-2)] bg-white text-ink focus:border-[var(--yellow)] focus:outline-none"
            />
          </div>
        </div>

        {/* Main Reusable Code Editor with Line Numbers, Code Folding, Find & Replace */}
        <div className="flex-1 flex flex-col min-h-[500px] pt-1">
          <div className="flex items-center justify-between mb-1.5 shrink-0">
            <label className="text-xs font-semibold text-ink">JSON-LD Structured Data Code</label>
            {detectedSchema.primaryType && (
              <span
                className="text-[10px] font-mono text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-md font-medium truncate max-w-[280px]"
                title={`Detected from JSON: ${detectedSchema.primaryType}`}
              >
                Detected: {detectedSchema.primaryType}
              </span>
            )}
          </div>

          <CodeEditor
            value={jsonText}
            onChange={(val) => {
              onValidateJson(val)
              const det = extractSchemaTypesFromJson(val)
              if (det.primaryType) {
                setSchemaType(det.primaryType)
              }
            }}
            language="json"
            error={jsonError}
            minHeight="520px"
            className="flex-1 min-h-[520px] lg:min-h-[580px]"
          />
        </div>
      </div>
    </Drawer>
  )
}
