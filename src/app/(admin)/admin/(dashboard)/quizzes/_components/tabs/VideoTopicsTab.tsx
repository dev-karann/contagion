'use client'

import React, { useState, useMemo } from 'react'
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Sparkles,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'
import { type VideoTopic } from '../types'
import {
  deleteVideoTopicAction,
  toggleVideoTopicStatusAction,
} from '@/app/(admin)/_actions/assessmentBankActions'

interface VideoTopicsTabProps {
  topics: VideoTopic[]
  onAddTopic: () => void
  onEditTopic: (t: VideoTopic) => void
  onDeleteTopic: (id: number) => void
  onToggleStatus: (id: number, active: boolean) => void
}

export default function VideoTopicsTab({
  topics,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onToggleStatus,
}: VideoTopicsTabProps) {
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({})
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [togglingId, setTogglingId] = useState<number | null>(null)

  const toggleExpanded = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const categories = useMemo(() => {
    const set = new Set(topics.map((t) => t.category || 'General'))
    return ['All', ...Array.from(set)]
  }, [topics])

  const categoryOptions = useMemo(() => {
    return categories.map((c) => ({
      value: c,
      label: c === 'All' ? 'All Categories' : c,
    }))
  }, [categories])

  const filteredTopics = useMemo(() => {
    return topics.filter((t) => {
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase().trim()
        const matchText = t.promptText?.toLowerCase().includes(q)
        const matchKey = t.topicKey?.toLowerCase().includes(q)
        if (!matchText && !matchKey) return false
      }
      return true
    })
  }, [topics, categoryFilter, search])

  const handleDelete = async (id: number, key: string) => {
    if (!confirm(`Are you sure you want to delete topic "${key}"?`)) return
    setDeletingId(id)
    try {
      const res = await deleteVideoTopicAction(id)
      if (res.success) {
        onDeleteTopic(id)
      } else {
        alert(res.error || 'Failed to delete topic')
      }
    } catch {
      alert('Network error while deleting topic')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggle = async (id: number) => {
    setTogglingId(id)
    try {
      const res = await toggleVideoTopicStatusAction(id)
      if (res.success && res.isActive !== undefined) {
        onToggleStatus(id, res.isActive)
      }
    } catch {
      alert('Failed to toggle topic status')
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search speaking prompts by text or key..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-[var(--line-2)] bg-canvas-subtle placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
          />
        </div>

        {/* Filter & Add Action */}
        <div className="flex items-center gap-2.5">
          <div className="w-44">
            <CustomSelect
              options={categoryOptions}
              value={categoryFilter}
              onChange={(val) => setCategoryFilter(String(val))}
              placeholder="All Categories"
              sizeVariant="sm"
            />
          </div>

          <button
            type="button"
            onClick={onAddTopic}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-yellow text-ink hover:bg-[#fff945] transition-all shadow-xs cursor-pointer select-none active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Speaking Topic</span>
          </button>
        </div>
      </div>

      {/* Explanatory Banner */}
      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-canvas border border-[var(--line-2)] text-2xs text-fg-2">
        <Sparkles className="w-4 h-4 text-ink shrink-0 mt-0.5" />
        <span>
          <strong>Speaking Take Rotation (Stage 3):</strong> Candidates entering Step 15 or launching the Dedicated Video Studio receive a random topic from this bank matching their track.
        </span>
      </div>

      {/* Table */}
      {filteredTopics.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-[var(--line-2)] bg-white">
          <AlertCircle className="w-8 h-8 text-fg-3 mx-auto mb-2 opacity-50" />
          <h3 className="text-sm font-bold text-ink">No Speaking Topics Found</h3>
          <p className="text-xs text-fg-2 mt-1">Add your first speaking topic to populate the video bank.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--line-2)] bg-slate-50/80 text-[var(--fg-3)] font-semibold">
                  <th scope="col" className="w-14 px-3 py-3 text-center">
                    Active
                  </th>
                  <th scope="col" className="px-4 py-3 min-w-[340px]">
                    Speaking Task Prompt &amp; Candidate Hints
                  </th>
                  <th scope="col" className="px-3 py-3 w-36">
                    Category
                  </th>
                  <th scope="col" className="px-3 py-3 w-24">
                    Track
                  </th>
                  <th scope="col" className="px-3 py-3 w-36">
                    Target Duration
                  </th>
                  <th scope="col" className="px-4 py-3 w-24 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line-2)]">
                {filteredTopics.map((topic) => {
                  const hintsList = Array.isArray(topic.hints) ? topic.hints : []
                  const isExpanded = Boolean(expandedIds[topic.id])
                  const isDeleting = deletingId === topic.id
                  const isToggling = togglingId === topic.id

                  return (
                    <React.Fragment key={topic.id}>
                      <tr
                        className={`transition-colors hover:bg-slate-50/70 ${
                          topic.isActive ? 'bg-white' : 'bg-slate-50/40 opacity-70'
                        }`}
                      >
                        {/* 1. Active Switch */}
                        <td className="px-3 py-3 text-center align-middle">
                          <button
                            type="button"
                            onClick={() => handleToggle(topic.id)}
                            disabled={isToggling}
                            className={`w-7 h-4 inline-flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                              topic.isActive ? 'bg-ink' : 'bg-slate-300'
                            }`}
                            title={topic.isActive ? 'Active topic' : 'Inactive topic'}
                          >
                            <div
                              className={`bg-white w-3 h-3 rounded-full shadow-md transform transition-transform ${
                                topic.isActive ? 'translate-x-3' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </td>

                        {/* 2. Prompt Text & Hints */}
                        <td className="px-4 py-3 align-middle">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-baseline gap-2">
                              <span className="font-mono text-3xs text-fg-3 shrink-0">
                                {topic.topicKey}
                              </span>
                              <span className="text-xs font-semibold text-ink leading-snug">
                                {topic.promptText}
                              </span>
                            </div>

                            {hintsList.length > 0 && (
                              <button
                                type="button"
                                onClick={() => toggleExpanded(topic.id)}
                                className="inline-flex items-center gap-0.5 text-3xs font-semibold text-blue-link hover:underline cursor-pointer w-fit pt-0.5"
                              >
                                <span>{isExpanded ? 'Hide talking points' : `View ${hintsList.length} talking points`}</span>
                                {isExpanded ? <ChevronUp className="w-2.5 h-2.5" /> : <ChevronDown className="w-2.5 h-2.5" />}
                              </button>
                            )}
                          </div>
                        </td>

                        {/* 3. Category */}
                        <td className="px-3 py-3 align-middle">
                          <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 border border-[var(--line)] whitespace-nowrap">
                            {topic.category || 'General'}
                          </span>
                        </td>

                        {/* 4. Track */}
                        <td className="px-3 py-3 align-middle">
                          <span className="font-mono text-3xs uppercase font-bold px-1.5 py-0.5 rounded bg-yellow/30 text-ink">
                            {topic.track || 'ALL'}
                          </span>
                        </td>

                        {/* 5. Duration */}
                        <td className="px-3 py-3 align-middle text-2xs text-fg-3 font-mono whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-fg-3 shrink-0" />
                            <span>{topic.minDurationSeconds}s – {topic.maxDurationSeconds}s</span>
                          </div>
                        </td>

                        {/* 6. Actions */}
                        <td className="px-4 py-3 text-right align-middle">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditTopic(topic)}
                              className="p-1 text-fg-3 hover:text-ink hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
                              title="Edit Topic"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(topic.id, topic.topicKey)}
                              disabled={isDeleting}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer disabled:opacity-30"
                              title="Delete Topic"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Hints Sub-row */}
                      {isExpanded && hintsList.length > 0 && (
                        <tr className="bg-canvas-subtle/70 border-b border-[var(--line-2)] animate-in fade-in">
                          <td colSpan={6} className="px-6 py-3">
                            <div className="flex flex-col gap-1.5 max-w-3xl">
                              <span className="text-3xs uppercase font-mono tracking-wider text-fg-3 font-bold">
                                Suggested Candidate Talking Points:
                              </span>
                              <ul className="flex flex-col gap-1">
                                {hintsList.map((h, i) => (
                                  <li key={i} className="flex items-start gap-2 text-2xs text-fg-2 leading-relaxed">
                                    <span className="w-1.5 h-1.5 rounded-full bg-ink/70 shrink-0 mt-1.5" />
                                    <span>{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
