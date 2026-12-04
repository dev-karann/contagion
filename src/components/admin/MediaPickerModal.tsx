'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  MediaFolderItem,
  MediaAssetItem,
  getMediaFolders,
  getMediaAssets,
  renameMediaAssetAction,
  createMediaFolderAction,
} from '@/app/(admin)/_actions/mediaActions'
import { cleanTitleFromFilename } from '@/lib/mediaUtils'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { MediaDropzone } from '@/app/(admin)/admin/(dashboard)/media/_components/MediaDropzone'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { PdfThumbnail } from '@/components/admin/PdfThumbnail'
import {
  X,
  Search,
  Check,
  UploadCloud,
  Folder,
  FolderTree,
  FileText,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  ArrowRight,
  Plus,
  Play,
  Filter,
  LayoutGrid,
} from 'lucide-react'

export interface MediaPickerModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (selected: {
    url: string
    altText: string
    filename: string
    asset?: MediaAssetItem
  }) => void
  title?: string
  acceptedTypes?: 'image' | 'video' | 'caption' | 'document' | 'all'
  context?: 'seo' | 'site' | 'blog' | 'student' | 'faculty' | 'auto'
  initialFolderSlug?: string
  initialTab?: 'browse' | 'upload'
}

/**
 * Intelligent folder resolver:
 * Matches explicit props, contextual area (SEO, Site, Blog, etc.), URL path, or modal title.
 */
