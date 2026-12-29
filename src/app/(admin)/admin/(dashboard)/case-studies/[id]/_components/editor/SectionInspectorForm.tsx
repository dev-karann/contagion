'use client'

import React, { useState } from 'react'
import { Image as ImageIcon, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import type { CaseStudySectionInstance } from '@/db/schema'
import { getSectionBlueprint } from '@/components/case-study/sections/catalog'
import type { SectionFieldSchema } from '@/components/case-study/sections/types'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { CodeEditor } from '@/components/ui/code-editor/CodeEditor'

interface ContentBlockOption {
  slug: string
  name: string
  componentType: string
}

interface SectionInspectorFormProps {
  section: CaseStudySectionInstance | null
  contentBlocks: ContentBlockOption[]
  onUpdateSection: (updated: CaseStudySectionInstance) => void
}

export function SectionInspectorForm({
  section,
  contentBlocks,
  onUpdateSection,
}: SectionInspectorFormProps) {
  const [mediaPickerTarget, setMediaPickerTarget] = useState<{
    path: string
    repeaterIndex?: number
    subField?: string
  } | null>(null)

  if (!section) {
    return (
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-12 text-center">
        <p className="text-sm font-semibold text-[var(--ink)]">No section selected</p>
        <p className="text-xs text-[var(--fg-3)] mt-1">
          Select a section from the stack on the left to edit its content.
        </p>
      </div>
    )
  }

  const blueprint = getSectionBlueprint(section.type)
  const data = section.data || {}

  const updateField = (name: string, value: unknown) => {
    onUpdateSection({
      ...section,
      data: {
        ...data,
        [name]: value,
      },
    })
  }

  const renderField = (
    field: SectionFieldSchema,
    value: unknown,
    onChangeVal: (val: unknown) => void,
    repeaterContext?: { parentField: string; index: number }
  ) => {
    if (field.type === 'text') {
      return (
        <input
          type="text"
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChangeVal(e.target.value)}
          placeholder={field.placeholder}
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2 text-sm text-[var(--ink)] bg-white"
        />
      )
    }

    if (field.type === 'number') {
      return (
        <input
          type="number"
          value={typeof value === 'number' ? value : 0}
          onChange={(e) => onChangeVal(Number(e.target.value))}
          className="w-40 rounded-xl border border-[var(--line-2)] px-3.5 py-2 text-sm text-[var(--ink)] bg-white"
        />
      )
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          rows={3}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChangeVal(e.target.value)}
          placeholder={field.placeholder}
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2 text-sm text-[var(--ink)] bg-white"
        />
      )
    }

    if (field.type === 'switch') {
      return (
        <label className="inline-flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChangeVal(e.target.checked)}
            className="w-4 h-4 accent-[var(--ink)]"
          />
          <span className="text-xs text-[var(--fg-2)]">Enabled</span>
        </label>
      )
    }

    if (field.type === 'select') {
      return (
        <CustomSelect
          value={typeof value === 'string' ? value : field.options?.[0]?.value || ''}
          onChange={(val) => onChangeVal(val)}
          options={field.options || []}
        />
      )
    }

    if (field.type === 'image' || field.type === 'video') {
      return (
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChangeVal(e.target.value)}
            placeholder={field.type === 'video' ? 'https://... or /videos/...' : '/images/...'}
            className="flex-1 rounded-xl border border-[var(--line-2)] px-3 py-2 text-xs font-mono text-[var(--ink)] bg-white"
          />
          <button
            type="button"
            onClick={() =>
              setMediaPickerTarget(
                repeaterContext
                  ? {
                      path: repeaterContext.parentField,
                      repeaterIndex: repeaterContext.index,
                      subField: field.name,
                    }
                  : { path: field.name }
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Media</span>
          </button>
        </div>
      )
    }

    if (field.type === 'string_rows') {
      const rows = Array.isArray(value) ? (value as string[][]) : []
      const textVal = rows.map((r) => (Array.isArray(r) ? r.join(', ') : '')).join('\n')
      return (
        <textarea
          rows={3}
          value={textVal}
          onChange={(e) => {
            const parsed = e.target.value
              .split('\n')
              .map((line) =>
                line
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean)
              )
              .filter((r) => r.length > 0)
            onChangeVal(parsed)
          }}
          placeholder="One row per line, comma-separated"
          className="w-full rounded-xl border border-[var(--line-2)] px-3.5 py-2 text-xs font-mono text-[var(--ink)] bg-white"
        />
      )
    }

    if (field.type === 'reusable_block_slug') {
      return (
        <CustomSelect
          value={typeof value === 'string' ? value : ''}
          onChange={(val) => onChangeVal(val)}
          options={[
            { value: '', label: 'Select an Editorial Block...' },
            ...contentBlocks.map((b) => ({
              value: b.slug,
              label: `${b.name} (${b.componentType})`,
            })),
          ]}
        />
      )
    }

    if (field.type === 'code_html') {
      return (
        <div className="rounded-xl overflow-hidden border border-[var(--line-2)]">
          <CodeEditor
            value={typeof value === 'string' ? value : ''}
            onChange={(val) => onChangeVal(val)}
            language="html"
            height="280px"
          />
        </div>
      )
    }

    if (field.type === 'repeater' && field.fields) {
      const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : []
      return (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/60 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase text-[var(--fg-3)]">
                  {field.itemLabel || 'Item'} #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const next = [...items]
                      ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
                      onChangeVal(next)
                    }}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => {
                      const next = [...items]
                      ;[next[idx + 1], next[idx]] = [next[idx], next[idx + 1]]
                      onChangeVal(next)
                    }}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeVal(items.filter((_, i) => i !== idx))}
                    className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {field.fields!.map((sub) => (
                <div key={sub.name}>
                  <label className="block text-[11px] font-semibold text-[var(--ink)] mb-1">
                    {sub.label}
                  </label>
                  {renderField(
                    sub,
                    item[sub.name],
                    (subVal) => {
                      const next = [...items]
                      next[idx] = { ...next[idx], [sub.name]: subVal }
                      onChangeVal(next)
                    },
                    { parentField: field.name, index: idx }
                  )}
                </div>
              ))}
            </div>
          ))}

          <button
            type="button"
            onClick={() => onChangeVal([...items, {}])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add {field.itemLabel || 'Item'}</span>
          </button>
        </div>
      )
    }

    return null
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--line-2)]">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)]">
            {blueprint?.name || section.type}
          </p>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">{blueprint?.description}</p>
        </div>

        <div className="w-full sm:w-56">
          <input
            type="text"
            value={section.adminLabel || ''}
            onChange={(e) => onUpdateSection({ ...section, adminLabel: e.target.value })}
            placeholder="Custom admin label..."
            className="w-full rounded-xl border border-[var(--line-2)] px-3 py-1.5 text-xs text-[var(--ink)] bg-slate-50"
          />
        </div>
      </div>

      {blueprint ? (
        <div className="space-y-4">
          {blueprint.fields.map((field) => (
            <div key={field.name}>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                {field.label}
                {field.required && <span className="text-rose-600 ml-0.5">*</span>}
              </label>
              {renderField(field, data[field.name], (val) => updateField(field.name, val))}
              {field.helperText && (
                <p className="text-[11px] text-[var(--fg-3)] mt-1">{field.helperText}</p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-[var(--fg-3)]">
          Unknown section type: <code className="font-mono">{section.type}</code>
        </p>
      )}

      <MediaPickerModal
        isOpen={mediaPickerTarget !== null}
        onClose={() => setMediaPickerTarget(null)}
        onSelect={(url) => {
          if (!mediaPickerTarget) return
          if (
            mediaPickerTarget.repeaterIndex !== undefined &&
            mediaPickerTarget.subField
          ) {
            const arr = Array.isArray(data[mediaPickerTarget.path])
              ? [...(data[mediaPickerTarget.path] as Record<string, unknown>[])]
              : []
            arr[mediaPickerTarget.repeaterIndex] = {
              ...arr[mediaPickerTarget.repeaterIndex],
              [mediaPickerTarget.subField]: url,
            }
            updateField(mediaPickerTarget.path, arr)
          } else {
            updateField(mediaPickerTarget.path, url)
          }
          setMediaPickerTarget(null)
        }}
      />
    </div>
  )
}
