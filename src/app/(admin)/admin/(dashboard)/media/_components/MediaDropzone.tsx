'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  MediaFolderItem,
  MediaAssetItem,
} from '@/app/(admin)/_actions/mediaActions'
import { uploadMediaAssetClient } from '@/lib/mediaUploadClient'
import {
  checkMediaDuplicatesAction,
  replaceMediaAssetAction,
  type DuplicateMatchItem,
} from '@/app/(admin)/_actions/mediaReplacementActions'
import {
  DuplicateResolutionModal,
  type DuplicateResolutionDecision,
} from './DuplicateResolutionModal'
import {
  Cloud,
  HardDrive,
  X,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  FileText,
  Trash2,
  ArrowRight,
  Image as ImageIcon,
  Film,
  Play,
} from 'lucide-react'

export interface MediaDropzoneProps {
  currentFolder: MediaFolderItem | null
  onUploadSuccess: (newAsset: MediaAssetItem) => void
  onClose?: () => void
  defaultDestination?: 'r2' | 'local'
}

export interface StagedFile {
  id: string
  file: File
  name: string
  size: number
  type: string
  previewUrl?: string
  isImage: boolean
  isPdf: boolean
  isVideo: boolean
}

export interface UploadProgressItem {
  id: string
  name: string
  size: number
  destination: 'r2' | 'local'
  status: 'uploading' | 'completed' | 'error'
  error?: string
}

async function computeFileSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer()
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return ''
  }
}

