'use client'

import React from 'react'
import { AlertTriangle, Eye } from 'lucide-react'
import { FormFieldItem } from '../types'
import { DynamicForm } from '@/components/ui/form/DynamicForm'
import { FieldCardRow } from './schema/FieldCardRow'
import { SubmitConfigCard } from './schema/SubmitConfigCard'

interface SchemaTabProps {
  slug: string
  fields: FormFieldItem[]
  duplicateKeys: Set<string>
  duplicateRowIndices: Set<number>
  fieldsViewMode: 'editor' | 'preview'
  setFieldsViewMode: (val: 'editor' | 'preview') => void
  campusSettings?: any
  highlightedFieldId: string | null
  draggedIdx: number | null
  expandedFieldId: string | null
  setExpandedFieldId: (val: string | null) => void
  handleDragStart: (idx: number) => void
  handleDragOver: (e: React.DragEvent, idx: number) => void
  handleDrop: (idx: number) => void
  moveField: (idx: number, dir: 'up' | 'down') => void
  handleFieldChange: (id: string, updates: Partial<FormFieldItem>) => void
  handleRemoveField: (id: string) => void
  handleOpenAddFieldAt: (pos: number) => void

  // Submit Config
  submitButtonText: string
  setSubmitButtonText: (val: string) => void
  isSubmitSettingsOpen: boolean
  setIsSubmitSettingsOpen: (val: boolean) => void
  submitActionType: 'card' | 'inline' | 'redirect' | 'custom_html'
  setSubmitActionType: (val: 'card' | 'inline' | 'redirect' | 'custom_html') => void
  successTitle: string
  setSuccessTitle: (val: string) => void
  successDescription: string
  setSuccessDescription: (val: string) => void
  successIconStyle: 'yellow_circle' | 'yellow_dot' | 'emerald_check'
  setSuccessIconStyle: (val: 'yellow_circle' | 'yellow_dot' | 'emerald_check') => void
  primaryButtonLabel: string
  setPrimaryButtonLabel: (val: string) => void
  primaryButtonUrl: string
  setPrimaryButtonUrl: (val: string) => void
  secondaryButtonLabel: string
  setSecondaryButtonLabel: (val: string) => void
  secondaryButtonUrl: string
  setSecondaryButtonUrl: (val: string) => void
  allowReset: boolean
  setAllowReset: (val: boolean) => void
  footnoteHtml: string
  setFootnoteHtml: (val: string) => void
  inlineMessage: string
  setInlineMessage: (val: string) => void
  redirectUrl: string
  setRedirectUrl: (val: string) => void
  customHtml: string
  setCustomHtml: (val: string) => void
  interpolateFootnotePreview: (text?: string) => string
}

