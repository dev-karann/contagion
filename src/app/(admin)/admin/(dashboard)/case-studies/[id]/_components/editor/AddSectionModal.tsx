'use client'

import React, { useMemo, useState } from 'react'
import { X, Search, Plus } from 'lucide-react'
import { CASE_STUDY_SECTION_CATALOG } from '@/components/case-study/sections/catalog'
import type { SectionCategoryGroup } from '@/components/case-study/sections/types'

interface AddSectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (type: string) => void
}

const GROUPS: Array<{ id: SectionCategoryGroup; label: string; description: string }> = [
  {
    id: 'core',
    label: 'Core Case Study Storytelling',
    description: 'Purpose-built sections for briefs, narratives, galleries, metrics, and quotes.',
  },
  {
    id: 'shared',
    label: 'Contagion Shared Sections',
    description: 'Reusable sitewide sections from the Contagion design system.',
  },
  {
    id: 'custom',
    label: 'Custom & Reusable Blocks',
    description: 'Embed Editorial Components or author custom HTML & Tailwind.',
  },
]

export function AddSectionModal({ isOpen, onClose, onSelect }: AddSectionModalProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return CASE_STUDY_SECTION_CATALOG
    return CASE_STUDY_SECTION_CATALOG.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.type.toLowerCase().includes(q)
    )
  }, [query])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)]">
          <div>
            <h2 className="text-base font-bold text-[var(--ink)]">Add Section</h2>
            <p className="text-xs text-[var(--fg-3)]">
              Choose a section blueprint to insert into this case study.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[var(--line-2)] bg-slate-50/70">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--dim)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sections (e.g. gallery, hero, metrics, split, html)..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)]"
              autoFocus
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {GROUPS.map((group) => {
            const items = filtered.filter((b) => b.category === group.id)
            if (items.length === 0) return null
            return (
              <div key={group.id} className="space-y-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
                    {group.label}
                  </h3>
                  <p className="text-[11px] text-[var(--fg-3)]">{group.description}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((bp) => (
                    <button
                      key={bp.type}
                      type="button"
                      onClick={() => {
                        onSelect(bp.type)
                        onClose()
                      }}
                      className="group text-left p-3.5 rounded-xl border border-[var(--line-2)] bg-white hover:border-[var(--ink)] hover:bg-slate-50/80 transition-all cursor-pointer flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--ink)] group-hover:text-blue-link">
                          {bp.name}
                        </p>
                        <p className="text-[11px] text-[var(--fg-3)] mt-1 leading-relaxed">
                          {bp.description}
                        </p>
                      </div>
                      <span className="shrink-0 p-1.5 rounded-lg bg-slate-100 text-[var(--ink)] group-hover:bg-[var(--ink)] group-hover:text-white transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}

          {filtered.length === 0 && (
            <p className="text-center text-xs text-[var(--fg-3)] py-10">
              No section blueprints match &ldquo;{query}&rdquo;.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
