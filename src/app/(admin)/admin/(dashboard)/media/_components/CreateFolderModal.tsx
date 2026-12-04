'use client'

import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  MediaFolderItem,
  createMediaFolderAction,
} from '@/app/(admin)/_actions/mediaActions'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

interface CreateFolderModalProps {
  isOpen: boolean
  onClose: () => void
  currentFolder: MediaFolderItem | null
  folders: MediaFolderItem[]
  onFolderCreated: (newFolder: MediaFolderItem) => void
}

export const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  currentFolder,
  folders,
  onFolderCreated,
}) => {
  const [folderName, setFolderName] = useState('')
  const [parentId, setParentId] = useState<number | null>(currentFolder?.id ?? null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen || !mounted) return null

  const selectedParent = folders.find((f) => f.id === parentId)
  const previewSlug = folderName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const previewPath = selectedParent
    ? `${selectedParent.path.replace(/\/$/, '')}/${previewSlug || 'folder-name'}`
    : `/${previewSlug || 'folder-name'}`

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!folderName.trim()) {
      setError('Please enter a folder name.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const res = await createMediaFolderAction({
        name: folderName.trim(),
        parentId,
      })

      if (res.success && res.folder) {
        onFolderCreated(res.folder)
        setFolderName('')
        onClose()
      } else {
        setError(res.error || 'Failed to create folder.')
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error creating folder'
      setError(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 !m-0 !top-0 !left-0 !right-0 !bottom-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 font-sans"
      style={{ margin: 0 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-[var(--canvas-subtle)]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow" />
            <h3 className="text-base font-bold text-ink">Create New Folder</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-dim hover:text-ink p-1 rounded-md transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg">
              {error}
            </div>
          )}

          {/* Folder Name */}
          <div>
            <label
              htmlFor="folder-name-input"
              className="block text-xs font-mono uppercase tracking-wider text-fg-3 mb-1.5"
            >
              Folder Name
            </label>
            <input
              id="folder-name-input"
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Workshop Photos"
              required
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--line-2)] bg-white text-ink text-sm transition-colors focus:border-yellow focus:outline-none"
            />
          </div>

          {/* Parent Folder Selector */}
          <div>
            <label
              htmlFor="parent-folder-select"
              className="block text-xs font-mono uppercase tracking-wider text-fg-3 mb-1.5"
            >
              Parent Folder (Optional)
            </label>
            <CustomSelect
              id="parent-folder-select"
              value={parentId ?? ''}
              onChange={(val) => setParentId(val ? Number(val) : null)}
              options={[
                { value: '', label: 'Root (Top Level)' },
                ...folders.filter((f) => f.slug !== 'others' && f.id !== 0).map((f) => ({
                  value: f.id,
                  label: `${f.path} (${f.name})`,
                })),
              ]}
              sizeVariant="md"
            />
          </div>

          {/* Computed Path Preview */}
          <div className="p-3 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)]">
            <span className="block text-2xs font-mono uppercase tracking-wider text-[var(--dim)] mb-1">
              Virtual Storage Path:
            </span>
            <code className="text-xs font-mono font-medium text-[var(--ink)] break-all">
              {previewPath}
            </code>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-fg-2 hover:text-ink hover:bg-[var(--canvas-subtle)] border border-[var(--line)] transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg text-xs font-bold text-ink bg-yellow hover:bg-yellow/90 transition-all shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Folder'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
