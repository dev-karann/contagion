'use client'

import React from 'react'
import {
  Search,
  X,
  LayoutGrid,
  List,
  ArrowUpDown,
  Filter,
  Folder,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { MediaFolderItem } from '@/app/(admin)/_actions/mediaActions'

export type SortOption =
  | 'date-desc'
  | 'date-asc'
  | 'name-asc'
  | 'name-desc'
  | 'size-desc'
  | 'size-asc'

interface AssetToolbarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  searchScope?: 'current' | 'all'
  onSearchScopeChange?: (scope: 'current' | 'all') => void
  currentFolderName?: string
  currentFolderSlug?: string | null
  folders?: MediaFolderItem[]
  onSelectFolder?: (slug: string) => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (mode: 'grid' | 'list') => void
  typeFilter: 'all' | 'image' | 'video' | 'document'
  onTypeFilterChange: (filter: 'all' | 'image' | 'video' | 'document') => void
  sortBy: SortOption
  onSortByChange: (sort: SortOption) => void
  totalCount: number
  totalBytes: number
}

export const AssetToolbar: React.FC<AssetToolbarProps> = ({
  searchQuery,
  onSearchChange,
  searchScope = 'current',
  onSearchScopeChange,
  currentFolderName,
  currentFolderSlug,
  folders,
  onSelectFolder,
  viewMode,
  onViewModeChange,
  typeFilter,
  onTypeFilterChange,
  sortBy,
  onSortByChange,
  totalCount,
  totalBytes,
}) => {
  const formatTotalSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs font-sans">
      {/* Left: Search input & Type filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--dim)] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              currentFolderSlug === 'all' || searchScope === 'all'
                ? 'Search all assets (Cloudflare & Local)...'
                : `Search in ${currentFolderName || 'folder'}...`
            }
            className="w-full pl-9 pr-8 py-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)]/50 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] text-xs cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Search Scope Switcher (when not already in 'All Assets' view) */}
        {onSearchScopeChange && currentFolderSlug !== 'all' && (
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-2xs font-mono self-start sm:self-center">
            <button
              type="button"
              onClick={() => onSearchScopeChange('current')}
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
              onClick={() => onSearchScopeChange('all')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
                searchScope === 'all'
                  ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold shadow-2xs'
                  : 'text-[var(--dim)] hover:text-[var(--ink)]'
              }`}
              title="Search across all folders, Cloudflare R2 and local storage"
            >
              <span>All Assets</span>
            </button>
          </div>
        )}

        {/* Folder Selection Dropdown in Top Bar */}
        {folders && folders.length > 0 && onSelectFolder && (
          <div className="w-44 sm:w-48 shrink-0">
            <CustomSelect
              value={currentFolderSlug || 'all'}
              onChange={(val) => onSelectFolder(val as string)}
              options={[
                {
                  value: 'all',
                  label: `All Folders (${folders.reduce((s, f) => s + (f.assetCount || 0), 0)})`,
                },
                ...folders.map((f) => ({
                  value: f.slug,
                  label: typeof f.assetCount === 'number' ? `${f.name} (${f.assetCount})` : f.name,
                })),
                { value: 'others', label: 'Others / Unassigned' },
              ]}
              sizeVariant="sm"
              icon={<Folder className="w-3.5 h-3.5 text-[var(--dim)]" />}
            />
          </div>
        )}

        {/* Type Filter Select */}
        <div className="w-36">
          <CustomSelect
            value={typeFilter}
            onChange={(val) => onTypeFilterChange(val as 'all' | 'image' | 'video' | 'document')}
            options={[
              { value: 'all', label: `All Files (${totalCount})` },
              { value: 'image', label: 'Images' },
              { value: 'video', label: 'Videos' },
              { value: 'document', label: 'PDFs' },
            ]}
            sizeVariant="sm"
            icon={<Filter className="w-3.5 h-3.5 text-[var(--dim)]" />}
          />
        </div>
      </div>

      {/* Right: Sorting, Summary info & View switcher */}
      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-[var(--line-2)] flex-wrap">
        {/* Sort Dropdown */}
        <div className="w-36">
          <CustomSelect
            value={sortBy}
            onChange={(val) => onSortByChange(val as SortOption)}
            options={[
              { value: 'date-desc', label: 'Newest first' },
              { value: 'date-asc', label: 'Oldest first' },
              { value: 'name-asc', label: 'Name (A → Z)' },
              { value: 'name-desc', label: 'Name (Z → A)' },
              { value: 'size-desc', label: 'Largest first' },
              { value: 'size-asc', label: 'Smallest first' },
            ]}
            sizeVariant="sm"
            icon={<ArrowUpDown className="w-3.5 h-3.5 text-[var(--dim)]" />}
          />
        </div>

        <span className="font-mono text-2xs text-[var(--dim)] hidden sm:inline">
          {totalCount} item{totalCount === 1 ? '' : 's'} • {formatTotalSize(totalBytes)}
        </span>

        {/* View Switcher Toggle */}
        <div className="flex items-center bg-[var(--canvas-subtle)] p-0.5 rounded-lg border border-[var(--line-2)]">
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            title="Grid view"
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            title="List view"
            className={`p-1.5 rounded-md transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-[var(--ink)] shadow-2xs font-bold'
                : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
