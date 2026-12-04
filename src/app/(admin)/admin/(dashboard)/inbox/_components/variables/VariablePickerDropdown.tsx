'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  Sparkles,
  Search,
  Check,
  Copy,
  User,
  Calendar,
  Settings,
  FileText,
  ExternalLink,
  ChevronDown,
  X,
} from 'lucide-react'
import {
  CANDIDATE_VARIABLES,
  PROGRAMME_VARIABLES,
  STUDIO_VARIABLES,
  ALL_GLOBAL_VARIABLES,
  GlobalVariableDefinition,
} from '@/lib/globalVariables'

interface VariablePickerDropdownProps {
  onInsert: (token: string) => void
  onShowToast?: (msg: string) => void
  buttonLabel?: string
  sizeVariant?: 'sm' | 'md'
  align?: 'left' | 'right'
}

export const VariablePickerDropdown: React.FC<VariablePickerDropdownProps> = ({
  onInsert,
  onShowToast,
  buttonLabel = 'Insert Variable',
  sizeVariant = 'sm',
  align = 'left',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<
    'all' | 'candidate' | 'programme' | 'studio' | 'documents'
  >('all')
  const [copiedToken, setCopiedToken] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  // Category counts
  const categories = [
    { id: 'all', label: 'All', icon: Sparkles },
    { id: 'candidate', label: 'Candidate', icon: User },
    { id: 'programme', label: 'Programme & Fees', icon: Calendar },
    { id: 'studio', label: 'Studio & Contact', icon: Settings },
    { id: 'documents', label: 'Documents & URLs', icon: FileText },
  ] as const

  // Filtered variables list
  const filteredVars = ALL_GLOBAL_VARIABLES.filter((v) => {
    // Category filter
    if (activeCategory === 'candidate' && v.category !== 'candidate') return false
    if (activeCategory === 'programme' && v.category !== 'programme') return false
    if (activeCategory === 'studio' && v.category !== 'studio') return false
    if (activeCategory === 'documents') {
      const isDocOrUrl =
        v.key.includes('url') ||
        v.key.includes('guide') ||
        v.key.includes('brochure') ||
        v.key.includes('document')
      if (!isDocOrUrl) return false
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      const matchToken = v.token.toLowerCase().includes(q)
      const matchLabel = v.label.toLowerCase().includes(q)
      const matchDesc = v.description.toLowerCase().includes(q)
      const matchSample = (v.sample || '').toLowerCase().includes(q)
      if (!matchToken && !matchLabel && !matchDesc && !matchSample) return false
    }
    return true
  })

  const handleSelectToken = (token: string) => {
    onInsert(token)
    navigator.clipboard.writeText(token)
    setCopiedToken(token)
    if (onShowToast) {
      onShowToast(`Inserted and copied ${token}`)
    }
    setTimeout(() => setCopiedToken(null), 1800)
    setIsOpen(false)
  }

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 font-semibold font-mono rounded-lg border transition-all cursor-pointer shadow-2xs ${
          sizeVariant === 'sm'
            ? 'px-2.5 py-1 text-2xs'
            : 'px-3 py-1.5 text-xs'
        } ${
          isOpen
            ? 'bg-[var(--ink)] text-[var(--yellow)] border-[var(--ink)]'
            : 'bg-white hover:bg-slate-50 border-[var(--line-2)] text-[var(--ink)]'
        }`}
        title="Insert dynamic personalization or studio global variables"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
        <span>{buttonLabel}</span>
        <ChevronDown
          className={`w-3 h-3 text-[var(--dim)] transition-transform duration-150 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div
          className={`absolute top-full mt-1.5 z-50 w-80 sm:w-96 rounded-2xl bg-white border border-[var(--line-2)] shadow-xl p-3 font-sans animate-in fade-in zoom-in-95 duration-150 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Header & Search */}
          <div className="space-y-2 pb-2.5 border-b border-[var(--line-2)]">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-bold flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Global Variables &amp; Tokens</span>
              </span>
              <a
                href="/admin/variables"
                target="_blank"
                rel="noreferrer"
                className="text-3xs font-mono text-[var(--blue-link)] hover:underline flex items-center gap-0.5"
                title="Edit values in Global Variables Manager"
              >
                <span>Edit Values</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            {/* Search Box */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--dim)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                placeholder="Search variables (name, token, fee, phone)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:outline-none focus:border-[var(--yellow)] shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--dim)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 pt-0.5 text-3xs font-mono">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveCategory(c.id)}
                  className={`px-2 py-0.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                    activeCategory === c.id
                      ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold'
                      : 'bg-slate-100 hover:bg-slate-200 text-[var(--fg-2)]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Variables List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 mt-1">
            {filteredVars.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--dim)] font-mono">
                No variables match &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredVars.map((v) => {
                const isCopied = copiedToken === v.token
                return (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => handleSelectToken(v.token)}
                    className="w-full text-left p-2 hover:bg-slate-50 transition-colors flex items-start justify-between gap-2 group cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <code className="text-2xs font-mono font-bold text-[var(--ink)] group-hover:text-blue-700">
                          {v.token}
                        </code>
                        <span className="text-3xs text-[var(--dim)] truncate">
                          ({v.label})
                        </span>
                      </div>
                      <p className="text-3xs text-[var(--fg-3)] truncate mt-0.5">
                        {v.description}
                      </p>
                      {v.sample && (
                        <span className="text-3xs font-mono text-emerald-700 bg-emerald-50/80 px-1 rounded inline-block mt-0.5">
                          Sample: {v.sample}
                        </span>
                      )}
                    </div>

                    <div className="shrink-0 p-1 rounded hover:bg-slate-200 text-[var(--dim)] group-hover:text-[var(--ink)] mt-0.5">
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* Footer note */}
          <div className="pt-2 mt-1 border-t border-[var(--line-2)] text-3xs text-[var(--dim)] font-mono flex items-center justify-between">
            <span>Click token to insert &amp; copy</span>
            <span>{filteredVars.length} available</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default VariablePickerDropdown
