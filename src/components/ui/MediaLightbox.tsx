'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { MediaAssetItem, MediaFolderItem } from '@/app/(admin)/_actions/mediaActions'
import { downloadFileDirectly } from '@/app/(admin)/admin/_utils/downloadHelper'
import { VideoPlayer } from '@/components/ui/video/VideoPlayer'
import { lockScroll, unlockScroll } from '@/lib/scrollLock'
import { PdfThumbnail } from '@/components/admin/PdfThumbnail'
import {
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Copy,
  ExternalLink,
  Check,
  Play,
  Folder,
  ChevronDown,
} from 'lucide-react'

export interface MediaLightboxProps {
  isOpen: boolean
  assets: MediaAssetItem[]
  allAssets?: MediaAssetItem[]
  folders?: MediaFolderItem[]
  currentFolderSlug?: string | null
  activeAssetId: number | null
  onClose: () => void
  onSelectAsset?: (asset: MediaAssetItem) => void
  onFolderChange?: (folderSlug: string) => void
  customDomain?: string | null
  publicEdgeUrl?: string | null
  onShowToast?: (message: string) => void
}

export const MediaLightbox: React.FC<MediaLightboxProps> = ({
  isOpen,
  assets,
  allAssets,
  folders,
  currentFolderSlug,
  activeAssetId,
  onClose,
  onSelectAsset,
  onFolderChange,
  customDomain,
  publicEdgeUrl,
  onShowToast,
}) => {
  const [mounted, setMounted] = useState(false)
  const [zoom, setZoom] = useState<number>(1)
  const [copied, setCopied] = useState(false)
  const [selectedFolderSlug, setSelectedFolderSlug] = useState<string>(currentFolderSlug || 'all')

  useEffect(() => {
    setSelectedFolderSlug(currentFolderSlug || 'all')
  }, [currentFolderSlug, isOpen])

  const isVideoAsset = (mimeType: string, filename: string): boolean => {
    if (mimeType.startsWith('video/')) return true
    const ext = (filename.split('.').pop() || '').toLowerCase()
    return ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
  }

  const isPdfAsset = (mimeType: string, filename: string): boolean => {
    if (mimeType === 'application/pdf') return true
    const ext = (filename.split('.').pop() || '').toLowerCase()
    return ext === 'pdf'
  }

  // Base pool of assets: use allAssets if provided, otherwise assets
  const sourcePool = allAssets && allAssets.length > 0 ? allAssets : assets

  const scopedAssets = React.useMemo(() => {
    if (selectedFolderSlug === 'all') {
      return sourcePool
    }
    if (selectedFolderSlug === 'others' || selectedFolderSlug === 'unassigned') {
      return sourcePool.filter((a) => !a.folderId)
    }
    const matched = folders?.find((f) => f.slug === selectedFolderSlug)
    if (matched) {
      return sourcePool.filter((a) => a.folderId === matched.id)
    }
    return sourcePool
  }, [sourcePool, selectedFolderSlug, folders])

  // Include images, playable videos, and PDF documents
  const previewableAssets = React.useMemo(() => {
    return scopedAssets.filter(
      (a) =>
        a.mimeType.startsWith('image/') ||
        a.mimeType.includes('svg') ||
        isVideoAsset(a.mimeType, a.filename) ||
        isPdfAsset(a.mimeType, a.filename)
    )
  }, [scopedAssets])

  // Source pool of all previewable assets across all folders (for accurate counts in dropdown)
  const previewableSource = React.useMemo(() => {
    return sourcePool.filter(
      (a) =>
        a.mimeType.startsWith('image/') ||
        a.mimeType.includes('svg') ||
        isVideoAsset(a.mimeType, a.filename) ||
        isPdfAsset(a.mimeType, a.filename)
    )
  }, [sourcePool])

  const activeIndex = previewableAssets.findIndex((a) => a.id === activeAssetId)
  const currentIndex = activeIndex >= 0 ? activeIndex : 0
  const currentAsset = previewableAssets[currentIndex] || previewableAssets[0] || null
  const isCurrentVideo = currentAsset ? isVideoAsset(currentAsset.mimeType, currentAsset.filename) : false
  const isCurrentPdf = currentAsset ? isPdfAsset(currentAsset.mimeType, currentAsset.filename) : false

  const handleFolderDropdownChange = (newSlug: string) => {
    setSelectedFolderSlug(newSlug)
    let nextList = sourcePool
    if (newSlug !== 'all') {
      if (newSlug === 'others' || newSlug === 'unassigned') {
        nextList = sourcePool.filter((a) => !a.folderId)
      } else {
        const matched = folders?.find((f) => f.slug === newSlug)
        if (matched) nextList = sourcePool.filter((a) => a.folderId === matched.id)
      }
    }
    const nextPreviewable = nextList.filter(
      (a) =>
        a.mimeType.startsWith('image/') ||
        a.mimeType.includes('svg') ||
        isVideoAsset(a.mimeType, a.filename) ||
        isPdfAsset(a.mimeType, a.filename)
    )
    if (nextPreviewable.length > 0 && onSelectAsset) {
      onSelectAsset(nextPreviewable[0])
    }
    if (onFolderChange) {
      onFolderChange(newSlug)
    }
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  // Reset zoom whenever asset switches
  useEffect(() => {
    setZoom(1)
  }, [activeAssetId])

  const cleanDomainUrl = (domain: string, key: string) => {
    let clean = domain.trim().replace(/\/$/, '')
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `https://${clean}`
    }
    return `${clean}/${key.replace(/^\/+/, '')}`
  }

  // Resolve public/CDN link
  const resolveUrl = useCallback(
    (asset: MediaAssetItem): string => {
      const rawUrl = asset.publicUrl || `/${asset.key}`
      const cleanUrl = rawUrl.split('?')[0]

      // 1. Local path starting with /images/ or /uploads/ or /videos/ or /
      if (cleanUrl && cleanUrl.startsWith('/')) {
        return cleanUrl
      }
      // 2. Full absolute URL (http or https)
      if (cleanUrl && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://'))) {
        return cleanUrl
      }
      // 3. Domain without protocol in publicUrl
      if (
        cleanUrl &&
        (cleanUrl.includes('studioincubator.com') || cleanUrl.includes('r2.dev'))
      ) {
        return `https://${cleanUrl.replace(/^\/+/, '')}`
      }
      // 4. Custom domain for R2 keys
      if (customDomain && customDomain.trim()) {
        return cleanDomainUrl(customDomain, asset.key)
      }
      // 5. Public Edge / Dev URL for R2 keys
      if (publicEdgeUrl && publicEdgeUrl.trim()) {
        return cleanDomainUrl(publicEdgeUrl, asset.key)
      }
      return cleanUrl || `/${asset.key}`
    },
    [customDomain, publicEdgeUrl]
  )

  const handleNext = useCallback(() => {
    if (previewableAssets.length <= 1) return
    const nextIdx = (currentIndex + 1) % previewableAssets.length
    const nextAsset = previewableAssets[nextIdx]
    if (nextAsset && onSelectAsset) {
      onSelectAsset(nextAsset)
    }
  }, [currentIndex, previewableAssets, onSelectAsset])

  const handlePrev = useCallback(() => {
    if (previewableAssets.length <= 1) return
    const prevIdx = (currentIndex - 1 + previewableAssets.length) % previewableAssets.length
    const prevAsset = previewableAssets[prevIdx]
    if (prevAsset && onSelectAsset) {
      onSelectAsset(prevAsset)
    }
  }, [currentIndex, previewableAssets, onSelectAsset])

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))
      } else if (e.key === '-') {
        setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))
      }
    }

    // Lock body scrolling
    lockScroll()

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      unlockScroll()
    }
  }, [isOpen, onClose, handleNext, handlePrev])

  if (!mounted || !isOpen) return null

  if (!currentAsset) {
    return createPortal(
      <div
        className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 backdrop-blur-md font-sans text-white select-none animate-in fade-in duration-200"
        style={{ margin: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label="Image Gallery Lightbox"
      >
        {/* Top Controls Bar */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-3 bg-black/60 border-b border-white/10 z-20 backdrop-blur-md gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)] shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-white/80">Gallery Viewer</span>
          </div>

          {/* Center: Folder Selection at Top Bar */}
          {folders && folders.length > 0 && (
            <div className="relative shrink-0 mx-1 sm:mx-2">
              <select
                value={selectedFolderSlug}
                onChange={(e) => handleFolderDropdownChange(e.target.value)}
                className="appearance-none pl-7 pr-8 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono font-medium text-white focus:outline-none focus:border-[var(--yellow)] cursor-pointer transition-colors shadow-2xs"
                title="Filter gallery by folder"
              >
                <option value="all" className="bg-slate-900 text-white font-mono">
                  All Folders ({previewableSource.length})
                </option>
                {folders.map((f) => {
                  const count = previewableSource.filter((a) => a.folderId === f.id).length
                  return (
                    <option key={f.id} value={f.slug} className="bg-slate-900 text-white font-mono">
                      {f.name} ({count})
                    </option>
                  )
                })}
                <option value="others" className="bg-slate-900 text-white font-mono">
                  Others / Unassigned ({previewableSource.filter((a) => !a.folderId).length})
                </option>
              </select>
              <Folder className="w-3.5 h-3.5 text-[var(--yellow)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <ChevronDown className="w-3.5 h-3.5 text-white/60 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              title="Close viewer (Esc)"
              className="p-2 rounded-lg bg-white/15 hover:bg-white/30 text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Empty State */}
        <main className="relative flex-1 min-h-0 flex flex-col items-center justify-center p-8 text-center">
          <Folder className="w-12 h-12 text-white/30 mb-3" />
          <h4 className="text-sm font-semibold text-white/80">No media or documents in this folder</h4>
          <p className="text-xs text-white/50 mt-1 max-w-xs">
            Select another folder from the dropdown above to view its media.
          </p>
        </main>
      </div>,
      document.body
    )
  }

  const resolvedUrl = resolveUrl(currentAsset)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(resolvedUrl)
      setCopied(true)
      if (onShowToast) onShowToast('Image URL copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      if (onShowToast) onShowToast('Could not copy link.')
    }
  }

  const handleDownload = async () => {
    if (onShowToast) onShowToast(`Downloading "${currentAsset.filename}"...`)
    await downloadFileDirectly(resolvedUrl, currentAsset.filename)
  }

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const lightboxContent = (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 backdrop-blur-md font-sans text-white select-none animate-in fade-in duration-200"
      style={{ margin: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Media Gallery Lightbox"
    >
      {/* Top Controls Bar */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 bg-black/60 border-b border-white/10 z-20 backdrop-blur-md gap-3">
        {/* Left: Active Asset Meta */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_var(--yellow)] shrink-0" />
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold truncate max-w-[200px] sm:max-w-xs md:max-w-md text-white">
              {currentAsset.filename}
            </h3>
            <div className="flex items-center gap-2 font-mono text-2xs text-white/60">
              <span>{formatSize(currentAsset.filesize)}</span>
              {currentAsset.width && currentAsset.height && (
                <>
                  <span>·</span>
                  <span>
                    {currentAsset.width} × {currentAsset.height} px
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: Folder Selection at Top Bar */}
        {folders && folders.length > 0 && (
          <div className="relative shrink-0 mx-1 sm:mx-2">
            <select
              value={selectedFolderSlug}
              onChange={(e) => handleFolderDropdownChange(e.target.value)}
              className="appearance-none pl-7 pr-8 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono font-medium text-white focus:outline-none focus:border-[var(--yellow)] cursor-pointer transition-colors shadow-2xs"
              title="Filter gallery by folder"
            >
              <option value="all" className="bg-slate-900 text-white font-mono">
                All Folders ({previewableSource.length})
              </option>
              {folders.map((f) => {
                const count = previewableSource.filter((a) => a.folderId === f.id).length
                return (
                  <option key={f.id} value={f.slug} className="bg-slate-900 text-white font-mono">
                    {f.name} ({count})
                  </option>
                )
              })}
              <option value="others" className="bg-slate-900 text-white font-mono">
                Others / Unassigned ({previewableSource.filter((a) => !a.folderId).length})
              </option>
            </select>
            <Folder className="w-3.5 h-3.5 text-[var(--yellow)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <ChevronDown className="w-3.5 h-3.5 text-white/60 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        )}

        {/* Right: Counter & Action Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="hidden sm:inline-block font-mono text-2xs px-2.5 py-1 rounded-full bg-white/10 text-white/80 mr-1 border border-white/10">
            {currentIndex + 1} of {previewableAssets.length}
          </span>

          {/* Zoom In / Out / Reset (for images) */}
          {!isCurrentVideo && !isCurrentPdf && (
            <div className="flex items-center bg-white/10 rounded-lg p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
                disabled={zoom <= 0.75}
                title="Zoom out (-)"
                className="p-1.5 rounded hover:bg-white/10 text-white/80 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                title="Reset zoom (100%)"
                className="px-2 py-1 font-mono text-2xs text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
                disabled={zoom >= 2.5}
                title="Zoom in (+)"
                className="p-1.5 rounded hover:bg-white/10 text-white/80 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Copy Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            title="Copy direct delivery URL"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[var(--yellow)]" /> : <Copy className="w-4 h-4" />}
          </button>

          {/* Direct Download */}
          <button
            type="button"
            onClick={handleDownload}
            title="Download file directly"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>

          {/* Open Original */}
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noreferrer"
            title="Open original in new tab"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 hover:text-white transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            title="Close viewer (Esc)"
            className="p-2 rounded-lg bg-white/15 hover:bg-white/30 text-white transition-colors cursor-pointer ml-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Preview Stage with Navigation Arrows */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        {/* Previous Button */}
        {previewableAssets.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            title="Previous (← Left Arrow)"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/60 hover:bg-[var(--yellow)] hover:text-[var(--ink)] text-white backdrop-blur-sm border border-white/15 shadow-xl transition-all cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Video Player, PDF Viewer or Scalable Image Canvas */}
        {isCurrentVideo ? (
          <div className="relative max-w-[92vw] max-h-[76vh] w-full flex items-center justify-center overflow-hidden rounded-2xl shadow-2xl bg-black">
            <VideoPlayer
              videoUrl={resolvedUrl}
              autoPlay={true}
              className="w-full max-h-[76vh] rounded-2xl"
              ariaLabel={currentAsset.filename}
            />
          </div>
        ) : isCurrentPdf ? (
          <div className="relative w-full max-w-5xl h-[78vh] flex flex-col items-center justify-center rounded-2xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl">
            <iframe
              src={`${resolvedUrl}#toolbar=1&navpanes=0`}
              title={currentAsset.filename}
              className="w-full h-full rounded-2xl bg-white"
            >
              <div className="p-6 text-center text-white">
                <p className="mb-3 text-sm">PDF preview is not supported directly in this frame.</p>
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-bold text-xs"
                >
                  <span>Open PDF in new tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </iframe>
          </div>
        ) : (
          <div
            className="relative max-w-full max-h-full flex items-center justify-center transition-transform duration-200"
            style={{ transform: `scale(${zoom})` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedUrl}
              alt={currentAsset.altText || currentAsset.filename}
              className="max-h-[72vh] sm:max-h-[76vh] max-w-[92vw] object-contain rounded-lg shadow-2xl cursor-zoom-in"
              onClick={() => setZoom((z) => (z === 1 ? 1.5 : 1))}
              onError={(e) => {
                const target = e.currentTarget
                // If customDomain URL failed, fallback to publicEdgeUrl or publicUrl
                if (publicEdgeUrl && !target.src.includes('r2.dev')) {
                  target.src = `${publicEdgeUrl.replace(/\/$/, '')}/${currentAsset.key}`
                } else if (currentAsset.publicUrl && target.src !== currentAsset.publicUrl) {
                  target.src = currentAsset.publicUrl
                }
              }}
            />
          </div>
        )}

        {/* Next Button */}
        {previewableAssets.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            title="Next (→ Right Arrow)"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/60 hover:bg-[var(--yellow)] hover:text-[var(--ink)] text-white backdrop-blur-sm border border-white/15 shadow-xl transition-all cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </main>

      {/* Bottom Filmstrip Carousel */}
      {previewableAssets.length > 1 && (
        <footer className="py-2.5 px-4 bg-black/60 border-t border-white/10 z-20 backdrop-blur-xs flex items-center justify-center overflow-x-auto">
          <div className="flex items-center gap-2 max-w-full overflow-x-auto py-1 px-2">
            {previewableAssets.map((asset, idx) => {
              const isSelected = asset.id === currentAsset.id
              const isVid = isVideoAsset(asset.mimeType, asset.filename)
              const isPdf = isPdfAsset(asset.mimeType, asset.filename)
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelectAsset && onSelectAsset(asset)}
                  title={`${idx + 1}. ${asset.filename}`}
                  className={`relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-2 border-[var(--yellow)] ring-2 ring-[var(--yellow)]/50 scale-105'
                      : 'border border-white/20 opacity-60 hover:opacity-100 hover:border-white/60'
                  }`}
                >
                  {isVid ? (
                    <div className="w-full h-full bg-slate-900 flex items-center justify-center text-white">
                      <Play className="w-4 h-4 fill-current text-[var(--yellow)]" />
                    </div>
                  ) : isPdf ? (
                    <PdfThumbnail
                      url={resolveUrl(asset)}
                      filename={asset.filename}
                      compact
                      showBadge={false}
                      className="w-full h-full"
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveUrl(asset)}
                      alt={asset.filename}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget
                        if (publicEdgeUrl && !target.src.includes('r2.dev')) {
                          target.src = `${publicEdgeUrl.replace(/\/$/, '')}/${asset.key}`
                        } else if (asset.publicUrl && target.src !== asset.publicUrl) {
                          target.src = asset.publicUrl
                        }
                      }}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </footer>
      )}
    </div>
  )

  return createPortal(lightboxContent, document.body)
}
export default MediaLightbox
