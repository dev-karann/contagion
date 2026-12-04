'use client'

import React from 'react'
import {
  GripVertical,
  ChevronUp,
  ChevronDown,
  AlertTriangle,
  EyeOff,
  SlidersHorizontal,
  Trash2,
  GitBranch,
  AlertCircle,
  Plus,
} from 'lucide-react'
import { FormFieldItem, FormFieldType, FormFieldWidth, ConditionOperator } from '../../types'
import { SUPPORTED_INPUT_TYPES, WIDTH_OPTIONS } from '../../constants'
import { FieldChoicesEditor } from '../../FieldChoicesEditor'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { CalloutCard } from '@/components/ui/form/FormLayoutElements'

interface FieldCardRowProps {
  field: FormFieldItem
  idx: number
  fields: FormFieldItem[]
  duplicateKeys: Set<string>
  highlightedFieldId: string | null
  draggedIdx: number | null
  expandedFieldId: string | null
  setExpandedFieldId: (id: string | null) => void
  handleDragStart: (idx: number) => void
  handleDragOver: (e: React.DragEvent, idx: number) => void
  handleDrop: (idx: number) => void
  moveField: (idx: number, dir: 'up' | 'down') => void
  handleFieldChange: (id: string, updates: Partial<FormFieldItem>) => void
  handleRemoveField: (id: string) => void
  handleOpenAddFieldAt: (pos: number) => void
}

