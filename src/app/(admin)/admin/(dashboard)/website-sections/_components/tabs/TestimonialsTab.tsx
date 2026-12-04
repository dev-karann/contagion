'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Eye, EyeOff, Edit2 } from 'lucide-react'
import { ReviewItemData, SectionConfigData } from '../types'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

interface TestimonialsTabProps {
  label: string
  title: string
  subtitle: string
  config: SectionConfigData
  items: ReviewItemData[]
  onUpdateHeader: (fields: { label?: string; title?: string; subtitle?: string; config?: SectionConfigData }) => void
  onUpdateItems: (items: ReviewItemData[]) => void
}

export default function TestimonialsTab({
  label,
  title,
  subtitle,
  config,
  items,
  onUpdateHeader,
  onUpdateItems,
}: TestimonialsTabProps) {
  const [editingItem, setEditingItem] = useState<ReviewItemData | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= items.length) return
    const newItems = [...items]
    const temp = newItems[index]
    newItems[index] = newItems[targetIndex]
    newItems[targetIndex] = temp
    newItems.forEach((it, idx) => {
      it.order = idx
    })
    onUpdateItems(newItems)
  }

  const activeCount = items.filter((i) => i.isActive).length

  const toggleActive = (id: string) => {
    const newItems = items.map((it) => (it.id === id ? { ...it, isActive: !it.isActive } : it))
    onUpdateItems(newItems)
  }

  const deleteItem = (id: string) => {
    if (!confirm('Are you sure you want to remove this review?')) return
    const newItems = items.filter((it) => it.id !== id)
    onUpdateItems(newItems)
  }

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingItem) return
    const isNew = !items.some((it) => it.id === editingItem.id)
    if (isNew) {
      onUpdateItems([...items, { ...editingItem, order: items.length }])
    } else {
      const updated = items.map((it) => (it.id === editingItem.id ? editingItem : it))
      onUpdateItems(updated)
    }
    setEditingItem(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Compact Section Header Configuration */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2.5">
          <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Testimonials Header &amp; Google Link
          </span>
          <span className="text-[11.5px] text-[var(--dim)]">Social Proof Section</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Small Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => onUpdateHeader({ label: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="In their words"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Main Heading</label>
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdateHeader({ title: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Eleven years of learners."
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Review Rating Notice</label>
            <input
              type="text"
              value={config.googleReviewsCountText || '4.9 from 140+ reviews'}
              onChange={(e) =>
                onUpdateHeader({ config: { ...config, googleReviewsCountText: e.target.value } })
              }
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="4.9 from 140+ reviews"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Subtext / Context</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => onUpdateHeader({ subtitle: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="From our UI/UX and design alumni on Google..."
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Google Maps / Review URL</label>
            <input
              type="text"
              value={config.googleReviewsUrl || ''}
              onChange={(e) =>
                onUpdateHeader({ config: { ...config, googleReviewsUrl: e.target.value } })
              }
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] font-mono text-[12px]"
              placeholder="https://www.google.com/maps/search/?api=1..."
            />
          </div>
        </div>
      </div>

      {/* 2. Action Bar */}
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-[var(--fg-2)] font-medium">
          Total Reviews: <strong className="text-[var(--ink)]">{items.length}</strong> ({activeCount} active)
        </span>
        <button
          type="button"
          onClick={() =>
            setEditingItem({
              id: `review_${Date.now()}`,
              author: '',
              role: 'UI/UX alumni',
              source: 'Google',
              quote: '',
              avatar: '/images/review-govind.webp',
              isFeatured: items.length === 0,
              order: items.length,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink)] text-white hover:opacity-95 text-[13px] font-medium transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Review
        </button>
      </div>

      {/* 3. Compact Reviews Cards List */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] overflow-hidden shadow-2xs divide-y divide-[var(--line-2)]">
        {items.length === 0 ? (
          <div className="p-8 text-center text-[13.5px] text-[var(--dim)]">
            No testimonials found. Click &quot;Add Review&quot; to add student feedback.
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#fafafb] transition-colors"
            >
              {/* Left: Avatar + Details + Quote */}
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="relative w-11 h-11 rounded-full overflow-hidden bg-slate-100 border border-[var(--line-2)] shrink-0 mt-0.5">
                  <Image
                    src={item.avatar}
                    alt={item.author}
                    fill
                    className="object-cover object-top"
                    sizes="44px"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-[var(--fg-3)]">
                      #{idx + 1}
                    </span>
                    <p className="text-[14px] font-semibold text-[var(--ink)]">{item.author || 'Anonymous Student'}</p>
                    <span className="text-[12px] text-[var(--fg-3)]">· {item.role}</span>
                    <span className="text-[10.5px] font-mono uppercase px-2 py-0.2 rounded-md bg-slate-100 text-[var(--fg-3)] border border-[var(--line-2)]">
                      {item.source || 'Google'}
                    </span>
                    {!item.isActive && (
                      <span className="text-[10.5px] font-mono uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[var(--fg-2)] mt-1 line-clamp-2 italic leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">

                <button
                  type="button"
                  onClick={() => toggleActive(item.id)}
                  title={item.isActive ? 'Active' : 'Hidden'}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    item.isActive
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>

                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, 'up')}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 'down')}
                    className="p-1 rounded text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="p-1.5 rounded-lg text-[var(--ink)] hover:bg-slate-100 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* 4. Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[var(--line-2)] shadow-xl p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
              <h3 className="text-[16px] font-semibold text-[var(--ink)]">
                {items.some((i) => i.id === editingItem.id) ? 'Edit Review' : 'Add Testimonial Review'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-[13px] text-[var(--dim)] hover:text-[var(--ink)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                    Student Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.author}
                    onChange={(e) => setEditingItem({ ...editingItem, author: e.target.value })}
                    placeholder="e.g. Govind K."
                    className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                    Role / Company <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingItem.role}
                    onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                    placeholder="e.g. Product Designer, Cybage"
                    className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Testimonial Quote <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={editingItem.quote}
                  onChange={(e) => setEditingItem({ ...editingItem, quote: e.target.value })}
                  placeholder="Paste verbatim Google or student review quote..."
                  className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Student Avatar / Photo URL <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingItem.avatar}
                    onChange={(e) => setEditingItem({ ...editingItem, avatar: e.target.value })}
                    placeholder="/images/review-govind.webp"
                    className="flex-1 text-[13px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] font-mono text-[12px]"
                  />
                  <button
                    type="button"
                    onClick={() => setIsMediaPickerOpen(true)}
                    className="px-3 py-2 rounded-xl border border-[var(--line-2)] bg-[#f8f9fc] hover:bg-slate-100 text-[12px] font-medium text-[var(--ink)] inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Browse
                  </button>
                </div>
                {editingItem.avatar && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-[var(--line-2)] relative">
                      <Image src={editingItem.avatar} alt="Preview" fill className="object-cover object-top" sizes="40px" />
                    </div>
                    <span className="text-[12px] text-[var(--dim)]">Avatar Preview</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">Source Tag</label>
                  <input
                    type="text"
                    value={editingItem.source || 'Google'}
                    onChange={(e) => setEditingItem({ ...editingItem, source: e.target.value })}
                    placeholder="Google, LinkedIn, etc."
                    className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">Status</label>
                  <select
                    value={editingItem.isActive ? 'active' : 'hidden'}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, isActive: e.target.value === 'active' })
                    }
                    className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  >
                    <option value="active">Active (Visible)</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--line-2)] mt-1">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] text-[13px] text-[var(--fg-2)] hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[var(--yellow)] text-[var(--ink)] font-semibold text-[13px] hover:opacity-95 shadow-2xs"
                >
                  Save Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(media) => {
          if (editingItem && media.url) {
            setEditingItem({ ...editingItem, avatar: media.url })
          }
          setIsMediaPickerOpen(false)
        }}
      />
    </div>
  )
}
