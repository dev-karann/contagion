'use client'

import React, { useState, useEffect } from 'react'
import { MediaAssetItem } from '@/app/(admin)/_actions/mediaActions'
import { downloadFileDirectly } from '@/app/(admin)/admin/_utils/downloadHelper'
import { PdfThumbnail } from '@/components/admin/PdfThumbnail'
import {
  Copy,
  Check,
  Download,
  ExternalLink,
  FileText,
  MoreVertical,
  Eye,
  Maximize2,
  Play,
} from 'lucide-react'

interface AssetGridProps {
  assets: MediaAssetItem[]
  onSelectAsset: (asset: MediaAssetItem) => void
  selectedAssetId?: number | null
  selectedAssetIds?: number[]
  onToggleSelect?: (assetId: number, e: React.MouseEvent) => void
  customDomain?: string | null
  publicEdgeUrl?: string | null
  onShowToast?: (message: string) => void
  onOpenLightbox?: (asset: MediaAssetItem) => void
  searchQuery?: string
  onSearchAllFolders?: () => void
}

export const AssetGrid: React.FC<AssetGridProps> = ({
  assets,
  onSelectAsset,
  selectedAssetId,
  selectedAssetIds = [],
  onToggleSelect,
  customDomain,
  publicEdgeUrl,
  onShowToast,
  onOpenLightbox,
  searchQuery = '',
  onSearchAllFolders,
}) => {
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [openMenuId, setOpenMenuId] = useState<number | null>(null)

  // Close open action menu on outside click
  useEffect(() => {
    const handleDocClick = () => setOpenMenuId(null)
    window.addEventListener('click', handleDocClick)
    return () => window.removeEventListener('click', handleDocClick)
  }, [])

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const isVideoAsset = (mimeType: string, filename: string): boolean => {
    if (mimeType.startsWith('video/')) return true
    const ext = (filename.split('.').pop() || '').toLowerCase()
    return ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
  }

  const getFormatLabel = (mimeType: string, filename: string): string => {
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
    const ext = (filename.split('.').pop() || '').toUpperCase()
    return ext || 'FILE'
  }

  // Resolve direct URL: prioritize local routes for local uploads/images, absolute URLs, or R2 CDN
  const resolveUrl = (asset: MediaAssetItem): string => {
    const rawUrl = asset.publicUrl || `/${asset.key}`
    const cleanUrl = rawUrl.split('?')[0]

    // 1. Local path starting with /images/ or /uploads/ or /
    if (cleanUrl && (cleanUrl.startsWith('/images/') || cleanUrl.startsWith('/uploads/') || cleanUrl.startsWith('/'))) {
      return cleanUrl
    }
    // 2. Full absolute URL (http or https)
    if (cleanUrl && (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://'))) {
      return cleanUrl
    }
    // 2b. Domain without protocol
    if (
      cleanUrl &&
      !cleanUrl.startsWith('/') &&
      (cleanUrl.includes('studioincubator.com') || cleanUrl.includes('r2.dev'))
    ) {
      return `https://${cleanUrl.replace(/^\/+/, '')}`
    }
    // 3. Custom domain for R2 keys
    if (customDomain && customDomain.trim()) {
      let cleanDomain = customDomain.trim().replace(/\/$/, '')
      if (!cleanDomain.startsWith('http://') && !cleanDomain.startsWith('https://')) {
        cleanDomain = `https://${cleanDomain}`
      }
      return `${cleanDomain}/${asset.key}`
    }
    // 4. Public R2 edge fallback
    if (publicEdgeUrl && publicEdgeUrl.trim()) {
      let cleanEdge = publicEdgeUrl.trim().replace(/\/$/, '')
      if (!cleanEdge.startsWith('http://') && !cleanEdge.startsWith('https://')) {
        cleanEdge = `https://${cleanEdge}`
      }
      return `${cleanEdge}/${asset.key}`
    }
    return cleanUrl
  }

  // Ensure full absolute URL (specially for local assets with origin prefix)
  const toFullUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (typeof window !== 'undefined') {
      const origin = window.location.origin
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
    }
    return url
  }

  const handleCopyLink = async (e: React.MouseEvent, asset: MediaAssetItem) => {
    e.stopPropagation()
    const targetUrl = toFullUrl(resolveUrl(asset))
    try {
      await navigator.clipboard.writeText(targetUrl)
      setCopiedId(asset.id)
      if (onShowToast) {
        onShowToast(`Copied full URL to clipboard!`)
      }
      setTimeout(() => setCopiedId(null), 2200)
    } catch {
      if (onShowToast) onShowToast('Could not copy link to clipboard.')
    }
  }

  const handleDirectDownload = async (e: React.MouseEvent, asset: MediaAssetItem) => {
    e.stopPropagation()
    setOpenMenuId(null)
    const targetUrl = toFullUrl(resolveUrl(asset))
    if (onShowToast) onShowToast(`Downloading "${asset.filename}"...`)
    await downloadFileDirectly(targetUrl, asset.filename)
  }

  if (assets.length === 0) {
    return (
      <div className="py-16 text-center bg-white rounded-2xl border border-[var(--line-2)] p-8 shadow-2xs font-sans">
        <div className="w-12 h-12 mx-auto rounded-full bg-[var(--canvas-subtle)] flex items-center justify-center text-[var(--dim)] mb-3">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h4 className="text-sm font-bold text-[var(--ink)]">
          {searchQuery ? 'No matching assets found' : 'No media assets in this folder'}
        </h4>
        <p className="text-xs text-[var(--dim)] mt-1 max-w-sm mx-auto">
          {searchQuery
            ? `No assets match "${searchQuery}" in this view.`
            : 'Drag and drop files into the uploader above or click Upload Files to add assets.'}
        </p>
        {searchQuery && onSearchAllFolders && (
          <button
            type="button"
            onClick={onSearchAllFolders}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--yellow)] text-[var(--ink)] hover:brightness-95 transition-all cursor-pointer shadow-2xs"
          >
            <span>Search all assets globally</span>
          </button>
        )}
      </div>
    )
  }

  return (
    // 4-Column Layout across desktop screens
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 font-sans">
      {assets.map((asset) => {
        const isPdf = asset.mimeType === 'application/pdf'
        const isVideo = isVideoAsset(asset.mimeType, asset.filename)
        const isSelected = selectedAssetId === asset.id
        const isChecked = selectedAssetIds.includes(asset.id)
        const isCopied = copiedId === asset.id
        const isMenuOpen = openMenuId === asset.id
        const formatBadge = getFormatLabel(asset.mimeType, asset.filename)
        const finalUrl = resolveUrl(asset)

        const handleCardClick = (e: React.MouseEvent) => {
          if (selectedAssetIds.length > 0 && onToggleSelect) {
            onToggleSelect(asset.id, e)
          } else {
            onSelectAsset(asset)
          }
        }

        return (
          // Total card is an exact 1:1 aspect-ratio square including the bottom name area
          <div
            key={asset.id}
            onClick={handleCardClick}
            className={`group relative aspect-square w-full flex flex-col rounded-xl border bg-white cursor-pointer transition-all duration-200 select-none ${
              isMenuOpen
                ? 'z-40 overflow-visible border-[var(--ink)]/40 shadow-md'
                : isChecked
                  ? 'z-10 overflow-hidden border-[var(--yellow)] ring-2 ring-[var(--yellow)] shadow-sm'
                  : isSelected
                    ? 'z-10 overflow-hidden border-[var(--yellow)] shadow-sm'
                    : 'z-0 overflow-hidden border-[var(--line-2)] hover:border-[var(--ink)]/40 hover:shadow-xs hover:-translate-y-0.5'
            }`}
          >
            {/* Thumbnail Canvas (Flex-1 fills the upper portion of the 1:1 card) */}
            <div className="relative flex-1 min-h-0 w-full bg-[var(--canvas-subtle)] flex items-center justify-center rounded-t-xl overflow-hidden">
              {isPdf ? (
                <PdfThumbnail
                  url={toFullUrl(finalUrl)}
                  filename={asset.filename}
                />
              ) : isVideo ? (
                <div className="relative w-full h-full bg-slate-950 flex items-center justify-center overflow-hidden">
                  <video
                    src={finalUrl}
                    preload="metadata"
                    muted
                    playsInline
                    className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-10 h-10 rounded-full bg-black/70 backdrop-blur-xs text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[var(--yellow)] group-hover:text-[var(--ink)] transition-all">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </div>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset.fileHash ? `${finalUrl}?v=${asset.fileHash.slice(0, 8)}` : finalUrl}
                  alt={asset.altText || asset.filename}
                  loading="lazy"
                  className="w-full h-full object-contain p-2.5 transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    const currentSrc = e.currentTarget.src
                    if (currentSrc.includes('/uploads/local-images/')) {
                      e.currentTarget.src = currentSrc.replace('/uploads/local-images/', '/images/')
                    } else if (currentSrc.includes('/images/') && !currentSrc.includes('/uploads/')) {
                      const parts = currentSrc.split('/images/')
                      if (parts[1]) {
                        e.currentTarget.src = `${parts[0]}/uploads/local-images/${parts[1]}`
                      }
                    }
                  }}
                />
              )}

              {/* Multi-Select Checkbox (Top-Left) */}
              {onToggleSelect && (
                <div
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleSelect(asset.id, e)
                  }}
                  className={`absolute top-2 left-2 z-20 w-6 h-6 rounded-md flex items-center justify-center cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-[var(--yellow)] text-[var(--ink)] shadow-xs scale-105'
                      : selectedAssetIds.length > 0
                        ? 'bg-white/95 border border-[var(--line-2)] text-transparent hover:border-[var(--ink)] shadow-2xs'
                        : 'bg-white/90 border border-[var(--line-2)] text-transparent opacity-0 group-hover:opacity-100 shadow-2xs'
                  }`}
                  title={isChecked ? 'Deselect asset' : 'Select asset'}
                >
                  <Check className={`w-3.5 h-3.5 stroke-[3] ${isChecked ? 'text-[var(--ink)]' : 'text-transparent'}`} />
                </div>
              )}

              {/* Format & Storage Badge (Top-Left, offset right of checkbox) */}
              <div
                className={`absolute top-2 z-10 pointer-events-none transition-all flex items-center gap-1 ${
                  onToggleSelect ? 'left-9' : 'left-2'
                }`}
              >
                <span className="font-mono text-3xs font-bold px-1.5 py-0.5 rounded bg-black/70 text-white backdrop-blur-xs">
                  {formatBadge}
                </span>
                {asset.publicUrl?.startsWith('http') ||
                asset.publicUrl?.includes('studioincubator.com') ||
                asset.publicUrl?.includes('r2.dev') ? (
                  <span className="font-mono text-3xs font-bold px-1.5 py-0.5 rounded bg-blue-600/90 text-white backdrop-blur-xs shadow-2xs">
                    ☁️ R2
                  </span>
                ) : (
                  <span className="font-mono text-3xs font-semibold px-1.5 py-0.5 rounded bg-black/45 text-slate-200 backdrop-blur-xs">
                    Local
                  </span>
                )}
              </div>

              {/* Centered Hover Overlay: Enlarge & View Details (Only when not in multi-selection mode) */}
              {selectedAssetIds.length === 0 && (
                <div className="absolute inset-0 bg-ink/35 backdrop-blur-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center gap-2 p-3 z-10">
                  {onOpenLightbox && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onOpenLightbox(asset)
                      }}
                      title={isVideo ? 'Play video in gallery' : isPdf ? 'Preview PDF in gallery' : 'Enlarge image in gallery'}
                      className="p-2 rounded-xl bg-white/90 hover:bg-white text-[var(--ink)] shadow-md hover:scale-105 transition-all cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  )}
                  <span className="px-3 py-1.5 rounded-xl bg-[var(--yellow)] text-[var(--ink)] text-xs font-bold shadow-md transform translate-y-0.5 group-hover:translate-y-0 transition-transform flex items-center gap-1.5 pointer-events-none">
                    <span>{isVideo ? 'Play Video / Details' : isPdf ? 'Preview / Details' : 'View Details'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                </div>
              )}
            </div>

            {/* Top-Right Quick Action Menu Button (Direct child of card, never clipped by thumbnail overflow) */}
            <div className="absolute top-2 right-2 z-30">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setOpenMenuId((cur) => (cur === asset.id ? null : asset.id))
                }}
                title="More actions"
                className={`p-1.5 rounded-lg backdrop-blur-xs transition-colors cursor-pointer ${
                  isMenuOpen
                    ? 'bg-black text-white shadow-sm ring-2 ring-[var(--yellow)]'
                    : 'bg-black/60 hover:bg-black text-white'
                }`}
              >
                <MoreVertical className="w-3.5 h-3.5" />
              </button>

              {/* Quick Actions Popup Menu */}
              {isMenuOpen && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 mt-1.5 w-48 rounded-xl bg-white border border-[var(--line-2)] shadow-2xl p-1 z-50 text-xs font-sans animate-in fade-in zoom-in-95 duration-100"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      handleCopyLink(e, asset)
                      setOpenMenuId(null)
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--ink)] hover:bg-[var(--canvas-subtle)] text-left cursor-pointer transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span className="font-medium">Copy Link</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDirectDownload(e, asset)}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--ink)] hover:bg-[var(--canvas-subtle)] text-left cursor-pointer transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span className="font-medium">Direct Download</span>
                  </button>

                  {!isPdf && !isVideo && onOpenLightbox && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setOpenMenuId(null)
                        onOpenLightbox(asset)
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--ink)] hover:bg-[var(--canvas-subtle)] text-left cursor-pointer transition-colors"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-[var(--dim)]" />
                      <span className="font-medium">Enlarge / Gallery</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenMenuId(null)
                      onSelectAsset(asset)
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--ink)] hover:bg-[var(--canvas-subtle)] text-left cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span className="font-medium">View Details</span>
                  </button>

                  <a
                    href={finalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation()
                      setOpenMenuId(null)
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[var(--ink)] hover:bg-[var(--canvas-subtle)] text-left cursor-pointer transition-colors border-t border-[var(--line-2)]/60 mt-0.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--dim)]" />
                    <span className="font-medium">Open in New Tab</span>
                  </a>
                </div>
              )}
            </div>

            {/* Bottom Name & Action Area (Docked inside the 1:1 square card) */}
            <div className="shrink-0 p-2.5 sm:p-3 border-t border-[var(--line-2)] space-y-1.5 bg-white rounded-b-xl">
              <div
                className="text-xs font-bold text-[var(--ink)] truncate"
                title={asset.filename}
              >
                {asset.filename}
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-2xs text-[var(--dim)] truncate">
                  {formatSize(asset.filesize)}
                  {asset.width && asset.height ? ` • ${asset.width}×${asset.height}` : ` • ${formatBadge}`}
                </span>

                {/* Bottom Copy Button: Text + Icon Button */}
                <button
                  type="button"
                  onClick={(e) => handleCopyLink(e, asset)}
                  title="Copy media URL"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-semibold font-mono transition-all cursor-pointer shadow-2xs shrink-0 select-none active:scale-95 ${
                    isCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[var(--canvas-subtle)] hover:bg-[var(--yellow)] text-[var(--ink)] border border-[var(--line-2)] hover:border-[var(--yellow)]'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-white" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[var(--ink)]" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
