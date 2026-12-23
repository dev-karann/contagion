'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  MediaAssetItem,
  MediaFolderItem,
  updateAssetAltTextAction,
  deleteMediaAssetAction,
  renameMediaAssetAction,
  moveMediaAssetAction,
} from '@/app/(admin)/_actions/mediaActions'
import { purgeMediaAssetCacheAction } from '@/app/(admin)/_actions/mediaReplacementActions'
import { cleanTitleFromFilename } from '@/lib/mediaUtils'
import { downloadFileDirectly } from '@/app/(admin)/admin/_utils/downloadHelper'
import { Drawer } from '@/components/ui/Drawer'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { ConfirmDialog, ConfirmDialogConfig } from '@/components/ui/ConfirmDialog'
import { ReplaceAssetModal } from './ReplaceAssetModal'
import { PdfThumbnail } from '@/components/admin/PdfThumbnail'
import {
  X,
  Copy,
  Check,
  Download,
  FolderInput,
  Edit2,
  Trash2,
  AlertTriangle,
  FileText,
  ExternalLink,
  Maximize2,
  RefreshCw,
  Zap,
} from 'lucide-react'

interface AssetDetailSheetProps {
  asset: MediaAssetItem | null
  folders?: MediaFolderItem[]
  customDomain?: string | null
  publicEdgeUrl?: string | null
  onClose: () => void
  onAssetUpdated: (updated: MediaAssetItem) => void
  onAssetDeleted: (deletedId: number) => void
  onShowToast: (message: string) => void
  onOpenLightbox?: (asset: MediaAssetItem) => void
}