export function SchemaTab({
  slug,
  fields,
  duplicateKeys,
  duplicateRowIndices,
  fieldsViewMode,
  setFieldsViewMode,
  campusSettings,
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
  submitButtonText,
  setSubmitButtonText,
  isSubmitSettingsOpen,
  setIsSubmitSettingsOpen,
  submitActionType,
  setSubmitActionType,
  successTitle,
  setSuccessTitle,
  successDescription,
  setSuccessDescription,
  successIconStyle,
  setSuccessIconStyle,
  primaryButtonLabel,
  setPrimaryButtonLabel,
  primaryButtonUrl,
  setPrimaryButtonUrl,
  secondaryButtonLabel,
  setSecondaryButtonLabel,
  secondaryButtonUrl,
  setSecondaryButtonUrl,
  allowReset,
  setAllowReset,
  footnoteHtml,
  setFootnoteHtml,
  inlineMessage,
  setInlineMessage,
  redirectUrl,
  setRedirectUrl,
  customHtml,
  setCustomHtml,
  interpolateFootnotePreview,
}: SchemaTabProps) {
  return (
    <div className="rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs overflow-hidden">
      {/* CARD HEADER: ALIGNED EXACTLY WITH GENERAL FORM PROPERTIES */}
      <div className="p-5 pb-3.5 border-b border-[var(--line-2)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[var(--ink)]">
              Configured Form Fields
            </h2>
            <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-[var(--ink)] border border-slate-200">
              {fields.length}
            </span>
            {duplicateKeys.size > 0 && (
              <span className="inline-flex items-center gap-1 text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-orange-100 text-[#9a3412] border border-orange-300">
                <AlertTriangle className="w-3 h-3 text-[#c2410c]" />
                <span>{duplicateRowIndices.size} Duplicates</span>
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Drag handle or chevrons to reorder · Direct inline editing · Conditional logic
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {/* View Mode Switcher: Editor vs Preview */}
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-[var(--line-2)] text-xs">
            <button
              type="button"
              onClick={() => setFieldsViewMode('editor')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer ${
                fieldsViewMode === 'editor'
                  ? 'bg-white text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setFieldsViewMode('preview')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                fieldsViewMode === 'preview'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Duplicate Key Warning Alert */}
      {duplicateKeys.size > 0 && (
        <div className="mx-4 sm:mx-5 mt-4 p-3 rounded-xl bg-orange-50 border border-[#c2410c]/30 text-xs text-orange-950 flex items-start gap-2.5 shadow-2xs">
          <AlertTriangle className="w-4 h-4 text-[#c2410c] shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold text-[#9a3412] text-xs">
                Duplicate Identifier {duplicateKeys.size > 1 ? 'Keys' : 'Key'} Detected
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-orange-100 text-[#9a3412] border border-orange-200">
                {duplicateRowIndices.size} conflicting fields
              </span>
            </div>
            <p className="text-[11.5px] text-orange-800 leading-relaxed">
              Key{duplicateKeys.size > 1 ? 's' : ''}{' '}
              <span className="font-mono font-bold">
                {Array.from(duplicateKeys)
                  .map((k) => `"${k}"`)
                  .join(', ')}
              </span>{' '}
              {duplicateKeys.size > 1 ? 'are' : 'is'} shared by multiple fields. Form submissions and webhook payloads require unique identifier keys to prevent overwriting submitted data.
            </p>
          </div>
        </div>
      )}

      {/* Switch between Editor List vs Form Preview */}
      {fieldsViewMode === 'preview' ? (
        <div className="p-5 sm:p-6 space-y-5 bg-slate-50/50">
          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-950 flex items-start gap-2.5">
            <Eye className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-blue-900 block">
                Live Interactive Form Preview (DynamicForm Engine)
              </span>
              <p className="text-[11.5px] text-blue-800 leading-relaxed">
                Test your form live below with real inputs. Search choices in the Combobox, test validation, and submit the form to experience your configured success action.
              </p>
            </div>
          </div>

          <div className="max-w-2xl mx-auto">
            <DynamicForm
              slug={slug}
              fields={fields}
              sizeVariant="lg"
              submitButtonText={submitButtonText}
              initialSettings={campusSettings}
              submitConfig={{
                buttonText: submitButtonText,
                actionType: submitActionType,
                successTitle,
                successDescription,
                successIconStyle,
                primaryButtonLabel: primaryButtonLabel || undefined,
                primaryButtonUrl: primaryButtonUrl || undefined,
                secondaryButtonLabel: secondaryButtonLabel || undefined,
                secondaryButtonUrl: secondaryButtonUrl || undefined,
                allowReset,
                footnoteHtml: footnoteHtml || undefined,
                inlineMessage: inlineMessage || undefined,
                redirectUrl: redirectUrl || undefined,
                customHtml: customHtml || undefined,
              }}
            />
          </div>
        </div>
      ) : (
        /* Compact Field Rows */
        <div className="p-4 sm:p-5 space-y-2">
          {fields.map((field, idx) => (
            <FieldCardRow
              key={field.id}
              field={field}
              idx={idx}
              fields={fields}
              duplicateKeys={duplicateKeys}
              highlightedFieldId={highlightedFieldId}
              draggedIdx={draggedIdx}
              expandedFieldId={expandedFieldId}
              setExpandedFieldId={setExpandedFieldId}
              handleDragStart={handleDragStart}
              handleDragOver={handleDragOver}
              handleDrop={handleDrop}
              moveField={moveField}
              handleFieldChange={handleFieldChange}
              handleRemoveField={handleRemoveField}
              handleOpenAddFieldAt={handleOpenAddFieldAt}
            />
          ))}

          {/* Pinned Non-Deletable Submit Action & Success Screen Card */}
          <SubmitConfigCard
            submitButtonText={submitButtonText}
            setSubmitButtonText={setSubmitButtonText}
            isSubmitSettingsOpen={isSubmitSettingsOpen}
            setIsSubmitSettingsOpen={setIsSubmitSettingsOpen}
            submitActionType={submitActionType}
            setSubmitActionType={setSubmitActionType}
            successTitle={successTitle}
            setSuccessTitle={setSuccessTitle}
            successDescription={successDescription}
            setSuccessDescription={setSuccessDescription}
            successIconStyle={successIconStyle}
            setSuccessIconStyle={setSuccessIconStyle}
            primaryButtonLabel={primaryButtonLabel}
            setPrimaryButtonLabel={setPrimaryButtonLabel}
            primaryButtonUrl={primaryButtonUrl}
            setPrimaryButtonUrl={setPrimaryButtonUrl}
            secondaryButtonLabel={secondaryButtonLabel}
            setSecondaryButtonLabel={setSecondaryButtonLabel}
            secondaryButtonUrl={secondaryButtonUrl}
            setSecondaryButtonUrl={setSecondaryButtonUrl}
            allowReset={allowReset}
            setAllowReset={setAllowReset}
            footnoteHtml={footnoteHtml}
            setFootnoteHtml={setFootnoteHtml}
            inlineMessage={inlineMessage}
            setInlineMessage={setInlineMessage}
            redirectUrl={redirectUrl}
            setRedirectUrl={setRedirectUrl}
            customHtml={customHtml}
            setCustomHtml={setCustomHtml}
            interpolateFootnotePreview={interpolateFootnotePreview}
          />
        </div>
      )}
    </div>
  )
}
