'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { MediaFolderItem } from '@/app/(admin)/_actions/mediaActions'
import {
  Folder,
  FolderOpen,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  X,
  Check,
  HardDrive,
  Archive,
  LayoutGrid,
} from 'lucide-react'

interface FolderSidebarProps {
  folders: MediaFolderItem[]
  currentFolderSlug: string | null
  onSelectFolder: (slug: string) => void
  onOpenNewFolder: () => void
  onRenameFolder?: (folder: MediaFolderItem, newName: string) => Promise<void>
  onDeleteFolder?: (folder: MediaFolderItem) => Promise<void>
}

export const FolderSidebar: React.FC<FolderSidebarProps> = ({
  folders,
  currentFolderSlug,
  onSelectFolder,
  onOpenNewFolder,
  onRenameFolder,
  onDeleteFolder,
}) => {
  // Folder action state
  const [editingFolder, setEditingFolder] = useState<MediaFolderItem | null>(null)
  const [renameInput, setRenameInput] = useState('')
  const [folderToDelete, setFolderToDelete] = useState<MediaFolderItem | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Separate top-level folders, subfolders, and Others/Unassigned
  const topLevelFolders = folders.filter((f) => !f.parentId && f.slug !== 'others')
  const othersFolder = folders.find((f) => f.slug === 'others')
  const totalAssetsCount = folders.reduce((sum, f) => sum + (f.assetCount || 0), 0)
  const subfolderMap = new Map<number, MediaFolderItem[]>()

  for (const f of folders) {
    if (f.parentId && f.slug !== 'others') {
      const list = subfolderMap.get(f.parentId) || []
      list.push(f)
      subfolderMap.set(f.parentId, list)
    }
  }

  const handleStartRename = (e: React.MouseEvent, folder: MediaFolderItem) => {
    e.stopPropagation()
    setEditingFolder(folder)
    setRenameInput(folder.name)
  }

  const handleConfirmRename = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingFolder || !renameInput.trim() || !onRenameFolder) return
    setIsSubmitting(true)
    try {
      await onRenameFolder(editingFolder, renameInput.trim())
      setEditingFolder(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStartDelete = (e: React.MouseEvent, folder: MediaFolderItem) => {
    e.stopPropagation()
    setFolderToDelete(folder)
  }

  const handleConfirmDelete = async () => {
    if (!folderToDelete || !onDeleteFolder) return
    setIsSubmitting(true)
    try {
      await onDeleteFolder(folderToDelete)
      setFolderToDelete(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Render a folder item with zero layout jumping
  const renderFolderItem = (folder: MediaFolderItem, isSubfolder = false) => {
    const isActive = currentFolderSlug === folder.slug
    const children = subfolderMap.get(folder.id) || []

    return (
      <div key={folder.id} className="space-y-1">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectFolder(folder.slug)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              onSelectFolder(folder.slug)
            }
          }}
          className={`w-full group relative flex items-center pl-3 pr-14 py-2 rounded-xl text-xs font-medium cursor-pointer select-none overflow-hidden transition-colors ${
            isSubfolder ? 'ml-3 w-[calc(100%-0.75rem)]' : ''
          } ${
            isActive
              ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-xs'
              : 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-black/5'
          }`}
        >
          {/* Left folder icon and title - fixed width reservation guarantees zero layout shift */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {isActive ? (
              <FolderOpen className="w-4 h-4 flex-shrink-0 text-[var(--ink)]" />
            ) : (
              <Folder className="w-4 h-4 flex-shrink-0 text-[var(--fg-3)] group-hover:text-[var(--ink)]" />
            )}
            <span className="truncate block">{folder.name}</span>
          </div>

          {/* Asset Count Badge - in fixed right position, smoothly cross-fades on hover without jumping */}
          <span
            className={`absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-2xs px-1.5 py-0.5 rounded-full pointer-events-none transition-opacity duration-150 group-hover:opacity-0 ${
              isActive
                ? 'bg-black/10 text-[var(--ink)] font-semibold'
                : 'bg-black/5 text-[var(--dim)]'
            }`}
          >
            {folder.assetCount || 0}
          </span>

          {/* Action buttons (Rename, Delete) - in exact same right position, smoothly cross-fades in */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            {onRenameFolder && (
              <button
                type="button"
                onClick={(e) => handleStartRename(e, folder)}
                title="Rename folder"
                className={`p-1 rounded hover:bg-black/10 transition-colors cursor-pointer ${
                  isActive ? 'text-[var(--ink)]' : 'text-[var(--dim)] hover:text-[var(--ink)]'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onDeleteFolder && folders.length > 1 && (
              <button
                type="button"
                onClick={(e) => handleStartDelete(e, folder)}
                title="Delete folder"
                className="p-1 rounded hover:bg-red-500/20 text-red-600 hover:text-red-700 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Subfolders */}
        {children.length > 0 && (
          <div className="space-y-1">
            {children.map((sub) => renderFolderItem(sub, true))}
          </div>
        )}
      </div>
    )
  }

  return (
    <aside className="w-full lg:w-64 flex-shrink-0 space-y-5 font-sans">
      {/* Folder Header */}
      <div className="bg-white rounded-2xl p-4 border border-[var(--line-2)] shadow-2xs space-y-3.5 overflow-hidden">
        <div className="flex items-center justify-between pb-2 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Folders
            </span>
            <span className="font-mono text-2xs px-1.5 py-0.2 rounded-full bg-[var(--canvas-subtle)] text-[var(--dim)] font-medium">
              {topLevelFolders.length}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenNewFolder}
            title="Create new folder"
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-2xs font-semibold font-mono bg-[var(--canvas-subtle)] hover:bg-[var(--yellow)] text-[var(--ink)] border border-[var(--line-2)] hover:border-[var(--yellow)] transition-all cursor-pointer shadow-2xs active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Folder</span>
          </button>
        </div>

        {/* All Assets Virtual Category */}
        <div className="space-y-1 pb-1 mb-1 border-b border-[var(--line-2)]">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectFolder('all')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                onSelectFolder('all')
              }
            }}
            className={`w-full group relative flex items-center pl-3 pr-10 py-2 rounded-xl text-xs font-medium cursor-pointer select-none overflow-hidden transition-colors ${
              currentFolderSlug === 'all'
                ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-black/5'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <LayoutGrid
                className={`w-4 h-4 flex-shrink-0 ${
                  currentFolderSlug === 'all' ? 'text-[var(--ink)]' : 'text-[var(--fg-3)] group-hover:text-[var(--ink)]'
                }`}
              />
              <span className="truncate block">All Assets</span>
            </div>

            <span
              className={`font-mono text-2xs px-1.5 py-0.5 rounded-full pointer-events-none ${
                currentFolderSlug === 'all'
                  ? 'bg-black/10 text-[var(--ink)] font-semibold'
                  : 'bg-black/5 text-[var(--dim)]'
              }`}
            >
              {totalAssetsCount}
            </span>
          </div>
        </div>

        {/* Folder List - strictly overflow-x-hidden ensures zero horizontal scrollbars */}
        <div className="space-y-1 max-h-[420px] overflow-y-auto overflow-x-hidden pr-0.5">
          {topLevelFolders.map((folder) => renderFolderItem(folder))}
        </div>

        {/* Dedicated "Others / Unassigned" Virtual Folder */}
        <div className="pt-2 border-t border-[var(--line-2)]">
          <div
            role="button"
            tabIndex={0}
            onClick={() => onSelectFolder('others')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                onSelectFolder('others')
              }
            }}
            className={`w-full group relative flex items-center pl-3 pr-10 py-2 rounded-xl text-xs font-medium cursor-pointer select-none overflow-hidden transition-colors ${
              currentFolderSlug === 'others'
                ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-xs'
                : 'text-[var(--fg-2)] hover:text-[var(--ink)] hover:bg-black/5'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <Archive className={`w-4 h-4 flex-shrink-0 ${
                currentFolderSlug === 'others' ? 'text-[var(--ink)]' : 'text-[var(--fg-3)] group-hover:text-[var(--ink)]'
              }`} />
              <span className="truncate block">Others / Unassigned</span>
            </div>

            <span
              className={`font-mono text-2xs px-1.5 py-0.5 rounded-full pointer-events-none ${
                currentFolderSlug === 'others'
                  ? 'bg-black/10 text-[var(--ink)] font-semibold'
                  : 'bg-black/5 text-[var(--dim)]'
              }`}
            >
              {othersFolder?.assetCount || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Cloudflare R2 Connection Card */}
      <div className="p-4 rounded-2xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] space-y-2.5 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-[var(--ink)]" />
            <span className="font-mono text-2xs uppercase tracking-wider text-[var(--fg-3)] font-semibold">
              Storage Engine
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-2xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Active
          </span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="font-bold text-[var(--ink)]">Cloudflare R2 Object Storage</div>
          <div className="font-mono text-2xs text-[var(--dim)] break-all">
            Bucket: <span className="text-[var(--fg-2)] font-medium">studio-incubator-media</span>
          </div>
          <div className="font-mono text-2xs text-[var(--dim)] break-all">
            Delivery: <span className="text-[var(--fg-2)] font-medium">pub-2d645f...r2.dev</span>
          </div>
        </div>
      </div>

      {/* Rename Folder Modal Dialog */}
      {editingFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" />
                <h4 className="text-xs font-bold text-[var(--ink)]">Rename Folder</h4>
              </div>
              <button
                type="button"
                onClick={() => setEditingFolder(null)}
                className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmRename} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-[var(--dim)] mb-1">
                  Folder Name
                </label>
                <input
                  type="text"
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  autoFocus
                  required
                  className="w-full px-3 py-2 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingFolder(null)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !renameInput.trim()}
                  className="px-3.5 py-1.5 rounded-lg bg-[var(--yellow)] hover:bg-[#fff952] text-xs font-bold text-[var(--ink)] shadow-2xs flex items-center gap-1 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Folder Custom Confirmation Modal (Portalled to document.body with z-[100]) */}
      {folderToDelete && mounted && createPortal(
        <div
          onClick={() => setFolderToDelete(null)}
          className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
          style={{ margin: 0 }}
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-red-50">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <h4 className="text-xs font-bold text-red-900">Delete Folder</h4>
              </div>
              <button
                type="button"
                onClick={() => setFolderToDelete(null)}
                className="text-red-400 hover:text-red-700 p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                Are you sure you want to delete the folder <strong>&ldquo;{folderToDelete.name}&rdquo;</strong>?
              </p>
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                Any media assets in this folder will not be erased; they will remain safely in your library as unassigned.
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFolderToDelete(null)}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  disabled={isSubmitting}
                  className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white shadow-2xs flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Deleting...' : 'Delete Folder'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </aside>
  )
}
