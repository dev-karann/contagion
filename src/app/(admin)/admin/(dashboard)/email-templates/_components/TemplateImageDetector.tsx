'use client'

import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import {
  Image as ImageIcon,
  Upload,
  UploadCloud,
  Check,
  Loader2,
  Sparkles,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'
import { getExistingEmailAssetsAction } from '@/app/(admin)/_actions/mediaActions'
import { uploadMediaAssetClient } from '@/lib/mediaUploadClient'
import { extractImagesFromHtml } from '@/lib/emailPresets'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

export interface TemplateImageDetectorProps {
  htmlContent: string
  onUpdateHtmlContent: (newHtml: string) => void
  folderSlug?: string
  onNotify?: (type: 'success' | 'error' | 'info', message: string) => void
}

/**
 * Smart matcher: matches an uploaded file to a detected image in the template
 * by exact filename, extension-independent basename, or variable keyword.
 */
function matchFileToDetectedImage(
  file: File,
  detectedImages: Array<{ src: string }>,
  alreadyMatchedSrcs: Set<string>
): { src: string } | null {
  const uploadFileName = file.name.toLowerCase().trim()
  const uploadBase = uploadFileName.replace(/\.[^/.]+$/, '').trim()

  // 1. Exact basename match (e.g. "hero-cards.png" === "hero-cards.png")
  const exactMatch = detectedImages.find((img) => {
    if (alreadyMatchedSrcs.has(img.src)) return false
    const imgBaseName = (img.src.split('/').pop() || img.src).toLowerCase().trim()
    return imgBaseName === uploadFileName
  })
  if (exactMatch) return exactMatch

  // 2. Basename without extension match (e.g. "hero-cards.png" matches "hero-cards.jpg")
  const baseMatch = detectedImages.find((img) => {
    if (alreadyMatchedSrcs.has(img.src)) return false
    const imgBaseName = (img.src.split('/').pop() || img.src).toLowerCase().trim()
    const imgBase = imgBaseName.replace(/\.[^/.]+$/, '').trim()
    return imgBase === uploadBase
  })
  if (baseMatch) return baseMatch

  // 3. Keyword / variable tag match (e.g. "logo.png" matches "{{logo_url}}" or "{{logo}}")
  const keywordMatch = detectedImages.find((img) => {
    if (alreadyMatchedSrcs.has(img.src)) return false
    const cleanTag = img.src.replace(/[{}]/g, '').toLowerCase()
    return (
      (cleanTag.includes('logo') && uploadBase.includes('logo')) ||
      (cleanTag.includes('hero') && uploadBase.includes('hero')) ||
      (cleanTag.includes('banner') && uploadBase.includes('banner')) ||
      (cleanTag.includes('footer') && uploadBase.includes('footer'))
    )
  })
  if (keywordMatch) return keywordMatch

  return null
}

/**
 * Helper to resolve thumbnail preview URLs for template tags, relative paths,
 * or matched media library assets.
 */
function resolveDisplaySrc(rawSrc: string, libraryMatchUrl?: string, cacheBustKey?: number): string {
  if (!rawSrc) return libraryMatchUrl || ''
  let src = rawSrc.trim()

  if (src.includes('{{email_assets_url}}')) {
    src = src.replace(/\{\{email_assets_url\}\}/g, '/email-assets')
  }
  if (src.includes('{{logo_url}}')) {
    src = src.replace(/\{\{logo_url\}\}/g, '/email-assets/logo-navy.png')
  }
  if (src.startsWith('../email-assets/')) {
    src = src.replace('../email-assets/', '/email-assets/')
  }
  if (src.startsWith('../')) {
    src = src.replace('../', '/')
  }
  let finalUrl = src
  // If not absolute and not starting with '/' and we have a matched library asset, use that!
  if (
    libraryMatchUrl &&
    !src.startsWith('http://') &&
    !src.startsWith('https://') &&
    !src.startsWith('/') &&
    !src.startsWith('data:')
  ) {
    finalUrl = libraryMatchUrl
  }

  if (cacheBustKey && !finalUrl.startsWith('data:') && !finalUrl.startsWith('{{')) {
    const delim = finalUrl.includes('?') ? '&' : '?'
    return `${finalUrl}${delim}_t=${cacheBustKey}`
  }

  return finalUrl
}

/**
 * Helper to convert relative URLs to absolute email URLs so email clients (e.g. Gmail) can load them.
 */
export function toAbsoluteEmailUrl(url: string, domain = 'https://studioincubator.com'): string {
  if (!url) return ''
  const trimmed = url.trim()
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('{{')
  ) {
    return trimmed
  }
  const clean = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${domain}${clean}`
}

/**
 * Helper to match a template image src with an asset already uploaded in the media library
 */
interface LibraryAssetItem {
  id: number
  filename: string
  publicUrl: string
  key: string
}

function findLibraryAssetMatch(
  rawSrc: string,
  libraryAssets: LibraryAssetItem[]
): LibraryAssetItem | null {
  if (!rawSrc || libraryAssets.length === 0) return null
  const baseName = (rawSrc.split('/').pop() || rawSrc).toLowerCase().trim()
  const baseWithoutExt = baseName.replace(/\.[^/.]+$/, '').trim()
  const cleanTag = rawSrc.replace(/[{}]/g, '').toLowerCase()

  // 1. Exact filename match (e.g. "hero-portal.png" === "hero-portal.png")
  const exact = libraryAssets.find((a) => a.filename.toLowerCase() === baseName)
  if (exact) return exact

  // 2. Base match without extension (e.g. "hero-portal.png" matches "hero-portal.jpg")
  const base = libraryAssets.find((a) => {
    const aBase = a.filename.toLowerCase().replace(/\.[^/.]+$/, '').trim()
    return aBase === baseWithoutExt
  })
  if (base) return base

  // 3. Timestamped upload match (e.g. "hero-portal.png" matches "hero-portal_20261113_112620.png")
  const timestamped = libraryAssets.find((a) => {
    const aBase = a.filename.toLowerCase().replace(/\.[^/.]+$/, '').trim()
    return aBase.startsWith(baseWithoutExt + '_')
  })
  if (timestamped) return timestamped

  // 4. Keyword tag match (e.g. "{{logo_url}}" matches asset containing "logo")
  if (cleanTag.includes('logo') || cleanTag.includes('hero') || cleanTag.includes('icon')) {
    const kw = libraryAssets.find((a) => {
      const aName = a.filename.toLowerCase()
      if (cleanTag.includes('logo') && aName.includes('logo')) return true
      if (cleanTag.includes('hero') && aName.includes('hero')) return true
      return false
    })
    if (kw) return kw
  }

  return null
}

/**
 * Fallback to base64 Data URL if upload endpoint is unreachable
 */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const TemplateImageDetector: React.FC<TemplateImageDetectorProps> = ({
  htmlContent,
  onUpdateHtmlContent,
  folderSlug = 'email-assets',
  onNotify,
}) => {
  const [replacingSrc, setReplacingSrc] = useState<string | null>(null)
  const [cacheBustKey, setCacheBustKey] = useState<number>(Date.now())
  const [isBatchUploading, setIsBatchUploading] = useState(false)
  const [batchProgress, setBatchProgress] = useState<string | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [activeReplaceSrc, setActiveReplaceSrc] = useState<string | null>(null)
  const batchFileInputRef = useRef<HTMLInputElement>(null)

  const handleOpenMediaPicker = (src: string) => {
    setActiveReplaceSrc(src)
    setIsMediaPickerOpen(true)
  }

  const handleSelectMedia = (selected: { url: string; altText: string; filename: string }) => {
    if (!activeReplaceSrc || !selected.url) return
    const targetUrl = toAbsoluteEmailUrl(selected.url)
    const updatedHtml = htmlContent.split(activeReplaceSrc).join(targetUrl)
    onUpdateHtmlContent(updatedHtml)
    onNotify?.(
      'success',
      `Replaced "${activeReplaceSrc.split('/').pop() || activeReplaceSrc}" with "${selected.filename || 'media asset'}"`
    )
    setIsMediaPickerOpen(false)
    setActiveReplaceSrc(null)
    setCacheBustKey(Date.now())
    refreshLibraryAssets()
  }

  // Library assets in the dedicated email-assets folder
  const [libraryAssets, setLibraryAssets] = useState<LibraryAssetItem[]>([])

  const refreshLibraryAssets = useCallback(async () => {
    try {
      const res = await getExistingEmailAssetsAction()
      if (res.success && res.assets) {
        setLibraryAssets(res.assets)
      }
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    refreshLibraryAssets()
  }, [folderSlug, refreshLibraryAssets])

  // Extract detected images from HTML
  const detectedImages = useMemo(() => {
    return extractImagesFromHtml(htmlContent)
  }, [htmlContent])

  // Check which detected images match an asset already uploaded in library but not yet linked
  const availableLibraryMatches = useMemo(() => {
    const matches: Array<{ detectedSrc: string; matchedAsset: LibraryAssetItem }> = []
    for (const img of detectedImages) {
      const match = findLibraryAssetMatch(img.src, libraryAssets)
      if (match) {
        const targetUrl = toAbsoluteEmailUrl(match.publicUrl)
        if (img.src !== match.publicUrl && img.src !== targetUrl) {
          matches.push({ detectedSrc: img.src, matchedAsset: match })
        }
      }
    }
    return matches
  }, [detectedImages, libraryAssets])

  // Images with relative paths that need domain prefixing for email delivery
  const relativeImages = useMemo(() => {
    return detectedImages.filter(
      (img) =>
        img.src &&
        !img.src.startsWith('http://') &&
        !img.src.startsWith('https://') &&
        !img.src.startsWith('{{') &&
        !img.src.startsWith('data:')
    )
  }, [detectedImages])

  if (!detectedImages || detectedImages.length === 0) {
    return null
  }

  // 1-Click: Auto-link all detected images to matching assets already in library
  const handleAutoLinkLibraryAssets = () => {
    let currentHtml = htmlContent
    let count = 0
    for (const item of availableLibraryMatches) {
      const targetUrl = toAbsoluteEmailUrl(item.matchedAsset.publicUrl)
      currentHtml = currentHtml.split(item.detectedSrc).join(targetUrl)
      count++
    }
    if (count > 0) {
      onUpdateHtmlContent(currentHtml)
      setCacheBustKey(Date.now())
      refreshLibraryAssets()
      onNotify?.(
        'success',
        `Auto-linked ${count} image(s) to existing assets in Email Assets library!`
      )
    }
  }

  // Convert all relative image URLs in the template to full domain URLs (https://studioincubator.com)
  const handleFixRelativeUrls = () => {
    let currentHtml = htmlContent
    let count = 0
    for (const img of relativeImages) {
      const absoluteUrl = toAbsoluteEmailUrl(img.src)
      if (absoluteUrl !== img.src) {
        currentHtml = currentHtml.split(img.src).join(absoluteUrl)
        count++
      }
    }
    if (count > 0) {
      onUpdateHtmlContent(currentHtml)
      setCacheBustKey(Date.now())
      refreshLibraryAssets()
      onNotify?.(
        'success',
        `Updated ${count} image URL(s) to absolute domain (https://studioincubator.com)`
      )
    }
  }

  // Upload single image replacement
  const handleReplaceSingle = async (oldSrc: string, file: File) => {
    try {
      setReplacingSrc(oldSrc)
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folderSlug', folderSlug)

      const res = await uploadMediaAssetClient(formData)
      let newUrl = res.success && res.asset?.publicUrl ? res.asset.publicUrl : null

      if (!newUrl) {
        newUrl = await fileToDataUrl(file)
      }

      if (newUrl) {
        // Guarantee absolute URL so email clients like Gmail can load the asset without proxy failure
        newUrl = toAbsoluteEmailUrl(newUrl)
        const updatedHtml = htmlContent.split(oldSrc).join(newUrl)
        onUpdateHtmlContent(updatedHtml)
        if (res.success && res.asset?.publicUrl) {
          setLibraryAssets((prev) => [
            {
              id: res.asset!.id || Date.now(),
              filename: res.asset!.filename || file.name,
              publicUrl: res.asset!.publicUrl,
              key: res.asset!.key || '',
            },
            ...prev.filter((a) => a.publicUrl !== res.asset!.publicUrl),
          ])
        }
        refreshLibraryAssets()
        setCacheBustKey(Date.now())
        onNotify?.('success', `Replaced "${oldSrc}" with uploaded file "${file.name}"`)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed'
      onNotify?.('error', `Failed to replace image: ${msg}`)
    } finally {
      setReplacingSrc(null)
    }
  }

  // Batch upload: match all uploaded files to detected images simultaneously
  const handleBatchUpload = async (files: FileList | File[]) => {
    const fileArray = Array.from(files)
    if (fileArray.length === 0) return

    setIsBatchUploading(true)
    setBatchProgress(`Matching ${fileArray.length} file(s)...`)

    const alreadyMatched = new Set<string>()
    let currentHtml = htmlContent
    let replacedCount = 0
    const unmatchedFiles: string[] = []

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i]
        setBatchProgress(`Uploading ${file.name} (${i + 1}/${fileArray.length})...`)

        const matched = matchFileToDetectedImage(file, detectedImages, alreadyMatched)
        if (!matched) {
          unmatchedFiles.push(file.name)
          continue
        }

        alreadyMatched.add(matched.src)

        // Upload
        const formData = new FormData()
        formData.append('file', file)
        formData.append('folderSlug', folderSlug)

        const res = await uploadMediaAssetClient(formData)
        let newUrl = res.success && res.asset?.publicUrl ? res.asset.publicUrl : null
        if (!newUrl) {
          newUrl = await fileToDataUrl(file)
        }

        if (newUrl) {
          // Guarantee absolute URL so email clients like Gmail can load the asset without proxy failure
          newUrl = toAbsoluteEmailUrl(newUrl)
          currentHtml = currentHtml.split(matched.src).join(newUrl)
          replacedCount++
        }
      }

      onUpdateHtmlContent(currentHtml)
      setCacheBustKey(Date.now())
      refreshLibraryAssets()

      if (replacedCount > 0 && unmatchedFiles.length === 0) {
        onNotify?.('success', `Successfully uploaded and replaced all ${replacedCount} image(s) in template code!`)
      } else if (replacedCount > 0 && unmatchedFiles.length > 0) {
        const previewList =
          unmatchedFiles.length <= 3
            ? unmatchedFiles.join(', ')
            : `${unmatchedFiles.slice(0, 3).join(', ')} (+${unmatchedFiles.length - 3} more)`
        onNotify?.(
          'info',
          `Replaced ${replacedCount} image(s). ${unmatchedFiles.length} file(s) did not match template images: ${previewList}`
        )
      } else {
        onNotify?.(
          'error',
          `None of the ${fileArray.length} uploaded file(s) matched detected template images (${detectedImages.map((i) => i.src.split('/').pop() || i.src).join(', ')}).`
        )
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Batch upload failed'
      onNotify?.('error', `Batch upload encountered an error: ${msg}`)
    } finally {
      setIsBatchUploading(false)
      setBatchProgress(null)
      if (batchFileInputRef.current) {
        batchFileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-3">
      {/* Header bar: Title, Detected Count & Batch Upload Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-[var(--line-2)]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-purple-100 border border-purple-200 flex items-center justify-center text-purple-700 shrink-0">
            <ImageIcon className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[var(--ink)] tracking-tight">
                Images Detected in Template ({detectedImages.length})
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 font-semibold">
                Auto-Sync
              </span>
            </div>
            <p className="text-[10.5px] text-[var(--dim)]">
              Upload replacements to automatically match filenames and update <code className="text-purple-700 bg-purple-50 px-1 py-0.2 rounded font-mono">src</code> in HTML
            </p>
          </div>
        </div>

        {/* Actions: Auto-Link Library Matches, Add Domain to URLs, & Batch Upload All Button */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {availableLibraryMatches.length > 0 && (
            <button
              type="button"
              onClick={handleAutoLinkLibraryAssets}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs transition-all cursor-pointer"
              title="Automatically link detected template images to matching files already present in the Email & Templates media library"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-Link {availableLibraryMatches.length} from Library</span>
            </button>
          )}

          {relativeImages.length > 0 && (
            <button
              type="button"
              onClick={handleFixRelativeUrls}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-2xs transition-all cursor-pointer"
              title="Convert relative image URLs to https://studioincubator.com domain so Gmail and email clients can load them properly"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Add Domain to URLs ({relativeImages.length})</span>
            </button>
          )}

          <label
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-2xs transition-all cursor-pointer ${
              isBatchUploading
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'bg-[var(--ink)] text-[var(--yellow)] hover:bg-[#1a3570] hover:shadow-xs active:scale-[0.98]'
            }`}
          >
            {isBatchUploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{batchProgress || 'Uploading...'}</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Upload All Images at Once</span>
              </>
            )}
            <input
              ref={batchFileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              disabled={isBatchUploading}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleBatchUpload(e.target.files)
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* Grid of Detected Images */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
        {detectedImages.map((img, idx) => {
          // Check if this image has an existing matching asset in the library
          const libraryMatch = findLibraryAssetMatch(img.src, libraryAssets)
          const displaySrc = resolveDisplaySrc(img.src, libraryMatch?.publicUrl, cacheBustKey)
          const baseName = img.src.split('/').pop() || img.src
          const isAbsoluteUrl = img.src.startsWith('http://') || img.src.startsWith('https://')
          const isRelativeUrl =
            !isAbsoluteUrl &&
            !img.src.startsWith('{{') &&
            !img.src.startsWith('data:') &&
            Boolean(img.src.trim())
          const isCurrentlyReplacing = replacingSrc === img.src

          const canLinkLibrary =
            libraryMatch &&
            img.src !== libraryMatch.publicUrl &&
            img.src !== toAbsoluteEmailUrl(libraryMatch.publicUrl)

          return (
            <div
              key={idx}
              className={`flex items-center gap-2.5 p-2.5 rounded-lg bg-white border transition-all ${
                isCurrentlyReplacing
                  ? 'border-purple-400 ring-2 ring-purple-100 bg-purple-50/20'
                  : 'border-slate-200 hover:border-slate-300 shadow-2xs'
              }`}
            >
              {/* Thumbnail Container (Click to Replace) */}
              <button
                type="button"
                onClick={() => handleOpenMediaPicker(img.src)}
                className="w-12 h-12 rounded-md bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center relative group cursor-pointer hover:ring-2 hover:ring-purple-400 transition-all"
                title="Click to select replacement image from library"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`${img.src}-${displaySrc}`}
                  src={displaySrc}
                  alt={img.alt || baseName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  onError={(e) => {
                    ;(e.target as HTMLElement).style.display = 'none'
                  }}
                  onLoad={(e) => {
                    ;(e.target as HTMLElement).style.display = 'block'
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-slate-400 pointer-events-none -z-0">
                  <ImageIcon className="w-4 h-4 opacity-40" />
                </div>
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                  Replace
                </div>
              </button>

              {/* Info & Replace Button */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span
                    className="text-[11px] font-mono font-bold text-[var(--ink)] block truncate"
                    title={baseName}
                  >
                    {baseName}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {(img as any).kind && (img as any).kind !== 'img' && (
                      <span
                        className="px-1.5 py-0.2 rounded text-[9.5px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200 shrink-0"
                        title={img.alt || 'Background image detected in template'}
                      >
                        {(img as any).kind === 'css'
                          ? 'CSS BG'
                          : (img as any).kind === 'background'
                            ? 'Table BG'
                            : 'MSO BG'}
                      </span>
                    )}
                    {canLinkLibrary && (
                      <span
                        className="px-1.5 py-0.2 rounded text-[9.5px] font-mono font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 shrink-0"
                        title={`Found in Email Assets Library as "${libraryMatch.filename}"`}
                      >
                        In Library ✓
                      </span>
                    )}
                    {isAbsoluteUrl && (
                      <span
                        className="px-1.5 py-0.2 rounded text-[9.5px] font-mono font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0"
                        title="Points to a live absolute asset URL"
                      >
                        Live ✓
                      </span>
                    )}
                    {isRelativeUrl && (
                      <span
                        className="px-1.5 py-0.2 rounded text-[9.5px] font-mono font-semibold bg-amber-100 text-amber-800 border border-amber-300 shrink-0"
                        title="Relative URL without domain. Needs domain for email delivery."
                      >
                        Relative
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className="text-[10px] text-[var(--dim)] font-mono block truncate mt-0.5"
                  title={img.src}
                >
                  {img.src}
                </span>

                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleOpenMediaPicker(img.src)}
                    disabled={isBatchUploading}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-[10.5px] font-semibold text-[var(--ink)] cursor-pointer transition-colors shadow-3xs"
                    title="Choose from Media Library or upload a new asset"
                  >
                    <Upload className="w-3 h-3 text-blue-600" />
                    <span>Replace Image</span>
                  </button>

                  {canLinkLibrary && (
                    <button
                      type="button"
                      onClick={() => {
                        const targetUrl = toAbsoluteEmailUrl(libraryMatch.publicUrl)
                        const updated = htmlContent.split(img.src).join(targetUrl)
                        onUpdateHtmlContent(updated)
                        refreshLibraryAssets()
                        onNotify?.(
                          'success',
                          `Linked "${baseName}" to existing library asset (${libraryMatch.filename})`
                        )
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-[10.5px] font-semibold text-emerald-800 cursor-pointer transition-colors"
                      title={`Use existing library asset: ${libraryMatch.filename}`}
                    >
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span>Use Library Image</span>
                    </button>
                  )}

                  {isRelativeUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        const absoluteUrl = toAbsoluteEmailUrl(img.src)
                        if (absoluteUrl !== img.src) {
                          const updated = htmlContent.split(img.src).join(absoluteUrl)
                          onUpdateHtmlContent(updated)
                          refreshLibraryAssets()
                          onNotify?.('success', `Added domain to "${baseName}"`)
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[10.5px] font-semibold text-blue-700 cursor-pointer transition-colors"
                      title="Add https://studioincubator.com domain to this image URL"
                    >
                      <ExternalLink className="w-2.5 h-2.5" />
                      <span>+ Domain</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Media Picker Modal for selecting existing or uploading new assets */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => {
          setIsMediaPickerOpen(false)
          setActiveReplaceSrc(null)
        }}
        onSelect={handleSelectMedia}
        title="Select or Upload Replacement Image"
        acceptedTypes="image"
        context="site"
        initialFolderSlug={folderSlug || 'email-assets'}
      />
    </div>
  )
}
