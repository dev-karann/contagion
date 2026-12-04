'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  X,
  FileText,
  Clock,
  Hash,
  Globe,
  Check,
  AlertCircle,
  UploadCloud,
  FolderOpen,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import { DownloadableDocument } from '@/db/schema'
import { saveDocumentAction } from '@/app/(admin)/_actions/documentActions'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'
import { uploadMediaAssetClient } from '@/lib/mediaUploadClient'
import { cleanTitleFromFilename } from '@/lib/mediaUtils'
import { Drawer } from '@/components/ui/Drawer'

export interface DocumentModalProps {
  isOpen: boolean
  initialDoc?: DownloadableDocument | null
  onClose: () => void
  onSaved: (doc: DownloadableDocument) => void
  onNotify: (type: 'success' | 'error', msg: string) => void
}

export function DocumentModal({
  isOpen,
  initialDoc,
  onClose,
  onSaved,
  onNotify,
}: DocumentModalProps) {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [fileUrl, setFileUrl] = useState('')
  const [fileName, setFileName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('brochure')
  const [expiryHours, setExpiryHours] = useState(168)
  const [maxDownloads, setMaxDownloads] = useState<string>('')
  const [allowDownload, setAllowDownload] = useState(true)
  const [isEnabled, setIsEnabled] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isAutoSlug, setIsAutoSlug] = useState(true)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (initialDoc) {
      setTitle(initialDoc.title)
      setSlug(initialDoc.slug)
      setFileUrl(initialDoc.fileUrl)
      setFileName(initialDoc.fileName || '')
      setDescription(initialDoc.description || '')
      setCategory(initialDoc.category || 'brochure')
      setExpiryHours(initialDoc.expiryHours || 168)
      setMaxDownloads(initialDoc.maxDownloads !== null && initialDoc.maxDownloads !== undefined ? String(initialDoc.maxDownloads) : '')
      setAllowDownload(initialDoc.allowDownload !== false)
      setIsEnabled(initialDoc.isEnabled)
      setIsAutoSlug(false)
    } else {
      setTitle('')
      setSlug('')
      setFileUrl('')
      setFileName('')
      setDescription('')
      setCategory('brochure')
      setExpiryHours(168)
      setMaxDownloads('')
      setAllowDownload(true)
      setIsEnabled(true)
      setIsAutoSlug(true)
    }
  }, [initialDoc, isOpen])

  if (!isOpen) return null

  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (isAutoSlug && !initialDoc) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
      setSlug(generated)
    }
  }

  const handleDirectFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folderSlug', 'documents')
      fd.append('altText', file.name.replace(/\.pdf$/i, ''))

      const res = await uploadMediaAssetClient(fd)
      if (res.success && res.asset) {
        setFileUrl(res.asset.publicUrl)
        setFileName(res.asset.filename || file.name)
        if (!title.trim()) {
          handleTitleChange(cleanTitleFromFilename(file.name))
        }
        onNotify('success', `File "${file.name}" uploaded successfully!`)
      } else {
        onNotify('error', res.error || 'Failed to upload document file.')
      }
    } catch (err: unknown) {
      onNotify('error', err instanceof Error ? err.message : 'Error uploading file.')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !slug.trim() || !fileUrl.trim()) {
      onNotify('error', 'Please fill in Title, Slug, and Document File URL.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await saveDocumentAction({
        id: initialDoc?.id,
        title,
        slug,
        fileUrl,
        fileName: fileName.trim() || `${slug}.pdf`,
        description,
        category,
        expiryHours: Number(expiryHours) || 168,
        maxDownloads: maxDownloads.trim() ? Number(maxDownloads) : null,
        allowDownload,
        isEnabled,
      })

      if (res.success && res.document) {
        onNotify('success', res.message || 'Document saved successfully.')
        onSaved(res.document)
        onClose()
      } else {
        onNotify('error', res.error || 'Failed to save document.')
      }
    } catch (err: unknown) {
      onNotify('error', err instanceof Error ? err.message : 'Error saving document.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const generatedVarTag = `{{${slug.trim() || 'document'}_url}}`

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        size="xl"
        title={initialDoc ? 'Edit Downloadable Document' : 'Add Downloadable Document'}
        description="Registers unique tokenized download links and automatic global variables."
        badge={
          initialDoc ? (
            <span className="text-3xs font-mono font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Edit
            </span>
          ) : (
            <span className="text-3xs font-mono font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              New
            </span>
          )
        }
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-medium text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="document-drawer-form"
              disabled={isSubmitting}
              className="btn btn-sm !bg-[var(--ink)] !text-[var(--yellow)] hover:brightness-110 px-5 py-2 rounded-xl font-bold text-xs cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Document...' : initialDoc ? 'Save Changes' : 'Create Document'}
            </button>
          </div>
        }
      >
        <form id="document-drawer-form" onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                Document Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. AI Programme Guide (PDF)"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
            </div>

            <div>
              <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                Identifier Slug *
              </label>
              <input
                type="text"
                required
                disabled={Boolean(initialDoc)}
                value={slug}
                onChange={(e) => {
                  setIsAutoSlug(false)
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '_'))
                }}
                placeholder="e.g. programme_guide"
                className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs disabled:bg-slate-100"
              />
            </div>
          </div>

          {/* Generated Global Variable Preview Pill */}
          <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Globe className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span className="text-2xs font-sans">
                Dynamic Variable automatically generated:
              </span>
              <code className="font-mono text-2xs font-medium bg-white px-2 py-0.5 rounded border border-amber-300 truncate">
                {generatedVarTag}
              </code>
            </div>
            <span className="text-3xs font-mono font-medium uppercase tracking-wider text-amber-700 bg-amber-100/70 px-1.5 py-0.5 rounded shrink-0">
              Auto-Registered
            </span>
          </div>

          {/* Target File Selector, Direct Upload & URL */}
          <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50/70 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)]">
                  Document Source File (PDF / Storage) *
                </label>
                <p className="text-3xs text-[var(--dim)]">
                  Upload a PDF directly from your computer or pick from the Media Library.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleDirectFileUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] transition-all cursor-pointer shadow-2xs disabled:opacity-50"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>Upload File</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--ink)] bg-white hover:bg-slate-100 border border-[var(--line-2)] transition-all cursor-pointer shadow-2xs"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Media Library</span>
                </button>
              </div>
            </div>

            {/* Active File Attached Badge */}
            {fileUrl && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-2 text-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-[var(--ink)] block truncate">
                      {fileName || 'Document File Attached'}
                    </span>
                    <span className="font-mono text-3xs text-[var(--dim)] truncate block">
                      {fileUrl}
                    </span>
                  </div>
                </div>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2 py-0.5 rounded bg-white hover:bg-emerald-100 text-emerald-800 font-mono text-3xs border border-emerald-300 transition-colors shrink-0"
                >
                  Preview File ↗
                </a>
              </div>
            )}

            <div>
              <label className="block text-3xs font-mono uppercase tracking-wider text-[var(--dim)] mb-1">
                Direct / CDN Delivery URL
              </label>
              <input
                type="text"
                required
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://... or /downloads/Studio-Incubator-AI-Programme-Guide.pdf"
                className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                  Downloaded File Name
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="Studio-Incubator-AI-Programme-Guide.pdf"
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
                />
              </div>

              <div>
                <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs cursor-pointer"
                >
                  <option value="brochure">Brochure / Prospectus</option>
                  <option value="curriculum">Curriculum &amp; Syllabus</option>
                  <option value="pricing">Fee &amp; Scholarships</option>
                  <option value="research">Case Study / Report</option>
                </select>
              </div>
            </div>
          </div>

          {/* Expiration Configuration */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-xs text-[var(--ink)]">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>Link Security &amp; Expiration Limit</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                  Expiry Duration (Hours) *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="720"
                    required
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-xs font-mono font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpiryHours(48)}
                      className={`px-2 py-1 rounded text-2xs font-mono border cursor-pointer ${expiryHours === 48 ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)] font-medium' : 'bg-white text-[var(--fg-2)] border-[var(--line-2)]'}`}
                    >
                      48h
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpiryHours(72)}
                      className={`px-2 py-1 rounded text-2xs font-mono border cursor-pointer ${expiryHours === 72 ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)] font-medium' : 'bg-white text-[var(--fg-2)] border-[var(--line-2)]'}`}
                    >
                      3d
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpiryHours(168)}
                      className={`px-2 py-1 rounded text-2xs font-mono border cursor-pointer ${expiryHours === 168 ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)] font-medium' : 'bg-white text-[var(--fg-2)] border-[var(--line-2)]'}`}
                    >
                      7d (Default)
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpiryHours(336)}
                      className={`px-2 py-1 rounded text-2xs font-mono border cursor-pointer ${expiryHours === 336 ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)] font-medium' : 'bg-white text-[var(--fg-2)] border-[var(--line-2)]'}`}
                    >
                      14d
                    </button>
                  </div>
                </div>
                <p className="text-3xs text-[var(--dim)] mt-1">
                  Unique links automatically invalidate when this time window passes.
                </p>
              </div>

              <div>
                <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
                  Max Downloads Per Link (Optional)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={maxDownloads}
                  onChange={(e) => setMaxDownloads(e.target.value)}
                  disabled={!allowDownload}
                  placeholder={
                    !allowDownload ? 'N/A (Offline download disabled)' : 'Unlimited (Leave empty)'
                  }
                  className={`w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs font-mono font-medium text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] ${
                    !allowDownload
                      ? 'bg-slate-100 text-[var(--dim)] opacity-70 cursor-not-allowed'
                      : 'bg-white'
                  }`}
                />
                <p className="text-3xs text-[var(--dim)] mt-1">
                  {!allowDownload
                    ? 'Recipients are restricted to in-browser viewing only.'
                    : 'Leave blank to allow unlimited downloads within the expiry window.'}
                </p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-2xs font-mono font-medium uppercase tracking-wider text-[var(--fg-3)] mb-1">
              Description / Internal Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Internal notes about who receives this document and curriculum version..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs resize-none"
            />
          </div>

          {/* Allow Download Toggle Switch */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--line-2)] bg-white">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-[var(--ink)]">Allow File Download (Offline Save)</span>
                {allowDownload ? (
                  <span className="text-3xs font-mono uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded font-medium">
                    Download Allowed
                  </span>
                ) : (
                  <span className="text-3xs font-mono uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded font-medium">
                    View-Only in Browser
                  </span>
                )}
              </div>
              <div className="text-2xs text-[var(--dim)]">
                {allowDownload
                  ? 'Recipients can download and save the offline PDF to their computer or phone.'
                  : 'Restricts offline saving. Recipients can only preview in the secure browser viewer.'}
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={allowDownload}
                onChange={(e) => setAllowDownload(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]" />
            </label>
          </div>

          {/* Active Status Switch */}
          <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--line-2)] bg-white">
            <div>
              <div className="font-semibold text-xs text-[var(--ink)]">Active &amp; Link Generation Allowed</div>
              <div className="text-2xs text-[var(--dim)]">
                When enabled, forms and journey triggers will generate unique expiring links for this document.
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isEnabled}
                onChange={(e) => setIsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--ink)]" />
            </label>
          </div>

        </form>
      </Drawer>

      {/* Media Library Picker Modal */}
      {isMediaPickerOpen && (
        <MediaPickerModal
          isOpen={isMediaPickerOpen}
          title="Select Document from Media Library"
          acceptedTypes="all"
          context="site"
          initialFolderSlug="documents"
          initialTab="browse"
          onClose={() => setIsMediaPickerOpen(false)}
          onSelect={(selected) => {
            setFileUrl(selected.url)
            setFileName(selected.filename)
            if (!title.trim()) {
              handleTitleChange(cleanTitleFromFilename(selected.filename))
            }
            setIsMediaPickerOpen(false)
            onNotify('success', `Selected "${selected.filename}" from Media Library!`)
          }}
        />
      )}
    </>
  )
}

export const DocumentDrawer = DocumentModal
