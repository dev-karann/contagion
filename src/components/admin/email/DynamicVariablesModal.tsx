'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import {
  Braces,
  Copy,
  Check,
  Search,
  X,
  Sparkles,
  FormInput,
  Target,
  Settings,
  User,
  Calendar,
  CornerDownLeft,
} from 'lucide-react'

export interface DynamicVariableItem {
  tag: string
  key?: string
  label?: string
  desc?: string
  sample?: string
  hint?: string
  category: string
}

export interface DynamicVariableCategory {
  id: string
  label: string
  color?: 'blue' | 'purple' | 'emerald' | 'amber' | 'ink' | 'slate'
  count?: number
  desc?: string
}

export interface DynamicVariablesModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  variables: DynamicVariableItem[]
  categories?: DynamicVariableCategory[]
  copiedTag?: string | null
  onCopyTag: (tag: string) => void
  onInsertTag?: (tag: string) => void
  /** Whether to automatically close the modal after inserting a variable (default: true) */
  closeOnInsert?: boolean
}

/**
 * Standard trigger button to open the Dynamic Variables Modal
 */
export function DynamicVariablesButton({
  onClick,
  count,
  className = '',
  label = 'Dynamic Variables',
}: {
  onClick: () => void
  count?: number
  className?: string
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50/80 hover:bg-blue-100 border border-blue-200/80 text-xs font-semibold text-blue-900 transition-colors cursor-pointer shadow-2xs ${className}`}
    >
      <Braces className="w-3.5 h-3.5 text-blue-600 shrink-0" />
      <span>{label}</span>
      {typeof count === 'number' && (
        <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-blue-200/70 text-blue-900">
          {count}
        </span>
      )}
    </button>
  )
}

const CATEGORY_META: Record<
  string,
  { label: string; color: 'blue' | 'purple' | 'emerald' | 'amber' | 'slate'; desc: string }
> = {
  form: {
    label: 'Form Fields',
    color: 'blue',
    desc: 'Captured from visitor input fields & session selections',
  },
  candidate: {
    label: 'Candidate Profile',
    color: 'blue',
    desc: 'Candidate names, credentials, tuition credits & portal URLs',
  },
  programme: {
    label: 'Programme & Schedule',
    color: 'purple',
    desc: 'Curriculum dates, syllabus URLs, seat caps & tuition fees',
  },
  studio: {
    label: 'Studio Campus & Settings',
    color: 'emerald',
    desc: 'Campus admissions desk, WhatsApp, physical address & operating hours',
  },
  tracking: {
    label: 'Hidden Tracking & Attribution',
    color: 'amber',
    desc: 'Auto-captured UTM parameters, Google Click IDs & referrer route',
  },
}

function getCategoryColorClasses(color?: string) {
  switch (color) {
    case 'blue':
      return {
        pill: 'bg-blue-50/70 hover:bg-blue-100/70 border-blue-200 text-blue-950',
        badge: 'text-blue-700',
        dot: 'bg-blue-500',
        headerText: 'text-blue-900',
        activeTab: 'bg-blue-600 text-white font-bold',
      }
    case 'purple':
      return {
        pill: 'bg-purple-50/70 hover:bg-purple-100/70 border-purple-200 text-purple-950',
        badge: 'text-purple-700',
        dot: 'bg-purple-500',
        headerText: 'text-purple-900',
        activeTab: 'bg-purple-600 text-white font-bold',
      }
    case 'emerald':
      return {
        pill: 'bg-emerald-50/70 hover:bg-emerald-100/70 border-emerald-200 text-emerald-950',
        badge: 'text-emerald-700',
        dot: 'bg-emerald-500',
        headerText: 'text-emerald-900',
        activeTab: 'bg-emerald-600 text-white font-bold',
      }
    case 'amber':
      return {
        pill: 'bg-amber-50/70 hover:bg-amber-100/70 border-amber-200 text-amber-950',
        badge: 'text-amber-800',
        dot: 'bg-amber-500',
        headerText: 'text-amber-900',
        activeTab: 'bg-amber-600 text-white font-bold',
      }
    default:
      return {
        pill: 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-[var(--ink)]',
        badge: 'text-[var(--fg-2)]',
        dot: 'bg-slate-400',
        headerText: 'text-[var(--ink)]',
        activeTab: 'bg-[var(--ink)] text-[var(--yellow)] font-bold',
      }
  }
}

function renderCategoryIcon(categoryId: string, className = 'w-3 h-3') {
  switch (categoryId) {
    case 'form':
      return <FormInput className={className} />
    case 'candidate':
      return <User className={className} />
    case 'programme':
      return <Calendar className={className} />
    case 'studio':
      return <Settings className={className} />
    case 'tracking':
      return <Target className={className} />
    default:
      return <Sparkles className={className} />
  }
}

export function DynamicVariablesModal({
  isOpen,
  onClose,
  title = 'Dynamic Email Variables',
  subtitle = 'Click any variable to copy to clipboard. Variables automatically resolve with live data upon dispatch.',
  variables,
  categories: explicitCategories,
  copiedTag,
  onCopyTag,
  onInsertTag,
  closeOnInsert = true,
}: DynamicVariablesModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | string>('all')
  const searchInputRef = useRef<HTMLInputElement>(null)

  // Auto-focus search input on modal open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus()
      }, 100)
    } else {
      setSearchQuery('')
      setActiveTab('all')
    }
  }, [isOpen])

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  // Derive categories list if not explicitly provided
  const categories: DynamicVariableCategory[] = useMemo(() => {
    if (explicitCategories && explicitCategories.length > 0) {
      return explicitCategories.map((c) => ({
        ...c,
        count: variables.filter((v) => v.category === c.id).length,
        desc: c.desc || CATEGORY_META[c.id]?.desc,
        color: c.color || CATEGORY_META[c.id]?.color || 'slate',
      }))
    }

    const uniqueCatIds = Array.from(new Set(variables.map((v) => v.category)))
    return uniqueCatIds.map((catId) => {
      const meta = CATEGORY_META[catId]
      const count = variables.filter((v) => v.category === catId).length
      return {
        id: catId,
        label: meta?.label || catId.charAt(0).toUpperCase() + catId.slice(1),
        color: meta?.color || 'slate',
        desc: meta?.desc,
        count,
      }
    })
  }, [explicitCategories, variables])

  // Filter variables based on search query and active tab
  const filteredVariables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return variables.filter((v) => {
      const matchesTab = activeTab === 'all' || v.category === activeTab
      if (!matchesTab) return false
      if (!q) return true

      return (
        v.tag.toLowerCase().includes(q) ||
        v.label?.toLowerCase().includes(q) ||
        v.desc?.toLowerCase().includes(q) ||
        v.sample?.toLowerCase().includes(q) ||
        v.hint?.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      )
    })
  }, [variables, searchQuery, activeTab])

  // Group variables by category for the 'all' view when no search is active
  const groupedCategories = useMemo(() => {
    const groups: Array<{
      category: DynamicVariableCategory
      items: DynamicVariableItem[]
    }> = []

    for (const cat of categories) {
      const items = filteredVariables.filter((v) => v.category === cat.id)
      if (items.length > 0) {
        groups.push({ category: cat, items })
      }
    }

    // Include any uncategorized items
    const categorizedTags = new Set(groups.flatMap((g) => g.items.map((i) => i.tag)))
    const uncategorized = filteredVariables.filter((v) => !categorizedTags.has(v.tag))
    if (uncategorized.length > 0) {
      groups.push({
        category: { id: 'other', label: 'Other Variables', color: 'slate', count: uncategorized.length },
        items: uncategorized,
      })
    }

    return groups
  }, [categories, filteredVariables])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-[var(--line-2)] bg-slate-50/80">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0 mt-0.5">
              <Braces className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-[var(--ink)]">
                  {title}
                </h3>
                <span className="text-2xs font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {variables.length} Variables
                </span>
              </div>
              <p className="text-xs text-[var(--fg-2)] mt-0.5 max-w-xl">
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SEARCH & CATEGORY FILTER BAR */}
        <div className="p-3.5 sm:p-4 border-b border-[var(--line-2)] bg-white space-y-3 shrink-0">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--dim)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search variables by tag or name... (e.g. name, fee, phone, utm, portal)"
              className="w-full h-10 pl-10 pr-9 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] focus:border-[var(--yellow)] outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-2.5 py-1 rounded-lg text-2xs font-mono transition-colors cursor-pointer shrink-0 ${
                activeTab === 'all'
                  ? 'bg-[var(--ink)] text-[var(--yellow)] font-bold shadow-2xs'
                  : 'bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
              }`}
            >
              All ({variables.length})
            </button>

            {categories.map((cat) => {
              const isActive = activeTab === cat.id
              const colors = getCategoryColorClasses(cat.color)
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveTab(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-2xs font-mono transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    isActive
                      ? `${colors.activeTab} shadow-2xs`
                      : 'bg-slate-100 text-[var(--fg-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {renderCategoryIcon(cat.id, 'w-3 h-3')}
                  <span>{cat.label}</span>
                  {typeof cat.count === 'number' && (
                    <span className="opacity-80">({cat.count})</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* MODAL BODY (SCROLLABLE VARIABLE CHIPS & CARDS) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-slate-50/40">
          {filteredVariables.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Braces className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-[var(--ink)]">
                No variables found matching &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-2xs text-[var(--dim)]">
                Try searching for words like &lsquo;name&rsquo;, &lsquo;email&rsquo;, &lsquo;fee&rsquo;, &lsquo;url&rsquo;, or &lsquo;utm&rsquo;.
              </p>
            </div>
          ) : (
            groupedCategories.map((group) => {
              const colors = getCategoryColorClasses(group.category.color)
              return (
                <div
                  key={group.category.id}
                  className="space-y-2.5 p-3.5 sm:p-4 rounded-xl bg-white border border-[var(--line-2)] shadow-2xs"
                >
                  {/* Category Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${colors.dot}`} />
                      <span
                        className={`text-xs font-mono uppercase font-bold tracking-wider ${colors.headerText}`}
                      >
                        {group.category.label}
                      </span>
                      <span className="text-2xs font-mono text-[var(--dim)]">
                        ({group.items.length})
                      </span>
                    </div>
                    {group.category.desc && (
                      <span className="text-[11px] text-[var(--dim)] font-sans">
                        {group.category.desc}
                      </span>
                    )}
                  </div>

                  {/* Variable Chips Grid */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {group.items.map((item) => {
                      const isCopied = copiedTag === item.tag
                      return (
                        <div
                          key={item.tag}
                          className={`group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono transition-all shadow-2xs ${
                            isCopied
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900 ring-1 ring-emerald-400'
                              : `${colors.pill} hover:border-[var(--ink)]`
                          }`}
                        >
                          {/* Tag Text Click to Insert directly (or Copy if no inserter) */}
                          <button
                            type="button"
                            onClick={() => {
                              if (onInsertTag) {
                                onInsertTag(item.tag)
                                if (closeOnInsert !== false) {
                                  onClose()
                                }
                              } else {
                                onCopyTag(item.tag)
                              }
                            }}
                            title={onInsertTag ? `Click to insert ${item.tag} into template` : `${item.desc || item.label || ''}${item.sample ? ` · Sample: ${item.sample}` : ''}`}
                            className="inline-flex items-center gap-1.5 cursor-pointer text-left flex-1"
                          >
                            <code className="font-medium text-xs text-[var(--ink)] tracking-normal">
                              {item.tag}
                            </code>

                            {/* Label or Hint badge */}
                            {(item.label || item.hint) && (
                              <span
                                className={`text-[10.5px] font-sans font-normal ${colors.badge}`}
                              >
                                ({item.label || item.hint})
                              </span>
                            )}

                            {onInsertTag && (
                              <CornerDownLeft className="w-3 h-3 text-slate-400 group-hover:text-[var(--ink)] transition-colors ml-auto" />
                            )}
                          </button>

                          {/* 1-Click Copy Tag button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onCopyTag(item.tag)
                            }}
                            title={`Copy ${item.tag} to clipboard`}
                            className="ml-1 pl-1.5 border-l border-slate-200 hover:border-slate-400 text-[var(--dim)] hover:text-[var(--ink)] inline-flex items-center gap-0.5 text-2xs cursor-pointer"
                          >
                            {isCopied ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-700 font-bold">
                                <Check className="w-3 h-3" /> Copied
                              </span>
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* MODAL FOOTER */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 sm:p-4 border-t border-[var(--line-2)] bg-slate-50">
          <div className="flex items-center gap-2 text-[11px] text-[var(--fg-2)]">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>
              Variables work seamlessly in both the <strong>Email Subject Line</strong> and <strong>Email HTML Body</strong>.
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-1.5 rounded-xl bg-[var(--ink)] hover:bg-[var(--ink)]/90 text-white text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
