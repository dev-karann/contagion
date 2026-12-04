'use client'

import React from 'react'
import { MediaFolderItem } from '@/app/(admin)/_actions/mediaActions'
import { Plus, Upload, X, RefreshCw, Folder, HardDrive, LayoutGrid } from 'lucide-react'

interface BreadcrumbsHeaderProps {
  currentFolder: MediaFolderItem | null
  currentFolderSlug?: string | null
  onOpenNewFolder: () => void
  onToggleUpload: () => void
  isDropzoneOpen: boolean
  onSyncR2?: () => void
  isSyncingR2?: boolean
  onSyncLocal?: () => void
  isSyncingLocal?: boolean
}

export const BreadcrumbsHeader: React.FC<BreadcrumbsHeaderProps> = ({
  currentFolder,
  currentFolderSlug,
  onOpenNewFolder,
  onToggleUpload,
  isDropzoneOpen,
  onSyncR2,
  isSyncingR2 = false,
  onSyncLocal,
  isSyncingLocal = false,
}) => {
  const isAll = currentFolderSlug === 'all'
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 font-sans">
      {/* Title & Active Folder Scope */}
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
            Media Library
          </h1>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--yellow)]/30 border border-[var(--yellow)] text-[var(--ink)] font-mono text-2xs font-semibold">
            {isAll ? (
              <LayoutGrid className="w-3 h-3 text-[var(--ink)]" />
            ) : (
              <Folder className="w-3 h-3 text-[var(--ink)]" />
            )}
            <span>{isAll ? 'All Assets (Global)' : (currentFolder ? currentFolder.name : 'All Media')}</span>
          </div>
        </div>
        <p className="text-xs text-[var(--fg-2)] mt-0.5">
          Virtual folder library connected to Cloudflare R2 object storage and local server.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 flex-wrap">
        {onSyncLocal && (
          <button
            type="button"
            onClick={onSyncLocal}
            disabled={isSyncingLocal}
            title="Scan & register images/files added into local public/images folder"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <HardDrive className={`w-3.5 h-3.5 text-[var(--ink)] ${isSyncingLocal ? 'animate-pulse' : ''}`} />
            <span>{isSyncingLocal ? 'Scanning Disk...' : 'Sync Local Folder'}</span>
          </button>
        )}

        {onSyncR2 && (
          <button
            type="button"
            onClick={onSyncR2}
            disabled={isSyncingR2}
            title="Scan & sync all assets already in Cloudflare R2 bucket"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[var(--ink)] ${isSyncingR2 ? 'animate-spin' : ''}`} />
            <span>{isSyncingR2 ? 'Syncing...' : 'Sync R2 Bucket'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenNewFolder}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[var(--ink)]" />
          <span>New Folder</span>
        </button>

        <button
          type="button"
          onClick={onToggleUpload}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors shadow-2xs cursor-pointer ${
            isDropzoneOpen
              ? 'bg-[var(--ink)] text-white'
              : 'bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)]'
          }`}
        >
          {isDropzoneOpen ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Close Uploader</span>
            </>
          ) : (
            <>
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Files</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