export const AssetDetailSheet: React.FC<AssetDetailSheetProps> = ({
  asset,
  folders = [],
  customDomain,
  publicEdgeUrl,
  onClose,
  onAssetUpdated,
  onAssetDeleted,
  onShowToast,
  onOpenLightbox,
}) => {
  const [mounted, setMounted] = useState(false)
  const [altText, setAltText] = useState(asset?.altText || '')
  const [filename, setFilename] = useState(asset?.filename || '')
  const [isEditingFilename, setIsEditingFilename] = useState(false)
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(asset?.folderId ?? null)

  const [isSavingAlt, setIsSavingAlt] = useState(false)
  const [isSavedAlt, setIsSavedAlt] = useState(false)
  const [isSavingFilename, setIsSavingFilename] = useState(false)
  const [isSavedFilename, setIsSavedFilename] = useState(false)
  const [isMovingFolder, setIsMovingFolder] = useState(false)
  const [isCopied, setIsCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isPurgingCache, setIsPurgingCache] = useState(false)
  const [previewNonce, setPreviewNonce] = useState(0)
  const [isReplaceModalOpen, setIsReplaceModalOpen] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogConfig | null>(null)

  // Ensure portal only mounts on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset preview cache-buster only when switching to a different asset ID
  useEffect(() => {
    setPreviewNonce(0)
  }, [asset?.id])

  // Sync state on asset change
  useEffect(() => {
    if (asset) {
      setAltText(asset.altText || '')
      setFilename(asset.filename || '')
      setSelectedFolderId(asset.folderId ?? null)
      setIsEditingFilename(false)
      setConfirmDialog(null)
      setIsSavedAlt(false)
    }
  }, [asset])

  if (!asset) return null

  const isVideoAsset = (mimeType: string, fname: string): boolean => {
    if (mimeType.startsWith('video/')) return true
    const ext = (fname.split('.').pop() || '').toLowerCase()
    return ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
  }

  const isPdf = asset.mimeType === 'application/pdf'
  const isVideo = isVideoAsset(asset.mimeType, asset.filename)

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const formatDate = (isoString: string): string => {
    try {
      const d = new Date(isoString)
      return d.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    } catch {
      return isoString
    }
  }

  const getFormatLabel = (mimeType: string, fname: string): string => {
    if (mimeType === 'application/pdf') return 'PDF'
    if (mimeType.startsWith('video/')) {
      if (mimeType.includes('mp4')) return 'MP4'
      if (mimeType.includes('webm')) return 'WEBM'
      if (mimeType.includes('quicktime')) return 'MOV'
      return 'VIDEO'
    }
    if (mimeType.includes('svg')) return 'SVG'
    if (mimeType.includes('webp')) return 'WEBP'
    if (mimeType.includes('png')) return 'PNG'
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'JPG'
    const ext = fname.split('.').pop()
    return ext ? ext.toUpperCase() : 'FILE'
  }

  const cleanPublicUrl = (asset.publicUrl || '').split('?')[0]

  const isLocal = Boolean(
    cleanPublicUrl &&
      (cleanPublicUrl.startsWith('/uploads/') ||
        cleanPublicUrl.startsWith('/images/') ||
        cleanPublicUrl.startsWith('/email-assets/') ||
        cleanPublicUrl.startsWith('/videos/') ||
        (cleanPublicUrl.startsWith('/') && !cleanPublicUrl.startsWith('//')))
  )

  const isCloudflareDomain = Boolean(
    cleanPublicUrl &&
      !cleanPublicUrl.startsWith('/') &&
      (cleanPublicUrl.includes('studioincubator.com') || cleanPublicUrl.includes('r2.dev'))
  )

  const cleanDomainUrl = (domain: string, key: string) => {
    let clean = domain.trim().replace(/\/$/, '')
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `https://${clean}`
    }
    return `${clean}/${key}`
  }

  const resolvedDeliveryUrl = isLocal
    ? cleanPublicUrl
    : customDomain && customDomain.trim()
      ? cleanDomainUrl(customDomain, asset.key)
      : cleanPublicUrl && cleanPublicUrl.startsWith('http')
        ? cleanPublicUrl
        : isCloudflareDomain
          ? `https://${cleanPublicUrl.replace(/^\/+/, '')}`
          : publicEdgeUrl && publicEdgeUrl.trim()
            ? cleanDomainUrl(publicEdgeUrl, asset.key)
            : `/${asset.key}`

  // Convert to full absolute URL (including origin for local uploads)
  const toFullUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (typeof window !== 'undefined') {
      const origin = window.location.origin
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
    }
    return url
  }

  const fullDeliveryUrl = toFullUrl(resolvedDeliveryUrl)

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullDeliveryUrl)
      setIsCopied(true)
      onShowToast('Full delivery URL copied to clipboard!')
      setTimeout(() => setIsCopied(false), 2200)
    } catch {
      onShowToast('Could not copy to clipboard')
    }
  }

  const handleDirectDownload = async () => {
    setIsDownloading(true)
    onShowToast(`Downloading "${asset.filename}"...`)
    await downloadFileDirectly(fullDeliveryUrl, asset.filename)
    setIsDownloading(false)
  }

  const handlePurgeCdnCache = async () => {
    if (isPurgingCache) return
    setIsPurgingCache(true)
    try {
      const res = await purgeMediaAssetCacheAction(asset.id)
      onShowToast(res.message)
      setPreviewNonce(Date.now())
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to purge CDN cache'
      onShowToast(msg)
    } finally {
      setIsPurgingCache(false)
    }
  }

  const handleSaveFilename = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!filename.trim()) {
      onShowToast('Filename cannot be empty')
      return
    }
    if (filename.trim() === asset.filename) return

    setIsSavingFilename(true)
    try {
      const res = await renameMediaAssetAction({
        assetId: asset.id,
        filename: filename.trim(),
      })
      if (res.success && res.asset) {
        onAssetUpdated(res.asset)
        setIsSavedFilename(true)
        onShowToast('Filename updated successfully!')
        setTimeout(() => setIsSavedFilename(false), 2000)
      } else {
        onShowToast(res.error || 'Failed to rename asset')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error renaming file'
      onShowToast(msg)
    } finally {
      setIsSavingFilename(false)
    }
  }

  const handleMoveFolder = async () => {
    if (selectedFolderId === asset.folderId) return
    setIsMovingFolder(true)
    try {
      const res = await moveMediaAssetAction({
        assetId: asset.id,
        targetFolderId: selectedFolderId,
      })
      if (res.success && res.asset) {
        onAssetUpdated(res.asset)
        const targetName = folders.find((f) => f.id === selectedFolderId)?.name || 'Unassigned'
        onShowToast(`Moved to folder "${targetName}"`)
      } else {
        onShowToast(res.error || 'Failed to move asset')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error moving asset'
      onShowToast(msg)
    } finally {
      setIsMovingFolder(false)
    }
  }

  const handleSaveAlt = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSavingAlt(true)
    try {
      const res = await updateAssetAltTextAction(asset.id, altText)
      if (res.success) {
        setIsSavedAlt(true)
        onAssetUpdated({ ...asset, altText: altText.trim() || null })
        onShowToast('Alt text updated successfully!')
        setTimeout(() => setIsSavedAlt(false), 2000)
      } else {
        onShowToast(res.error || 'Failed to update alt text')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error updating alt text'
      onShowToast(msg)
    } finally {
      setIsSavingAlt(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const res = await deleteMediaAssetAction(asset.id)
      if (res.success) {
        setConfirmDialog(null)
        onShowToast('Asset deleted permanently from library.')
        onAssetDeleted(asset.id)
        onClose()
      } else {
        onShowToast(res.error || 'Failed to delete asset')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting asset'
      onShowToast(msg)
    } finally {
      setIsDeleting(false)
    }
  }

  const handlePromptDelete = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Asset Permanently',
      description: (
        <span>
          Are you sure you want to permanently delete <strong className="text-[var(--ink)] font-semibold">&ldquo;{asset.filename}&rdquo;</strong>? This will remove the file from storage and delete all database references.
        </span>
      ),
      confirmLabel: 'Delete Asset',
      cancelLabel: 'Cancel',
      variant: 'danger',
      requireConfirmationText: 'CONFIRM',
      onConfirm: handleDelete,
    })
  }

  return (
    <>
      <Drawer
        isOpen={Boolean(asset)}
        onClose={onClose}
        title={asset.filename}
        size="md"
        footer={
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setIsReplaceModalOpen(true)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] transition-colors shadow-2xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[var(--ink)]" />
              <span>Replace File</span>
            </button>

            <button
              type="button"
              onClick={handleDirectDownload}
              disabled={isDownloading}
              title="Download file directly"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
            >
              <Download className={`w-3.5 h-3.5 text-[var(--ink)] ${isDownloading ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">Download</span>
            </button>

            <button
              type="button"
              onClick={handlePromptDelete}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-600" />
              <span>Delete</span>
            </button>
          </div>
        }
      >
        {/* Compact Preview Box */}
        <div className="relative h-52 w-full rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] overflow-hidden flex items-center justify-center group shadow-2xs">
          {isPdf ? (
            <div
              className="relative w-full h-full flex items-center justify-center cursor-pointer"
              onClick={() => onOpenLightbox && onOpenLightbox(asset)}
              title="Click to preview PDF in gallery"
            >
              <PdfThumbnail
                url={fullDeliveryUrl}
                filename={asset.filename}
              />
            </div>
          ) : isVideo ? (
            <video
              src={resolvedDeliveryUrl}
              controls
              playsInline
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={
                previewNonce > 0
                  ? `${resolvedDeliveryUrl}?v=${previewNonce}`
                  : asset.fileHash
                    ? `${resolvedDeliveryUrl}?v=${asset.fileHash.slice(0, 8)}`
                    : resolvedDeliveryUrl
              }
              alt={asset.altText || asset.filename}
              onClick={() => onOpenLightbox && onOpenLightbox(asset)}
              title="Click to enlarge image"
              className="w-full h-full object-contain p-2 cursor-zoom-in hover:scale-[1.02] transition-transform"
            />
          )}

          {/* Action Icons (Enlarge & Open in New Tab) */}
          <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
            {onOpenLightbox && (
              <button
                type="button"
                onClick={() => onOpenLightbox(asset)}
                title={isVideo ? 'Play video in gallery (Lightbox)' : isPdf ? 'Preview PDF in gallery (Lightbox)' : 'Enlarge image in gallery (Lightbox)'}
                className="p-1.5 rounded-lg bg-black/60 hover:bg-black text-white backdrop-blur-xs transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
            <a
              href={resolvedDeliveryUrl}
              target="_blank"
              rel="noreferrer"
              title="Open original URL in new tab"
              className="p-1.5 rounded-lg bg-black/60 hover:bg-black text-white backdrop-blur-xs transition-colors opacity-80 hover:opacity-100 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Format Badge */}
          <span className="absolute bottom-2 left-2 font-mono text-3xs font-bold px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs">
            {getFormatLabel(asset.mimeType, asset.filename)}
          </span>
        </div>

        {/* Minimalistic Inline Metadata Strip (Clean 2-Column Key-Value, No Collisions) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 py-2.5 border-y border-[var(--line-2)] text-xs font-sans">
          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">Size</span>
            <span className="font-mono font-semibold text-xs text-[var(--ink)]">
              {formatSize(asset.filesize)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">Format</span>
            <span className="font-mono font-semibold text-xs text-[var(--ink)]">
              {getFormatLabel(asset.mimeType, asset.filename)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">Dimensions</span>
            <span className="font-mono font-semibold text-xs text-[var(--ink)]">
              {asset.width && asset.height ? `${asset.width} × ${asset.height}` : '—'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">Added</span>
            <span className="font-mono font-semibold text-xs text-[var(--ink)]">
              {formatDate(asset.createdAt)}
            </span>
          </div>

          {asset.fileHash && (
            <div className="flex items-center justify-between col-span-2 pt-1 border-t border-dashed border-[var(--line-2)]">
              <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)]">Content Hash (SHA-256)</span>
              <span className="font-mono text-3xs text-[var(--fg-2)] truncate max-w-[210px]" title={asset.fileHash}>
                {asset.fileHash.slice(0, 16)}…
              </span>
            </div>
          )}
        </div>

        {/* Public Delivery URL (Clean Input Row, No Card) */}
        <div className="space-y-1.5 pt-1 font-sans">
          <div className="flex items-center justify-between gap-2 text-2xs font-mono uppercase tracking-wider">
            <span className="text-[var(--fg-3)] font-semibold">Public Delivery URL</span>
            <div className="flex items-center gap-1.5">
              {!isLocal && (
                <button
                  type="button"
                  onClick={handlePurgeCdnCache}
                  disabled={isPurgingCache}
                  title="Purge Cloudflare CDN edge cache for this asset"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-2xs font-mono font-semibold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-[var(--yellow)] hover:border-[var(--yellow)] transition-colors cursor-pointer disabled:opacity-50 normal-case"
                >
                  <Zap className={`w-3 h-3 ${isPurgingCache ? 'animate-pulse' : ''}`} />
                  <span>{isPurgingCache ? 'Purging...' : 'Purge CDN'}</span>
                </button>
              )}
              <span className="text-2xs font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-semibold">
                {isLocal ? 'Local Storage' : customDomain ? 'Custom CDN' : 'Edge Dev URL'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="text"
              readOnly
              value={fullDeliveryUrl}
              className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-slate-50 font-mono text-xs text-[var(--ink)] select-all focus:outline-none"
            />

            <button
              type="button"
              onClick={handleCopyUrl}
              title="Copy direct CDN link"
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 transition-all shadow-2xs shrink-0 cursor-pointer ${
                isCopied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff952]'
              }`}
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDirectDownload}
              disabled={isDownloading}
              title="Download file directly"
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs shrink-0 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Download className={`w-3.5 h-3.5 ${isDownloading ? 'animate-bounce' : ''}`} />
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        </div>

        {/* Filename (Direct Input with Save) */}
        <form onSubmit={handleSaveFilename} className="space-y-1.5 pt-1 font-sans">
          <div className="flex items-center justify-between">
            <label
              htmlFor="asset-filename-input"
              className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold"
            >
              Filename
            </label>
            {filename.trim() !== asset.filename && (
              <button
                type="button"
                onClick={() => setFilename(asset.filename)}
                className="text-3xs font-mono text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex gap-2">
            <input
              id="asset-filename-input"
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="e.g. image-name.jpg"
              required
              className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] transition-colors focus:border-[var(--yellow)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSavingFilename || !filename.trim() || filename.trim() === asset.filename}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-[var(--yellow)] hover:border-[var(--yellow)] transition-all disabled:opacity-40 cursor-pointer shrink-0"
            >
              {isSavingFilename ? 'Saving...' : isSavedFilename ? 'Saved ✓' : 'Save'}
            </button>
          </div>
        </form>

        {/* Folder Location & Move (Inline Selector, No Card) */}
        {folders.length > 0 && (
          <div className="space-y-1.5 pt-1 font-sans">
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Folder Location
            </label>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <CustomSelect
                  value={selectedFolderId ?? ''}
                  onChange={(val) =>
                    setSelectedFolderId(val ? Number(val) : null)
                  }
                  options={[
                    { value: '', label: 'Others / Unassigned (Root)' },
                    ...folders.filter((f) => f.slug !== 'others' && f.id !== 0).map((f) => ({
                      value: f.id,
                      label: `${f.name} (${f.path})`,
                    })),
                  ]}
                  sizeVariant="sm"
                />
              </div>
              <button
                type="button"
                onClick={handleMoveFolder}
                disabled={isMovingFolder || selectedFolderId === asset.folderId}
                className="px-3 py-1.5 rounded-lg bg-white border border-[var(--line-2)] hover:bg-[var(--yellow)] hover:border-[var(--yellow)] text-xs font-semibold text-[var(--ink)] transition-colors flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
              >
                <FolderInput className="w-3.5 h-3.5" />
                <span>{isMovingFolder ? 'Moving...' : 'Move'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Alt Text (Inline Form, No Card) */}
        <form onSubmit={handleSaveAlt} className="space-y-1.5 pt-1 font-sans">
          <div className="flex items-center justify-between">
            <label
              htmlFor="alt-text-input"
              className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold"
            >
              Alt Text (Accessibility & SEO)
            </label>
            {!altText.trim() && (
              <span className="text-3xs font-mono text-[var(--dim)] truncate max-w-[220px]" title={cleanTitleFromFilename(asset.filename)}>
                Fallback: &ldquo;{cleanTitleFromFilename(asset.filename)}&rdquo;
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <input
              id="alt-text-input"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder={`Default: ${cleanTitleFromFilename(asset.filename)}`}
              className="flex-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] transition-colors focus:border-[var(--yellow)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSavingAlt}
              className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-[var(--yellow)] hover:border-[var(--yellow)] transition-all disabled:opacity-50 cursor-pointer shrink-0"
            >
              {isSavingAlt ? 'Saving...' : isSavedAlt ? 'Saved ✓' : 'Save'}
            </button>
          </div>
        </form>

        {/* Storage Key (Minimalist 1-Line Monospace Row) */}
        <div className="pt-2.5 border-t border-[var(--line-2)] flex items-center justify-between gap-3 text-2xs font-mono">
          <span className="text-[var(--dim)] uppercase tracking-wider shrink-0 font-medium">Object Key</span>
          <code className="text-[var(--fg-2)] text-2xs truncate max-w-[240px] text-right font-mono" title={asset.key}>
            {asset.key}
          </code>
        </div>
      </Drawer>

      {/* In-Place Asset Replacement Modal */}
      <ReplaceAssetModal
        isOpen={isReplaceModalOpen}
        asset={asset}
        onClose={() => setIsReplaceModalOpen(false)}
        onSuccess={(updated) => {
          setPreviewNonce(Date.now())
          onAssetUpdated(updated)
        }}
        onShowToast={onShowToast}
      />

      {/* Modernized Permanent Delete Confirmation Dialog (Typing CONFIRM) */}
      <ConfirmDialog dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />
    </>
  )
}
