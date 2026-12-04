'use client'

import React, { useState, useRef, useEffect } from 'react'
import { ChevronDown, Search, Check, X } from 'lucide-react'

export interface ComboboxOption {
  label: string
  value: string
  badge?: string
}

export interface ComboboxProps {
  id?: string
  name?: string
  options: Array<string | ComboboxOption>
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  sizeVariant?: 'sm' | 'lg'
  hasError?: boolean
  allowCustom?: boolean
  disabled?: boolean
  className?: string
}

export const Combobox: React.FC<ComboboxProps> = ({
  id,
  name,
  options,
  value = '',
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Type to search...',
  sizeVariant = 'lg',
  hasError = false,
  allowCustom = false,
  disabled = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const isSm = sizeVariant === 'sm'

  // Normalize options to { label, value, badge }
  const normalizedOptions: ComboboxOption[] = options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? opt
      : { label: String(opt), value: String(opt) }
  )

  // Filter options based on search query
  const filteredOptions = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
    opt.value.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  // Find currently selected option object
  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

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

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
      setHighlightedIndex(0)
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 50)
    }
  }, [isOpen])

  const handleSelect = (val: string) => {
    onChange(val)
    setIsOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange('')
  }

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsOpen(true)
      }
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : filteredOptions.length - 1
      )
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (filteredOptions[highlightedIndex]) {
        handleSelect(filteredOptions[highlightedIndex].value)
      } else if (allowCustom && searchQuery.trim()) {
        handleSelect(searchQuery.trim())
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setIsOpen(false)
    }
  }

  const sizeClasses = isSm
    ? 'h-9 rounded-xl px-3 text-xs'
    : 'min-h-[52px] rounded-[14px] px-4 text-[15.5px]'

  const errorClasses = hasError
    ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
    : 'border border-[var(--line-2)] bg-white text-ink'

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${className}`}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden input for form submission */}
      {name && <input type="hidden" name={name} value={value} />}

      {/* Main Trigger Button */}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full text-left transition-colors font-sans flex items-center justify-between gap-2 cursor-pointer focus:border-[var(--yellow)] focus:outline-none focus:ring-0 ${sizeClasses} ${errorClasses} ${
          disabled ? 'opacity-60 cursor-not-allowed bg-slate-50' : ''
        }`}
      >
        <span
          className={`truncate block ${
            selectedOption
              ? 'text-[var(--ink)] font-medium'
              : value
                ? 'text-[var(--ink)] font-mono font-medium'
                : 'text-[var(--dim)]'
          }`}
        >
          {selectedOption ? selectedOption.label : value ? value : placeholder}
        </span>

        <div className="flex items-center gap-1.5 shrink-0 text-[var(--dim)]">
          {value && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={handleClear}
              className="p-0.5 rounded-full hover:bg-slate-200 hover:text-[var(--ink)] transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
            </span>
          )}
          <ChevronDown
            className={`transition-transform duration-200 ${
              isSm ? 'w-3.5 h-3.5' : 'w-4 h-4'
            } ${isOpen ? 'rotate-180 text-[var(--ink)]' : ''}`}
          />
        </div>
      </button>

      {/* Floating Dropdown Panel */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[var(--line-2)] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-72 flex flex-col">
          {/* Search Header */}
          <div className="p-2 border-b border-[var(--line-2)] bg-slate-50/80 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[var(--dim)] shrink-0 ml-1" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setHighlightedIndex(0)
              }}
              placeholder={searchPlaceholder}
              className="w-full h-8 bg-transparent text-xs text-[var(--ink)] placeholder:text-[var(--dim)] outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 rounded text-[var(--dim)] hover:text-[var(--ink)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Options List */}
          <ul
            role="listbox"
            className="overflow-y-auto p-1.5 space-y-0.5 text-xs max-h-56"
          >
            {/* If custom input is allowed and query is typed, show option to use custom value */}
            {allowCustom && searchQuery.trim() && !normalizedOptions.some((opt) => opt.value.toLowerCase() === searchQuery.trim().toLowerCase()) && (
              <li
                role="option"
                onClick={() => handleSelect(searchQuery.trim())}
                className="px-3 py-2 rounded-xl cursor-pointer bg-slate-50 hover:bg-slate-100 text-[var(--ink)] flex items-center justify-between gap-2 border border-slate-200/80 mb-1 transition-colors"
              >
                <div className="flex items-center gap-1.5 min-w-0 truncate">
                  <span className="text-[11px] text-[var(--fg-2)] shrink-0">Use custom:</span>
                  <span className="text-xs font-mono font-semibold text-blue-700 truncate">&quot;{searchQuery.trim()}&quot;</span>
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 shrink-0 font-medium">
                  Custom ↵
                </span>
              </li>
            )}

            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value
                const isHighlighted = idx === highlightedIndex

                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-blue-50/80 text-[var(--ink)] font-semibold'
                        : isHighlighted
                          ? 'bg-slate-100 text-[var(--ink)]'
                          : 'text-[var(--ink)] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="truncate">{opt.label}</span>
                      {opt.badge && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200/80 text-[var(--dim)] shrink-0">
                          {opt.badge}
                        </span>
                      )}
                    </div>

                    {isSelected && (
                      <Check className="w-4 h-4 text-blue-700 shrink-0" />
                    )}
                  </li>
                )
              })
            ) : (
              <div className="p-4 text-center text-xs text-[var(--dim)]">
                {allowCustom && searchQuery.trim() ? (
                  <button
                    type="button"
                    onClick={() => handleSelect(searchQuery.trim())}
                    className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[var(--ink)] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Use custom:</span>
                    <strong className="text-blue-700">&quot;{searchQuery.trim()}&quot;</strong>
                  </button>
                ) : (
                  <span>No matching options found</span>
                )}
              </div>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}

export default Combobox
