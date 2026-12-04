'use client'

import React, { useState, useRef } from 'react'
import {
  Plus,
  FolderOpen,
  UploadCloud,
  Upload,
  Loader2,
  CheckCircle2,
  ImageIcon,
} from 'lucide-react'
import { type DetectedBlogImage, replaceBlogImageInContent } from '@/lib/blog/imageDetector'
import { uploadMediaAssetClient } from '@/lib/mediaUploadClient'

export interface ImagesTabProps {
  detectedImages: DetectedBlogImage[]
  contentMarkdown?: string
  featuredImage?: string | null
  onContentUpdate?: (newMarkdown: string, newFeaturedImage?: string | null) => void
  onInsertImage: () => void
  onReplaceImage: (oldUrl: string) => void
  onNotify?: (type: 'success' | 'error', message: string) => void
}

/**
 * Match an uploaded file to a detected blog image
 */
function matchFileToDetectedImage(
  file: File,
  detectedImages: DetectedBlogImage[],
  alreadyMatchedUrls: Set<string>
): DetectedBlogImage | null {
  const uploadName = file.name.toLowerCase().trim()
  const uploadBase = uploadName.replace(/\.[^/.]+$/, '').trim()

  // 1. Exact filename match
  const exact = detectedImages.find((img) => {
    if (alreadyMatchedUrls.has(img.originalUrl)) return false
    const imgFile = (img.originalUrl.split('/').pop() || '').toLowerCase().trim()
    return imgFile === uploadName
  })
  if (exact) return exact

  // 2. Base name match without extension
  const baseMatch = detectedImages.find((img) => {
    if (alreadyMatchedUrls.has(img.originalUrl)) return false
    const imgFile = (img.originalUrl.split('/').pop() || '').toLowerCase().trim()
    const imgBase = imgFile.replace(/\.[^/.]+$/, '').trim()
    return imgBase === uploadBase
  })
  if (baseMatch) return baseMatch

  // 3. Substring / keyword overlap
  const keywordMatch = detectedImages.find((img) => {
    if (alreadyMatchedUrls.has(img.originalUrl)) return false
    const imgFile = (img.originalUrl.split('/').pop() || '').toLowerCase().trim()
    const imgBase = imgFile.replace(/\.[^/.]+$/, '').trim()
    return (
      (uploadBase.length > 3 && imgBase.includes(uploadBase)) ||
      (imgBase.length > 3 && uploadBase.includes(imgBase))
    )
  })
  if (keywordMatch) return keywordMatch

  // 4. Sequential fallback to first unmatched image
  const firstUnmatched = detectedImages.find((img) => !alreadyMatchedUrls.has(img.originalUrl))
  return firstUnmatched || null
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export const ImagesTab: React.FC<ImagesTabProps> = ({
  detectedImages,
  contentMarkdown = '',
  featuredImage,
  onContentUpdate,
  onInsertImage,
  onReplaceImage,
  onNotify,
}) => {
  const [isBatchUploading, setIsBatchUploading] = useState(false)
  const [batchProgress, setBatchProgress] = useState<string | null>(null)
  const [uploadingSingleUrl, setUploadingSingleUrl] = useState<string | null>(null)
  const batchFileInputRef = useRef<HTMLInputElement>(null)
  const singleFileInputRef = useRef<HTMLInputElement>(null)
  const targetSingleUrlRef = useRef<string | null>(null)

  // Handle batch file upload and automatic resolution
  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    const fileArray = Array.from(files)
    setIsBatchUploading(true)
    setBatchProgress(`Matching ${fileArray.length} file(s)...`)

    const alreadyMatched = new Set<string>()
    let currentMarkdown = contentMarkdown
    let updatedFeaturedImage = featuredImage
    let replacedCount = 0

    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i]
        setBatchProgress(`Uploading ${file.name} (${i + 1}/${fileArray.length})...`)

        const matched = matchFileToDetectedImage(file, detectedImages, alreadyMatched)
        if (!matched) {
          continue
        }

        alreadyMatched.add(matched.originalUrl)

        const formData = new FormData()
        formData.append('file', file)
        formData.append('folderSlug', 'blog-assets')
        formData.append('altText', matched.altText || file.name.replace(/\.[^/.]+$/, ''))

        const res = await uploadMediaAssetClient(formData)
        let newUrl = res.success && res.asset?.publicUrl ? res.asset.publicUrl : null
        if (!newUrl) {
          newUrl = await fileToDataUrl(file)
        }

        if (newUrl) {
          currentMarkdown = replaceBlogImageInContent(
            currentMarkdown,
            matched.originalUrl,
            newUrl,
            matched.altText || file.name.replace(/\.[^/.]+$/, '')
          )
          if (updatedFeaturedImage === matched.originalUrl) {
            updatedFeaturedImage = newUrl
          }
          replacedCount++
        }
      }

      if (onContentUpdate && replacedCount > 0) {
        onContentUpdate(currentMarkdown, updatedFeaturedImage)
        onNotify?.(
          'success',
          `Successfully uploaded and resolved ${replacedCount} image(s) in post content!`
        )
      } else if (replacedCount === 0) {
        onNotify?.('error', 'Could not match uploaded files with detected post images.')
      }
    } catch (err: unknown) {
      console.error('Batch upload error:', err)
      const msg = err instanceof Error ? err.message : 'Batch upload failed'
      onNotify?.('error', `Failed to upload images: ${msg}`)
    } finally {
      setIsBatchUploading(false)
      setBatchProgress(null)
      if (batchFileInputRef.current) {
        batchFileInputRef.current.value = ''
      }
    }
  }

  // Handle single file upload for a specific detected image
  const handleSingleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    const targetUrl = targetSingleUrlRef.current
    if (!file || !targetUrl) return

    setUploadingSingleUrl(targetUrl)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folderSlug', 'blog-assets')
      formData.append('altText', file.name.replace(/\.[^/.]+$/, ''))

      const res = await uploadMediaAssetClient(formData)
      let newUrl = res.success && res.asset?.publicUrl ? res.asset.publicUrl : null
      if (!newUrl) {
        newUrl = await fileToDataUrl(file)
      }

      if (newUrl && onContentUpdate) {
        const updatedMarkdown = replaceBlogImageInContent(
          contentMarkdown,
          targetUrl,
          newUrl,
          file.name.replace(/\.[^/.]+$/, '')
        )
        const updatedFeatured = featuredImage === targetUrl ? newUrl : featuredImage
        onContentUpdate(updatedMarkdown, updatedFeatured)
        onNotify?.('success', `Replaced image with uploaded asset "${file.name}"!`)
      }
    } catch (err: unknown) {
      console.error('Single upload error:', err)
      onNotify?.('error', 'Failed to upload replacement image.')
    } finally {
      setUploadingSingleUrl(null)
      targetSingleUrlRef.current = null
      if (singleFileInputRef.current) {
        singleFileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Hidden file inputs */}
      <input
        ref={batchFileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleBatchUpload}
        className="hidden"
      />
      <input
        ref={singleFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleSingleFileUpload}
        className="hidden"
      />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--line-2)] pb-3">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-ink flex items-center gap-2">
            <span>Images Detected in Post ({detectedImages.length})</span>
            {isBatchUploading && (
              <span className="inline-flex items-center gap-1 text-[11px] font-normal text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                <Loader2 className="w-3 h-3 animate-spin" />
                {batchProgress}
              </span>
            )}
          </h4>
          <p className="text-[11px] text-fg-3">
            Auto-detected from markdown, HTML tags, and shortcodes. Replace from library or batch upload.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {detectedImages.length > 0 && (
            <button
              type="button"
              disabled={isBatchUploading}
              onClick={() => batchFileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs disabled:opacity-50"
              title="Select multiple image files from your computer to auto-resolve all detected images"
            >
              {isBatchUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-ink" />
              ) : (
                <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
              )}
              <span>Upload All Images</span>
            </button>
          )}

          <button
            type="button"
            onClick={onInsertImage}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 transition-opacity cursor-pointer shadow-3xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Insert New Image</span>
          </button>
        </div>
      </div>

      {detectedImages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line-2)] p-10 text-center text-xs text-fg-3 space-y-2 bg-slate-50/50">
          <ImageIcon className="w-8 h-8 text-[var(--dim)] mx-auto opacity-60" />
          <p className="font-semibold text-ink">No images detected in this post yet.</p>
          <p className="text-[11px]">
            Paste markdown images like <code className="text-ink">![alt](url)</code> or click &ldquo;Insert New Image&rdquo; above.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {detectedImages.map((img) => {
            const isRowUploading = uploadingSingleUrl === img.originalUrl
            return (
              <div
                key={img.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line-2)] bg-slate-50/70 p-3 hover:border-ink/40 transition-colors shadow-3xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onReplaceImage(img.originalUrl)}
                    className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--line-2)] bg-slate-200 flex items-center justify-center cursor-pointer group hover:ring-2 hover:ring-amber-400 transition-all"
                    title="Click to replace image from library or upload new"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.originalUrl}
                      alt={img.altText || 'Image preview'}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                      onError={(e) => {
                        ;(e.currentTarget as HTMLElement).style.display = 'none'
                      }}
                    />
                    <ImageIcon className="w-5 h-5 text-slate-400 absolute pointer-events-none -z-10" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9.5px] font-bold">
                      Replace
                    </div>
                  </button>
                  <div className="truncate">
                    <span className="font-mono text-xs font-semibold text-ink block truncate" title={img.originalUrl}>
                      {img.originalUrl}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-fg-3 flex-wrap">
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-200/80 font-mono text-2xs text-ink">
                        {img.type}
                      </span>
                      {img.altText && (
                        <span className="truncate italic">
                          Alt: &ldquo;{img.altText}&rdquo;
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onReplaceImage(img.originalUrl)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors cursor-pointer shadow-3xs"
                    title="Choose from Media Library or upload a new asset"
                  >
                    <FolderOpen className="w-3.5 h-3.5 text-blue-link" />
                    <span>Replace Image</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
