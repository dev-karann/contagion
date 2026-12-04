'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  AlertTriangle,
  RefreshCw,
  Copy,
  Ban,
  CheckCircle2,
  FileText,
  ArrowRight,
  Info,
} from 'lucide-react'
import { type MediaAssetItem } from '@/app/(admin)/_actions/mediaActions'
import { type DuplicateMatchItem } from '@/app/(admin)/_actions/mediaReplacementActions'

export type DuplicateResolutionAction = 'replace' | 'keep_both' | 'skip'

export interface DuplicateResolutionDecision {
  incomingFile: File
  existingAsset: MediaAssetItem
  action: DuplicateResolutionAction
}

interface DuplicateResolutionModalProps {
  isOpen: boolean
  duplicates: DuplicateMatchItem[]
  filesToUpload: File[]
  onClose: () => void
  onResolve: (decisions: DuplicateResolutionDecision[]) => void
}

export function DuplicateResolutionModal({
  isOpen,
  duplicates,
  filesToUpload,
  onClose,
  onResolve,
}: DuplicateResolutionModalProps) {
  const [mounted, setMounted] = useState(false)
  const [decisions, setDecisions] = useState<Record<string, DuplicateResolutionAction>>({})
  const [incomingPreviews, setIncomingPreviews] = useState<Record<string, string>>({})

  useEffect(() => {
    setMounted(true)
  }, [])

  // Create preview URLs for incoming image/video files
  useEffect(() => {
    const previews: Record<string, string> = {}
    filesToUpload.forEach((file) => {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        previews[file.name] = URL.createObjectURL(file)
      }
    })
    setIncomingPreviews(previews)

    return () => {
      Object.values(previews).forEach((url) => URL.revokeObjectURL(url))
    }
  }, [filesToUpload])

  // Initialize decisions map (default: 'skip' for exact SHA-256 matches, 'replace' for others)
  useEffect(() => {
    if (isOpen && duplicates.length > 0) {
      const initial: Record<string, DuplicateResolutionAction> = {}
      duplicates.forEach((d) => {
        initial[d.incomingName] = d.matchType === 'exact_hash' ? 'skip' : 'replace'
      })
      setDecisions(initial)
    }
  }, [isOpen, duplicates])

  if (!isOpen || duplicates.length === 0 || !mounted) return null

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const handleSetAction = (fileName: string, action: DuplicateResolutionAction) => {
    setDecisions((prev) => ({ ...prev, [fileName]: action }))
  }

  const handleSetAll = (action: DuplicateResolutionAction) => {
    const updated: Record<string, DuplicateResolutionAction> = {}
    duplicates.forEach((d) => {
      updated[d.incomingName] = action
    })
    setDecisions(updated)
  }

  const handleConfirm = () => {
    const resolvedList: DuplicateResolutionDecision[] = []

    duplicates.forEach((dup) => {
      const matchingFile = filesToUpload.find((f) => f.name === dup.incomingName)
      if (matchingFile) {
        resolvedList.push({
          incomingFile: matchingFile,
          existingAsset: dup.existingAsset,
          action: decisions[dup.incomingName] || 'replace',
        })
      }
    })

    onResolve(resolvedList)
  }

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#081330]/70 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-amber-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-3xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">Duplicate File Detected</h3>
              <p className="text-xs text-[var(--fg-3)]">
                {duplicates.length} file{duplicates.length > 1 ? 's' : ''} already exist{duplicates.length === 1 ? 's' : ''} in the library. Choose how to proceed:
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1.5 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Global Batch Action Buttons */}
        {duplicates.length > 1 && (
          <div className="px-6 py-2.5 bg-slate-50 border-b border-[var(--line-2)] flex items-center justify-between text-2xs">
            <span className="font-semibold text-[var(--fg-2)]">Apply choice to all duplicates:</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSetAll('replace')}
                className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-2xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
              >
                Replace All
              </button>
              <button
                type="button"
                onClick={() => handleSetAll('keep_both')}
                className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-2xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
              >
                Keep Both for All
              </button>
              <button
                type="button"
                onClick={() => handleSetAll('skip')}
                className="px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-100 text-2xs font-semibold text-rose-700 transition-colors cursor-pointer"
              >
                Skip All
              </button>
            </div>
          </div>
        )}

        {/* Duplicate Items List */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {duplicates.map((dup) => {
            const currentChoice = decisions[dup.incomingName] || 'replace'

            const matchInfo = (() => {
              switch (dup.matchType) {
                case 'exact_hash':
                  return {
                    badgeText: '100% Identical File (SHA-256 Match)',
                    badgeStyle: 'text-emerald-800 bg-emerald-100 border border-emerald-200',
                    note: 'File content is byte-for-byte identical to the existing library asset (even if renamed). Skipping upload is recommended.',
                  }
                case 'same_name_diff_hash':
                  return {
                    badgeText: 'New Revision (Modified Content)',
                    badgeStyle: 'text-amber-900 bg-amber-100 border border-amber-300',
                    note: 'Same filename with updated content. Replacing will update all site references without breaking existing URLs.',
                  }
                case 'same_name_and_size':
                  return {
                    badgeText: 'Exact Name & Size',
                    badgeStyle: 'text-amber-800 bg-amber-100 border border-amber-200',
                    note: 'Incoming filename and exact byte size match existing asset.',
                  }
                case 'exact_name':
                default:
                  return {
                    badgeText: 'Name Collision',
                    badgeStyle: 'text-blue-800 bg-blue-100 border border-blue-200',
                    note: 'An asset with this exact name already exists in the library.',
                  }
              }
            })()

            return (
              <div
                key={dup.incomingName}
                className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/60 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-[var(--ink)] truncate block">
                      {dup.incomingName}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className="text-2xs text-[var(--dim)]">
                        Matches: <code className="text-[var(--ink)] font-semibold">{dup.existingAsset.filename}</code>
                      </span>
                      <span className={`text-3xs font-mono font-bold px-2 py-0.5 rounded ${matchInfo.badgeStyle}`}>
                        {matchInfo.badgeText}
                      </span>
                    </div>
                    <p className="text-3xs text-[var(--fg-3)] mt-1">
                      {matchInfo.note}
                    </p>
                  </div>
                </div>

                {/* Large Side-by-Side Preview & Metadata Comparison */}
                {(() => {
                  const incomingPreviewUrl = incomingPreviews[dup.incomingName]
                  const matchingFile = filesToUpload.find((f) => f.name === dup.incomingName)
                  const isIncomingVideo = matchingFile?.type.startsWith('video/')
                  const isExistingVideo = dup.existingAsset.mimeType.startsWith('video/')

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {/* Existing in Library Card */}
                      <div className="rounded-xl border border-[var(--line-2)] bg-white overflow-hidden flex flex-col shadow-3xs">
                        <div className="px-3 py-1.5 bg-slate-50 border-b border-[var(--line-2)] flex items-center justify-between">
                          <span className="text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-bold">
                            Existing in Library
                          </span>
                          <span className="text-3xs font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                            {dup.existingAsset.mimeType.split('/').pop()?.toUpperCase()}
                          </span>
                        </div>

                        {/* Large Preview Thumbnail */}
                        <div className="h-36 sm:h-44 w-full bg-[var(--canvas-subtle)] flex items-center justify-center overflow-hidden p-2 relative group">
                          {dup.existingAsset.mimeType.startsWith('image/') ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={dup.existingAsset.publicUrl}
                              alt={dup.existingAsset.filename}
                              className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                            />
                          ) : isExistingVideo ? (
                            <video
                              src={dup.existingAsset.publicUrl}
                              controls
                              className="w-full h-full object-contain bg-black rounded"
                            />
                          ) : (
                            <div className="text-center p-3">
                              <FileText className="w-8 h-8 text-slate-400 mx-auto mb-1" />
                              <span className="text-2xs font-mono text-[var(--dim)] truncate block max-w-[200px]">
                                {dup.existingAsset.filename}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Metadata Footer */}
                        <div className="p-2.5 bg-slate-50/70 border-t border-[var(--line-2)] text-2xs font-mono space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[var(--dim)]">Size:</span>
                            <span className="font-bold text-[var(--ink)]">
                              {formatSize(dup.existingAsset.filesize)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[var(--dim)]">Dimensions:</span>
                            <span className="text-[var(--ink)]">
                              {dup.existingAsset.width && dup.existingAsset.height
                                ? `${dup.existingAsset.width} × ${dup.existingAsset.height} px`
                                : '—'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Incoming Upload Card */}
                      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/20 overflow-hidden flex flex-col shadow-3xs">
                        <div className="px-3 py-1.5 bg-amber-50/80 border-b border-amber-200 flex items-center justify-between">
                          <span className="text-3xs font-mono uppercase tracking-wider text-amber-950 font-bold">
                            Incoming Upload
                          </span>
                          <span className="text-3xs font-mono font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            New File
                          </span>
                        </div>

                        {/* Large Preview Thumbnail */}
                        <div className="h-36 sm:h-44 w-full bg-[var(--canvas-subtle)] flex items-center justify-center overflow-hidden p-2 relative group">
                          {incomingPreviewUrl ? (
                            isIncomingVideo ? (
                              <video
                                src={incomingPreviewUrl}
                                controls
                                className="w-full h-full object-contain bg-black rounded"
                              />
                            ) : (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={incomingPreviewUrl}
                                alt={dup.incomingName}
                                className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                              />
                            )
                          ) : (
                            <div className="text-center p-3">
                              <FileText className="w-8 h-8 text-amber-600 mx-auto mb-1" />
                              <span className="text-2xs font-mono text-amber-950 truncate block max-w-[200px]">
                                {dup.incomingName}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Metadata Footer */}
                        <div className="p-2.5 bg-amber-50/50 border-t border-amber-200 text-2xs font-mono space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[var(--dim)]">Size:</span>
                            <span className="font-bold text-[var(--ink)]">
                              {formatSize(dup.incomingSize)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-[var(--dim)]">Status:</span>
                            <span className="text-emerald-700 font-semibold">Ready to process</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })()}

                {/* 3 Resolution Option Buttons */}
                <div className="grid grid-cols-3 gap-2 pt-1 font-sans">
                  <button
                    type="button"
                    onClick={() => handleSetAction(dup.incomingName, 'replace')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      currentChoice === 'replace'
                        ? 'border-[var(--yellow)] bg-amber-50/50 ring-1 ring-[var(--yellow)] shadow-3xs'
                        : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <RefreshCw className={`w-3.5 h-3.5 ${currentChoice === 'replace' ? 'text-amber-800' : 'text-[var(--dim)]'}`} />
                      <span className="text-xs font-bold text-[var(--ink)]">Replace</span>
                    </div>
                    <span className="text-3xs text-[var(--fg-3)] mt-1 leading-tight">
                      Overwrites existing file, preserves URLs
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSetAction(dup.incomingName, 'keep_both')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      currentChoice === 'keep_both'
                        ? 'border-[var(--ink)] bg-slate-100 ring-1 ring-[var(--ink)] shadow-3xs'
                        : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Copy className={`w-3.5 h-3.5 ${currentChoice === 'keep_both' ? 'text-[var(--ink)]' : 'text-[var(--dim)]'}`} />
                      <span className="text-xs font-bold text-[var(--ink)]">Keep Both</span>
                    </div>
                    <span className="text-3xs text-[var(--fg-3)] mt-1 leading-tight">
                      Saves with renamed copy suffix
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSetAction(dup.incomingName, 'skip')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      currentChoice === 'skip'
                        ? 'border-rose-400 bg-rose-50 ring-1 ring-rose-400 shadow-3xs'
                        : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Ban className={`w-3.5 h-3.5 ${currentChoice === 'skip' ? 'text-rose-600' : 'text-[var(--dim)]'}`} />
                      <span className="text-xs font-bold text-rose-800">Skip</span>
                    </div>
                    <span className="text-3xs text-[var(--fg-3)] mt-1 leading-tight">
                      Do not upload this duplicate file
                    </span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[var(--line-2)] bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel Upload
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] shadow-sm transition-all cursor-pointer"
          >
            <span>Apply &amp; Continue Upload</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