export const MediaDropzone: React.FC<MediaDropzoneProps> = ({
  currentFolder,
  onUploadSuccess,
  onClose,
  defaultDestination = 'r2',
}) => {
  const [isDragOver, setIsDragOver] = useState(false)
  const [destination, setDestination] = useState<'r2' | 'local'>(defaultDestination)
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadQueue, setUploadQueue] = useState<UploadProgressItem[]>([])
  const [detectedDuplicates, setDetectedDuplicates] = useState<DuplicateMatchItem[]>([])
  const [isDuplicateModalOpen, setIsDuplicateModalOpen] = useState(false)
  const [pendingFilesToUpload, setPendingFilesToUpload] = useState<StagedFile[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      stagedFiles.forEach((sf) => {
        if (sf.previewUrl) URL.revokeObjectURL(sf.previewUrl)
      })
    }
  }, [stagedFiles])

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const stageIncomingFiles = (incoming: FileList | File[]) => {
    const fileArray = Array.from(incoming)
    if (fileArray.length === 0) return

    const newStaged: StagedFile[] = []

    for (const file of fileArray) {
      // Check if already staged (matching name & size)
      const alreadyExists = stagedFiles.some(
        (sf) => sf.name === file.name && sf.size === file.size
      )
      if (alreadyExists) continue

      const ext = (file.name.split('.').pop() || '').toLowerCase()
      const isImage = file.type.startsWith('image/')
      const isPdf = file.type === 'application/pdf' || ext === 'pdf'
      const isVideo =
        file.type.startsWith('video/') ||
        ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
      const previewUrl = (isImage || isVideo) ? URL.createObjectURL(file) : undefined

      newStaged.push({
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl,
        isImage,
        isPdf,
        isVideo,
      })
    }

    if (newStaged.length > 0) {
      setStagedFiles((prev) => [...prev, ...newStaged])
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRemoveStaged = (id: string) => {
    setStagedFiles((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
  }

  const handleClearStaged = () => {
    stagedFiles.forEach((sf) => {
      if (sf.previewUrl) URL.revokeObjectURL(sf.previewUrl)
    })
    setStagedFiles([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleExecuteUpload = async () => {
    if (stagedFiles.length === 0 || isUploading) return

    const filesToUpload = [...stagedFiles]

    // Pre-check for duplicate files in the library using SHA-256 content hash + name
    try {
      const filePayloads = await Promise.all(
        filesToUpload.map(async (sf) => ({
          name: sf.name,
          size: sf.size,
          hash: await computeFileSha256(sf.file),
        }))
      )

      const dupRes = await checkMediaDuplicatesAction({
        files: filePayloads,
        folderId: currentFolder?.id,
      })

      if (dupRes.success && dupRes.duplicates.length > 0) {
        setDetectedDuplicates(dupRes.duplicates)
        setPendingFilesToUpload(filesToUpload)
        setIsDuplicateModalOpen(true)
        return
      }
    } catch (checkErr) {
      console.warn('[handleExecuteUpload] Duplicate check warning:', checkErr)
    }

    // No duplicates detected: proceed directly
    await processUploadQueue(filesToUpload, [])
  }

  const handleDuplicateResolution = async (decisions: DuplicateResolutionDecision[]) => {
    setIsDuplicateModalOpen(false)
    const filesToUpload = [...pendingFilesToUpload]
    setPendingFilesToUpload([])
    setDetectedDuplicates([])

    await processUploadQueue(filesToUpload, decisions)
  }

  const processUploadQueue = async (
    filesToUpload: StagedFile[],
    decisions: DuplicateResolutionDecision[]
  ) => {
    setIsUploading(true)

    // Filter out skipped files
    const skippedNames = new Set(
      decisions.filter((d) => d.action === 'skip').map((d) => d.incomingFile.name)
    )
    const activeFiles = filesToUpload.filter((sf) => !skippedNames.has(sf.name))

    if (activeFiles.length === 0) {
      // Clear staged files and exit if all skipped
      filesToUpload.forEach((sf) => {
        if (sf.previewUrl) URL.revokeObjectURL(sf.previewUrl)
      })
      setStagedFiles([])
      setIsUploading(false)
      return
    }

    // Create queue items
    const newQueueItems: UploadProgressItem[] = activeFiles.map((sf) => ({
      id: sf.id,
      name: sf.name,
      size: sf.size,
      destination,
      status: 'uploading',
    }))

    setUploadQueue((prev) => [...newQueueItems, ...prev])

    // Clear staged files and revoke preview URLs
    filesToUpload.forEach((sf) => {
      if (sf.previewUrl) URL.revokeObjectURL(sf.previewUrl)
    })
    setStagedFiles([])

    // Execute uploads or replacements
    for (const sf of activeFiles) {
      const decision = decisions.find((d) => d.incomingFile.name === sf.name)

      try {
        if (decision && decision.action === 'replace') {
          // In-place replacement
          const formData = new FormData()
          formData.append('assetId', String(decision.existingAsset.id))
          formData.append('file', sf.file)

          const res = await uploadMediaAssetClient(formData)
          if (res.success && res.asset) {
            setUploadQueue((prev) =>
              prev.map((item) => (item.id === sf.id ? { ...item, status: 'completed' } : item))
            )
            onUploadSuccess(res.asset)
          } else {
            setUploadQueue((prev) =>
              prev.map((item) =>
                item.id === sf.id
                  ? { ...item, status: 'error', error: res.error || 'Replacement failed' }
                  : item
              )
            )
          }
        } else {
          // Standard upload or keep_both with renamed suffix
          let uploadFilename = sf.name
          if (decision && decision.action === 'keep_both') {
            const ext = (sf.name.split('.').pop() || '').toLowerCase()
            const base = sf.name.replace(/\.[^/.]+$/, '')
            uploadFilename = `${base}-copy.${ext}`
          }

          const formData = new FormData()
          formData.append('file', sf.file)
          formData.append('filename', uploadFilename)
          formData.append('destination', destination)
          if (currentFolder?.id && currentFolder.id !== 0) {
            formData.append('folderId', String(currentFolder.id))
          }
          if (currentFolder?.slug) {
            formData.append('folderSlug', currentFolder.slug)
          }

          const res = await uploadMediaAssetClient(formData)

          if (res.success && res.asset) {
            setUploadQueue((prev) =>
              prev.map((item) => (item.id === sf.id ? { ...item, status: 'completed' } : item))
            )
            onUploadSuccess(res.asset)
          } else {
            setUploadQueue((prev) =>
              prev.map((item) =>
                item.id === sf.id
                  ? { ...item, status: 'error', error: res.error || 'Upload failed' }
                  : item
              )
            )
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Upload failed'
        setUploadQueue((prev) =>
          prev.map((item) =>
            item.id === sf.id ? { ...item, status: 'error', error: msg } : item
          )
        )
      }
    }

    setIsUploading(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      stageIncomingFiles(e.dataTransfer.files)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-sm space-y-4 font-sans">
      {/* Top Header with Destination Selector and Close */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Target Folder Indicator */}
          <span className="text-xs text-[var(--fg-3)]">
            Target folder:{' '}
            <strong className="text-[var(--ink)] font-mono font-semibold px-2 py-0.5 rounded bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
              {currentFolder
                ? currentFolder.slug === 'others'
                  ? '/ (Bucket Root - Unassigned)'
                  : currentFolder.path
                : '/ (Bucket Root)'}
            </strong>
          </span>

          {/* Storage Driver Selector */}
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
            <button
              type="button"
              onClick={() => setDestination('r2')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-2xs font-mono font-bold transition-all cursor-pointer ${
                destination === 'r2'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <Cloud className="w-3 h-3" />
              <span>Cloudflare R2 {defaultDestination === 'r2' ? '(Default)' : ''}</span>
            </button>

            <button
              type="button"
              onClick={() => setDestination('local')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-2xs font-mono font-bold transition-all cursor-pointer ${
                destination === 'local'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] shadow-2xs'
                  : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              <HardDrive className="w-3 h-3" />
              <span>Local Server {defaultDestination === 'local' ? '(Default)' : ''}</span>
            </button>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-md transition-colors self-end sm:self-auto cursor-pointer"
            title="Close uploader"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Drop Area */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-7 text-center cursor-pointer transition-all duration-200 ${
          isDragOver
            ? 'border-[var(--yellow)] bg-[var(--yellow)]/10 scale-[1.005]'
            : 'border-[var(--line-2)] hover:border-[var(--ink)]/40 bg-[var(--canvas-subtle)]/40 hover:bg-[var(--canvas-subtle)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,application/pdf,.png,.jpg,.jpeg,.webp,.svg,.gif,.avif,.ico,.bmp,.tiff,.tif,.heic,.pdf,.mp4,.mov,.webm,.mkv,.m4v,.avi"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) stageIncomingFiles(e.target.files)
          }}
        />

        <div className="flex flex-col items-center justify-center space-y-2.5">
          <div className="w-11 h-11 rounded-full bg-white shadow-xs border border-[var(--line-2)] flex items-center justify-center text-[var(--ink)]">
            <UploadCloud className="w-5 h-5 text-[var(--ink)]" />
          </div>

          <div>
            <p className="text-sm font-bold text-[var(--ink)]">
              Drag & drop files here, or <span className="underline decoration-[var(--yellow)] decoration-2">browse files</span>
            </p>
            <p className="text-xs text-[var(--dim)] mt-0.5">
              Select files first, then confirm upload below • Destination:{' '}
              <strong className="text-[var(--ink)]">
                {destination === 'r2' ? 'Cloudflare R2 Bucket' : 'Local Storage (/public/uploads)'}
              </strong>{' '}
              • Images, PDFs & Videos (up to 250MB)
            </p>
          </div>
        </div>
      </div>

      {/* Staged Files Preview & Dedicated Upload Button */}
      {stagedFiles.length > 0 && (
        <div className="p-4 rounded-xl border border-[var(--yellow)]/80 bg-[var(--yellow)]/5 space-y-3 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--yellow)]/30 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--ink)] animate-pulse" />
              <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--ink)]">
                Selected for Upload ({stagedFiles.length}{' '}
                {stagedFiles.length === 1 ? 'file' : 'files'})
              </h4>
              <span className="text-2xs text-[var(--fg-3)]">
                • Total:{' '}
                {formatFileSize(
                  stagedFiles.reduce((acc, curr) => acc + curr.size, 0)
                )}
              </span>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleClearStaged}
                disabled={isUploading}
                className="text-2xs font-mono text-[var(--dim)] hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear All</span>
              </button>
            </div>
          </div>

          {/* Staged Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
            {stagedFiles.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-[var(--line-2)] shadow-2xs hover:border-[var(--ink)]/30 transition-all group relative"
              >
                {/* Thumbnail Preview */}
                <div className="w-10 h-10 rounded-md bg-[var(--canvas-subtle)] border border-[var(--line-2)] flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {item.previewUrl && item.isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : item.previewUrl && item.isVideo ? (
                    <div className="relative w-full h-full bg-slate-950 flex items-center justify-center">
                      <video
                        src={item.previewUrl}
                        className="w-full h-full object-cover opacity-60"
                        preload="metadata"
                        muted
                      />
                      <Play className="w-3.5 h-3.5 text-white absolute fill-white" />
                    </div>
                  ) : item.isPdf ? (
                    <FileText className="w-5 h-5 text-red-600" />
                  ) : item.isVideo ? (
                    <Film className="w-5 h-5 text-purple-600" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-[var(--dim)]" />
                  )}
                </div>

                {/* Info & Editable Filename */}
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const newName = e.target.value
                      setStagedFiles((prev) =>
                        prev.map((sf) => (sf.id === item.id ? { ...sf, name: newName } : sf))
                      )
                    }}
                    placeholder="Filename..."
                    className="w-full px-1.5 py-0.5 text-2xs font-mono font-semibold text-[var(--ink)] bg-slate-50 border border-[var(--line-2)] rounded focus:bg-white focus:border-[var(--yellow)] focus:outline-none transition-all truncate"
                    title="Click to edit filename before uploading"
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-3xs text-[var(--dim)]">
                      {formatFileSize(item.size)}
                    </span>
                    <span className="font-mono text-3xs px-1.5 py-0.2 rounded bg-[var(--canvas-subtle)] text-[var(--fg-3)] border border-[var(--line-2)] uppercase">
                      {destination}
                    </span>
                  </div>
                </div>

                {/* Remove Single File Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveStaged(item.id)}
                  disabled={isUploading}
                  className="p-1 text-[var(--dim)] hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer disabled:opacity-40"
                  title="Remove file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Dedicated Upload Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="text-2xs text-[var(--fg-3)]">
              Files are ready to upload to{' '}
              <strong className="text-[var(--ink)]">
                {destination === 'r2' ? 'Cloudflare R2' : 'Local Storage'}
              </strong>
              . Click the button to proceed.
            </div>

            <button
              type="button"
              onClick={handleExecuteUpload}
              disabled={isUploading || stagedFiles.length === 0}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--yellow)] text-[var(--ink)] hover:bg-[#fff945] shadow-xs hover:shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <svg
                    className="animate-spin h-3.5 w-3.5 text-[var(--ink)]"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8v8H4z"
                    />
                  </svg>
                  <span>Uploading {stagedFiles.length} {stagedFiles.length === 1 ? 'file' : 'files'}...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4 text-[var(--ink)]" />
                  <span>
                    Upload {stagedFiles.length}{' '}
                    {stagedFiles.length === 1 ? 'File' : 'Files'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink)]" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Upload Results Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[var(--line-2)]">
          <div className="flex items-center justify-between text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            <span>Upload Results ({uploadQueue.length})</span>
            <button
              type="button"
              onClick={() => setUploadQueue([])}
              className="text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
            >
              Clear Results
            </button>
          </div>

          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
            {uploadQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-xs"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.status === 'uploading' && (
                    <svg
                      className="animate-spin h-3.5 w-3.5 text-[var(--ink)] flex-shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                  )}
                  {item.status === 'completed' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  )}
                  {item.status === 'error' && (
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}

                  <span className="truncate font-medium text-[var(--ink)] max-w-[200px] sm:max-w-xs">
                    {item.name}
                  </span>
                  <span className="font-mono text-2xs text-[var(--dim)]">({formatFileSize(item.size)})</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-3xs px-2 py-0.5 rounded bg-white border border-[var(--line-2)] text-[var(--fg-3)] uppercase">
                    {item.destination}
                  </span>
                  {item.status === 'uploading' && (
                    <span className="font-mono text-2xs text-[var(--ink)] font-semibold">
                      Uploading...
                    </span>
                  )}
                  {item.status === 'completed' && (
                    <span className="font-mono text-2xs text-emerald-700 font-semibold">
                      Saved ✓
                    </span>
                  )}
                  {item.status === 'error' && (
                    <span className="font-mono text-2xs text-red-600 font-semibold">
                      {item.error || 'Failed'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Duplicate Resolution Modal */}
      <DuplicateResolutionModal
        isOpen={isDuplicateModalOpen}
        duplicates={detectedDuplicates}
        filesToUpload={pendingFilesToUpload.map((sf) => sf.file)}
        onClose={() => {
          setIsDuplicateModalOpen(false)
          setPendingFilesToUpload([])
          setDetectedDuplicates([])
        }}
        onResolve={handleDuplicateResolution}
      />
    </div>
  )
}
