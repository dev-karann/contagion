'use client'

import React, { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import {
  X,
  UploadCloud,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  FileText,
  ExternalLink,
  Layers,
  Sparkles,
  ArrowRight,
  Info,
} from 'lucide-react'
import { type MediaAssetItem } from '@/app/(admin)/_actions/mediaActions'
import {
  getAssetUsageReferencesAction,
  type AssetReferenceItem,
} from '@/app/(admin)/_actions/mediaReplacementActions'
import { uploadMediaAssetClient } from '@/lib/mediaUploadClient'

interface ReplaceAssetModalProps {
  isOpen: boolean
  asset: MediaAssetItem | null
  onClose: () => void
  onSuccess: (updatedAsset: MediaAssetItem) => void
  onShowToast: (message: string) => void
}

export function ReplaceAssetModal({
  isOpen,
  asset,
  onClose,
  onSuccess,
  onShowToast,
}: ReplaceAssetModalProps) {
  const [mounted, setMounted] = useState(false)
  const [replacementFile, setReplacementFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [newDimensions, setNewDimensions] = useState<{ width: number; height: number } | null>(null)
  const [isReplacing, setIsReplacing] = useState(false)
  const [isLoadingReferences, setIsLoadingReferences] = useState(false)
  const [references, setReferences] = useState<AssetReferenceItem[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Clean up object URL
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // Fetch references when modal opens
  useEffect(() => {
    if (isOpen && asset) {
      setReplacementFile(null)
      setPreviewUrl(null)
      setNewDimensions(null)
      setIsLoadingReferences(true)

      getAssetUsageReferencesAction(asset.id)
        .then((res) => {
          if (res.success) {
            setReferences(res.references)
          }
        })
        .finally(() => {
          setIsLoadingReferences(false)
        })
    }
  }, [isOpen, asset])

  if (!isOpen || !asset || !mounted) return null

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const isCurrentVideo = asset.mimeType.startsWith('video/')
  const isCurrentPdf = asset.mimeType === 'application/pdf'

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (previewUrl) URL.revokeObjectURL(previewUrl)

    setReplacementFile(file)
    const isImage = file.type.startsWith('image/')
    const isVideo = file.type.startsWith('video/')

    if (isImage || isVideo) {
      const url = URL.createObjectURL(file)
      setPreviewUrl(url)

      if (isImage && !file.type.includes('svg')) {
        const img = new Image()
        img.onload = () => {
          setNewDimensions({ width: img.naturalWidth, height: img.naturalHeight })
        }
        img.src = url
      } else {
        setNewDimensions(null)
      }
    } else {
      setPreviewUrl(null)
      setNewDimensions(null)
    }
  }

  const handleConfirmReplace = async () => {
    if (!replacementFile || isReplacing) return

    setIsReplacing(true)
    try {
      const formData = new FormData()
      formData.append('assetId', String(asset.id))
      formData.append('file', replacementFile)

      const res = await uploadMediaAssetClient(formData)

      if (res.success && res.asset) {
        onShowToast(`"${asset.filename}" replaced successfully in-place!`)
        onSuccess(res.asset)
        onClose()
      } else {
        onShowToast(res.error || 'Failed to replace media asset')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error replacing file'
      onShowToast(msg)
    } finally {
      setIsReplacing(false)
    }
  }

  // Calculate size change percentage
  let sizeDiffBadge: React.ReactNode = null
  if (replacementFile) {
    const diff = replacementFile.size - asset.filesize
    const pct = Math.round((diff / asset.filesize) * 100)
    if (pct < 0) {
      sizeDiffBadge = (
        <span className="text-3xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          {pct}% smaller
        </span>
      )
    } else if (pct > 0) {
      sizeDiffBadge = (
        <span className="text-3xs font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
          +{pct}% larger
        </span>
      )
    } else {
      sizeDiffBadge = (
        <span className="text-3xs font-mono text-[var(--fg-3)] bg-slate-100 px-2 py-0.5 rounded-full">
          Same size
        </span>
      )
    }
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
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-3xs">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">In-Place Asset Replacement</h3>
              <p className="text-xs text-[var(--dim)] truncate max-w-md">
                Overwrites <strong>&ldquo;{asset.filename}&rdquo;</strong> without breaking live URLs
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

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Impact References Banner */}
          {isLoadingReferences ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[var(--dim)] flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Checking site-wide usage references across blog posts and settings...</span>
            </div>
          ) : references.length > 0 ? (
            <div className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Asset is currently referenced in {references.length} place{references.length > 1 ? 's' : ''}:
                </span>
              </div>
              <ul className="text-xs text-amber-900 space-y-1 pl-6 list-disc">
                {references.map((ref) => (
                  <li key={ref.id} className="leading-relaxed">
                    <strong className="font-semibold">{ref.title}</strong>{' '}
                    <span className="text-amber-700">({ref.field})</span>
                    {ref.detail && (
                      <code className="ml-1.5 text-2xs font-mono bg-amber-100 px-1 py-0.5 rounded text-amber-800">
                        {ref.detail}
                      </code>
                    )}
                  </li>
                ))}
              </ul>
              <p className="text-2xs text-amber-800 pt-1 leading-relaxed border-t border-amber-200/60">
                ✓ All referenced pages will automatically show your newly uploaded file. The public URL and database ID will remain unchanged.
              </p>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>No direct blog or page references found. Safe to replace in-place.</span>
            </div>
          )}

          {/* Before & After Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Current Asset Card */}
            <div className="p-4 rounded-xl border border-[var(--line-2)] bg-slate-50/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold">
                  Current Asset
                </span>
                <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                  {asset.mimeType.split('/').pop()?.toUpperCase()}
                </span>
              </div>

              <div className="h-36 rounded-lg bg-white border border-[var(--line-2)] flex items-center justify-center overflow-hidden">
                {isCurrentPdf ? (
                  <div className="text-center p-3">
                    <FileText className="w-8 h-8 text-red-500 mx-auto mb-1" />
                    <span className="text-2xs font-mono text-red-700 block">PDF Document</span>
                  </div>
                ) : isCurrentVideo ? (
                  <video src={asset.publicUrl} className="w-full h-full object-contain bg-black" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.fileHash ? `${asset.publicUrl}?v=${asset.fileHash.slice(0, 8)}` : asset.publicUrl}
                    alt={asset.filename}
                    className="w-full h-full object-contain p-1"
                  />
                )}
              </div>

              <div className="space-y-1 text-xs">
                <div className="font-mono text-2xs text-[var(--ink)] truncate font-semibold">
                  {asset.filename}
                </div>
                <div className="flex items-center justify-between text-2xs text-[var(--dim)] font-mono">
                  <span>Size: {formatSize(asset.filesize)}</span>
                  <span>{asset.width && asset.height ? `${asset.width}×${asset.height}` : '—'}</span>
                </div>
              </div>
            </div>

            {/* New Replacement Asset Card */}
            <div className="p-4 rounded-xl border-2 border-dashed border-[var(--line-2)] bg-white space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-2xs font-mono uppercase tracking-wider text-[var(--ink)] font-bold">
                  New Replacement File
                </span>
                {sizeDiffBadge}
              </div>

              {replacementFile ? (
                <div className="h-36 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)] flex items-center justify-center overflow-hidden relative group">
                  {previewUrl && replacementFile.type.startsWith('video/') ? (
                    <video src={previewUrl} controls className="w-full h-full object-contain bg-black" />
                  ) : previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Replacement preview"
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <div className="text-center p-3">
                      <FileText className="w-8 h-8 text-blue-500 mx-auto mb-1" />
                      <span className="text-2xs font-mono text-slate-700 block">{replacementFile.name}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setReplacementFile(null)
                      if (previewUrl) URL.revokeObjectURL(previewUrl)
                      setPreviewUrl(null)
                      setNewDimensions(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                    className="absolute top-2 right-2 p-1 rounded-md bg-black/60 hover:bg-black text-white text-xs cursor-pointer"
                    title="Choose different file"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="h-36 rounded-lg bg-slate-50 border border-dashed border-slate-300 hover:border-[var(--yellow)] hover:bg-amber-50/30 transition-all flex flex-col items-center justify-center text-center p-4 cursor-pointer"
                >
                  <UploadCloud className="w-7 h-7 text-[var(--dim)] mb-1.5" />
                  <span className="text-xs font-bold text-[var(--ink)]">Click to choose replacement file</span>
                  <span className="text-2xs text-[var(--dim)] mt-0.5">Supports PNG, JPG, WebP, SVG, PDF, MP4</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/*,video/*,application/pdf"
                onChange={handleFileChange}
              />

              {replacementFile ? (
                <div className="space-y-1 text-xs">
                  <div className="font-mono text-2xs text-[var(--ink)] truncate font-semibold">
                    {replacementFile.name}
                  </div>
                  <div className="flex items-center justify-between text-2xs text-[var(--dim)] font-mono">
                    <span>Size: {formatSize(replacementFile.size)}</span>
                    <span>
                      {newDimensions ? `${newDimensions.width}×${newDimensions.height}` : '—'}
                    </span>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-1.5 rounded-lg border border-[var(--line-2)] hover:border-[var(--ink)] text-2xs font-semibold text-[var(--ink)] transition-colors cursor-pointer"
                >
                  Browse Files...
                </button>
              )}
            </div>
          </div>

          {/* Cache Notice */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] text-2xs text-[var(--fg-2)] leading-relaxed">
            <Info className="w-3.5 h-3.5 text-[var(--ink)] shrink-0 mt-0.5" />
            <span>
              <strong>In-Place Asset Replacement:</strong> The asset is replaced directly in local disk and cloud storage, keeping canonical clean URLs and immediate live rendering across all public and admin pages.
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-[var(--line-2)] bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            disabled={isReplacing}
            className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirmReplace}
            disabled={!replacementFile || isReplacing}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReplacing ? 'animate-spin' : ''}`} />
            <span>{isReplacing ? 'Replacing File...' : 'Confirm & Overwrite Asset'}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
