'use client'

import React, { useState, useEffect, useRef, useTransition, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import {
  Search,
  X,
  Command,
  ArrowRight,
  Users,
  BookOpen,
  Boxes,
  Image as ImageIcon,
  Layers,
  CalendarDays,
  Mail,
  ShieldCheck,
  LayoutDashboard,
  ExternalLink,
  CornerDownLeft,
  Sparkles,
  SlidersHorizontal,
  Bot,
  FileText,
  Loader2,
  Cookie,
} from 'lucide-react'
import {
  searchAdminAction,
  AdminSearchResultItem,
  SearchCategory,
} from '../_actions/searchActions'
import { lockScroll, unlockScroll } from '@/lib/scrollLock'

interface AdminGlobalSearchModalProps {
  isOpen: boolean
  onClose: () => void
}

const CATEGORY_ORDER: SearchCategory[] = [
  'Pages',
  'Applicants',
  'Content',
  'Forms',
  'Academics',
  'Media',
  'Automations',
  'Team',
]

const CATEGORY_COLORS: Record<SearchCategory, { badge: string; text: string }> = {
  Pages: { badge: 'bg-blue-50 text-blue-700 border-blue-200', text: 'text-blue-700' },
  Applicants: { badge: 'bg-amber-50 text-amber-800 border-amber-200', text: 'text-amber-700' },
  Content: { badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', text: 'text-emerald-700' },
  Forms: { badge: 'bg-purple-50 text-purple-800 border-purple-200', text: 'text-purple-700' },
  Academics: { badge: 'bg-indigo-50 text-indigo-800 border-indigo-200', text: 'text-indigo-700' },
  Media: { badge: 'bg-cyan-50 text-cyan-800 border-cyan-200', text: 'text-cyan-700' },
  Automations: { badge: 'bg-rose-50 text-rose-800 border-rose-200', text: 'text-rose-700' },
  Team: { badge: 'bg-slate-100 text-slate-800 border-slate-200', text: 'text-slate-700' },
}

function getItemIcon(item: AdminSearchResultItem) {
  switch (item.iconType) {
    case 'user':
      return <Users className="w-4 h-4 text-amber-700 shrink-0" />
    case 'book':
      return <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
    case 'box':
      return <Boxes className="w-4 h-4 text-emerald-700 shrink-0" />
    case 'image':
      return <ImageIcon className="w-4 h-4 text-cyan-700 shrink-0" />
    case 'form':
      return <Layers className="w-4 h-4 text-purple-700 shrink-0" />
    case 'layers':
      return <Layers className="w-4 h-4 text-indigo-700 shrink-0" />
    case 'calendar':
      return <CalendarDays className="w-4 h-4 text-indigo-700 shrink-0" />
    case 'mail':
      return <Mail className="w-4 h-4 text-rose-700 shrink-0" />
    case 'shield':
      return <ShieldCheck className="w-4 h-4 text-slate-700 shrink-0" />
    case 'layout':
    default:
      return <LayoutDashboard className="w-4 h-4 text-blue-700 shrink-0" />
  }
}

const SUGGESTED_QUICK_LINKS = [
  {
    title: 'Admissions Pipeline (Applicants)',
    subtitle: 'Candidate dossiers, evaluation stages, and gate progressions',
    href: '/admin/students',
    icon: Users,
    badge: 'Gates 1–8',
  },
  {
    title: 'Blog & Guides CMS',
    subtitle: 'Editorial publishing, articles, and author personas',
    href: '/admin/blogs',
    icon: BookOpen,
    badge: 'CMS',
  },
  {
    title: 'Website Dynamic Forms',
    subtitle: 'Interactive lead forms, fields schema, and submissions',
    href: '/admin/leads',
    icon: Layers,
    badge: 'Forms',
  },
  {
    title: 'Cloudflare Media Library',
    subtitle: 'Upload, manage, and inspect image and video assets',
    href: '/admin/media',
    icon: ImageIcon,
    badge: 'R2',
  },
  {
    title: 'Cohorts & Pricing',
    subtitle: 'Manage upcoming batches, term dates, and fees',
    href: '/admin/cohorts',
    icon: Layers,
    badge: 'Tuition',
  },
  {
    title: 'System Settings & Fees',
    subtitle: 'Campus default tuition fees and admission thresholds',
    href: '/admin/settings',
    icon: SlidersHorizontal,
    badge: 'Config',
  },
  {
    title: 'Cookie Consent & Privacy Manager',
    subtitle: 'Configure banner placement, category toggles, and GTM script gating',
    href: '/admin/cookies',
    icon: Cookie,
    badge: 'Privacy',
  },
]

export function AdminGlobalSearchModal({ isOpen, onClose }: AdminGlobalSearchModalProps) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<AdminSearchResultItem[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isSearching, setIsSearching] = useState(false)
  const [isPending, startTransition] = useTransition()

  const inputRef = useRef<HTMLInputElement>(null)
  const listContainerRef = useRef<HTMLDivElement>(null)
  const activeItemRef = useRef<HTMLButtonElement>(null)

  // Ensure portal only mounts on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock background scroll when modal is open using global reference counter
  useEffect(() => {
    if (!isOpen) return
    lockScroll()

    return () => {
      unlockScroll()
    }
  }, [isOpen])

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setResults([])
      setSelectedIndex(0)
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  // Debounced search query
  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      setIsSearching(false)
      setSelectedIndex(0)
      return
    }

    setIsSearching(true)
    const timeout = setTimeout(() => {
      startTransition(async () => {
        try {
          const res = await searchAdminAction(trimmed)
          setResults(res.results)
          setSelectedIndex(0)
        } catch (err) {
          console.error('Search failed:', err)
          setResults([])
        } finally {
          setIsSearching(false)
        }
      })
    }, 180)

    return () => clearTimeout(timeout)
  }, [query])

  // Scroll active item into view
  useEffect(() => {
    if (activeItemRef.current) {
      activeItemRef.current.scrollIntoView({
        block: 'nearest',
        behavior: 'smooth',
      })
    }
  }, [selectedIndex])

  // Group results by category
  const groupedResults = useMemo(() => {
    const groups: { category: SearchCategory; items: { item: AdminSearchResultItem; flatIndex: number }[] }[] = []
    let flatCounter = 0

    const categoryMap = new Map<SearchCategory, AdminSearchResultItem[]>()
    for (const res of results) {
      if (!categoryMap.has(res.category)) {
        categoryMap.set(res.category, [])
      }
      categoryMap.get(res.category)!.push(res)
    }

    for (const cat of CATEGORY_ORDER) {
      const items = categoryMap.get(cat)
      if (items && items.length > 0) {
        const mappedItems = items.map((it) => {
          const entry = { item: it, flatIndex: flatCounter }
          flatCounter++
          return entry
        })
        groups.push({ category: cat, items: mappedItems })
      }
    }

    return groups
  }, [results])

  const totalFlatCount = results.length

  const handleSelect = (href: string) => {
    onClose()
    router.push(href)
  }

  // Handle keyboard events (ArrowUp, ArrowDown, Enter, Escape)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
      return
    }

    if (totalFlatCount === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % totalFlatCount)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + totalFlatCount) % totalFlatCount)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const targetItem = results[selectedIndex]
      if (targetItem) {
        handleSelect(targetItem.href)
      }
    }
  }

  if (!isOpen || !mounted) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] w-screen h-screen bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-14 sm:pt-20 px-4 animate-in fade-in duration-150 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[var(--line-2)] overflow-hidden flex flex-col max-h-[80vh] sm:max-h-[75vh] animate-in zoom-in-95 duration-150 font-sans text-left"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="relative flex items-center px-4 py-3.5 border-b border-[var(--line-2)] bg-white shrink-0">
          <Search className="w-5 h-5 text-[var(--dim)] shrink-0 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search applicants, blogs, forms, media, cohorts, or pages..."
            className="w-full bg-transparent text-sm sm:text-base text-[var(--ink)] placeholder:text-[var(--dim)]/70 focus:outline-none focus:border-none focus:ring-0 border-none font-sans"
            autoComplete="off"
            spellCheck="false"
          />

          <div className="flex items-center gap-1.5 ml-2 shrink-0">
            {isSearching && (
              <Loader2 className="w-4 h-4 text-[var(--dim)] animate-spin" />
            )}
            {query && !isSearching && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                className="p-1 rounded-md text-[var(--dim)] hover:text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
                title="Clear query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex items-center text-[10px] font-mono px-1.5 py-0.5 rounded border border-[var(--line-2)] bg-[var(--canvas-subtle)] text-[var(--fg-3)]">
              ESC
            </kbd>
          </div>
        </div>

        {/* Scrollable Results / Shortcuts List */}
        <div
          ref={listContainerRef}
          className="flex-1 overflow-y-auto p-3 space-y-4 max-h-[calc(75vh-100px)] overscroll-contain"
        >
          {/* State 1: Empty Query - Quick Jump Shortcuts */}
          {!query.trim() && (
            <div className="space-y-4 py-1">
              <div className="px-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                  Quick Navigation Shortcuts
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTED_QUICK_LINKS.map((link) => {
                  const Icon = link.icon
                  return (
                    <button
                      key={link.href}
                      type="button"
                      onClick={() => handleSelect(link.href)}
                      className="group flex items-start gap-3 p-3 rounded-xl border border-[var(--line-2)] hover:border-[var(--yellow)] bg-[var(--canvas-subtle)]/50 hover:bg-white text-left transition-all cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white border border-[var(--line-2)] flex items-center justify-center shrink-0 group-hover:bg-[var(--yellow)]/20 transition-colors">
                        <Icon className="w-4 h-4 text-[var(--ink)]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-[var(--ink)] group-hover:text-blue-700 transition-colors truncate">
                            {link.title}
                          </span>
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] text-[var(--dim)] shrink-0">
                            {link.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--fg-3)] line-clamp-1 mt-0.5">
                          {link.subtitle}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Informational Hint */}
              <div className="px-3 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200/60 flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <p className="text-xs text-amber-900 leading-snug">
                  <span className="font-semibold">Pro-tip:</span> Type candidate names, emails, blog titles, form routes, or page keywords for instant cross-system lookups.
                </p>
              </div>
            </div>
          )}

          {/* State 2: Query Active with Results */}
          {query.trim() && totalFlatCount > 0 && (
            <div className="space-y-4 py-1">
              {groupedResults.map((group) => {
                const colorConfig = CATEGORY_COLORS[group.category]
                return (
                  <div key={group.category} className="space-y-1.5">
                    <div className="px-2 flex items-center justify-between">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-bold">
                        {group.category}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--dim)]">
                        {group.items.length} {group.items.length === 1 ? 'result' : 'results'}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {group.items.map(({ item, flatIndex }) => {
                        const isSelected = flatIndex === selectedIndex
                        return (
                          <button
                            key={item.id}
                            ref={isSelected ? activeItemRef : null}
                            type="button"
                            onClick={() => handleSelect(item.href)}
                            onMouseEnter={() => setSelectedIndex(flatIndex)}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--canvas-subtle)] border-amber-300 shadow-2xs'
                                : 'bg-transparent border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-white border-[var(--yellow)] shadow-xs'
                                    : 'bg-white border-[var(--line-2)]'
                                }`}
                              >
                                {getItemIcon(item)}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-semibold text-[var(--ink)] truncate">
                                    {item.title}
                                  </span>
                                  {item.badge && (
                                    <span
                                      className={`text-[9.5px] font-mono px-1.5 py-0.5 rounded border leading-none shrink-0 ${colorConfig.badge}`}
                                    >
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                {item.subtitle && (
                                  <p className="text-[11px] text-[var(--fg-3)] truncate mt-0.5">
                                    {item.subtitle}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {isSelected ? (
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-blue-700 bg-white border border-blue-200 px-1.5 py-0.5 rounded shadow-2xs">
                                  <span>Open</span>
                                  <CornerDownLeft className="w-2.5 h-2.5" />
                                </span>
                              ) : (
                                <ArrowRight className="w-3.5 h-3.5 text-[var(--dim)]/50" />
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* State 3: Query Active with Zero Results */}
          {query.trim() && !isSearching && totalFlatCount === 0 && (
            <div className="py-12 px-4 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 border border-[var(--line-2)] mx-auto flex items-center justify-center text-[var(--dim)]">
                <Search className="w-5 h-5 text-[var(--dim)]" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  No matching results for &ldquo;{query}&rdquo;
                </p>
                <p className="text-xs text-[var(--dim)] max-w-sm mx-auto">
                  Try searching for applicant names, emails, blog titles, form routes, or system sections.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Keyboard Navigation Bar */}
        <div className="px-4 py-2.5 border-t border-[var(--line-2)] bg-[var(--canvas-subtle)]/80 flex items-center justify-between text-[11px] text-[var(--dim)] font-mono shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--line-2)] bg-white text-[10px] text-[var(--ink)]">
                ↑
              </kbd>
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--line-2)] bg-white text-[10px] text-[var(--ink)]">
                ↓
              </kbd>
              <span className="hidden sm:inline">Navigate</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--line-2)] bg-white text-[10px] text-[var(--ink)]">
                ↵
              </kbd>
              <span className="hidden sm:inline">Select</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded border border-[var(--line-2)] bg-white text-[10px] text-[var(--ink)]">
                ESC
              </kbd>
              <span className="hidden sm:inline">Close</span>
            </span>
          </div>

          <div>
            {totalFlatCount > 0 ? (
              <span>{totalFlatCount} matches across admin</span>
            ) : (
              <span>Global Studio Admin Search</span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
