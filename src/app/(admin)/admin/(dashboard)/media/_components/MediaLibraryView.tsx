'use client'

import React, { useState, useEffect, useTransition, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  MediaFolderItem,
  MediaAssetItem,
  getMediaAssets,
  getMediaFolders,
  renameMediaFolderAction,
  deleteMediaFolderAction,
  syncMediaWithR2Action,
  syncLocalMediaAction,
  bulkDeleteMediaAssetsAction,
  bulkMoveMediaAssetsAction,
} from '@/app/(admin)/_actions/mediaActions'
import { BreadcrumbsHeader } from './BreadcrumbsHeader'
import { FolderSidebar } from './FolderSidebar'
import { MediaDropzone } from './MediaDropzone'
import { AssetToolbar, SortOption } from './AssetToolbar'
import { AssetPagination } from './AssetPagination'
import { AssetGrid } from './AssetGrid'
import { AssetList } from './AssetList'
import { AssetDetailSheet } from './AssetDetailSheet'
import { CreateFolderModal } from './CreateFolderModal'
import { BulkMoveModal, BulkDeleteModal } from './BulkActionModals'
import { MediaLightbox } from '@/components/ui/MediaLightbox'
import { FolderInput, Trash2, X } from 'lucide-react'

interface MediaLibraryViewProps {
  initialFolders: MediaFolderItem[]
  initialAssets: MediaAssetItem[]
  initialFolderSlug: string
  initialView?: 'grid' | 'list'
  initialSearch?: string
  customDomain?: string | null
  publicEdgeUrl?: string | null
  storageDriver?: 'r2' | 'local'
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({
  initialFolders,
  initialAssets,
  initialFolderSlug,
  initialView = 'grid',
  initialSearch = '',
  customDomain,
  publicEdgeUrl,
  storageDriver = 'r2',
}) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // State
  const [folders, setFolders] = useState<MediaFolderItem[]>(initialFolders)
  const [currentFolderSlug, setCurrentFolderSlug] = useState<string>(initialFolderSlug)
  const [assets, setAssets] = useState<MediaAssetItem[]>(initialAssets)
  const [allAssetsList, setAllAssetsList] = useState<MediaAssetItem[]>(
    initialFolderSlug === 'all' ? initialAssets : []
  )

