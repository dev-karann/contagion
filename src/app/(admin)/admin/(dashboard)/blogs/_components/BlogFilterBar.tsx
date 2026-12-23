'use client'

import React from 'react'
import {
  Search,
  X,
  RotateCcw,
  Trash2,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { CategoryMultiSelect } from './CategoryMultiSelect'
import { type BlogCategory } from '@/db/schema'

export interface BlogFilterCounts {
  all: number
  published: number
  scheduled: number
  draft: number
  archived: number
  trash: number
}

export interface BlogFilterBarProps {
  search: string
  onSearchChange: (val: string) => void
  statusFilter: string
  onStatusFilterChange: (val: string) => void
  selectedCategories: string[]
  onSelectedCategoriesChange: (val: string[]) => void
  authorFilter: string
  onAuthorFilterChange: (val: string) => void
  sortBy: string
  onSortByChange: (val: string) => void
  categories: BlogCategory[]
  availableAuthorNames: string[]
  counts: BlogFilterCounts
  totalFiltered: number
  totalArticles: number
  hasActiveFilters: boolean
  onResetFilters: () => void
  onEmptyTrash?: () => void
}

export const BlogFilterBar: React.FC<BlogFilterBarProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedCategories,
  onSelectedCategoriesChange,
  authorFilter,
  onAuthorFilterChange,
  sortBy,
  onSortByChange,
  categories,
  availableAuthorNames,
  counts,
  totalFiltered,
  totalArticles,
  hasActiveFilters,
  onResetFilters,
  onEmptyTrash,
}) => {
  // Author options
  const authorOptions = [
    { value: 'all', label: 'All Authors' },
    ...availableAuthorNames.map((name) => ({
      value: name,
      label: name,
    })),
  ]

  // Status pills
  const statusPills = [
    { id: 'all', label: 'All', count: counts.all, dotColor: undefined },
    { id: 'published', label: 'Published', count: counts.published, dotColor: 'bg-emerald-500' },
    { id: 'scheduled', label: 'Scheduled', count: counts.scheduled, dotColor: 'bg-purple-500' },
    { id: 'draft', label: 'Drafts', count: counts.draft, dotColor: 'bg-amber-500' },
    ...(counts.archived > 0
      ? [{ id: 'archived', label: 'Archived', count: counts.archived, dotColor: 'bg-slate-400' }]
      : []),
    { id: 'trash', label: 'Trash', count: counts.trash, dotColor: 'bg-rose-500' },
  ]

  return (
    <div className="space-y-3 font-sans">
      {/* 1. Status Pills Rail & Quick Counters */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {statusPills.map((pill) => {
            const isActive = statusFilter === pill.id
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => onStatusFilterChange(pill.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-white border border-[var(--line-2)] text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
                }`}
              >
                {pill.dotColor && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${pill.dotColor} ${
                      isActive ? 'ring-2 ring-white/30' : ''
                    }`}
                  />
                )}
                <span>{pill.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-medium ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--fg-3)]'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Empty Trash & Reset Filters buttons */}
        <div className="flex items-center gap-2">
          {statusFilter === 'trash' && counts.trash > 0 && onEmptyTrash && (
            <button
              type="button"
              onClick={onEmptyTrash}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer shadow-3xs"
              title="Permanently delete all articles in Trash and all related data"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Empty Trash ({counts.trash})</span>
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-[var(--fg-3)] hover:text-rose-700 bg-white border border-[var(--line-2)] hover:border-rose-300 transition-colors cursor-pointer shadow-3xs"
              title="Clear all filters and search"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Main Filter & Search Control Bar */}
      <div className="p-3 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by article title, URL slug, or author..."
            className="w-full pl-9 pr-8 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors bg-slate-50/70"
          />
          <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-2.5 pointer-events-none" />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-2.5 p-0.5 text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer rounded"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdowns Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center">
          {/* Status Dropdown */}
          <div className="w-full min-w-[130px]">
            <CustomSelect
              value={statusFilter}
              onChange={onStatusFilterChange}
              options={[
                { value: 'all', label: 'All Statuses' },
                { value: 'published', label: 'Published', dotColor: '#10b981' },
                { value: 'scheduled', label: 'Scheduled', dotColor: '#a855f7' },
                { value: 'draft', label: 'Drafts', dotColor: '#f59e0b' },
                { value: 'archived', label: 'Archived', dotColor: '#94a3b8' },
                { value: 'trash', label: 'Trash', dotColor: '#ef4444' },
              ]}
              sizeVariant="sm"
            />
          </div>

          {/* Category Dropdown */}
          {/* Multiple Category Dropdown */}
          <div className="w-full min-w-[155px]">
            <CategoryMultiSelect
              categories={categories}
              selectedCategories={selectedCategories}
              onChange={onSelectedCategoriesChange}
              placeholder="All Categories"
            />
          </div>

          {/* Author Dropdown */}
          <div className="w-full min-w-[135px]">
            <CustomSelect
              value={authorFilter}
              onChange={onAuthorFilterChange}
              placeholder="All Authors"
              options={authorOptions}
              sizeVariant="sm"
            />
          </div>

          {/* Sort By Dropdown */}
          <div className="w-full min-w-[140px]">
            <CustomSelect
              value={sortBy}
              onChange={onSortByChange}
              options={[
                { value: 'newest', label: 'Newest First' },
                { value: 'oldest', label: 'Oldest First' },
                { value: 'updated', label: 'Recently Updated' },
                { value: 'title-asc', label: 'Title (A → Z)' },
                { value: 'title-desc', label: 'Title (Z → A)' },
                { value: 'reading-time', label: 'Read Time' },
              ]}
              sizeVariant="sm"
            />
          </div>
        </div>
      </div>

      {/* 3. Active Search / Filter Feedback Banner */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-[var(--ink)] shadow-3xs">
          <span className="font-mono text-2xs text-[var(--fg-2)]">
            Filtered view: found <strong className="text-[var(--ink)]">{totalFiltered}</strong> of{' '}
            <strong className="text-[var(--ink)]">{totalArticles}</strong> articles
            {search && <span> matching &quot;{search}&quot;</span>}
          </span>
          <button
            type="button"
            onClick={onResetFilters}
            className="text-2xs font-semibold text-amber-900 underline hover:no-underline cursor-pointer ml-2 shrink-0"
          >
            Show All Articles
          </button>
        </div>
      )}
    </div>
  )
}
