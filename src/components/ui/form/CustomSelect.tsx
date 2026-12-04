'use client'

import React, { useState, useRef, useEffect, useId } from 'react'
import { ChevronDown, Check, Search, X, Plus } from 'lucide-react'

export interface CustomSelectOption {
  value: string | number
  label: string
  description?: string
  badge?: string
  icon?: React.ReactNode
  dotColor?: string
  disabled?: boolean
}

export interface CustomSelectProps {
  id?: string
  name?: string
  options: Array<string | number | CustomSelectOption>
  value?: string | number | null
  onChange: (value: any) => void
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  sizeVariant?: 'sm' | 'md' | 'lg'
  hasError?: boolean
  disabled?: boolean
  className?: string
  dropdownClassName?: string
  align?: 'left' | 'right'
  icon?: React.ReactNode
  dropdownPosition?: 'bottom' | 'top' | 'auto'
  onCreateOption?: (query: string) => void | Promise<void>
  createOptionLabel?: (query: string) => string
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  name,
  options,
  value = '',
  onChange,
  placeholder = 'Select an option...',
  searchable = false,
  searchPlaceholder = 'Type to search...',
  sizeVariant = 'sm',
  hasError = false,
  disabled = false,
  className = '',
  dropdownClassName = '',
  align = 'left',
  icon,
  dropdownPosition = 'auto',
  onCreateOption,
  createOptionLabel,
}) => {
  const generatedId = useId()
  const selectId = id || generatedId
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [isDropup, setIsDropup] = useState(dropdownPosition === 'top')

  useEffect(() => {
    if (dropdownPosition === 'top') {
      setIsDropup(true)
    } else if (dropdownPosition === 'bottom') {
      setIsDropup(false)
    } else if (isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      setIsDropup(spaceBelow < 220 && rect.top > 200)
    }
  }, [isOpen, dropdownPosition])

  // Normalize options to CustomSelectOption[] with string comparison keys
  const normalizedOptions: Array<CustomSelectOption & { rawValue: string | number }> = options.map((opt) =>
    typeof opt === 'object' && opt !== null
      ? { ...opt, rawValue: opt.value, value: String(opt.value) }
      : { label: String(opt), value: String(opt), rawValue: opt }
  )

  const stringVal = value !== null && value !== undefined ? String(value) : ''
  const selectedOption = normalizedOptions.find((opt) => String(opt.value) === stringVal)

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchable) {
      setSearchQuery('')
      setHighlightedIndex(0)
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 50)
    }
  }, [isOpen, searchable])

  // Filter options based on search query
  const trimmedSearch = searchQuery.trim()
  const hasExactMatch = normalizedOptions.some(
    (opt) => opt.label.toLowerCase() === trimmedSearch.toLowerCase()
  )

  const filteredOptions =
    searchable && trimmedSearch
      ? normalizedOptions.filter((opt) => {
          const q = trimmedSearch.toLowerCase()
          return (
            opt.label.toLowerCase().includes(q) ||
            String(opt.value).toLowerCase().includes(q) ||
            (opt.description && opt.description.toLowerCase().includes(q))
          )
        })
      : normalizedOptions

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

  // Auto-scroll highlighted option into view
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listboxRef.current) {
      const items = listboxRef.current.querySelectorAll('[role="option"]')
      const target = items[highlightedIndex] as HTMLElement
      if (target) {
        target.scrollIntoView({ block: 'nearest' })
      }
    }
  }, [highlightedIndex, isOpen])

  const handleSelect = (opt: CustomSelectOption & { rawValue: string | number }) => {
    onChange(opt.rawValue)
    setIsOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsOpen(true)
        const currentIdx = filteredOptions.findIndex((opt) => String(opt.value) === stringVal)
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0)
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
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
        const target = filteredOptions[highlightedIndex]
        if (!target.disabled) {
          handleSelect(target)
        }
      }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      setIsOpen(false)
    }
  }

  // Size configurations
  const sizeClasses =
    sizeVariant === 'sm'
      ? 'h-8 px-2.5 text-xs rounded-lg'
      : sizeVariant === 'md'
      ? 'h-10 px-3.5 text-xs rounded-xl'
      : 'min-h-[52px] px-4 text-[15.5px] rounded-[14px]'

  const borderClasses = hasError
    ? 'border border-[#c2410c] bg-orange-50/30 text-[#9a3412]'
    : isOpen
    ? 'border border-[var(--yellow)] bg-white text-[var(--ink)] shadow-2xs'
    : sizeVariant === 'lg'
    ? 'border border-[var(--line-2)] bg-white hover:border-[var(--line)] text-[var(--ink)]'
    : 'border border-[var(--line-2)] bg-slate-50/50 hover:bg-white text-[var(--ink)] shadow-2xs'

  const hasExplicitWidth = /\bw-\S+/.test(className)

  return (
    <div
      ref={containerRef}
      className={`relative ${hasExplicitWidth ? '' : 'w-full'} ${className}`}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden input for form submission */}
      {name && <input type="hidden" name={name} value={stringVal} />}

      {/* Main Trigger Button */}
      <button
        id={selectId}
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full text-left font-sans flex items-center justify-between gap-2 cursor-pointer transition-all outline-none focus:outline-none focus:border-[var(--yellow)] focus:ring-0 ${sizeClasses} ${borderClasses} ${
          disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="shrink-0">{icon}</span>}
          {selectedOption?.icon && !icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          {selectedOption?.dotColor && (
            <span className={`w-2 h-2 rounded-full shrink-0 ${selectedOption.dotColor}`} />
          )}
          <span
            className={`truncate block ${
              selectedOption
                ? 'text-[var(--ink)] font-normal'
                : 'text-[var(--dim)]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <ChevronDown
          className={`${sizeVariant === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} shrink-0 text-[var(--dim)] transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[var(--ink)]' : ''
          }`}
        />
      </button>

      {/* Floating Custom Dropdown Listbox */}
      {isOpen && (
        <div
          ref={listboxRef}
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={
            highlightedIndex >= 0 ? `${selectId}-opt-${highlightedIndex}` : undefined
          }
          className={`absolute z-50 ${
            isDropup ? 'bottom-full mb-1.5' : 'mt-1.5'
          } w-full min-w-full max-h-72 flex flex-col ${
            sizeVariant === 'lg' ? 'rounded-2xl' : 'rounded-xl'
          } bg-white border border-[var(--line-2)] shadow-xl transition-all ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${dropdownClassName}`}
        >
          {/* Optional Search Bar */}
          {searchable && (
            <div className="p-2 border-b border-[var(--line-2)] bg-slate-50/80 flex items-center gap-2 shrink-0">
              <Search className="w-3.5 h-3.5 text-[var(--dim)] shrink-0 ml-0.5" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setHighlightedIndex(0)
                }}
                onKeyDown={(e) => {
                  e.stopPropagation()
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
                    if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
                      const target = filteredOptions[highlightedIndex]
                      if (!target.disabled) {
                        handleSelect(target)
                      }
                    } else if (onCreateOption && trimmedSearch && !hasExactMatch) {
                      onCreateOption(trimmedSearch)
                      setIsOpen(false)
                    }
                  } else if (e.key === 'Escape') {
                    setIsOpen(false)
                  }
                }}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-xs text-[var(--ink)] placeholder:text-[var(--dim)] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-0.5 rounded text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Scrollable Options List */}
          <div className={`overflow-y-auto ${sizeVariant === 'lg' ? 'p-2' : 'p-1.5'} space-y-0.5 max-h-56`}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt, idx) => {
                const isSelected = String(opt.value) === stringVal
                const isHighlighted = idx === highlightedIndex

                return (
                  <div
                    key={String(opt.value)}
                    id={`${selectId}-opt-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      if (!opt.disabled) {
                        handleSelect(opt)
                      }
                    }}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`group flex items-center justify-between gap-2.5 ${
                      sizeVariant === 'lg'
                        ? 'px-3.5 py-2.5 text-[14.5px] rounded-xl'
                        : 'px-3 py-2 text-xs rounded-lg'
                    } text-left transition-colors cursor-pointer ${
                      opt.disabled
                        ? 'opacity-40 cursor-not-allowed'
                        : isSelected
                        ? 'bg-yellow-50/80 text-[var(--ink)] font-semibold'
                        : isHighlighted
                        ? 'bg-slate-100/80 text-[var(--ink)]'
                        : 'text-[var(--ink)] hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {opt.dotColor && (
                        <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dotColor}`} />
                      )}
                      {opt.icon && (
                        <span className="shrink-0 text-[var(--dim)] group-hover:text-[var(--ink)]">
                          {opt.icon}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`${sizeVariant === 'lg' ? 'text-[14.5px]' : 'text-xs'} truncate block font-medium`}>
                            {opt.label}
                          </span>
                          {opt.badge && (
                            <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded font-semibold bg-slate-100 text-[var(--fg-2)] group-hover:bg-slate-200">
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.description && (
                          <span className="text-[10.5px] text-[var(--dim)] line-clamp-1 mt-0.5 block font-normal">
                            {opt.description}
                          </span>
                        )}
                      </div>
                    </div>

                    {isSelected && (
                      <Check className={`${sizeVariant === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} text-[var(--ink)] shrink-0`} />
                    )}
                  </div>
                )
              })
            ) : (
              <div className="p-3 text-center text-xs text-[var(--dim)]">
                No matching options found
              </div>
            )}
          </div>

          {/* Quick create custom option action */}
          {onCreateOption && trimmedSearch && !hasExactMatch && (
            <div className="p-1.5 border-t border-[var(--line-2)] bg-slate-50/80">
              <button
                type="button"
                onClick={async (e) => {
                  e.stopPropagation()
                  await onCreateOption(trimmedSearch)
                  setIsOpen(false)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-ink bg-amber-50 hover:bg-amber-100/80 border border-amber-200 transition-colors cursor-pointer text-left"
              >
                <Plus className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="truncate">
                  {createOptionLabel ? createOptionLabel(trimmedSearch) : `+ Create "${trimmedSearch}"`}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default CustomSelect
