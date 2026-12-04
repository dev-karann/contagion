'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { MediaFolderItem } from '@/app/(admin)/_actions/mediaActions'
import {
  Folder,
  FolderInput,
  Trash2,
  AlertTriangle,
  X,
  Check,
  HardDrive,
  Loader2,
} from 'lucide-react'

export interface BulkMoveModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  folders: MediaFolderItem[]
  currentFolderId: number | null
  onConfirmMove: (targetFolderId: number | null) => Promise<void>
  isOperating: boolean
}

export const BulkMoveModal: React.FC<BulkMoveModalProps> = ({
  isOpen,
  onClose,
  selectedCount,
  folders,
  currentFolderId,
  onConfirmMove,
  isOperating,
}) => {
  const [mounted, setMounted] = useState(false)
  const [selectedFolderId, setSelectedFolderId] = useState<number | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isOpen) {
      // Pick first folder that isn't the current folder, or null for root
      const otherFolder = folders.find((f) => f.id !== currentFolderId && f.slug !== 'others')
      setSelectedFolderId(otherFolder ? otherFolder.id : null)
    }
  }, [isOpen, currentFolderId, folders])

  if (!isOpen || !mounted) return null

  const handleExecute = async () => {
    await onConfirmMove(selectedFolderId)
  }

  // Filter out system "others" if present, we represent root explicitly
  const displayFolders = folders.filter((f) => f.slug !== 'others' && f.id !== 0)

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      style={{ margin: 0 }}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--yellow)]/30 text-[var(--ink)] flex items-center justify-center">
              <FolderInput className="w-4 h-4 text-[var(--ink)]" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">
                Move {selectedCount} {selectedCount === 1 ? 'Asset' : 'Assets'}
              </h3>
              <p className="text-2xs text-[var(--fg-3)]">
                Choose a destination folder
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isOperating}
            className="text-[var(--dim)] hover:text-[var(--ink)] p-1 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Folder Selection List */}
        <div className="p-5 overflow-y-auto space-y-2 flex-1">
          {/* Root / Unassigned Option */}
          <div
            onClick={() => setSelectedFolderId(null)}
            className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
              selectedFolderId === null
                ? 'border-[var(--ink)] bg-[var(--canvas-subtle)] shadow-2xs'
                : 'border-[var(--line-2)] hover:border-[var(--ink)]/40 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <HardDrive className="w-4 h-4 text-[var(--dim)] shrink-0" />
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">
                  Bucket Root (Unassigned)
                </p>
                <p className="text-3xs font-mono text-[var(--dim)]">/</p>
              </div>
            </div>
            {selectedFolderId === null && (
              <div className="w-5 h-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
            )}
          </div>

          {/* Folder Options */}
          {displayFolders.map((folder) => {
            const isSelected = selectedFolderId === folder.id
            const isCurrent = folder.id === currentFolderId

            return (
              <div
                key={folder.id}
                onClick={() => setSelectedFolderId(folder.id)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? 'border-[var(--ink)] bg-[var(--canvas-subtle)] shadow-2xs'
                    : 'border-[var(--line-2)] hover:border-[var(--ink)]/40 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Folder className="w-4 h-4 text-[var(--ink)] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">
                      {folder.name}
                      {isCurrent && (
                        <span className="ml-1.5 font-mono text-3xs px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 border border-amber-200">
                          Current
                        </span>
                      )}
                    </p>
                    <p className="text-3xs font-mono text-[var(--dim)] truncate">
                      {folder.path}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Actions Footer */}
        <div className="p-4 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)] flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isOperating}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-all cursor-pointer disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecute}
            disabled={isOperating}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isOperating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Moving Assets...</span>
              </>
            ) : (
              <>
                <FolderInput className="w-3.5 h-3.5" />
                <span>Move {selectedCount} {selectedCount === 1 ? 'Asset' : 'Assets'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export interface BulkDeleteModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  onConfirmDelete: () => Promise<void>
  isOperating: boolean
}

export const BulkDeleteModal: React.FC<BulkDeleteModalProps> = ({
  isOpen,
  onClose,
  selectedCount,
  onConfirmDelete,
  isOperating,
}) => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen || !mounted) return null

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      style={{ margin: 0 }}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--line-2)] bg-red-50">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <h4 className="text-xs font-bold text-red-900">Delete Assets Permanently</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isOperating}
            className="text-red-400 hover:text-red-700 p-1 rounded cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-3.5">
          <p className="text-xs text-[var(--fg-2)] leading-relaxed">
            Are you sure you want to permanently delete{' '}
            <strong className="text-[var(--ink)]">
              {selectedCount} {selectedCount === 1 ? 'asset' : 'assets'}
            </strong>
            ?
          </p>

          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-[11px] text-red-900 leading-normal">
            This action cannot be undone. Files will be purged from storage (Cloudflare R2 / Local Disk) and all database records will be erased.
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isOperating}
              className="px-3.5 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--fg-2)] hover:bg-slate-50 cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirmDelete}
              disabled={isOperating}
              className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white shadow-2xs flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {isOperating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete {selectedCount} {selectedCount === 1 ? 'Asset' : 'Assets'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
