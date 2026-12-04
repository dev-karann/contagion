'use client'

import React, { useState } from 'react'
import { MediaAssetItem } from '@/app/(admin)/_actions/mediaActions'
import { Play } from 'lucide-react'
import { PdfThumbnail } from '@/components/admin/PdfThumbnail'

interface AssetListProps {
  assets: MediaAssetItem[]
  onSelectAsset: (asset: MediaAssetItem) => void
  selectedAssetId?: number | null
  selectedAssetIds?: number[]
  onToggleSelect?: (assetId: number, e?: React.MouseEvent) => void
  onSelectAll?: () => void
}

export const AssetList: React.FC<AssetListProps> = ({
  assets,
  onSelectAsset,
  selectedAssetId,
  selectedAssetIds = [],
  onToggleSelect,
  onSelectAll,
}) => {
  const [copiedId, setCopiedId] = useState<number | null>(null)

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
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

  const resolveUrl = (url: string): string => {
    if (!url) return ''
    const clean = url.split('?')[0]
    if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('/')) return clean
    if (clean.includes('studioincubator.com') || clean.includes('r2.dev')) {
      return `https://${clean.replace(/^\/+/, '')}`
    }
    return `/${clean}`
  }

  const toFullUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (typeof window !== 'undefined') {
      const origin = window.location.origin
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
    }
    return url
  }

  const handleCopyUrl = (e: React.MouseEvent, asset: MediaAssetItem) => {
    e.stopPropagation()
    const fullUrl = toFullUrl(asset.publicUrl)
    navigator.clipboard.writeText(fullUrl)
    setCopiedId(asset.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (assets.length === 0) {
    return (
      <div className="py-16 text-center bg-white rounded-2xl border border-[var(--line-2)] p-8 shadow-2xs font-sans">
        <h4 className="text-sm font-bold text-[var(--ink)]">No media assets in this folder</h4>
        <p className="text-xs text-[var(--dim)] mt-1">
          Upload files above or drag and drop to store them in your media library.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--canvas-subtle)] border-b border-[var(--line-2)] font-mono text-2xs uppercase tracking-wider text-fg-3">
            <tr>
              {onToggleSelect && (
                <th className="py-3 px-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={assets.length > 0 && selectedAssetIds.length === assets.length}
                    onChange={onSelectAll}
                    className="rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
                    title={selectedAssetIds.length === assets.length ? 'Deselect all' : 'Select all'}
                  />
                </th>
              )}
              <th className="py-3 px-4 w-12 text-center">Preview</th>
              <th className="py-3 px-4">Filename & Alt</th>
              <th className="py-3 px-4 hidden sm:table-cell">MIME Type</th>
              <th className="py-3 px-4 text-right">Size</th>
              <th className="py-3 px-4 hidden md:table-cell text-right">Uploaded</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {assets.map((asset) => {
              const ext = (asset.filename.split('.').pop() || '').toLowerCase()
              const isPdf = asset.mimeType === 'application/pdf' || ext === 'pdf'
              const isVideo =
                asset.mimeType.startsWith('video/') ||
                ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
              const isSelected = selectedAssetId === asset.id
              const isChecked = selectedAssetIds.includes(asset.id)
              const isCopied = copiedId === asset.id

              const handleRowClick = (e: React.MouseEvent) => {
                if (selectedAssetIds.length > 0 && onToggleSelect) {
                  onToggleSelect(asset.id, e)
                } else {
                  onSelectAsset(asset)
                }
              }

              return (
                <tr
                  key={asset.id}
                  onClick={handleRowClick}
                  className={`group cursor-pointer transition-colors ${
                    isChecked
                      ? 'bg-[var(--yellow)]/20 font-semibold'
                      : isSelected
                        ? 'bg-yellow/15 font-semibold'
                        : 'hover:bg-[var(--canvas-subtle)]/70'
                  }`}
                >
                  {/* Row Checkbox */}
                  {onToggleSelect && (
                    <td
                      className="py-2.5 px-3 w-10 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) =>
                          onToggleSelect(asset.id, e as unknown as React.MouseEvent)
                        }
                        className="rounded border-[var(--line-2)] accent-[var(--ink)] cursor-pointer"
                        title={isChecked ? 'Deselect' : 'Select'}
                      />
                    </td>
                  )}
                  {/* Thumbnail */}
                  <td className="py-2.5 px-4 w-12 text-center">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-[var(--canvas-subtle)] border border-[var(--line)] flex items-center justify-center mx-auto">
                      {isPdf ? (
                        <PdfThumbnail
                          url={resolveUrl(asset.publicUrl)}
                          filename={asset.filename}
                          compact
                        />
                      ) : isVideo ? (
                        <div className="w-full h-full bg-slate-950 text-[var(--yellow)] flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={resolveUrl(asset.publicUrl)}
                          alt={asset.altText || asset.filename}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </td>

                  {/* Filename */}
                  <td className="py-2.5 px-4 min-w-[180px]">
                    <div className="font-semibold text-ink truncate max-w-xs group-hover:text-yellow-ink transition-colors">
                      {asset.filename}
                    </div>
                    {asset.altText ? (
                      <div className="text-2xs text-dim truncate max-w-xs">
                        Alt: {asset.altText}
                      </div>
                    ) : (
                      <div className="text-2xs text-dim/60 italic">No alt text</div>
                    )}
                  </td>

                  {/* MIME Type */}
                  <td className="py-2.5 px-4 hidden sm:table-cell">
                    <span className="font-mono text-2xs px-2 py-0.5 rounded-full bg-[var(--canvas-subtle)] border border-[var(--line)] text-fg-2">
                      {asset.mimeType}
                    </span>
                  </td>

                  {/* Size */}
                  <td className="py-2.5 px-4 text-right font-mono text-2xs text-fg-2">
                    {formatSize(asset.filesize)}
                  </td>

                  {/* Upload Date */}
                  <td className="py-2.5 px-4 hidden md:table-cell text-right font-mono text-2xs text-dim">
                    {formatDate(asset.createdAt)}
                  </td>

                  {/* Actions */}
                  <td className="py-2.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={(e) => handleCopyUrl(e, asset)}
                        title="Copy Public URL"
                        className={`px-2.5 py-1 rounded text-2xs font-mono font-semibold transition-all ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-[var(--line-2)] text-ink hover:bg-yellow hover:border-yellow'
                        }`}
                      >
                        {isCopied ? 'Copied!' : 'Copy URL'}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