export function FieldCardRow({
  field,
  idx,
  fields,
  duplicateKeys,
  highlightedFieldId,
  draggedIdx,
  expandedFieldId,
  setExpandedFieldId,
  handleDragStart,
  handleDragOver,
  handleDrop,
  moveField,
  handleFieldChange,
  handleRemoveField,
  handleOpenAddFieldAt,
}: FieldCardRowProps) {
  const isLayout = ['heading', 'paragraph', 'html', 'callout', 'divider'].includes(field.type)
  const isHidden = field.type === 'hidden'
  const isDupKey = duplicateKeys.has(field.name.trim().toLowerCase())
  const isIdentical = fields.some(
    (other, oIdx) =>
      oIdx !== idx &&
      other.name.trim().toLowerCase() === field.name.trim().toLowerCase() &&
      other.label.trim().toLowerCase() === field.label.trim().toLowerCase()
  )

  return (
    <React.Fragment key={field.id}>
      {/* Top insertion point before first field */}
      {idx === 0 && (
        <div className="relative flex items-center justify-center py-1 group">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-dashed border-slate-200 group-hover:border-blue-300 transition-colors" />
          </div>
          <button
            type="button"
            onClick={() => handleOpenAddFieldAt(0)}
            className="relative z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white hover:bg-[var(--ink)] border border-slate-200 hover:border-[var(--ink)] text-[var(--dim)] hover:text-[var(--yellow)] text-[10px] font-mono font-bold shadow-2xs hover:shadow-xs transition-all cursor-pointer group-hover:scale-105"
            title="Insert new field at the very top"
          >
            <Plus className="w-3 h-3" />
            <span>Insert Field at Top</span>
          </button>
        </div>
      )}

      <div
        id={`field-card-${field.id}`}
        draggable={true}
        onDragStart={() => handleDragStart(idx)}
        onDragOver={(e) => handleDragOver(e, idx)}
        onDrop={() => handleDrop(idx)}
        className={`p-2.5 sm:p-3 rounded-xl border transition-all ${
          isDupKey
            ? 'border-[#c2410c] bg-orange-50/50 shadow-xs ring-1 ring-[#c2410c]/30'
            : highlightedFieldId === field.id
              ? 'border-blue-600 bg-blue-50/50 shadow-md ring-2 ring-blue-500/30'
              : draggedIdx === idx
                ? 'border-dashed border-blue-400 bg-slate-100 opacity-60'
                : 'border-[var(--line-2)] bg-white hover:border-slate-300 shadow-2xs'
        }`}
      >
        <div className="flex items-start gap-2.5">
          {/* Left Gutter: Reorder handle, up/down arrows, index #, DUP badge */}
          <div className="w-8 sm:w-9 shrink-0 flex flex-col items-center justify-center pt-0.5 gap-0.5 select-none text-[var(--dim)]">
            <div
              className="p-1 rounded cursor-grab active:cursor-grabbing hover:text-[var(--ink)] hover:bg-slate-100 transition-colors"
              title="Drag to reorder"
            >
              <GripVertical className="w-3.5 h-3.5" />
            </div>

            <div className="flex flex-col items-center -space-y-0.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveField(idx, 'up')}
                className="p-0.5 rounded hover:bg-slate-100 text-[var(--dim)] hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                title="Move Up"
              >
                <ChevronUp className="w-3 h-3" />
              </button>
              <button
                type="button"
                disabled={idx === fields.length - 1}
                onClick={() => moveField(idx, 'down')}
                className="p-0.5 rounded hover:bg-slate-100 text-[var(--dim)] hover:text-[var(--ink)] disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed"
                title="Move Down"
              >
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>

            <span
              className={`font-mono text-[11px] font-bold text-center ${
                isDupKey ? 'text-[#c2410c]' : 'text-[var(--dim)]'
              }`}
            >
              #{idx + 1}
            </span>

            {isDupKey && (
              <span
                className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-orange-200/80 text-[#9a3412] text-[8.5px] font-bold font-mono border border-orange-300 mt-0.5"
                title={
                  isIdentical
                    ? 'Identical duplicate field (label and key match another field)'
                    : 'Duplicate identifier key'
                }
              >
                <AlertTriangle className="w-2.5 h-2.5 text-[#c2410c]" />
                <span>DUP</span>
              </span>
            )}
          </div>

          {/* Right Main Content: Perfectly aligned rows */}
          <div className="flex-1 min-w-0 space-y-2">
            {/* Row 1: Field Label & Identifier Key */}
            <div className="flex items-center gap-2">
              {/* Field Label Input */}
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) =>
                    handleFieldChange(field.id, { label: e.target.value })
                  }
                  className={`w-full h-8 px-2.5 rounded-lg border text-xs font-semibold outline-none transition-colors ${
                    isIdentical
                      ? 'border-[#c2410c]/80 bg-orange-50 text-[#9a3412] focus:border-[var(--yellow)]'
                      : 'border-[var(--line-2)] bg-slate-50/50 focus:bg-white text-[var(--ink)] focus:border-[var(--yellow)]'
                  }`}
                  placeholder="Field Label"
                  title="Field Label"
                />
              </div>

              {/* Identifier Key Input */}
              <div className="w-36 sm:w-48 shrink-0">
                <input
                  type="text"
                  value={field.name}
                  onChange={(e) =>
                    handleFieldChange(field.id, { name: e.target.value })
                  }
                  className={`w-full h-8 px-2 rounded-lg text-xs font-mono outline-none transition-colors ${
                    isDupKey
                      ? 'border-2 border-[#c2410c] bg-orange-100/80 text-[#9a3412] font-bold focus:border-[#c2410c]'
                      : 'border border-[var(--line-2)] bg-slate-50/50 focus:bg-white text-[var(--ink)] focus:border-[var(--yellow)]'
                  }`}
                  placeholder="key"
                  title={
                    isDupKey
                      ? `Duplicate key "${field.name}" must be unique`
                      : 'Identifier Key'
                  }
                />
              </div>
            </div>

            {/* Row 2: Type, Width, Required toggle, Settings button, Delete button */}
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {/* Input Type Selector */}
              <div className="w-44 sm:w-48 shrink-0">
                <CustomSelect
                  value={field.type}
                  onChange={(val) =>
                    handleFieldChange(field.id, {
                      type: val as FormFieldType,
                    })
                  }
                  options={SUPPORTED_INPUT_TYPES.map((t) => {
                    const IconComp = t.icon
                    return {
                      value: t.value,
                      label: t.label,
                      description: t.description,
                      badge: t.category,
                      icon: <IconComp className="w-3.5 h-3.5 text-[var(--dim)]" />,
                    }
                  })}
                  sizeVariant="sm"
                  className="w-full"
                />
              </div>

              {/* Input Width Selector OR Silent Badge for Hidden Fields */}
              {isHidden ? (
                <div
                  className="w-32 h-8 px-2 rounded-lg border border-purple-200 bg-purple-50/80 flex items-center justify-center gap-1.5 text-purple-700 text-xs font-mono font-bold select-none shrink-0"
                  title="Hidden field has 0% layout footprint on the live form"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Silent (0%)</span>
                </div>
              ) : (
                <div className="w-32 shrink-0">
                  <CustomSelect
                    value={field.width || '100'}
                    onChange={(val) =>
                      handleFieldChange(field.id, {
                        width: val as FormFieldWidth,
                      })
                    }
                    options={WIDTH_OPTIONS.map((w) => ({
                      value: w.value,
                      label: `${w.badge} (${w.value}%)`,
                    }))}
                    sizeVariant="sm"
                    className="w-full"
                  />
                </div>
              )}

              {/* Required Toggle Pill OR Content Badge for Layout Elements OR Silent Badge for Hidden Fields */}
              {isLayout ? (
                <span
                  className="inline-flex items-center justify-center gap-1 w-16 h-8 rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-[10.5px] font-mono font-bold select-none shrink-0"
                  title="Layout/Content element (not a form submission input)"
                >
                  • Content
                </span>
              ) : isHidden ? (
                <span
                  className="inline-flex items-center justify-center gap-1 w-16 h-8 rounded-lg border border-purple-200 bg-purple-50 text-purple-700 text-[10.5px] font-mono font-bold select-none shrink-0"
                  title="Silent in submission payload and outbound webhooks"
                >
                  • Silent
                </span>
              ) : (
                <label
                  className={`inline-flex items-center justify-center gap-1 w-16 h-8 rounded-lg border text-xs font-medium cursor-pointer select-none transition-colors shrink-0 ${
                    field.required
                      ? 'bg-amber-50/80 border-amber-200 text-amber-800 font-semibold'
                      : 'bg-slate-50 border-[var(--line-2)] text-[var(--dim)] hover:bg-slate-100'
                  }`}
                  title="Toggle Required vs Optional"
                >
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) =>
                      handleFieldChange(field.id, { required: e.target.checked })
                    }
                    className="sr-only"
                  />
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  <span>{field.required ? 'Req' : 'Opt'}</span>
                </label>
              )}

              {/* Inline Default Value Input for Hidden Fields */}
              {isHidden && (
                <div className="flex-1 min-w-[130px] flex items-center h-8 px-2.5 rounded-lg border border-purple-200 bg-purple-50/60 text-xs">
                  <span className="text-[10px] font-mono font-bold text-purple-700 mr-1.5 select-none shrink-0">
                    val:
                  </span>
                  <input
                    type="text"
                    value={field.defaultValue || ''}
                    onChange={(e) =>
                      handleFieldChange(field.id, { defaultValue: e.target.value })
                    }
                    className="w-full bg-transparent font-mono text-purple-950 placeholder:text-purple-400 outline-none text-xs"
                    placeholder="Default silent value"
                    title="Silent parameter value passed in submission payload and outbound webhooks"
                  />
                </div>
              )}

              {/* Right Controls: Settings & Delete pushed to the right */}
              <div className="ml-auto flex items-center gap-1.5 shrink-0">
                {/* Options & Settings Toggle Button */}
                <button
                  type="button"
                  onClick={() =>
                    setExpandedFieldId(expandedFieldId === field.id ? null : field.id)
                  }
                  className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0 flex items-center gap-1 text-xs font-semibold ${
                    expandedFieldId === field.id
                      ? 'bg-blue-100 text-blue-900 border border-blue-300'
                      : 'text-slate-600 hover:text-[var(--ink)] hover:bg-slate-100 border border-[var(--line-2)] bg-white'
                  }`}
                  title="Configure options, placeholder, and conditional rule"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-[10.5px]">Settings</span>
                </button>

                {/* Delete Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveField(field.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors cursor-pointer shrink-0"
                  title="Delete field"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Conditional Display Indicator Strip */}
            {field.conditional?.enabled && (
              <div className="w-full flex items-center gap-2 px-2.5 py-1 rounded-md bg-blue-50/70 border border-blue-200 text-[11px] text-blue-900">
                <GitBranch className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span>
                  <strong>Conditional:</strong> Visible when{' '}
                  <code className="font-mono font-bold bg-white px-1 py-0.2 rounded border border-blue-200">
                    &quot;{field.conditional.dependsOnField}&quot;
                  </code>{' '}
                  {field.conditional.operator === 'equals'
                    ? 'is'
                    : field.conditional.operator === 'not_equals'
                      ? 'is not'
                      : field.conditional.operator === 'is_checked'
                        ? 'is checked'
                        : field.conditional.operator === 'is_unchecked'
                          ? 'is unchecked'
                          : field.conditional.operator === 'is_not_empty'
                            ? 'is selected'
                            : 'contains'}{' '}
                  {field.conditional.operator !== 'is_checked' &&
                    field.conditional.operator !== 'is_unchecked' &&
                    field.conditional.operator !== 'is_not_empty' && (
                      <strong className="font-mono bg-white px-1 py-0.2 rounded border border-blue-200">
                        &quot;{field.conditional.value}&quot;
                      </strong>
                    )}
                </span>
              </div>
            )}

            {/* Inline Duplicate Warning Strip with Quick Auto-Fix */}
            {isDupKey && (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-2.5 py-1.5 rounded-lg bg-orange-100/90 border border-orange-200 text-[11px] text-[#9a3412]">
                <div className="flex items-center gap-1.5 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#c2410c] shrink-0" />
                  <span>
                    {isIdentical ? (
                      <>
                        <strong>Identical field conflict:</strong> Shares both label and key{' '}
                        <code className="font-bold font-mono bg-white px-1 py-0.2 rounded border border-orange-300">
                          &quot;{field.name}&quot;
                        </code>.
                      </>
                    ) : (
                      <>
                        <strong>Duplicate key conflict:</strong> Key{' '}
                        <code className="font-bold font-mono bg-white px-1 py-0.2 rounded border border-orange-300">
                          &quot;{field.name}&quot;
                        </code>{' '}
                        is used by multiple fields.
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleFieldChange(field.id, {
                        name: `${field.name}_${idx + 1}`,
                      })
                    }
                    className="text-[10.5px] font-mono font-bold text-[#c2410c] hover:underline cursor-pointer"
                    title="Auto-assign unique key suffix"
                  >
                    Make &quot;{field.name}_{idx + 1}&quot;
                  </button>
                  <span className="text-orange-300">|</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveField(field.id)}
                    className="text-[10.5px] font-semibold text-red-600 hover:text-red-800 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            {/* Expanded Settings Panel: Options, Placeholder, HelpText, Conditional Rule */}
            {expandedFieldId === field.id && (
              <div className="p-3.5 bg-slate-50/90 rounded-xl border border-slate-200 space-y-3 mt-1.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                  <span className="font-bold text-xs text-[var(--ink)] flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                    <span>Configure Field: &quot;{field.label}&quot;</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedFieldId(null)}
                    className="text-[11px] text-[var(--dim)] hover:text-[var(--ink)] font-medium cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {isLayout ? (
                  /* Layout & Content Element Configuration */
                  <div className="space-y-3">
                    {field.type === 'heading' && (
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Section Subtitle / Description
                        </label>
                        <input
                          type="text"
                          value={field.subheading || ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, { subheading: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                          placeholder="e.g. Free. It takes about two minutes."
                        />
                      </div>
                    )}

                    {field.type === 'paragraph' && (
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Subtext / Rich HTML Content (Links, buttons, notes)
                        </label>
                        <textarea
                          rows={3}
                          value={field.content || field.helpText || ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, {
                              content: e.target.value,
                              helpText: e.target.value,
                            })
                          }
                          className="w-full p-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none leading-relaxed"
                          placeholder="e.g. We use it only to confirm who you are. No LinkedIn yet? Ask SIA for another way to verify."
                        />
                      </div>
                    )}

                    {field.type === 'html' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                            Custom HTML Markup &amp; Embed Code
                          </label>
                          <span className="text-[10px] font-mono text-purple-700 bg-purple-50 px-1.5 py-0.2 rounded border border-purple-200">
                            HTML Enabled
                          </span>
                        </div>
                        <textarea
                          rows={4}
                          value={field.content || field.helpText || ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, {
                              content: e.target.value,
                              helpText: e.target.value,
                            })
                          }
                          className="w-full p-2.5 rounded-lg border border-[var(--line-2)] bg-slate-900 text-yellow-300 font-mono text-xs focus:border-[var(--yellow)] outline-none leading-relaxed"
                          placeholder={`<div class="p-4 bg-yellow/10 rounded-xl border border-yellow">\n  <p>Custom HTML banner with <a href="/faq" class="underline">FAQ link</a></p>\n</div>`}
                        />
                        <p className="text-[10.5px] text-[var(--dim)] leading-tight">
                          Supports raw HTML tags (&lt;p&gt;, &lt;strong&gt;, &lt;a&gt;, &lt;iframe&gt;, &lt;div&gt;, &lt;button&gt;). Styled using design system typography.
                        </p>
                      </div>
                    )}

                    {field.type === 'callout' && (
                      <div className="space-y-3.5">
                        {/* Headline / Title */}
                        <div className="space-y-1">
                          <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                            Callout Headline (Rendered in bold)
                          </label>
                          <input
                            type="text"
                            value={field.label && field.label !== 'Callout Notice' ? field.label : ''}
                            onChange={(e) =>
                              handleFieldChange(field.id, { label: e.target.value })
                            }
                            className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                            placeholder="e.g. Your details will be verified first."
                          />
                        </div>

                        {/* Notice Body Text */}
                        <div className="space-y-1">
                          <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                            Notice Body Text
                          </label>
                          <textarea
                            rows={2}
                            value={field.content || field.helpText || ''}
                            onChange={(e) =>
                              handleFieldChange(field.id, {
                                content: e.target.value,
                                helpText: e.target.value,
                              })
                            }
                            className="w-full p-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none leading-relaxed"
                            placeholder="e.g. To protect our curriculum, our team checks every request, usually within 1 working hour (Mon–Sat, 9 am–6 pm). Once you're verified, we email you a password to log in, and your ₹2,000 credit is added."
                          />
                        </div>

                        {/* Customization Grid: Colors & Icons */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {/* 1. Card Color Theme */}
                          <div className="space-y-1">
                            <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                              Card Color Theme
                            </label>
                            <CustomSelect
                              value={field.calloutVariant || 'yellow'}
                              onChange={(val) =>
                                handleFieldChange(field.id, {
                                  calloutVariant: val as any,
                                })
                              }
                              options={[
                                { value: 'yellow', label: 'Yellow (#fffdc2 - Frontend Replica)' },
                                { value: 'blue', label: 'Blue (Information)' },
                                { value: 'green', label: 'Green (Success)' },
                                { value: 'purple', label: 'Purple (AI / Special)' },
                                { value: 'orange', label: 'Orange (Advisory / Warning)' },
                                { value: 'neutral', label: 'Neutral (Canvas Subtle)' },
                                { value: 'midnight', label: 'Midnight Navy (Dark)' },
                              ]}
                              sizeVariant="sm"
                              className="w-full"
                            />
                          </div>

                          {/* 2. Icon Symbol */}
                          <div className="space-y-1">
                            <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                              Icon Symbol
                            </label>
                            <CustomSelect
                              value={field.calloutIcon || 'shield'}
                              onChange={(val) =>
                                handleFieldChange(field.id, {
                                  calloutIcon: val as any,
                                })
                              }
                              options={[
                                { value: 'shield', label: 'Shield Check (Verification)' },
                                { value: 'check', label: 'Checkmark (Success)' },
                                { value: 'info', label: 'Info Circle (Notice)' },
                                { value: 'alert', label: 'Alert Triangle (Warning)' },
                                { value: 'lock', label: 'Lock (Privacy / Access)' },
                                { value: 'sparkles', label: 'Sparkles (AI Feature)' },
                                { value: 'star', label: 'Star (Highlight)' },
                                { value: 'bell', label: 'Bell (Reminder)' },
                                { value: 'mail', label: 'Mail (Contact)' },
                                { value: 'none', label: 'No Icon' },
                              ]}
                              sizeVariant="sm"
                              className="w-full"
                            />
                          </div>

                          {/* 3. Icon Badge Style */}
                          <div className="space-y-1">
                            <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                              Icon Badge Style
                            </label>
                            <CustomSelect
                              value={field.calloutIconBg || 'ink'}
                              onChange={(val) =>
                                handleFieldChange(field.id, {
                                  calloutIconBg: val as any,
                                })
                              }
                              options={[
                                { value: 'ink', label: 'Dark Ink Circle (Frontend Replica)' },
                                { value: 'yellow', label: 'Yellow Circle' },
                                { value: 'white', label: 'White Circle with Border' },
                                { value: 'none', label: 'Bare Icon (No Circle)' },
                              ]}
                              sizeVariant="sm"
                              className="w-full"
                            />
                          </div>
                        </div>

                        {/* Live Preview of Configured Callout */}
                        <div className="pt-1 space-y-1">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                            Live Preview:
                          </span>
                          <CalloutCard
                            variant={field.calloutVariant || 'yellow'}
                            icon={field.calloutIcon || 'shield'}
                            iconBg={field.calloutIconBg || 'ink'}
                            iconColor={field.calloutIconColor || 'yellow'}
                            title={field.label && field.label !== 'Callout Notice' ? field.label : undefined}
                            description={
                              field.content ||
                              field.helpText ||
                              "To protect our curriculum, our team checks every request, usually within 1 working hour (Mon–Sat, 9 am–6 pm). Once you're verified, we email you a password to log in, and your ₹2,000 credit is added."
                            }
                          />
                        </div>
                      </div>
                    )}

                    {field.type === 'divider' && (
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Center Badge Label (Optional)
                        </label>
                        <input
                          type="text"
                          value={field.label && field.label !== 'Section Divider' ? field.label : ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, { label: e.target.value || 'Section Divider' })
                          }
                          className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none font-mono"
                          placeholder="e.g. OR / SECTION 2"
                        />
                      </div>
                    )}
                  </div>
                ) : field.type === 'hidden' ? (
                  /* Hidden Form Field Settings */
                  <div className="p-3.5 rounded-xl bg-purple-50/80 border border-purple-200 space-y-3">
                    <div className="flex items-center gap-2">
                      <EyeOff className="w-4 h-4 text-purple-700" />
                      <span className="text-xs font-bold text-purple-950">
                        Hidden Field Configuration (System / Tracking)
                      </span>
                    </div>
                    <p className="text-[11.5px] text-purple-800 leading-relaxed">
                      Hidden fields do not render on the public website. They silently attach tracking parameters (e.g. UTM source, campaign ID, referral code) to submission payloads and outbound webhooks.
                    </p>
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono font-semibold text-purple-900 block">
                        Default / Fallback Silent Value
                      </label>
                      <input
                        type="text"
                        value={field.defaultValue || ''}
                        onChange={(e) =>
                          handleFieldChange(field.id, { defaultValue: e.target.value })
                        }
                        className="w-full h-8 px-2.5 rounded-lg border border-purple-300 bg-white font-mono text-xs text-purple-950 focus:border-[var(--yellow)] outline-none"
                        placeholder="e.g. website, google_ads, or spring_2026"
                      />
                      <span className="text-[10.5px] text-purple-700 block">
                        Dynamic query override: If a visitor arrives with <code>?{field.name}=...</code> in their browser URL, that parameter value will automatically populate this field.
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Standard Input Settings */
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Placeholder Hint
                        </label>
                        <input
                          type="text"
                          value={field.placeholder || ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, { placeholder: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                          placeholder="e.g. you@example.com"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Helper Microcopy (Shown below input)
                        </label>
                        <input
                          type="text"
                          value={field.helpText || ''}
                          onChange={(e) =>
                            handleFieldChange(field.id, { helpText: e.target.value })
                          }
                          className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                          placeholder="e.g. We will reply within one business day"
                        />
                      </div>
                    </div>

                    {/* Row: Hide Label & Autofill Setting */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                          Browser Autofill (Autocomplete)
                        </label>
                        <CustomSelect
                          options={[
                            { value: '', label: 'Auto (Smart Detect)' },
                            { value: 'name', label: 'Full Name (name)' },
                            { value: 'given-name', label: 'First Name (given-name)' },
                            { value: 'family-name', label: 'Last Name (family-name)' },
                            { value: 'email', label: 'Email Address (email)' },
                            { value: 'tel-national', label: 'Phone / Mobile 10-digit (tel-national)' },
                            { value: 'tel', label: 'Phone International (tel)' },
                            { value: 'organization', label: 'Company / Organization (organization)' },
                            { value: 'street-address', label: 'Street Address (street-address)' },
                            { value: 'address-level2', label: 'City / Town (address-level2)' },
                            { value: 'postal-code', label: 'PIN / Postal Code (postal-code)' },
                            { value: 'off', label: 'Disabled (off)' },
                          ]}
                          value={field.autoComplete || ''}
                          onChange={(val) =>
                            handleFieldChange(field.id, { autoComplete: val || undefined })
                          }
                          sizeVariant="sm"
                        />
                      </div>

                      <div className="flex flex-col justify-end pb-1.5">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[var(--ink)] select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(field.hideLabel)}
                            onChange={(e) =>
                              handleFieldChange(field.id, { hideLabel: e.target.checked })
                            }
                            className="accent-[var(--ink)] w-4 h-4 rounded cursor-pointer"
                          />
                          <span>Hide Field Label</span>
                        </label>
                        <span className="text-[10px] text-[var(--dim)] mt-0.5">
                          Visually hides label above input on public form
                        </span>
                      </div>
                    </div>

                    {/* Custom Validation Error Message */}
                    <div className="space-y-1 p-2.5 rounded-lg bg-orange-50/40 border border-orange-200/70">
                      <div className="flex items-center justify-between">
                        <label className="text-[10.5px] font-mono text-[#9a3412] font-semibold flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-[#c2410c]" />
                          <span>Custom Validation Error Message (Optional)</span>
                        </label>
                        <span className="text-[10px] font-mono text-[#c2410c] bg-white px-1.5 py-0.5 rounded border border-orange-200">
                          #c2410c Border on Error
                        </span>
                      </div>
                      <input
                        type="text"
                        value={field.customErrorMessage || ''}
                        onChange={(e) =>
                          handleFieldChange(field.id, { customErrorMessage: e.target.value })
                        }
                        className="w-full h-8 px-2.5 rounded-lg border border-orange-200 bg-white text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none"
                        placeholder={
                          field.type === 'checkbox'
                            ? 'Defaults to "Please agree to the terms to continue"'
                            : `Defaults to "${field.label || 'This field'} is required"`
                        }
                      />
                      <p className="text-[10.5px] text-[#9a3412] leading-tight">
                        If empty or invalid on submit, the field border highlights in #c2410c with this message below. When the visitor focuses the field, it switches to single brand yellow focus.
                      </p>
                    </div>
                  </div>
                )}

                {/* If Combobox / Select / Radio / Date Chips: Choices Editor & Dynamic Source */}
                {(field.type === 'combobox' ||
                  field.type === 'select' ||
                  field.type === 'radio' ||
                  field.type === 'date_chips') && (
                  <div className="space-y-3 p-3 bg-white rounded-xl border border-slate-200">
                    <div className="space-y-1">
                      <label className="text-[10.5px] font-mono text-[var(--dim)] block">
                        Option Data Source
                      </label>
                      <CustomSelect
                        options={[
                          { value: '', label: 'Static Choice List (Manual options below)' },
                          { value: 'saturday_sessions', label: 'Saturday Readiness Sessions (Live from DB)' },
                          { value: 'active_cohorts', label: 'Academic Cohorts (Live from DB)' },
                          { value: 'staff_recipients', label: 'Staff / Admissions Team (Live from DB)' },
                        ]}
                        value={field.dynamicSource || ''}
                        onChange={(val) =>
                          handleFieldChange(field.id, { dynamicSource: val || undefined })
                        }
                        sizeVariant="sm"
                      />
                    </div>

                    {field.dynamicSource ? (
                      <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs flex items-center gap-2 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                        <span>
                          Dynamic Data Active: Options are queried in real time from <strong>{field.dynamicSource}</strong>.
                        </span>
                      </div>
                    ) : (
                      <FieldChoicesEditor
                        type={field.type === 'date_chips' ? 'radio' : field.type}
                        options={field.options}
                        onChange={(opts) => handleFieldChange(field.id, { options: opts })}
                      />
                    )}
                  </div>
                )}

                {/* Conditional Visibility Rule (Show IF...) */}
                <div className="space-y-2 p-3 rounded-lg bg-white border border-slate-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5 text-blue-600" />
                        <span>Conditional Display Rule (Show IF...)</span>
                      </span>
                      <span className="text-[10.5px] text-[var(--dim)] block mt-0.5">
                        Show this field only when a specific fixed-choice field matches a condition
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(field.conditional?.enabled)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            const candidateChoiceFields = fields.filter(
                              (f) =>
                                f.id !== field.id &&
                                ['select', 'combobox', 'radio', 'checkbox', 'number', 'hidden', 'text', 'email'].includes(f.type)
                            )
                            const defaultParent = candidateChoiceFields[0]
                            if (defaultParent) {
                              handleFieldChange(field.id, {
                                conditional: {
                                  enabled: true,
                                  dependsOnField: defaultParent.name,
                                  operator:
                                    defaultParent.type === 'checkbox'
                                      ? 'is_checked'
                                      : defaultParent.type === 'number'
                                        ? 'greater_than'
                                        : 'equals',
                                  value:
                                    defaultParent.type === 'checkbox'
                                      ? 'true'
                                      : defaultParent.type === 'number'
                                        ? '0'
                                        : defaultParent.options?.[0] || '',
                                },
                              })
                            } else {
                              handleFieldChange(field.id, {
                                conditional: {
                                  enabled: true,
                                  dependsOnField: '',
                                  operator: 'equals',
                                  value: '',
                                },
                              })
                            }
                          } else {
                            handleFieldChange(field.id, { conditional: undefined })
                          }
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {field.conditional?.enabled && (() => {
                    const candidateChoiceFields = fields.filter(
                      (f) =>
                        f.id !== field.id &&
                        ['select', 'combobox', 'radio', 'checkbox', 'number', 'hidden', 'text', 'email'].includes(f.type)
                    )

                    if (candidateChoiceFields.length === 0) {
                      return (
                        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2 mt-2">
                          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block">No candidate parent fields available</span>
                            <span className="text-[11px] text-amber-800">
                              Add a choice field (Dropdown, Combobox, Radio, Checkbox) or a Number/Text/Hidden field to control visibility.
                            </span>
                          </div>
                        </div>
                      )
                    }

                    const selectedParent =
                      fields.find((f) => f.name === field.conditional?.dependsOnField) ||
                      candidateChoiceFields[0]
                    const isParentCheckbox = selectedParent?.type === 'checkbox'
                    const isParentNumber = selectedParent?.type === 'number'
                    const isParentChoice = ['select', 'combobox', 'radio'].includes(selectedParent?.type)

                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
                        <div>
                          <span className="text-[10px] font-mono text-[var(--dim)] block mb-0.5">
                            Parent Trigger Field:
                          </span>
                          <CustomSelect
                            value={field.conditional.dependsOnField || candidateChoiceFields[0]?.name}
                            onChange={(val) => {
                              const nextParent = fields.find((f) => f.name === val)
                              handleFieldChange(field.id, {
                                conditional: {
                                  ...field.conditional!,
                                  dependsOnField: val,
                                  operator:
                                    nextParent?.type === 'checkbox'
                                      ? 'is_checked'
                                      : nextParent?.type === 'number'
                                        ? 'greater_than'
                                        : 'equals',
                                  value:
                                    nextParent?.type === 'checkbox'
                                      ? 'true'
                                      : nextParent?.type === 'number'
                                        ? '0'
                                        : nextParent?.options?.[0] || '',
                                },
                              })
                            }}
                            options={candidateChoiceFields.map((pf) => ({
                              value: pf.name,
                              label: `${pf.label} (${pf.type})`,
                            }))}
                            sizeVariant="sm"
                          />
                        </div>

                        <div>
                          <span className="text-[10px] font-mono text-[var(--dim)] block mb-0.5">
                            Condition:
                          </span>
                          {isParentCheckbox ? (
                            <CustomSelect
                              value={field.conditional.operator === 'is_unchecked' ? 'is_unchecked' : 'is_checked'}
                              onChange={(val) => {
                                const op = val as ConditionOperator
                                handleFieldChange(field.id, {
                                  conditional: {
                                    ...field.conditional!,
                                    operator: op,
                                    value: op === 'is_checked' ? 'true' : 'false',
                                  },
                                })
                              }}
                              options={[
                                { value: 'is_checked', label: 'is checked (true / agreed)' },
                                { value: 'is_unchecked', label: 'is unchecked (false)' },
                              ]}
                              sizeVariant="sm"
                            />
                          ) : isParentNumber ? (
                            <CustomSelect
                              value={field.conditional.operator}
                              onChange={(val) => {
                                const op = val as ConditionOperator
                                handleFieldChange(field.id, {
                                  conditional: {
                                    ...field.conditional!,
                                    operator: op,
                                    value: op === 'is_not_empty' ? '' : field.conditional!.value,
                                  },
                                })
                              }}
                              options={[
                                { value: 'greater_than', label: 'is greater than (>)' },
                                { value: 'less_than', label: 'is less than (<)' },
                                { value: 'greater_than_or_equal', label: 'is greater or equal (≥)' },
                                { value: 'less_than_or_equal', label: 'is less or equal (≤)' },
                                { value: 'equals', label: 'is equal to (=)' },
                                { value: 'not_equals', label: 'is not equal to (!=)' },
                                { value: 'is_not_empty', label: 'is entered (not empty)' },
                              ]}
                              sizeVariant="sm"
                            />
                          ) : isParentChoice ? (
                            <CustomSelect
                              value={field.conditional.operator}
                              onChange={(val) => {
                                const op = val as ConditionOperator
                                handleFieldChange(field.id, {
                                  conditional: {
                                    ...field.conditional!,
                                    operator: op,
                                    value: op === 'is_not_empty' ? '' : field.conditional!.value,
                                  },
                                })
                              }}
                              options={[
                                { value: 'equals', label: 'is equal to' },
                                { value: 'not_equals', label: 'is not equal to' },
                                { value: 'is_not_empty', label: 'is selected (any choice)' },
                              ]}
                              sizeVariant="sm"
                            />
                          ) : (
                            <CustomSelect
                              value={field.conditional.operator}
                              onChange={(val) => {
                                const op = val as ConditionOperator
                                handleFieldChange(field.id, {
                                  conditional: {
                                    ...field.conditional!,
                                    operator: op,
                                    value: op === 'is_not_empty' ? '' : field.conditional!.value,
                                  },
                                })
                              }}
                              options={[
                                { value: 'is_not_empty', label: 'is filled / entered' },
                                { value: 'equals', label: 'is equal to' },
                                { value: 'not_equals', label: 'is not equal to' },
                                { value: 'contains', label: 'contains text' },
                              ]}
                              sizeVariant="sm"
                            />
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-mono text-[var(--dim)] block mb-0.5">
                            Matching Value:
                          </span>
                          {isParentCheckbox ? (
                            <div className="h-8 px-2.5 rounded-lg border border-[var(--line-2)] bg-slate-100 flex items-center text-xs font-mono font-semibold text-[var(--ink)]">
                              {field.conditional.operator === 'is_checked' ? 'true (checked)' : 'false (unchecked)'}
                            </div>
                          ) : field.conditional.operator === 'is_not_empty' ? (
                            <div className="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-100 flex items-center text-xs text-[var(--dim)] font-mono">
                              Any input / selection
                            </div>
                          ) : isParentChoice && selectedParent.options && selectedParent.options.length > 0 ? (
                            <div className="space-y-1">
                              <CustomSelect
                                value={
                                  selectedParent.options.includes(field.conditional.value)
                                    ? field.conditional.value
                                    : field.conditional.value
                                      ? '__custom__'
                                      : selectedParent.options[0]
                                }
                                onChange={(val) => {
                                  if (val !== '__custom__') {
                                    handleFieldChange(field.id, {
                                      conditional: {
                                        ...field.conditional!,
                                        value: val,
                                      },
                                    })
                                  }
                                }}
                                options={[
                                  ...selectedParent.options.map((opt) => ({
                                    value: opt,
                                    label: opt,
                                  })),
                                  { value: '__custom__', label: 'Custom Value / Text...' },
                                ]}
                                sizeVariant="sm"
                              />
                              {(!selectedParent.options.includes(field.conditional.value) ||
                                field.conditional.value === '') && (
                                <input
                                  type="text"
                                  value={field.conditional.value}
                                  onChange={(e) =>
                                    handleFieldChange(field.id, {
                                      conditional: {
                                        ...field.conditional!,
                                        value: e.target.value,
                                      },
                                    })
                                  }
                                  className="w-full h-8 px-2 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] outline-none bg-white"
                                  placeholder="Enter matching text"
                                />
                              )}
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={field.conditional.value}
                              onChange={(e) =>
                                handleFieldChange(field.id, {
                                  conditional: {
                                    ...field.conditional!,
                                    value: e.target.value,
                                  },
                                })
                              }
                              className="w-full h-8 px-2 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] outline-none bg-white"
                              placeholder="e.g. Option choice"
                            />
                          )}
                        </div>
                      </div>
                    )
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* In-between fields insertion button */}
      <div className="relative flex items-center justify-center py-1 group">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-dashed border-slate-200 group-hover:border-blue-300 transition-colors" />
        </div>
        <button
          type="button"
          onClick={() => handleOpenAddFieldAt(idx + 1)}
          className="relative z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white hover:bg-[var(--ink)] border border-slate-200 hover:border-[var(--ink)] text-[var(--dim)] hover:text-[var(--yellow)] text-[10px] font-mono font-bold shadow-2xs hover:shadow-xs transition-all cursor-pointer group-hover:scale-105"
          title={`Insert new field between #${idx + 1} and #${idx + 2}`}
        >
          <Plus className="w-3 h-3" />
          <span>Insert Field Here</span>
        </button>
      </div>
    </React.Fragment>
  )
}
