'use client'

import React from 'react'
import {
  Braces,
  Link2,
  Image as ImageIcon,
  Copy,
  Check,
  Edit2,
  ExternalLink,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'
import {
  COMMON_URL_VARIABLES,
  getSuggestedVariableForUrl,
  type DetectedLinkItem,
} from './TemplateLinksResolver'
import { type DetectedVariableItem } from './TemplateVariablesResolver'
import { type DetectedImageItem } from '@/lib/emailPresets'

export interface LibraryAssetItem {
  id: number
  filename: string
  publicUrl: string
  key: string
}

export type UnifiedItem =
  | {
      id: string
      kind: 'variable'
      title: string
      subtitle: string
      detail: string
      sampleOrTarget: string
      count: number
      rawItem: DetectedVariableItem
    }
  | {
      id: string
      kind: 'link'
      title: string
      subtitle: string
      detail: string
      sampleOrTarget: string
      count: number
      rawItem: DetectedLinkItem
    }
  | {
      id: string
      kind: 'image'
      title: string
      subtitle: string
      detail: string
      sampleOrTarget: string
      count: number
      rawItem: DetectedImageItem
    }

export interface TemplateResolversRowProps {
  item: UnifiedItem
  isEditing: boolean
  editInputValue: string
  onEditInputChange: (val: string) => void
  onSaveEdit: () => void
  onCancelEdit: () => void
  onStartEdit: (item: UnifiedItem) => void
  isCopied: boolean
  onCopy: (text: string, id: string) => void
  libraryMatch: LibraryAssetItem | null
  displayImageSrc?: string
  canLinkLibrary?: boolean
  onLinkImageToLibrary?: (rawSrc: string, libraryMatchUrl: string) => void
  onOpenMediaPickerForImage?: (rawSrc: string) => void
}

export function TemplateResolversRow({
  item,
  isEditing,
  editInputValue,
  onEditInputChange,
  onSaveEdit,
  onCancelEdit,
  onStartEdit,
  isCopied,
  onCopy,
  libraryMatch,
  displayImageSrc,
  canLinkLibrary,
  onLinkImageToLibrary,
  onOpenMediaPickerForImage,
}: TemplateResolversRowProps) {
  // If editing this item, show inline edit row
  if (isEditing) {
    const isVarKind = item.kind === 'variable'
    const isLinkKind = item.kind === 'link'
    const isVarSyntax = /^\{\{\s*[a-zA-Z0-9_.-]+\s*\}\}$/.test(editInputValue.trim())
    const showNonVarWarning = isVarKind && !isVarSyntax && editInputValue.trim().length > 0
    const suggestedVar = isLinkKind ? getSuggestedVariableForUrl(item.rawItem.href) : null

    return (
      <tr className="bg-amber-50/70 border-y border-amber-200">
        <td colSpan={4} className="p-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-2xs font-mono font-bold text-amber-900 shrink-0">
                Replace <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">{item.title}</code> with:
              </span>
              <input
                type="text"
                value={editInputValue}
                onChange={(e) => onEditInputChange(e.target.value)}
                placeholder={isVarKind ? '{{variable_name}}' : '{{portal_url}} or https://...'}
                autoFocus
                className="h-8 px-2.5 rounded-lg border border-amber-300 bg-white text-xs text-[var(--ink)] flex-1 min-w-[200px] focus:border-[var(--yellow)] shadow-3xs font-mono"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSaveEdit()
                  if (e.key === 'Escape') onCancelEdit()
                }}
              />
              <button
                type="button"
                onClick={onSaveEdit}
                className="h-8 px-3 rounded-lg bg-[var(--yellow)] text-[var(--ink)] font-bold text-2xs hover:opacity-95 shadow-3xs cursor-pointer flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={onCancelEdit}
                className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-slate-900 font-medium text-2xs cursor-pointer"
              >
                Cancel
              </button>
            </div>

            {/* Variable Non-Variable Syntax Warning Banner */}
            {showNonVarWarning && (
              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-amber-100/90 border border-amber-300 text-amber-950 text-2xs animate-fade-in flex-wrap">
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span className="leading-snug">
                    <strong>Static Value Warning:</strong> &ldquo;{editInputValue}&rdquo; is not a dynamic variable (<code className="bg-amber-200/80 px-1 py-0.5 rounded font-mono font-bold">{'{{variable_name}}'}</code>). Replacing with static text means this value will not be customized per candidate.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const clean = editInputValue.replace(/[{}]/g, '').trim()
                    onEditInputChange(`{{${clean}}}`)
                  }}
                  className="px-2.5 py-1 rounded-md bg-amber-300 hover:bg-amber-400 text-amber-950 font-bold text-3xs shrink-0 cursor-pointer transition-colors shadow-3xs"
                >
                  Wrap as {'{{' + editInputValue.replace(/[{}]/g, '').trim() + '}}'}
                </button>
              </div>
            )}

            {/* Variable Quick Suggestions */}
            {isVarKind && (
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-3xs font-mono text-slate-600">
                <span className="font-semibold text-slate-700">Quick variables:</span>
                {[
                  '{{first_name}}',
                  '{{name}}',
                  '{{final_fee}}',
                  '{{credits}}',
                  '{{cohort_name}}',
                  '{{portal_url}}',
                  '{{login_url}}',
                  '{{studio_phone}}',
                ].map((token) => (
                  <button
                    key={token}
                    type="button"
                    onClick={() => onEditInputChange(token)}
                    className="px-1.5 py-0.5 rounded bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 cursor-pointer transition-colors"
                  >
                    {token}
                  </button>
                ))}
              </div>
            )}

            {/* Link Variable Replacement Suggestions */}
            {isLinkKind && (
              <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-3xs font-mono text-slate-600">
                <span className="font-semibold text-slate-700 flex items-center gap-1 shrink-0">
                  <Sparkles className="w-3 h-3 text-purple-600" />
                  Replace with Variable:
                </span>
                {COMMON_URL_VARIABLES.map((v) => {
                  const isRecommended = suggestedVar === v.token
                  return (
                    <button
                      key={v.token}
                      type="button"
                      onClick={() => onEditInputChange(v.token)}
                      className={`px-1.5 py-0.5 rounded transition-all cursor-pointer border flex items-center gap-1 ${
                        isRecommended
                          ? 'bg-purple-100 text-purple-900 border-purple-400 font-bold ring-1 ring-purple-300 shadow-3xs'
                          : 'bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-800 border-slate-200'
                      }`}
                      title={`${v.label} (${v.hint})`}
                    >
                      {isRecommended && <span>★</span>}
                      <span>{v.token}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </td>
      </tr>
    )
  }

  // 1. Variable Row
  if (item.kind === 'variable') {
    const v = item.rawItem
    return (
      <tr className="hover:bg-slate-50/70 transition-colors group">
        <td className="py-2 px-3 align-middle">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-3xs font-mono font-bold bg-purple-50 text-purple-800 border border-purple-200 shrink-0">
            <Braces className="w-3 h-3 text-purple-600" />
            <span>Variable</span>
          </span>
        </td>
        <td className="py-2 px-3 align-middle">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-purple-700 bg-purple-50/80 border border-purple-200/60 px-1.5 py-0.5 rounded text-xs select-all">
              {v.rawToken}
            </span>
            <span className="text-2xs text-[var(--fg-2)] font-medium">{v.label}</span>
            {v.count > 1 && (
              <span className="text-3xs font-mono px-1 rounded bg-slate-100 text-slate-600">
                {v.count}x
              </span>
            )}
          </div>
        </td>
        <td className="py-2 px-3 align-middle">
          <span
            className="text-2xs font-mono text-[var(--fg-3)] truncate block max-w-[180px]"
            title={v.sampleValue}
          >
            &ldquo;{v.sampleValue}&rdquo;
          </span>
        </td>
        <td className="py-2 px-3 text-right align-middle">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => onCopy(v.rawToken, item.id)}
              className={`h-7 px-2 rounded-lg text-2xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1 border ${
                isCopied
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-3xs'
              }`}
              title="Copy variable token to clipboard"
            >
              {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={() => onStartEdit(item)}
              className="h-7 px-2 rounded-lg text-2xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-3xs transition-colors cursor-pointer flex items-center gap-1"
              title="Rename or replace this variable across template HTML"
            >
              <Edit2 className="w-3 h-3 text-slate-500" />
              <span>Replace</span>
            </button>
          </div>
        </td>
      </tr>
    )
  }

  // 2. Link Row
  if (item.kind === 'link') {
    const l = item.rawItem
    const isExternal = l.type === 'external'
    return (
      <tr className="hover:bg-slate-50/70 transition-colors group">
        <td className="py-2 px-3 align-middle">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-3xs font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
              <Link2 className="w-3 h-3 text-emerald-600" />
              <span>Link</span>
            </span>
            {l.isHardcoded ? (
              <span
                className="px-1.5 py-0.2 rounded text-3xs font-mono font-bold bg-amber-50 text-amber-900 border border-amber-300 shrink-0"
                title="Hardcoded URL destination inside <body>. Can be replaced with a variable."
              >
                Hardcoded
              </span>
            ) : (
              <span
                className="px-1.5 py-0.2 rounded text-3xs font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 shrink-0"
                title="Dynamic variable token destination"
              >
                Variable
              </span>
            )}
          </div>
        </td>
        <td className="py-2 px-3 align-middle">
          <div className="flex items-center gap-2 flex-wrap">
            <strong className="text-xs text-[var(--ink)] block truncate max-w-[200px]" title={l.text}>
              {l.text}
            </strong>
            <span className="text-3xs font-mono px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 uppercase">
              {l.type}
            </span>
            {l.count > 1 && (
              <span className="text-3xs font-mono px-1 rounded bg-slate-100 text-slate-600">
                {l.count}x
              </span>
            )}
          </div>
        </td>
        <td className="py-2 px-3 align-middle">
          <span
            className="text-2xs font-mono text-slate-600 truncate block max-w-[180px]"
            title={l.href}
          >
            {l.href}
          </span>
        </td>
        <td className="py-2 px-3 text-right align-middle">
          <div className="flex items-center justify-end gap-1.5 flex-wrap">
            {isExternal && (
              <a
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="h-7 w-7 rounded-lg text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 flex items-center justify-center shadow-3xs transition-colors cursor-pointer shrink-0"
                title="Open destination link in new tab"
              >
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={() => onCopy(l.href, item.id)}
              className={`h-7 px-2 rounded-lg text-2xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1 border shrink-0 ${
                isCopied
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-3xs'
              }`}
              title="Copy URL to clipboard"
            >
              {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>

            {l.isHardcoded ? (
              <button
                type="button"
                onClick={() => onStartEdit(item)}
                className="h-7 px-2.5 rounded-lg text-2xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 shadow-3xs transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                title="Replace this hardcoded URL with a variable"
              >
                <Sparkles className="w-3 h-3 text-purple-600" />
                <span>Replace with Var</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStartEdit(item)}
                className="h-7 px-2 rounded-lg text-2xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-3xs transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                title="Edit link destination href in template HTML"
              >
                <Edit2 className="w-3 h-3 text-slate-500" />
                <span>Edit</span>
              </button>
            )}
          </div>
        </td>
      </tr>
    )
  }

  // 3. Image Row
  const img = item.rawItem
  const isBg = img.kind && img.kind !== 'img'

  return (
    <tr className="hover:bg-slate-50/70 transition-colors group">
      <td className="py-2 px-3 align-middle">
        <div className="flex items-center gap-1 flex-wrap">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-3xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200 shrink-0">
            <ImageIcon className="w-3 h-3 text-blue-600" />
            <span>Image</span>
          </span>
          {isBg && (
            <span
              className="text-3xs font-mono px-1 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0"
              title={img.alt || 'Background asset'}
            >
              BG
            </span>
          )}
        </div>
      </td>
      <td className="py-2 px-3 align-middle">
        <div className="flex items-center gap-2">
          {/* Mini Thumbnail */}
          <div className="w-7 h-7 rounded bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={displayImageSrc}
              alt={img.alt || item.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                ;(e.target as HTMLElement).style.display = 'none'
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center text-slate-400 pointer-events-none -z-0">
              <ImageIcon className="w-3 h-3 opacity-30" />
            </div>
          </div>
          <span
            className="font-mono font-bold text-slate-800 truncate block max-w-[200px]"
            title={img.src}
          >
            {item.title}
          </span>
        </div>
      </td>
      <td className="py-2 px-3 align-middle">
        {libraryMatch ? (
          <span
            className="inline-flex items-center gap-1 text-3xs font-mono px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold"
            title={`Matched in Email Assets Library as ${libraryMatch.filename}`}
          >
            <Sparkles className="w-2.5 h-2.5 text-indigo-600" />
            <span>In Library ✓</span>
          </span>
        ) : img.src.startsWith('http') ? (
          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
            Live ✓
          </span>
        ) : (
          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
            Relative
          </span>
        )}
      </td>
      <td className="py-2 px-3 text-right align-middle">
        <div className="flex items-center justify-end gap-1.5">
          {canLinkLibrary && onLinkImageToLibrary && libraryMatch && (
            <button
              type="button"
              onClick={() => onLinkImageToLibrary(img.src, libraryMatch.publicUrl)}
              className="h-7 px-2 rounded-lg text-3xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors shadow-3xs cursor-pointer flex items-center gap-1"
              title="Link image source to existing asset in Email Assets library"
            >
              <Sparkles className="w-3 h-3 text-indigo-600" />
              <span>Link</span>
            </button>
          )}

          {onOpenMediaPickerForImage && (
            <button
              type="button"
              onClick={() => onOpenMediaPickerForImage(img.src)}
              className="h-7 px-2 rounded-lg text-2xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 shadow-3xs transition-colors cursor-pointer flex items-center gap-1"
              title="Select replacement image from Media Library"
            >
              <Edit2 className="w-3 h-3 text-slate-500" />
              <span>Replace</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onCopy(img.src, item.id)}
            className={`h-7 px-2 rounded-lg text-2xs font-mono font-semibold transition-all cursor-pointer flex items-center gap-1 border ${
              isCopied
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-3xs'
            }`}
            title="Copy image URL or tag"
          >
            {isCopied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{isCopied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </td>
    </tr>
  )
}
