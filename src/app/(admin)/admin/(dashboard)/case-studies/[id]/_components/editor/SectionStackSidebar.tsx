'use client'

import React, { useState } from 'react'
import {
  Plus,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  GripVertical,
} from 'lucide-react'
import type { CaseStudySectionInstance } from '@/db/schema'
import { getSectionBlueprint } from '@/components/case-study/sections/catalog'

interface SectionStackSidebarProps {
  sections: CaseStudySectionInstance[]
  selectedId: string | null
  onSelect: (id: string) => void
  onAddClick: () => void
  onToggleVisibility: (id: string) => void
  onMove: (index: number, direction: -1 | 1) => void
  onReorder: (fromIndex: number, toIndex: number) => void
  onDuplicate: (index: number) => void
  onRemove: (id: string) => void
}

export function SectionStackSidebar({
  sections,
  selectedId,
  onSelect,
  onAddClick,
  onToggleVisibility,
  onMove,
  onReorder,
  onDuplicate,
  onRemove,
}: SectionStackSidebarProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const visibleCount = sections.filter((s) => s.isVisible !== false).length

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--line-2)] flex items-center justify-between bg-slate-50/70">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Section Stack
          </h2>
          <p className="text-[11px] font-mono text-[var(--fg-3)]">
            {visibleCount} visible / {sections.length} total
          </p>
        </div>
        <button
          type="button"
          onClick={onAddClick}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--ink)] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add</span>
        </button>
      </div>

      <div className="p-2 space-y-1.5 max-h-60 overflow-y-auto">
        {sections.length === 0 ? (
          <div className="text-center py-10 px-4 space-y-3">
            <p className="text-xs text-[var(--fg-3)]">No sections yet.</p>
            <button
              type="button"
              onClick={onAddClick}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Section</span>
            </button>
          </div>
        ) : (
          sections.map((section, idx) => {
            const bp = getSectionBlueprint(section.type)
            const isSelected = section.id === selectedId
            const isVisible = section.isVisible !== false

            return (
              <div
                key={section.id}
                draggable
                onDragStart={(e) => {
                  setDragIndex(idx)
                  e.dataTransfer.effectAllowed = 'move'
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  if (dragOverIndex !== idx) setDragOverIndex(idx)
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) setDragOverIndex(null)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  if (dragIndex !== null && dragIndex !== idx) {
                    onReorder(dragIndex, idx)
                  }
                  setDragIndex(null)
                  setDragOverIndex(null)
                }}
                onDragEnd={() => {
                  setDragIndex(null)
                  setDragOverIndex(null)
                }}
                onClick={() => onSelect(section.id)}
                className={`group rounded-xl border p-2.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[var(--ink)] bg-slate-50 shadow-2xs'
                    : 'border-[var(--line-2)]/70 bg-white hover:border-[var(--line-2)] hover:bg-slate-50/50'
                } ${!isVisible ? 'opacity-60' : ''} ${
                  dragOverIndex === idx && dragIndex !== idx
                    ? 'ring-2 ring-[var(--yellow)] border-[var(--ink)]'
                    : ''
                } ${dragIndex === idx ? 'opacity-40' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <GripVertical className="w-3.5 h-3.5 text-[var(--dim)] mt-0.5 shrink-0 cursor-grab active:cursor-grabbing" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--ink)] truncate">
                        {section.adminLabel || bp?.name || section.type}
                      </p>
                      <p className="text-[10px] font-mono text-[var(--fg-3)] truncate">
                        {idx + 1}. {bp?.name || section.type}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleVisibility(section.id)
                    }}
                    className={`p-1 rounded-md transition-colors cursor-pointer ${
                      isVisible
                        ? 'text-emerald-700 hover:bg-emerald-50'
                        : 'text-[var(--dim)] hover:bg-slate-100'
                    }`}
                    title={isVisible ? 'Visible on page (click to hide)' : 'Hidden (click to show)'}
                  >
                    {isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="flex items-center justify-end gap-1 mt-2 pt-1.5 border-t border-[var(--line-2)]/50">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={(e) => {
                      e.stopPropagation()
                      onMove(idx, -1)
                    }}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sections.length - 1}
                    onClick={(e) => {
                      e.stopPropagation()
                      onMove(idx, 1)
                    }}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDuplicate(idx)
                    }}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] cursor-pointer"
                    title="Duplicate Section"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRemove(section.id)
                    }}
                    className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Remove Section"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {sections.length > 0 && (
        <div className="p-2.5 border-t border-[var(--line-2)] bg-slate-50/50">
          <button
            type="button"
            onClick={onAddClick}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-dashed border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-white cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Section Below</span>
          </button>
        </div>
      )}
    </div>
  )
}
