'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, Check, X } from 'lucide-react'
import { type BlogCategory } from '@/db/schema'

export interface CategoryOption {
  value: string
  label: string
  badge?: string
}

export interface CategoryMultiSelectProps {
  categories: BlogCategory[]
  selectedCategories: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  className?: string
}

export const CategoryMultiSelect: React.FC<CategoryMultiSelectProps> = ({
  categories,
  selectedCategories = [],
  onChange,
  placeholder = 'All Categories',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Focus search input when popover opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 50)
    }
  }, [isOpen])

  // Build category options with hierarchy
  const categoryOptions: CategoryOption[] = categories.map((c) => {
    const parent = c.parentId ? categories.find((p) => p.id === c.parentId) : undefined
    return {
      value: c.slug,
      label: parent ? `${parent.name} → ${c.name}` : c.name,
      badge: parent ? 'sub' : undefined,
    }
  })

  // Filter options based on search query
  const q = searchQuery.toLowerCase().trim()
  const filteredOptions = categoryOptions.filter(
    (opt) => !q || opt.label.toLowerCase().includes(q) || opt.value.toLowerCase().includes(q)
  )

  const toggleCategory = (slug: string) => {
    if (selectedCategories.includes(slug)) {
      onChange(selectedCategories.filter((s) => s !== slug))
    } else {
      onChange([...selectedCategories, slug])
    }
  }

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange([])
  }

  const isAllSelected = selectedCategories.length === 0

  // Display label for trigger button
  const getTriggerLabel = () => {
    if (selectedCategories.length === 0) {
      return placeholder
    }
    if (selectedCategories.length === 1) {
      const match = categoryOptions.find((c) => c.value === selectedCategories[0])
      return match ? match.label : selectedCategories[0]
    }
    const firstMatch = categoryOptions.find((c) => c.value === selectedCategories[0])
    const firstLabel = firstMatch ? firstMatch.label.split(' → ').pop() : selectedCategories[0]
    return `${firstLabel} +${selectedCategories.length - 1}`
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full min-h-[34px] flex items-center justify-between gap-1.5 rounded-xl border bg-white px-3 py-1.5 text-xs text-[var(--ink)] transition-colors cursor-pointer select-none text-left shadow-2xs ${
          isOpen
            ? 'border-[var(--yellow)] ring-1 ring-[var(--yellow)]/40'
            : selectedCategories.length > 0
            ? 'border-[var(--ink)]/40 bg-slate-50/50'
            : 'border-[var(--line-2)] hover:border-[var(--ink)]/30'
        }`}
        title={selectedCategories.length > 0 ? `${selectedCategories.length} categories selected` : 'Filter by category'}
      >
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <span
            className={`block truncate ${
              selectedCategories.length === 0 ? 'text-[var(--dim)]' : 'font-medium text-[var(--ink)]'
            }`}
          >
            {getTriggerLabel()}
          </span>

          {selectedCategories.length > 1 && (
            <span className="px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold bg-slate-900 text-white shrink-0">
              {selectedCategories.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 ml-1">
          {selectedCategories.length > 0 && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClearAll}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  onChange([])
                }
              }}
              className="p-0.5 rounded text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-200/60 transition-colors cursor-pointer"
              title="Clear category selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-[var(--fg-3)] transition-transform duration-150 ${
              isOpen ? 'rotate-180 text-[var(--ink)]' : ''
            }`}
          />
        </div>
      </button>

      {/* Popover Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-full min-w-[220px] max-w-[280px] rounded-2xl border border-[var(--line-2)] bg-white p-2 shadow-xl animate-in fade-in-50 zoom-in-95 duration-100 font-sans">
          {/* Search box inside popover */}
          <div className="relative mb-1.5">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--dim)] pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories..."
              className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none bg-slate-50/70"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* All Categories Reset Option */}
          <button
            type="button"
            onClick={() => {
              onChange([])
            }}
            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer mb-1 ${
              isAllSelected
                ? 'bg-amber-50/80 text-[var(--ink)] font-bold'
                : 'text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
            }`}
          >
            <span>All Categories</span>
            {isAllSelected && <Check className="w-3.5 h-3.5 text-[var(--ink)] shrink-0" />}
          </button>

          <div className="h-px bg-[var(--line-2)] my-1" />

          {/* Category List */}
          <div className="max-h-56 overflow-y-auto space-y-0.5 py-0.5 custom-scrollbar">
            {filteredOptions.length === 0 ? (
              <div className="py-4 text-center text-2xs text-[var(--dim)]">
                No categories match &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isChecked = selectedCategories.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleCategory(opt.value)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer text-left ${
                      isChecked
                        ? 'bg-amber-50/90 text-[var(--ink)] font-semibold'
                        : 'text-[var(--fg-2)] hover:bg-slate-100 hover:text-[var(--ink)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {/* Checkbox Icon Indicator */}
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-all ${
                          isChecked
                            ? 'bg-slate-900 border-slate-900 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>

                      <span className="truncate">{opt.label}</span>
                    </div>

                    {opt.badge && (
                      <span className="px-1 py-0.2 rounded text-[9.5px] font-mono font-medium bg-slate-100 text-[var(--fg-3)] border border-slate-200 shrink-0">
                        {opt.badge}
                      </span>
                    )}
                  </button>
                )
              })
            )}
          </div>

          {/* Footer with Selection Summary */}
          {selectedCategories.length > 0 && (
            <div className="mt-1.5 pt-1.5 border-t border-[var(--line-2)] flex items-center justify-between text-2xs text-[var(--fg-3)] px-1">
              <span className="font-mono">
                {selectedCategories.length} selected
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors cursor-pointer text-3xs font-mono"
              >
                Apply
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
