'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import { Braces, Search, Check, Copy, ChevronDown, Sparkles } from 'lucide-react'
import {
  BLOG_VARIABLE_DEFINITIONS,
  DEFAULT_BLOG_VARIABLES,
  type BlogVariableDefinition,
} from '@/lib/blog/blogVariables'
import { getEditorialBlogVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'

export interface BlogVariablesDropdownProps {
  onInsertVariable: (token: string) => void
  onRecordCursor?: () => void
}

export const BlogVariablesDropdown: React.FC<BlogVariablesDropdownProps> = ({
  onInsertVariable,
  onRecordCursor,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [liveDefinitions, setLiveDefinitions] = useState<BlogVariableDefinition[]>(
    BLOG_VARIABLE_DEFINITIONS
  )
  const [liveValuesMap, setLiveValuesMap] = useState<Record<string, string>>(DEFAULT_BLOG_VARIABLES)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    getEditorialBlogVariablesAction()
      .then((res) => {
        if (!active) return
        if (res.variables?.length) setLiveDefinitions(res.variables)
        if (res.valuesMap) setLiveValuesMap(res.valuesMap)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOpen])

  // Close dropdown when clicking outside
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

  // Filter variables by search query
  const filteredVariables = useMemo(() => {
    if (!searchQuery.trim()) return liveDefinitions
    const q = searchQuery.toLowerCase().trim()
    return liveDefinitions.filter(
      (v) =>
        v.key.toLowerCase().includes(q) ||
        v.label.toLowerCase().includes(q) ||
        (liveValuesMap[v.key] || v.defaultValue).toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    )
  }, [searchQuery, liveDefinitions, liveValuesMap])

  // Group variables by category
  const groupedVariables = useMemo(() => {
    const groups: Record<string, BlogVariableDefinition[]> = {}
    filteredVariables.forEach((item) => {
      if (!groups[item.category]) {
        groups[item.category] = []
      }
      groups[item.category].push(item)
    })
    return groups
  }, [filteredVariables])

  const handleCopy = (e: React.MouseEvent, token: string, key: string) => {
    e.stopPropagation()
    navigator.clipboard.writeText(token)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1800)
  }

  const handleSelect = (token: string) => {
    onInsertVariable(token)
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onMouseDown={() => onRecordCursor?.()}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors cursor-pointer shadow-3xs ${
          isOpen
            ? 'bg-amber-100 border-amber-300 text-amber-950 font-bold'
            : 'border-[var(--line-2)] bg-white text-ink hover:bg-slate-50'
        }`}
        title="Insert dynamic global variable at cursor (e.g. {{cohort_start_date}})"
      >
        <Braces className="w-3.5 h-3.5 text-amber-600" />
        <span>Variables</span>
        <ChevronDown
          className={`w-3 h-3 text-fg-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-[340px] max-w-[92vw] rounded-2xl border border-[var(--line-2)] bg-white shadow-xl z-50 overflow-hidden flex flex-col animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Header */}
          <div className="p-3 border-b border-[var(--line-2)]/80 bg-slate-50/80">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Dynamic Global Variables</span>
              </div>
              <span className="text-3xs font-mono font-medium text-fg-3">
                {liveDefinitions.length} tokens
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-fg-3 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search variables (e.g. cohort, fee, date)..."
                autoFocus
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[var(--line-2)] bg-white text-ink placeholder:text-[var(--dim)] focus:outline-none focus:border-yellow"
              />
            </div>
          </div>

          {/* Variables List Area */}
          <div className="max-h-[360px] overflow-y-auto p-2 space-y-3 divide-y divide-[var(--line-2)]/40">
            {Object.keys(groupedVariables).length === 0 ? (
              <div className="p-6 text-center text-xs text-fg-3">
                No matching variables found for &ldquo;{searchQuery}&rdquo;
              </div>
            ) : (
              Object.entries(groupedVariables).map(([category, items], gIdx) => (
                <div key={category} className={gIdx > 0 ? 'pt-2.5' : ''}>
                  <div className="px-2 pb-1 text-3xs font-mono font-bold uppercase tracking-wider text-fg-3">
                    {category}
                  </div>
                  <div className="space-y-1">
                    {items.map((item) => {
                      const liveVal = liveValuesMap[item.key] ?? item.defaultValue
                      const isCopied = copiedKey === item.key

                      return (
                        <div
                          key={item.key}
                          onClick={() => handleSelect(item.token)}
                          className="group flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-[var(--line-2)] transition-colors cursor-pointer text-left"
                          title={`Click to insert ${item.token}`}
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <code className="text-2xs font-mono font-bold text-ink bg-slate-100 group-hover:bg-yellow/30 px-1.5 py-0.5 rounded border border-[var(--line-2)]/60 transition-colors">
                                {item.token}
                              </code>
                              <span className="text-xs font-medium text-ink truncate">
                                {item.label}
                              </span>
                            </div>
                            <div className="text-3xs text-fg-3 truncate mt-0.5">
                              Value: <span className="font-semibold text-fg-2">{liveVal}</span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => handleCopy(e, item.token, item.key)}
                            className="p-1 rounded-md text-fg-3 hover:text-ink hover:bg-slate-200/60 transition-colors shrink-0"
                            title="Copy variable token"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                            )}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Helper Notice */}
          <div className="p-2.5 border-t border-[var(--line-2)] bg-slate-50 text-3xs text-fg-3 text-center">
            Click any variable to insert it at cursor · Resolves automatically in live preview &amp; published articles
          </div>
        </div>
      )}
    </div>
  )
}