  useEffect(() => {
    if (initialFolderSlug === 'all') {
      setAllAssetsList(initialAssets)
    } else {
      getMediaAssets({ folderSlug: 'all' })
        .then((res) => setAllAssetsList(res))
        .catch(() => {})
    }
  }, [initialAssets, initialFolderSlug])

  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialView)
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video' | 'document'>('all')
  const [sortBy, setSortBy] = useState<SortOption>('date-desc')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(50)

  const [selectedAsset, setSelectedAsset] = useState<MediaAssetItem | null>(null)
  const [lightboxAssetId, setLightboxAssetId] = useState<number | null>(null)
  const [isDropzoneOpen, setIsDropzoneOpen] = useState(false)
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false)
  const [isSyncingR2, setIsSyncingR2] = useState(false)
  const [isSyncingLocal, setIsSyncingLocal] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Multi-Selection State for Bulk Actions
  const [selectedAssetIds, setSelectedAssetIds] = useState<number[]>([])
  const [isBulkMoveOpen, setIsBulkMoveOpen] = useState(false)
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false)
  const [isBulkOperating, setIsBulkOperating] = useState(false)

  // Current folder object (null when viewing 'All Assets')
  const currentFolder = useMemo(() => {
    if (currentFolderSlug === 'all') return null
    return folders.find((f) => f.slug === currentFolderSlug) || folders[0] || null
  }, [folders, currentFolderSlug])

  // Show Toast
  const showToast = (message: string) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((cur) => (cur === message ? null : cur))
    }, 3200)
  }

  // Handle Synchronizing with Cloudflare R2 Bucket
  const handleSyncR2 = () => {
    setIsSyncingR2(true)
    startTransition(async () => {
      try {
        const res = await syncMediaWithR2Action()
        if (res.success) {
          const updatedFolders = await getMediaFolders()
          setFolders(updatedFolders)
          const isAll = currentFolderSlug === 'all' || searchScope === 'all'
          const updatedAssets = await getMediaAssets({
            folderId: isAll ? undefined : currentFolder?.id,
            folderSlug: isAll ? 'all' : currentFolderSlug,
            search: searchQuery,
          })
          setAssets(updatedAssets)
          if (res.syncedCount > 0) {
            showToast(`Synced ${res.syncedCount} new asset(s) from Cloudflare R2 bucket!`)
          } else {
            showToast(`Cloudflare R2 is fully synchronized (${res.totalInR2} total in bucket).`)
          }
        } else {
          showToast(res.error || 'Failed to sync with Cloudflare R2')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error syncing R2 bucket'
        showToast(msg)
      } finally {
        setIsSyncingR2(false)
      }
    })
  }

  // Handle Synchronizing Local Folder Files
  const handleSyncLocal = () => {
    setIsSyncingLocal(true)
    startTransition(async () => {
      try {
        const res = await syncLocalMediaAction()
        if (res.success) {
          const updatedFolders = await getMediaFolders()
          setFolders(updatedFolders)
          const isAll = currentFolderSlug === 'all' || searchScope === 'all'
          const updatedAssets = await getMediaAssets({
            folderId: isAll ? undefined : currentFolder?.id,
            folderSlug: isAll ? 'all' : currentFolderSlug,
            search: searchQuery,
          })
          setAssets(updatedAssets)
          if (res.syncedCount > 0) {
            showToast(`Synced ${res.syncedCount} new local asset(s) (images, videos, uploads) into library!`)
          } else {
            showToast(`Local files are fully synchronized (${res.totalLocal} files indexed).`)
          }
        } else {
          showToast(res.error || 'Failed to sync local media')
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Error syncing local media'
        showToast(msg)
      } finally {
        setIsSyncingLocal(false)
      }
    })
  }

  // Handle Folder Switching
  const handleSelectFolder = (slug: string) => {
    setCurrentFolderSlug(slug)
    setCurrentPage(1)
    setSelectedAssetIds([])
    setSearchScope('current')
    const isAll = slug === 'all'
    const isOthers = slug === 'others' || slug === 'unassigned'
    const folder = folders.find((f) => f.slug === slug)

    startTransition(async () => {
      // Fetch assets for newly selected folder (or global when 'all')
      const nextAssets = await getMediaAssets({
        folderId: isAll ? undefined : (isOthers ? null : folder?.id),
        folderSlug: slug,
        search: searchQuery,
      })
      setAssets(nextAssets)

      // Update URL query parameter
      const params = new URLSearchParams(searchParams.toString())
      params.set('folder', slug)
      router.replace(`?${params.toString()}`, { scroll: false })
    })
  }

  // Handle Search Scope Switcher (Current Folder vs All Assets)
  const handleSearchScopeChange = (scope: 'current' | 'all') => {
    setSearchScope(scope)
    setCurrentPage(1)
    startTransition(async () => {
      const isAll = scope === 'all' || currentFolderSlug === 'all'
      const isOthers = currentFolderSlug === 'others' || currentFolderSlug === 'unassigned'
      const nextAssets = await getMediaAssets({
        folderId: isAll ? undefined : (isOthers ? null : currentFolder?.id),
        folderSlug: isAll ? 'all' : currentFolderSlug,
        search: searchQuery,
      })
      setAssets(nextAssets)
    })
  }

  // Multi-Selection Handlers
  const handleToggleSelect = (assetId: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setSelectedAssetIds((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    )
  }

  const handleSelectAll = () => {
    if (selectedAssetIds.length === filteredAndSortedAssets.length) {
      setSelectedAssetIds([])
    } else {
      setSelectedAssetIds(filteredAndSortedAssets.map((a) => a.id))
    }
  }

  // Execute Bulk Move
  const handleExecuteBulkMove = async (targetFolderId: number | null) => {
    if (selectedAssetIds.length === 0) return
    setIsBulkOperating(true)
    try {
      const res = await bulkMoveMediaAssetsAction({
        assetIds: selectedAssetIds,
        targetFolderId,
      })
      if (res.success) {
        showToast(`Moved ${res.count} asset(s) successfully!`)
        setSelectedAssetIds([])
        setIsBulkMoveOpen(false)

        // Refresh folders and assets
        startTransition(async () => {
          const [refreshedFolders, refreshedAssets] = await Promise.all([
            getMediaFolders(),
            getMediaAssets({ folderId: currentFolder?.id, search: searchQuery }),
          ])
          setFolders(refreshedFolders)
          setAssets(refreshedAssets)
        })
      } else {
        showToast(res.error || 'Failed to move assets')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error moving assets'
      showToast(msg)
    } finally {
      setIsBulkOperating(false)
    }
  }

  // Execute Bulk Delete
  const handleExecuteBulkDelete = async () => {
    if (selectedAssetIds.length === 0) return
    setIsBulkOperating(true)
    try {
      const res = await bulkDeleteMediaAssetsAction(selectedAssetIds)
      if (res.success) {
        showToast(`Deleted ${res.count} asset(s) permanently!`)
        const deletedSet = new Set(selectedAssetIds)
        setAssets((prev) => prev.filter((a) => !deletedSet.has(a.id)))
        setAllAssetsList((prev) => prev.filter((a) => !deletedSet.has(a.id)))
        if (selectedAsset && deletedSet.has(selectedAsset.id)) {
          setSelectedAsset(null)
        }
        setSelectedAssetIds([])
        setIsBulkDeleteOpen(false)

        // Refresh folders
        startTransition(async () => {
          const refreshedFolders = await getMediaFolders()
          setFolders(refreshedFolders)
        })
      } else {
        showToast(res.error || 'Failed to delete assets')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error deleting assets'
      showToast(msg)
    } finally {
      setIsBulkOperating(false)
    }
  }

  // Handle Search Change
  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
    startTransition(async () => {
      // When searching with a term, search across all assets & storage
      const isAll = searchScope === 'all' || currentFolderSlug === 'all' || query.trim().length > 0
      const isOthers = currentFolderSlug === 'others' || currentFolderSlug === 'unassigned'
      const nextAssets = await getMediaAssets({
        folderId: isAll ? undefined : (isOthers ? null : currentFolder?.id),
        folderSlug: isAll ? 'all' : currentFolderSlug,
        search: query,
      })
      setAssets(nextAssets)
    })
  }

  // Handle Upload Success
  const handleUploadSuccess = (newAsset: MediaAssetItem) => {
    setAssets((prev) => [newAsset, ...prev])
    setAllAssetsList((prev) => [newAsset, ...prev])

    // Update folder count
    if (newAsset.folderId) {
      setFolders((prev) =>
        prev.map((f) =>
          f.id === newAsset.folderId ? { ...f, assetCount: (f.assetCount || 0) + 1 } : f
        )
      )
    }

    showToast(`"${newAsset.filename}" uploaded successfully to library!`)
  }

  // Handle Folder Created
  const handleFolderCreated = (newFolder: MediaFolderItem) => {
    setFolders((prev) => [...prev, newFolder])
    handleSelectFolder(newFolder.slug)
    showToast(`Folder "${newFolder.name}" created!`)
  }

  // Handle Folder Renamed
  const handleRenameFolder = async (folder: MediaFolderItem, newName: string) => {
    const res = await renameMediaFolderAction({ id: folder.id, name: newName })
    if (res.success && res.folder) {
      setFolders((prev) =>
        prev.map((f) => (f.id === folder.id ? { ...f, name: res.folder!.name, slug: res.folder!.slug } : f))
      )
      if (currentFolderSlug === folder.slug) {
        setCurrentFolderSlug(res.folder.slug)
      }
      showToast(`Folder renamed to "${res.folder.name}"`)
    } else {
      showToast(res.error || 'Failed to rename folder')
    }
  }

  // Handle Folder Deleted
  const handleDeleteFolder = async (folder: MediaFolderItem) => {
    const res = await deleteMediaFolderAction(folder.id)
    if (res.success) {
      const nextFolders = folders.filter((f) => f.id !== folder.id)
      setFolders(nextFolders)

      // If active folder was deleted, select first available
      if (currentFolderSlug === folder.slug && nextFolders.length > 0) {
        handleSelectFolder(nextFolders[0].slug)
      }
      showToast(`Folder "${folder.name}" deleted. Assets moved to unassigned.`)
    } else {
      showToast(res.error || 'Failed to delete folder')
    }
  }

  // Handle Asset Updated (Alt text, Filename, or Moved folder)
  const handleAssetUpdated = (updated: MediaAssetItem) => {
    setAssets((prev) => {
      // If moved out of current folder (and we are scoped to current folder), remove it from active view
      if (currentFolder && updated.folderId !== currentFolder.id) {
        return prev.filter((a) => a.id !== updated.id)
      }
      return prev.map((a) => (a.id === updated.id ? updated : a))
    })

    if (selectedAsset?.id === updated.id) {
      setSelectedAsset(updated)
    }

    setAllAssetsList((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))

    // Refresh folder counts
    startTransition(async () => {
      const refreshedAssets = await getMediaAssets({ folderId: currentFolder?.id, search: searchQuery })
      setAssets(refreshedAssets)
    })
  }

  // Handle Asset Deleted
  const handleAssetDeleted = (deletedId: number) => {
    const deleted = assets.find((a) => a.id === deletedId)
    setAssets((prev) => prev.filter((a) => a.id !== deletedId))
    setAllAssetsList((prev) => prev.filter((a) => a.id !== deletedId))

    if (deleted?.folderId) {
      setFolders((prev) =>
        prev.map((f) =>
          f.id === deleted.folderId
            ? { ...f, assetCount: Math.max(0, (f.assetCount || 0) - 1) }
            : f
        )
      )
    }
  }

  // Filtered & Sorted Assets
  const filteredAndSortedAssets = useMemo(() => {
    // When a search query is active and searchScope is 'all' (or query entered), search across allAssetsList if available
    const pool =
      searchQuery.trim().length > 0 && allAssetsList.length > 0 && searchScope === 'all'
        ? allAssetsList
        : assets

    const filtered = pool.filter((asset) => {
      const ext = (asset.filename.split('.').pop() || '').toLowerCase()
      const isVideo =
        asset.mimeType.startsWith('video/') ||
        ['mp4', 'webm', 'mov', 'mkv', 'm4v', 'avi'].includes(ext)

      if (typeFilter === 'image') {
        if (!asset.mimeType.startsWith('image/')) return false
      }
      if (typeFilter === 'video') {
        if (!isVideo) return false
      }
      if (typeFilter === 'document') {
        if (asset.mimeType !== 'application/pdf' && ext !== 'pdf') return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchName = asset.filename.toLowerCase().includes(q)
        const matchAlt = asset.altText && asset.altText.toLowerCase().includes(q)
        if (!matchName && !matchAlt) return false
      }
      return true
    })

    return filtered.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
      if (sortBy === 'date-asc') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      }
      if (sortBy === 'name-asc') {
        return a.filename.localeCompare(b.filename)
      }
      if (sortBy === 'name-desc') {
        return b.filename.localeCompare(a.filename)
      }
      if (sortBy === 'size-desc') {
        return (b.filesize || 0) - (a.filesize || 0)
      }
      if (sortBy === 'size-asc') {
        return (a.filesize || 0) - (b.filesize || 0)
      }
      return 0
    })
  }, [assets, allAssetsList, typeFilter, searchQuery, sortBy, searchScope])

  // Total Bytes
  const totalBytes = useMemo(() => {
    return filteredAndSortedAssets.reduce((sum, item) => sum + (item.filesize || 0), 0)
  }, [filteredAndSortedAssets])

  // Paginated Assets for the active page
  const paginatedAssets = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredAndSortedAssets.slice(start, start + pageSize)
  }, [filteredAndSortedAssets, currentPage, pageSize])

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold shadow-2xl border border-white/10">
            <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Breadcrumbs & Actions Header */}
      <BreadcrumbsHeader
        currentFolder={currentFolder}
        currentFolderSlug={currentFolderSlug}
        onOpenNewFolder={() => setIsNewFolderOpen(true)}
        onToggleUpload={() => setIsDropzoneOpen((prev) => !prev)}
        isDropzoneOpen={isDropzoneOpen}
        onSyncLocal={handleSyncLocal}
        isSyncingLocal={isSyncingLocal}
        onSyncR2={handleSyncR2}
        isSyncingR2={isSyncingR2}
      />

      {/* Expandable Dropzone */}
      {isDropzoneOpen && (
        <MediaDropzone
          currentFolder={currentFolder}
          onUploadSuccess={handleUploadSuccess}
          onClose={() => setIsDropzoneOpen(false)}
          defaultDestination={storageDriver}
        />
      )}

      {/* Main Two-Column Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left: Folder Hierarchy Sidebar */}
        <FolderSidebar
          folders={folders}
          currentFolderSlug={currentFolderSlug}
          onSelectFolder={handleSelectFolder}
          onOpenNewFolder={() => setIsNewFolderOpen(true)}
          onRenameFolder={handleRenameFolder}
          onDeleteFolder={handleDeleteFolder}
        />

        {/* Right: Asset Explorer & Grid/List */}
        <div id="asset-explorer-top" className="flex-1 w-full min-w-0 space-y-4">
          {/* Search, Filter & View Controls */}
          <AssetToolbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            searchScope={searchScope}
            onSearchScopeChange={handleSearchScopeChange}
            currentFolderName={currentFolder ? currentFolder.name : 'All Assets'}
            currentFolderSlug={currentFolderSlug}
            folders={folders}
            onSelectFolder={handleSelectFolder}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            typeFilter={typeFilter}
            onTypeFilterChange={(filter) => {
              setTypeFilter(filter)
              setCurrentPage(1)
            }}
            sortBy={sortBy}
            onSortByChange={(sort) => {
              setSortBy(sort)
              setCurrentPage(1)
            }}
            totalCount={filteredAndSortedAssets.length}
            totalBytes={totalBytes}
          />

          {/* Loading Indicator or View */}
          {isPending ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs">
              <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--dim)]">
                <svg
                  className="animate-spin h-4 w-4 text-[var(--ink)]"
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
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>Loading media assets...</span>
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            <AssetGrid
              assets={paginatedAssets}
              onSelectAsset={(asset) => setSelectedAsset(asset)}
              selectedAssetId={selectedAsset?.id}
              selectedAssetIds={selectedAssetIds}
              onToggleSelect={handleToggleSelect}
              customDomain={customDomain}
              publicEdgeUrl={publicEdgeUrl}
              onShowToast={showToast}
              onOpenLightbox={(asset) => setLightboxAssetId(asset.id)}
              searchQuery={searchQuery}
              onSearchAllFolders={() => handleSearchScopeChange('all')}
            />
          ) : (
            <AssetList
              assets={paginatedAssets}
              onSelectAsset={(asset) => setSelectedAsset(asset)}
              selectedAssetId={selectedAsset?.id}
              selectedAssetIds={selectedAssetIds}
              onToggleSelect={handleToggleSelect}
              onSelectAll={handleSelectAll}
            />
          )}

          {/* Pagination Bar (Max 50 per page, configurable) */}
          <AssetPagination
            currentPage={currentPage}
            totalItems={filteredAndSortedAssets.length}
            pageSize={pageSize}
            pageSizeOptions={[15, 25, 35, 50]}
            onPageChange={(page) => {
              setCurrentPage(page)
              const topEl = document.getElementById('asset-explorer-top')
              if (topEl) {
                topEl.scrollIntoView({ behavior: 'smooth' })
              }
            }}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize)
              setCurrentPage(1)
            }}
          />
        </div>
      </div>

      {/* Floating Bulk Action Bar (Docked at Bottom Center) */}
      {selectedAssetIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2 sm:gap-3 px-4 py-2.5 rounded-2xl bg-[var(--ink)] text-white shadow-2xl border border-white/10 font-sans">
            {/* Selection Count Pill */}
            <div className="flex items-center gap-2 pr-2 border-r border-white/20">
              <span className="w-2 h-2 rounded-full bg-[var(--yellow)] animate-pulse" />
              <span className="font-mono text-xs font-bold whitespace-nowrap">
                {selectedAssetIds.length} Selected
              </span>
            </div>

            {/* Select / Deselect All Button */}
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-2xs font-mono text-white/80 hover:text-white px-2 py-1 rounded-md hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {selectedAssetIds.length === filteredAndSortedAssets.length
                ? 'Deselect All'
                : 'Select All'}
            </button>

            {/* Bulk Move Action */}
            <button
              type="button"
              onClick={() => setIsBulkMoveOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <FolderInput className="w-3.5 h-3.5 text-[var(--yellow)]" />
              <span>Move</span>
            </button>

            {/* Bulk Delete Action */}
            <button
              type="button"
              onClick={() => setIsBulkDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/30 text-xs font-semibold transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
              <span>Delete</span>
            </button>

            {/* Clear Selection */}
            <button
              type="button"
              onClick={() => setSelectedAssetIds([])}
              className="p-1 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer ml-1"
              title="Cancel selection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bulk Move Modal Dialog */}
      <BulkMoveModal
        isOpen={isBulkMoveOpen}
        onClose={() => setIsBulkMoveOpen(false)}
        selectedCount={selectedAssetIds.length}
        folders={folders}
        currentFolderId={currentFolder?.id ?? null}
        onConfirmMove={handleExecuteBulkMove}
        isOperating={isBulkOperating}
      />

      {/* Bulk Delete Modal Dialog */}
      <BulkDeleteModal
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        selectedCount={selectedAssetIds.length}
        onConfirmDelete={handleExecuteBulkDelete}
        isOperating={isBulkOperating}
      />

      {/* Asset Detail Slide-Over Sheet */}
      <AssetDetailSheet
        asset={selectedAsset}
        folders={folders}
        customDomain={customDomain}
        publicEdgeUrl={publicEdgeUrl}
        onClose={() => setSelectedAsset(null)}
        onAssetUpdated={handleAssetUpdated}
        onAssetDeleted={handleAssetDeleted}
        onShowToast={showToast}
        onOpenLightbox={(asset) => setLightboxAssetId(asset.id)}
      />

      {/* Fullscreen Media Gallery Lightbox */}
      <MediaLightbox
        isOpen={lightboxAssetId !== null}
        assets={filteredAndSortedAssets}
        allAssets={allAssetsList}
        folders={folders}
        currentFolderSlug={currentFolderSlug}
        activeAssetId={lightboxAssetId}
        onClose={() => setLightboxAssetId(null)}
        onSelectAsset={(asset) => setLightboxAssetId(asset.id)}
        onFolderChange={handleSelectFolder}
        customDomain={customDomain}
        publicEdgeUrl={publicEdgeUrl}
        onShowToast={showToast}
      />

      {/* Create Subfolder Modal Dialog */}
      <CreateFolderModal
        isOpen={isNewFolderOpen}
        onClose={() => setIsNewFolderOpen(false)}
        currentFolder={currentFolder}
        folders={folders}
        onFolderCreated={handleFolderCreated}
      />
    </div>
  )
}
