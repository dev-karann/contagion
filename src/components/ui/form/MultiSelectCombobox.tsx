'use client'

import React, { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Search, Check, X, Plus } from 'lucide-react'

export interface MultiSelectOption {
  label: string
  value: string
  badge?: string
}

export interface MultiSelectComboboxProps {
  id?: string
  name?: string
  options: Array<string | MultiSelectOption>
  values: string[]
  onChange: (values: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  sizeVariant?: 'sm' | 'md' | 'lg'
  hasError?: boolean
  disabled?: boolean
  className?: string
  label?: string
  allowCustom?: boolean
  createOptionLabel?: (query: string) => string
}

export const MultiSelectCombobox: React.FC<MultiSelectComboboxProps> = ({
  id,
  name,
  options,
  values = [],
  onChange,
  placeholder = 'Select items...',
  searchPlaceholder = 'Search...',
  sizeVariant = 'sm',
  hasError = false,
  disabled = false,
  className = '',
  allowCustom = true,
  createOptionLabel,
}) => {
  const generatedId = useId()
  const selectId = id || generatedId
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const isSm = sizeVariant === 'sm'

  // Normalize options
  const normalizedOptions: MultiSelectOption[] = options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? opt
      : { label: String(opt), value: String(opt) }
  )

  // Filter based on search query
  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  const trimmedQuery = searchQuery.trim()
  const isExactMatch = normalizedOptions.some(
    (o) => o.label.toLowerCase() === trimmedQuery.toLowerCase() || o.value.toLowerCase() === trimmedQuery.toLowerCase()
  )
  const canQuickAdd = allowCustom && trimmedQuery.length > 0 && !isExactMatch

  // Close on outside click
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
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }, [isOpen])

  const toggleOption = (val: string) => {
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val))
    } else {
      onChange([...values, val])
    }
  }

  const removeValue = (val: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(values.filter((v) => v !== val))
  }

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange([])
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Box */}
      <div
        id={selectId}
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={isOpen}
        onClick={() => {
          if (!disabled) setIsOpen(!isOpen)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            if (!disabled) setIsOpen(!isOpen)
          } else if (e.key === 'Escape') {
            setIsOpen(false)
          }
        }}
        className={`flex min-h-[38px] w-full flex-wrap items-center gap-1.5 rounded-xl border bg-white px-2.5 py-1.5 transition-colors cursor-pointer select-none ${
          hasError
            ? 'border-[#c2410c] text-[#9a3412]'
            : isOpen
            ? 'border-[var(--yellow)]'
            : 'border-[var(--line-2)] hover:border-ink/30'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`}
      >
        {values.length === 0 ? (
          <span className="text-xs text-[var(--dim)] py-0.5">{placeholder}</span>
        ) : (
          values.map((val) => {
            const opt = normalizedOptions.find((o) => o.value === val)
            const label = opt ? opt.label : val
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-2)]/60 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-ink"
              >
                <span>{label}</span>
                {!disabled && (
                  <button
                    type="button"
                    onClick={(e) => removeValue(val, e)}
                    className="text-fg-3 hover:text-ink cursor-pointer"
                    title={`Remove ${label}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </span>
            )
          })
        )}

        <div className="ml-auto flex items-center gap-1 shrink-0 pl-1">
          {values.length > 0 && !disabled && (
            <button
              type="button"
              onClick={clearAll}
              className="p-0.5 text-fg-3 hover:text-ink transition-colors cursor-pointer"
              title="Clear all"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 text-fg-3 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </div>
      </div>

      {/* Popover Dropdown */}
      {isOpen && (
        <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-full min-w-[220px] rounded-2xl border border-[var(--line-2)] bg-white p-2 shadow-xl animate-in fade-in-50 zoom-in-95 duration-100">
          {/* Search box inside popover */}
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-fg-3" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (canQuickAdd) {
                    toggleOption(trimmedQuery)
                    setSearchQuery('')
                  } else if (filteredOptions.length > 0) {
                    toggleOption(filteredOptions[0].value)
                  }
                }
              }}
              placeholder={searchPlaceholder}
              className="w-full rounded-xl border border-[var(--line-2)] bg-slate-50/60 pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Quick-add new tag action */}
          {canQuickAdd && (
            <button
              type="button"
              onClick={() => {
                toggleOption(trimmedQuery)
                setSearchQuery('')
              }}
              className="mb-1.5 flex w-full items-center gap-1.5 rounded-xl border border-yellow bg-yellow/20 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-yellow/40 transition-colors cursor-pointer text-left"
            >
              <Plus className="w-3.5 h-3.5 text-ink shrink-0" />
              <span className="truncate">
                {createOptionLabel ? createOptionLabel(trimmedQuery) : `Add "${trimmedQuery}" as new tag`}
              </span>
            </button>
          )}

          {/* Options List */}
          <div className="max-h-52 overflow-y-auto space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-fg-3">
                No matching options found.
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = values.includes(opt.value)
                return (
                  <div
                    key={opt.value}
                    role="checkbox"
                    aria-checked={isSelected}
                    onClick={() => toggleOption(opt.value)}
                    className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-100 font-semibold text-ink'
                        : 'text-fg-2 hover:bg-slate-50 hover:text-ink'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`grid h-4 w-4 place-items-center rounded border transition-colors ${
                          isSelected
                            ? 'border-ink bg-ink text-[var(--yellow)]'
                            : 'border-[var(--line-2)] bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="truncate">{opt.label}</span>
                    </div>

                    {opt.badge && (
                      <span className="font-mono text-[10px] text-fg-3 px-1.5 py-0.2 rounded bg-slate-200/60 shrink-0">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default MultiSelectCombobox
