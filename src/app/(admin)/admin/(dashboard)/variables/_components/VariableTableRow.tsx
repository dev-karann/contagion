'use client'

import React, { useState, useEffect, useRef } from 'react'
import { GlobalVariableItem } from '@/app/(admin)/_actions/variableActions'
import { Combobox } from '@/components/ui/form/Combobox'
import { PRESET_SITE_URL_OPTIONS } from './types'
import {
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
  Trash2,
  Pencil,
  X,
  Loader2,
  Save,
} from 'lucide-react'

interface VariableTableRowProps {
  variable: GlobalVariableItem
  onSave: (key: string, value: string) => Promise<boolean>
  onReset: (key: string) => Promise<boolean>
  onDelete?: (key: string) => Promise<boolean>
}

export const VariableTableRow: React.FC<VariableTableRowProps> = ({
  variable,
  onSave,
  onReset,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(variable.value)
  const [isSaving, setIsSaving] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [copied, setCopied] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  // Keep edit value in sync if parent updates variable
  useEffect(() => {
    setEditValue(variable.value)
  }, [variable.value])

  // Focus input automatically when entering edit mode
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isEditing])

  const isDefault = variable.value === variable.defaultValue
  const isChangedInEdit = editValue !== variable.value

  const isUrl =
    variable.key.includes('url') ||
    variable.key.includes('link') ||
    variable.category === 'urls' ||
    variable.category === 'social' ||
    variable.value.startsWith('http://') ||
    variable.value.startsWith('https://') ||
    (variable.value.startsWith('/') && !variable.value.startsWith('/<') && variable.value.length > 1)

  const isLongText =
    variable.value.length > 60 ||
    variable.key.includes('address') ||
    variable.key.includes('notice') ||
    variable.key.includes('hours')

  const handleCopyToken = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(variable.token)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleStartEdit = () => {
    setEditValue(variable.value)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setEditValue(variable.value)
    setIsEditing(false)
  }

  const handleSave = async () => {
    if (isSaving) return
    let valToSave = editValue.trim()
    if (isUrl && valToSave.startsWith('/') && !valToSave.startsWith('//')) {
      valToSave = `https://www.studioincubator.com${valToSave}`
      setEditValue(valToSave)
    }
    setIsSaving(true)
    const success = await onSave(variable.key, valToSave)
    setIsSaving(false)
    if (success) {
      setSaveSuccess(true)
      setIsEditing(false)
      setTimeout(() => setSaveSuccess(false), 2200)
    }
  }

  const handleReset = async () => {
    if (isResetting || isDefault) return
    if (!window.confirm(`Reset "${variable.key}" back to system default value?\n\n"${variable.defaultValue}"`)) {
      return
    }
    setIsResetting(true)
    const success = await onReset(variable.key)
    setIsResetting(false)
    if (success) {
      setEditValue(variable.defaultValue)
      setIsEditing(false)
    }
  }

  const handleDelete = async () => {
    if (isDeleting || !onDelete) return
    if (!window.confirm(`Are you sure you want to delete custom variable "${variable.token}"?`)) {
      return
    }
    setIsDeleting(true)
    await onDelete(variable.key)
    setIsDeleting(false)
  }

  const handleTestLink = (e: React.MouseEvent, urlToTest?: string) => {
    e.stopPropagation()
    const targetUrl = urlToTest || variable.value
    if (!targetUrl) return
    const target = targetUrl.startsWith('/')
      ? `${window.location.origin}${targetUrl}`
      : targetUrl
    window.open(target, '_blank', 'noopener,noreferrer')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      handleCancelEdit()
    } else if (e.key === 'Enter' && !isLongText) {
      e.preventDefault()
      handleSave()
    }
  }

  // Category badge styling
  const getCategoryBadge = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'urls':
      case 'programme':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'studio':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'
      case 'social':
        return 'bg-purple-50 text-purple-700 border-purple-200'
      case 'brand':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200'
      case 'article':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      default:
        return 'bg-yellow/30 text-[var(--ink)] border-yellow/60'
    }
  }

  return (
    <tr
      className={`group transition-colors border-b border-[var(--line-2)]/60 font-sans ${
        isEditing
          ? 'bg-amber-50/50'
          : 'hover:bg-slate-50/80'
      }`}
    >
      {/* 1. Variable Token Badge */}
      <td className="py-2.5 px-4 align-middle">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyToken}
            title="Click to copy token tag"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[var(--ink)] font-mono text-[11.5px] font-bold transition-all cursor-pointer border border-[var(--line-2)] active:scale-95 shadow-2xs whitespace-nowrap"
          >
            <span>{variable.token}</span>
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
            ) : (
              <Copy className="w-3 h-3 text-[var(--dim)] group-hover:text-[var(--ink)] transition-colors" />
            )}
          </button>
          {copied && (
            <span className="text-3xs font-mono font-semibold text-emerald-700 animate-fade-in">
              Copied!
            </span>
          )}
        </div>
      </td>

      {/* 2. Label & Description */}
      <td className="py-2.5 px-4 align-middle max-w-[210px]">
        <div className="font-semibold text-xs text-[var(--ink)] truncate" title={variable.label}>
          {variable.label}
        </div>
        {variable.description && (
          <div
            className="text-2xs text-[var(--fg-3)] truncate mt-0.5"
            title={variable.description}
          >
            {variable.description}
          </div>
        )}
      </td>

      {/* 3. Category Badge */}
      <td className="py-2.5 px-3 align-middle whitespace-nowrap">
        <span
          className={`inline-block text-3xs font-mono uppercase font-semibold px-2 py-0.5 rounded-full border ${getCategoryBadge(
            variable.category
          )}`}
        >
          {variable.category}
        </span>
      </td>

      {/* 4. Configured Value (View vs Edit Mode) */}
      <td className="py-2 px-4 align-middle min-w-[320px] max-w-[460px]">
        {isEditing ? (
          <div className="space-y-1">
            {isUrl ? (
              /* Custom Select Combobox for Links with custom URL option */
              <div className="flex items-center gap-1.5">
                <div className="flex-1">
                  <Combobox
                    options={PRESET_SITE_URL_OPTIONS}
                    value={editValue}
                    onChange={(val) => setEditValue(val)}
                    placeholder="Select link or type custom URL..."
                    searchPlaceholder="Search routes or type custom URL..."
                    sizeVariant="sm"
                    allowCustom={true}
                  />
                </div>
                {editValue && (
                  <button
                    type="button"
                    onClick={(e) => handleTestLink(e, editValue)}
                    title="Test URL in new tab"
                    className="p-2 rounded-lg border border-[var(--line-2)] bg-white text-[var(--blue-link)] hover:bg-slate-100 transition-colors shadow-2xs shrink-0 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : isLongText ? (
              <textarea
                rows={2}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter value..."
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] transition-colors resize-y leading-relaxed shadow-2xs"
              />
            ) : (
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter value..."
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] transition-colors shadow-2xs"
              />
            )}
            <div className="text-[10px] text-[var(--dim)] flex items-center justify-between px-1">
              <span>Press <strong>Enter</strong> to save, <strong>Esc</strong> to cancel</span>
              {isChangedInEdit && (
                <span className="text-amber-700 font-semibold">Modified</span>
              )}
            </div>
          </div>
        ) : (
          /* View Mode */
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`font-mono text-xs truncate ${
                  variable.value
                    ? 'text-[var(--ink)] font-medium'
                    : 'text-[var(--dim)] italic'
                }`}
                title={variable.value || '(Empty)'}
              >
                {variable.value || '(Empty)'}
              </span>
            </div>

            {isUrl && variable.value && (
              <button
                type="button"
                onClick={(e) => handleTestLink(e, variable.value)}
                title="Test link in new tab"
                className="p-1 rounded-md text-[var(--blue-link)] hover:bg-slate-200/80 transition-colors shrink-0 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </td>

      {/* 5. Status Column */}
      <td className="py-2.5 px-3 align-middle text-center whitespace-nowrap">
        {isEditing ? (
          <span className="inline-flex items-center gap-1 text-3xs font-mono font-bold text-amber-800 bg-amber-100/90 px-2 py-0.5 rounded-full border border-amber-300">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Editing
          </span>
        ) : !isDefault ? (
          <span className="inline-flex items-center gap-1 text-3xs font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
            Custom
          </span>
        ) : (
          <span className="text-3xs font-mono text-[var(--dim)] px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200">
            Default
          </span>
        )}
      </td>

      {/* 6. Actions Column */}
      <td className="py-2.5 px-4 align-middle text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1.5">
          {saveSuccess ? (
            <span className="inline-flex items-center gap-1 text-2xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              Saved
            </span>
          ) : isEditing ? (
            /* Edit Mode Actions: Save & Cancel */
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--ink)]/20 shadow-2xs cursor-pointer active:scale-95 transition-all"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-[var(--ink)]" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    <span>Save</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={isSaving}
                title="Cancel changes and exit edit mode"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-2xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Cancel</span>
              </button>
            </>
          ) : (
            /* View Mode Actions: Edit, Reset, Delete */
            <>
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold text-[var(--ink)] bg-slate-100 hover:bg-slate-200 border border-[var(--line-2)] hover:border-slate-300 transition-all cursor-pointer shadow-2xs"
              >
                <Pencil className="w-3 h-3 text-[var(--dim)]" />
                <span>Edit</span>
              </button>

              {!isDefault && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isResetting}
                  title={`Reset to default:\n${variable.defaultValue}`}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[var(--ink)] hover:bg-slate-200 transition-colors cursor-pointer border border-transparent hover:border-slate-300"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
                </button>
              )}

              {!variable.isSystem && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  title="Delete custom variable"
                  className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer border border-transparent hover:border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  )
}