function resolveDefaultFolderSlug(
  folderList: MediaFolderItem[],
  explicitSlug?: string,
  ctx?: string,
  modalTitle?: string
): string {
  if (explicitSlug && explicitSlug !== 'campus-studio') {
    const match = folderList.find((f) => f.slug === explicitSlug)
    if (match) return match.slug
  }
  const ctxMap: Record<string, string> = {
    seo: 'seo-social', site: 'site-assets', blog: 'blog-assets',
    student: 'student-work', faculty: 'faculty',
  }
  if (ctx && ctxMap[ctx]) {
    const f = folderList.find((x) => x.slug === ctxMap[ctx] || x.slug.includes(ctx))
    if (f) return f.slug
  }
  if (typeof window !== 'undefined') {
    const path = (window.location.pathname || '').toLowerCase()
    for (const [k, v] of Object.entries(ctxMap)) {
      if (path.includes(`/admin/${k}`)) {
        const f = folderList.find((x) => x.slug === v || x.slug.includes(k))
        if (f) return f.slug
      }
    }
  }
  const t = (modalTitle || '').toLowerCase()
  for (const [k, v] of Object.entries(ctxMap)) {
    if (t.includes(k)) {
      const f = folderList.find((x) => x.slug === v || x.slug.includes(k))
      if (f) return f.slug
    }
  }
  return (
    folderList.find((f) => f.slug === explicitSlug)?.slug ||
    folderList.find((f) => f.slug === 'site-assets')?.slug ||
    folderList[0]?.slug ||
    'campus-studio'
  )
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = 'Select Media Asset',
  acceptedTypes = 'all',
  context,
  initialFolderSlug,
  initialTab = 'browse',
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'upload'>(initialTab)
  const [folders, setFolders] = useState<MediaFolderItem[]>([])
  const [currentFolderSlug, setCurrentFolderSlug] = useState<string>('')
  const [assets, setAssets] = useState<MediaAssetItem[]>([])
  const [selectedAsset, setSelectedAsset] = useState<MediaAssetItem | null>(null)
  const [customFilename, setCustomFilename] = useState<string>('')
  const [customAltText, setCustomAltText] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current')
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'document'>(
    acceptedTypes === 'image' ? 'image' : acceptedTypes === 'video' ? 'video' : acceptedTypes === 'document' ? 'document' : 'all'
  )
  const [isCreatingFolder, setIsCreatingFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [isSubmittingFolder, setIsSubmittingFolder] = useState(false)
  const [folderError, setFolderError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [customDomain, setCustomDomain] = useState<string | null>(null)
  const [publicEdgeUrl, setPublicEdgeUrl] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab)
    }
  }, [isOpen, initialTab])

  // Load folders & settings when modal opens
  useEffect(() => {
    if (!isOpen) return
    let active = true

    const loadData = async () => {
      setIsLoading(true)
      try {
        const [fetchedFolders, settings] = await Promise.all([
          getMediaFolders(),
          getCampusSettingsAction().catch(() => null),
        ])

        if (!active) return

        if (settings) {
          setCustomDomain(settings.r2CustomDomain || null)
          setPublicEdgeUrl(settings.publicEdgeUrl || null)
        }

        setFolders(fetchedFolders)

        // Automatically resolve folder based on context, URL or title
        const detectedSlug = resolveDefaultFolderSlug(
          fetchedFolders,
          initialFolderSlug,
          context,
          title
        )

        setCurrentFolderSlug(detectedSlug)

        const folderObj = fetchedFolders.find((f) => f.slug === detectedSlug)
        const fetchedAssets = await getMediaAssets({
          folderId: folderObj?.id,
        })
        if (!active) return
        setAssets(fetchedAssets)
      } catch (err) {
        console.error('Failed to load media picker data:', err)
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadData()
    return () => {
      active = false
    }
  }, [isOpen, initialFolderSlug, context, title])

  // Reset selected state on close
  useEffect(() => {
    if (!isOpen) {
      setSelectedAsset(null)
      setCustomFilename('')
      setCustomAltText('')
      setSearchQuery('')
      setActiveTab('browse')
      setIsCreatingFolder(false)
      setNewFolderName('')
      setFolderError(null)
      setTypeFilter(acceptedTypes === 'image' ? 'image' : acceptedTypes === 'video' ? 'video' : acceptedTypes === 'document' ? 'document' : 'all')
    }
  }, [isOpen, acceptedTypes])

  // Update filename and alt text states when selected asset changes
  useEffect(() => {
    if (selectedAsset) {
      setCustomFilename(selectedAsset.filename || '')
      setCustomAltText(selectedAsset.altText || cleanTitleFromFilename(selectedAsset.filename))
    } else {
      setCustomFilename('')
      setCustomAltText('')
    }
  }, [selectedAsset])

  if (!isOpen || !mounted) return null

  const totalAssetsCount = folders.reduce((sum, f) => sum + (f.assetCount || 0), 0)
  const isAllFolder = currentFolderSlug === 'all'
  const currentFolder = isAllFolder
    ? null
    : folders.find((f) => f.slug === currentFolderSlug) || folders[0] || null

  // Resolve Asset Delivery URL (local uploads/images vs R2 / custom CDN)
  const resolveAssetUrl = (asset: MediaAssetItem): string => {
    if (
      asset.publicUrl &&
      (asset.publicUrl.startsWith('/uploads/') ||
        asset.publicUrl.startsWith('/images/') ||
        (asset.publicUrl.startsWith('/') && !asset.publicUrl.startsWith('//')))
    ) {
      return asset.publicUrl
    }
    if (asset.publicUrl && (asset.publicUrl.startsWith('http://') || asset.publicUrl.startsWith('https://'))) {
      return asset.publicUrl
    }
    if (customDomain && customDomain.trim()) {
      const cleanDomain = customDomain.trim().replace(/\/$/, '')
      return `${cleanDomain}/${asset.key}`
    }
    if (publicEdgeUrl && publicEdgeUrl.trim()) {
      const cleanEdge = publicEdgeUrl.trim().replace(/\/$/, '')
      return `${cleanEdge}/${asset.key}`
    }
    return asset.publicUrl || `/${asset.key}`
  }

  // Switch folder
  const handleSelectFolder = async (slug: string) => {
    setCurrentFolderSlug(slug)
    const isAll = slug === 'all'
    if (isAll) {
      setSearchScope('all')
    } else {
      setSearchScope('current')
    }
    setIsLoading(true)
    try {
      const isOthers = slug === 'others' || slug === 'unassigned'
      const folder = folders.find((f) => f.slug === slug)
      const fetched = await getMediaAssets({
        folderId: isAll ? undefined : (isOthers ? null : folder?.id),
        folderSlug: isAll ? 'all' : slug,
        search: searchQuery,
      })
      setAssets(fetched)
    } finally {
      setIsLoading(false)
    }
  }

  // Search filter (supports searching within current folder OR across all folders)
  const handleSearch = async (query: string, scopeOverride?: 'current' | 'all') => {
    setSearchQuery(query)
    const effectiveScope = scopeOverride ?? searchScope
    setIsLoading(true)
    try {
      const isAll = effectiveScope === 'all' || currentFolderSlug === 'all'
      const isOthers = currentFolderSlug === 'others' || currentFolderSlug === 'unassigned'
      const fetched = await getMediaAssets({
        folderId: isAll ? undefined : (isOthers ? null : currentFolder?.id),
        folderSlug: isAll ? 'all' : currentFolderSlug,
        search: query,
      })
      setAssets(fetched)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Inline Folder Creation
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFolderName.trim() || isSubmittingFolder) return
    setIsSubmittingFolder(true)
    setFolderError(null)
    try {
      const res = await createMediaFolderAction({ name: newFolderName.trim() })
      if (res.success && res.folder) {
        setFolders((prev) => [...prev, res.folder!])
        setCurrentFolderSlug(res.folder.slug)
        setAssets([])
        setIsCreatingFolder(false)
        setNewFolderName('')
      } else {
        setFolderError(res.error || 'Failed to create folder')
      }
    } catch (err: unknown) {
      setFolderError(err instanceof Error ? err.message : 'Error creating folder')
    } finally {
      setIsSubmittingFolder(false)
    }
  }

  // When a new asset is uploaded via dropzone inside modal
  const handleAssetUploaded = (newAsset: MediaAssetItem) => {
    setAssets((prev) => [newAsset, ...prev])
    setSelectedAsset(newAsset)
    setActiveTab('browse')
  }

  const isVideoAsset = (mimeType: string, filename: string): boolean => {
    if (mimeType.startsWith('video/')) return true
    const ext = (filename.split('.').pop() || '').toLowerCase()
    return ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)
  }

  // Filtered by accepted types and user gallery type filter
  const displayedAssets = assets.filter((asset) => {
    const ext = (asset.filename.split('.').pop() || '').toLowerCase()
    const isVideo = isVideoAsset(asset.mimeType, asset.filename)
    const isImage = asset.mimeType.startsWith('image/')
    const isDoc = asset.mimeType === 'application/pdf' || ext === 'pdf'
    const isCaption = ['vtt', 'srt'].includes(ext) || asset.mimeType.includes('vtt')
    if (acceptedTypes === 'image' && !isImage) return false
    if (acceptedTypes === 'video' && !isVideo) return false
    if (acceptedTypes === 'caption' && !isCaption) return false
    if (acceptedTypes === 'document' && !isDoc) return false
    if (typeFilter === 'image') return isImage
    if (typeFilter === 'video') return isVideo
    if (typeFilter === 'document') return isDoc
    return true
  })

  // Ensure full absolute URL (including origin for local uploads)
  const toFullUrl = (url: string): string => {
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    if (typeof window !== 'undefined') {
      const origin = window.location.origin
      return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
    }
    return url
  }

  // Confirm selection
  const handleConfirm = async () => {
    if (!selectedAsset) return

    let finalAsset = selectedAsset
    const trimmedFilename = customFilename.trim()
    if (trimmedFilename && trimmedFilename !== selectedAsset.filename) {
      try {
        const renameRes = await renameMediaAssetAction({
          assetId: selectedAsset.id,
          filename: trimmedFilename,
        })
        if (renameRes.success && renameRes.asset) {
          finalAsset = renameRes.asset
        }
      } catch (err) {
        console.warn('Failed to rename asset on select:', err)
      }
    }

    const finalUrl = resolveAssetUrl(finalAsset)
    onSelect({
      url: finalUrl,
      altText: customAltText.trim() || finalAsset.altText || cleanTitleFromFilename(finalAsset.filename),
      filename: finalAsset.filename,
      asset: finalAsset,
    })
    onClose()
  }

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const modalContent = (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-5xl h-[88vh] max-h-[820px] bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] flex flex-col overflow-hidden">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)] shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[var(--yellow)] shadow-xs" />
            <h3 className="text-sm sm:text-base font-semibold text-[var(--ink)]">{title}</h3>
            <span className="font-mono text-2xs px-2.5 py-0.5 rounded-full bg-[var(--yellow)]/30 border border-[var(--yellow)]/60 text-[var(--ink)] font-medium">
              Media Picker
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1.5 rounded-lg hover:bg-black/5 transition-colors cursor-pointer"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs (Browse vs Upload) */}
        <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 border-b border-[var(--line-2)] bg-white shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('browse')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'browse'
                ? 'border-[var(--ink)] text-[var(--ink)]'
                : 'border-transparent text-[var(--fg-3)] hover:text-[var(--ink)]'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>Browse Library</span>
            <span className="ml-1 font-mono text-3xs px-1.5 py-0.2 rounded-full bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
              {displayedAssets.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'upload'
                ? 'border-[var(--ink)] text-[var(--ink)]'
                : 'border-transparent text-[var(--fg-3)] hover:text-[var(--ink)]'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload New</span>
            <span className="ml-1 font-mono text-3xs px-1.5 py-0.2 rounded-full bg-[var(--yellow)] text-[var(--ink)] font-medium">
              Direct
            </span>
          </button>
        </div>

        {/* Modal Body: Left Content Area + Right Folders Sidebar */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0 bg-white">
          {activeTab === 'browse' ? (
            <>
              {/* LEFT / MAIN COLUMN: Search Bar & Media Asset Grid */}
              <div className="flex-1 flex flex-col min-w-0 bg-[var(--canvas-subtle)]/30 overflow-hidden">
                {/* Search Bar, Filter Select & Active Folder Info */}
                <div className="p-3 sm:p-4 border-b border-[var(--line-2)] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[var(--ink)] shrink-0" />
                    <span className="text-xs font-bold text-[var(--ink)] truncate">
                      {isAllFolder || searchScope === 'all' ? 'All Assets' : currentFolder?.name || 'All Media'}
                    </span>
                    <span className="font-mono text-3xs px-2 py-0.5 rounded-full bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-[var(--fg-2)] shrink-0">
                      {displayedAssets.length} asset{displayedAssets.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {/* Search Bar & Type Filter Select */}
                  <div className="flex items-center gap-2 flex-1 sm:max-w-xl justify-end flex-wrap sm:flex-nowrap">
                    {/* Search Scope Switcher (This Folder vs All Folders) */}
                    {!isAllFolder && (
                      <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-2xs font-mono shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchScope('current')
                            handleSearch(searchQuery, 'current')
                          }}
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                            searchScope === 'current'
                              ? 'bg-white text-[var(--ink)] font-bold shadow-2xs'
                              : 'text-[var(--dim)] hover:text-[var(--ink)]'
                          }`}
                        >
                          This Folder
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchScope('all')
                            handleSearch(searchQuery, 'all')
                          }}
                          className={`px-2 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                            searchScope === 'all'
                              ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-2xs'
                              : 'text-[var(--dim)] hover:text-[var(--ink)]'
                          }`}
                          title="Search across all folders in library"
                        >
                          All Folders
                        </button>
                      </div>
                    )}

                    <div className="w-28 shrink-0">
                      <CustomSelect
                        value={typeFilter}
                        onChange={(val) => setTypeFilter(val as 'all' | 'image' | 'video' | 'document')}
                        options={[
                          { value: 'all', label: 'All Files' },
                          { value: 'image', label: 'Images' },
                          { value: 'video', label: 'Videos' },
                          { value: 'document', label: 'PDFs' },
                        ]}
                        sizeVariant="sm"
                        icon={<Filter className="w-3.5 h-3.5 text-[var(--dim)]" />}
                      />
                    </div>

                    <div className="relative flex-1 min-w-[140px]">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--dim)] pointer-events-none" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder={
                          isAllFolder || searchScope === 'all'
                            ? 'Search all assets...'
                            : `Search in ${currentFolder?.name || 'folder'}...`
                        }
                        className="w-full pl-9 pr-8 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)]/50 text-[var(--ink)] placeholder:text-[var(--dim)] focus:bg-white focus:border-[var(--yellow)] transition-all"
                        style={{ outline: 'none' }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => handleSearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] text-xs cursor-pointer p-0.5"
                          title="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Asset Grid Explorer */}
                <div className="flex-1 overflow-y-auto p-4 min-h-0">
                  {isLoading ? (
                    <div className="h-64 flex flex-col items-center justify-center font-mono text-xs text-[var(--dim)] gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[var(--ink)]" />
                      <span>Loading media library assets...</span>
                    </div>
                  ) : displayedAssets.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-white rounded-xl border border-[var(--line-2)]">
                      <div className="w-10 h-10 rounded-full bg-[var(--canvas-subtle)] flex items-center justify-center text-[var(--dim)] mb-2">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-[var(--ink)]">
                        {searchQuery.trim()
                          ? `No assets found matching "${searchQuery}" ${isAllFolder || searchScope === 'all' ? 'in library' : `in ${currentFolder?.name || 'this folder'}`}`
                          : `No media assets in ${isAllFolder ? 'library' : currentFolder?.name || 'this folder'}`}
                      </p>
                      <p className="text-2xs text-[var(--dim)] mt-1 max-w-sm">
                        {searchQuery.trim() && searchScope === 'current' && !isAllFolder
                          ? `We couldn't find "${searchQuery}" in ${currentFolder?.name || 'this folder'}. Try searching across all folders or select another folder.`
                          : 'Select another folder from the right panel or click "Upload to this folder" to add a file.'}
                      </p>
                      <div className="flex items-center gap-2 mt-3 flex-wrap justify-center">
                        {searchQuery.trim() && searchScope === 'current' && !isAllFolder && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchScope('all')
                              handleSearch(searchQuery, 'all')
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--yellow)] text-[var(--ink)] cursor-pointer hover:bg-[#fff945] transition-colors shadow-2xs"
                          >
                            <Search className="w-3.5 h-3.5" />
                            <span>Search &ldquo;{searchQuery}&rdquo; in All Folders</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveTab('upload')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[var(--canvas-subtle)] hover:bg-[var(--yellow)] text-[var(--ink)] border border-[var(--line-2)] cursor-pointer transition-colors shadow-2xs"
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload to {isAllFolder ? 'library' : currentFolder?.name || 'this folder'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsCreatingFolder(true)
                            setNewFolderName('')
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-[var(--line-2)] hover:border-[var(--ink)] text-[var(--ink)] cursor-pointer transition-colors shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>New Folder</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {displayedAssets.map((asset) => {
                        const isSelected = selectedAsset?.id === asset.id
                        const isPdf = asset.mimeType === 'application/pdf'
                        const isVideo = isVideoAsset(asset.mimeType, asset.filename)
                        const assetUrl = resolveAssetUrl(asset)

                        return (
                          <div
                            key={asset.id}
                            onClick={() => setSelectedAsset(asset)}
                            onDoubleClick={handleConfirm}
                            className={`group relative flex flex-col rounded-xl overflow-hidden border bg-white cursor-pointer transition-all ${
                              isSelected
                                ? 'border-[var(--yellow)] ring-2 ring-[var(--yellow)] shadow-sm scale-[1.01]'
                                : 'border-[var(--line-2)] hover:border-[var(--ink)]/40 hover:shadow-2xs'
                            }`}
                          >
                            {/* Thumbnail */}
                            <div className="relative aspect-square w-full bg-[var(--canvas-subtle)] flex items-center justify-center overflow-hidden">
                              {isPdf ? (
                                <PdfThumbnail
                                  url={toFullUrl(assetUrl)}
                                  filename={asset.filename}
                                />
                              ) : isVideo ? (
                                <div className="relative w-full h-full bg-slate-950 flex items-center justify-center">
                                  <video
                                    src={assetUrl}
                                    className="w-full h-full object-contain"
                                    preload="metadata"
                                    muted
                                  />
                                  <Play className="w-5 h-5 text-white absolute fill-white opacity-85" />
                                </div>
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={assetUrl}
                                  alt={asset.altText || asset.filename}
                                  className="w-full h-full object-contain p-2 transition-transform group-hover:scale-105"
                                  loading="lazy"
                                  onError={(e) => {
                                    const target = e.currentTarget
                                    target.style.display = 'none'
                                  }}
                                />
                              )}

                              {/* Selected Checkmark Badge */}
                              {isSelected && (
                                <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shadow-xs">
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                              )}
                            </div>

                            {/* Card Info */}
                            <div className="p-2 border-t border-[var(--line-2)] bg-white space-y-0.5">
                              <div
                                className="text-2xs font-bold text-[var(--ink)] truncate"
                                title={asset.filename}
                              >
                                {asset.filename}
                              </div>
                              <div className="flex items-center justify-between font-mono text-3xs text-[var(--dim)]">
                                <span>{formatSize(asset.filesize)}</span>
                                {asset.width && asset.height && (
                                  <span>{asset.width}×{asset.height}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            /* UPLOAD TAB */
            <div className="flex-1 p-5 sm:p-6 overflow-y-auto bg-[var(--canvas-subtle)]/30 min-h-0">
              <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex items-center gap-2 text-xs text-[var(--ink)] bg-white p-3.5 rounded-xl border border-[var(--line-2)]">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    Upload destination:{' '}
                    <span className="font-bold underline text-[var(--ink)]">
                      {currentFolder?.name || 'Media Library'}
                    </span>
                    {' '}(Select another folder on the right to change target).
                  </span>
                </div>

                <MediaDropzone
                  currentFolder={currentFolder}
                  onUploadSuccess={handleAssetUploaded}
                />
              </div>
            </div>
          )}

          {/* RIGHT SIDEBAR: Folders Navigation Panel */}
          <div className="w-full md:w-60 lg:w-64 border-t md:border-t-0 md:border-l border-[var(--line-2)] bg-white flex flex-col shrink-0 select-none overflow-hidden">
            {/* Folders Panel Header */}
            <div className="px-3.5 py-3 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]/70 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                <FolderTree className="w-3.5 h-3.5 text-[var(--ink)]" />
                <span className="text-xs font-bold text-[var(--ink)] uppercase tracking-wider font-mono">
                  Folders
                </span>
                <span className="font-mono text-3xs px-1.5 py-0.2 rounded bg-white border border-[var(--line-2)] text-[var(--dim)]">
                  {folders.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingFolder((prev) => !prev)
                  setNewFolderName('')
                  setFolderError(null)
                }}
                title="Create new folder"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-2xs font-semibold font-mono bg-white hover:bg-[var(--yellow)] text-[var(--ink)] border border-[var(--line-2)] hover:border-[var(--yellow)] transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                <Plus className="w-3 h-3" />
                <span>New</span>
              </button>
            </div>

            {/* Inline Folder Creation Form */}
            {isCreatingFolder && (
              <form
                onSubmit={handleCreateFolder}
                className="p-2.5 border-b border-[var(--yellow)]/60 bg-[var(--yellow)]/10 space-y-2 animate-in fade-in duration-150 shrink-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xs font-bold text-[var(--ink)]">Create New Folder</span>
                  <button
                    type="button"
                    onClick={() => setIsCreatingFolder(false)}
                    className="text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  autoFocus
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Banners or Portfolios"
                  className="w-full px-2 py-1 text-xs rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none"
                />
                {folderError && (
                  <p className="text-3xs text-red-600 font-medium">{folderError}</p>
                )}
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsCreatingFolder(false)}
                    className="px-2 py-0.5 text-2xs text-[var(--fg-2)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingFolder || !newFolderName.trim()}
                    className="px-2.5 py-1 text-2xs font-bold rounded-md bg-[var(--ink)] text-white hover:bg-[var(--ink)]/90 disabled:opacity-50 cursor-pointer shadow-2xs"
                  >
                    {isSubmittingFolder ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            )}

            {/* Vertical Folder List */}
            <div className="flex-1 overflow-y-auto p-2.5 space-y-1 min-h-[140px] max-h-[380px] md:max-h-none">
              {/* All Assets Virtual Category (Matches Media Library) */}
              <button
                type="button"
                onClick={() => handleSelectFolder('all')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left cursor-pointer group mb-1.5 pb-2.5 border-b border-[var(--line-2)] ${
                  isAllFolder
                    ? 'bg-[var(--ink)] text-white shadow-2xs font-semibold'
                    : 'text-[var(--ink)] hover:bg-[var(--canvas-subtle)] font-medium'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <LayoutGrid
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      isAllFolder
                        ? 'text-[var(--yellow)] fill-[var(--yellow)]'
                        : 'text-[var(--dim)] group-hover:text-[var(--ink)]'
                    }`}
                  />
                  <span className="truncate">All Assets</span>
                </div>
                <span
                  className={`font-mono text-3xs px-1.5 py-0.2 rounded-md shrink-0 ml-1.5 ${
                    isAllFolder
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-[var(--fg-3)]'
                  }`}
                >
                  {totalAssetsCount}
                </span>
              </button>

              {folders.map((f) => {
                const isSelected = currentFolderSlug === f.slug
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleSelectFolder(f.slug)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left cursor-pointer group ${
                      isSelected
                        ? 'bg-[var(--ink)] text-white shadow-2xs font-semibold'
                        : 'text-[var(--ink)] hover:bg-[var(--canvas-subtle)] font-medium'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Folder
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isSelected
                            ? 'text-[var(--yellow)] fill-[var(--yellow)]'
                            : 'text-[var(--dim)] group-hover:text-[var(--ink)]'
                        }`}
                      />
                      <span className="truncate">{f.name}</span>
                    </div>
                    <span
                      className={`font-mono text-3xs px-1.5 py-0.2 rounded-md shrink-0 ml-1.5 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-[var(--fg-3)]'
                      }`}
                    >
                      {f.assetCount}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Upload to active folder button at bottom of sidebar */}
            <div className="p-3 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] transition-all shadow-2xs cursor-pointer"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span className="truncate">{isAllFolder ? 'Upload New File' : 'Upload to this folder'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Bottom / Selected Preview Bar */}
        <div className="p-3.5 sm:p-4 border-t border-[var(--line-2)] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          {/* Selected Asset Details */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {selectedAsset ? (
              <>
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-[var(--line-2)] bg-[var(--canvas-subtle)] flex-shrink-0 flex items-center justify-center">
                  {selectedAsset.mimeType === 'application/pdf' ? (
                    <PdfThumbnail
                      url={toFullUrl(resolveAssetUrl(selectedAsset))}
                      filename={selectedAsset.filename}
                      compact
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveAssetUrl(selectedAsset)}
                      alt={selectedAsset.filename}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold mb-0.5">
                      Filename
                    </label>
                    <input
                      type="text"
                      value={customFilename}
                      onChange={(e) => setCustomFilename(e.target.value)}
                      placeholder="Filename..."
                      className="w-full px-2.5 py-1 text-2xs font-mono rounded-md border border-[var(--line-2)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] transition-all bg-white"
                      style={{ outline: 'none' }}
                    />
                  </div>
                  <div>
                    <label className="block text-3xs font-mono uppercase tracking-wider text-[var(--dim)] font-semibold mb-0.5">
                      Alt Text
                    </label>
                    <input
                      type="text"
                      value={customAltText}
                      onChange={(e) => setCustomAltText(e.target.value)}
                      placeholder={`Default: ${cleanTitleFromFilename(selectedAsset.filename)}`}
                      className="w-full px-2.5 py-1 text-2xs rounded-md border border-[var(--line-2)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] transition-all bg-white"
                      style={{ outline: 'none' }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <span className="text-xs text-[var(--dim)] italic">
                Click an asset to select, or double-click to confirm immediately.
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line-2)] transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedAsset}
              className="px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] transition-all shadow-xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Select Asset
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default MediaPickerModal
