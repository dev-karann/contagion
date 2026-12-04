'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Eye, EyeOff, Edit2 } from 'lucide-react'
import { StudioPhotoItemData, SectionConfigData } from '../types'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

interface StudioPhotosTabProps {
  label: string
  title: string
  subtitle: string
  config: SectionConfigData
  items: StudioPhotoItemData[]
  onUpdateHeader: (fields: { label?: string; title?: string; subtitle?: string; config?: SectionConfigData }) => void
  onUpdateItems: (items: StudioPhotoItemData[]) => void
}

export default function StudioPhotosTab({
  label,
  title,
  subtitle,
  config,
  items,
  onUpdateHeader,
  onUpdateItems,
}: StudioPhotosTabProps) {
  const [filterRow, setFilterRow] = useState<'all' | 1 | 2>('all')
  const [editingItem, setEditingItem] = useState<StudioPhotoItemData | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)

  const filteredItems = items.filter((item) => {
    if (filterRow === 'all') return true
    return item.row === filterRow
  })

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

  const toggleActive = (id: string) => {
    const newItems = items.map((it) => (it.id === id ? { ...it, isActive: !it.isActive } : it))
    onUpdateItems(newItems)
  }

  const deleteItem = (id: string) => {
    if (!confirm('Are you sure you want to remove this studio photo?')) return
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
      onUpdateItems(items.map((it) => (it.id === editingItem.id ? editingItem : it)))
    }
    setEditingItem(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 1. Compact Section Header Configuration */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col gap-3.5">
        <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-2.5">
          <span className="text-[12px] font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
            Inside Studio Header &amp; Subtitle
          </span>
          <span className="text-[11.5px] text-[var(--dim)]">Pune Studio Gallery</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Small Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => onUpdateHeader({ label: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Inside the studio"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Main Heading</label>
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdateHeader({ title: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="See where the work happens..."
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Subtitle / Context</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => onUpdateHeader({ subtitle: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Real desks, real walls, real critique..."
            />
          </div>
        </div>
      </div>

      {/* 2. Action Bar & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center p-1 rounded-xl bg-[var(--line-2)]/40 border border-[var(--line-2)] text-[13px] font-medium">
          <button
            type="button"
            onClick={() => setFilterRow('all')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterRow === 'all' ? 'bg-white text-[var(--ink)] shadow-2xs font-semibold' : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            All Photos ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRow(1)}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterRow === 1 ? 'bg-white text-[var(--ink)] shadow-2xs font-semibold' : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            Row 1 ({items.filter((i) => i.row === 1).length})
          </button>
          <button
            type="button"
            onClick={() => setFilterRow(2)}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterRow === 2 ? 'bg-white text-[var(--ink)] shadow-2xs font-semibold' : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            Row 2 ({items.filter((i) => i.row === 2).length})
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setEditingItem({
              id: `photo_${Date.now()}`,
              title: '',
              alt: '',
              src: '/images/studio/hands-on-studio-session.webp',
              row: 1,
              order: items.length,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink)] text-white hover:opacity-95 text-[13px] font-medium transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Studio Photo
        </button>
      </div>

      {/* 3. Compact Photos Table / List */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] overflow-hidden shadow-2xs divide-y divide-[var(--line-2)]">
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-[13.5px] text-[var(--dim)]">
            No studio photos in this row. Click &quot;Add Studio Photo&quot; to add one.
          </div>
        ) : (
          filteredItems.map((item, idx) => (
            <div
              key={item.id}
              className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-[#fafafb] transition-colors"
            >
              {/* Left: Photo Thumbnail & Title */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-slate-100 border border-[var(--line-2)] relative overflow-hidden shrink-0 shadow-2xs">
                  <Image
                    src={item.src}
                    alt={item.alt || item.title}
                    fill
                    className="object-cover"
                    sizes="56px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[var(--ink)] truncate">
                    {item.title || 'Untitled Studio Photo'}
                  </p>
                  <p className="text-[12px] text-[var(--fg-3)] truncate max-w-[220px] sm:max-w-[380px]">
                    {item.alt || 'No alt description'}
                  </p>
                  <span className="text-[11px] font-mono text-[var(--dim)] truncate block max-w-[200px] sm:max-w-[340px]">
                    {item.src}
                  </span>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <span
                  className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded-md border font-semibold ${
                    item.row === 1
                      ? 'bg-[#e8effb] text-[#2a3fb8] border-[#cce0fc]'
                      : 'bg-[#efecfb] text-[#5b38b8] border-[#d9d0f0]'
                  }`}
                >
                  Row {item.row}
                </span>

                <button
                  type="button"
                  onClick={() => toggleActive(item.id)}
                  title={item.isActive ? 'Active (Click to hide)' : 'Hidden (Click to show)'}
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
                    disabled={idx === filteredItems.length - 1}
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
          <div className="w-full max-w-md rounded-2xl bg-white border border-[var(--line-2)] shadow-xl p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
              <h3 className="text-[16px] font-semibold text-[var(--ink)]">
                {items.some((i) => i.id === editingItem.id) ? 'Edit Studio Photo' : 'Add Studio Photo'}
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
              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Photo Caption / Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  placeholder="e.g. Hands-on studio session"
                  className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Accessibility Alt Text
                </label>
                <input
                  type="text"
                  value={editingItem.alt}
                  onChange={(e) => setEditingItem({ ...editingItem, alt: e.target.value })}
                  placeholder="Learners collaborating around the studio table..."
                  className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Photo Image URL <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingItem.src}
                    onChange={(e) => setEditingItem({ ...editingItem, src: e.target.value })}
                    placeholder="/images/studio/hands-on-studio-session.webp"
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
                {editingItem.src && (
                  <div className="mt-2.5 flex items-center gap-2.5">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-[var(--line-2)] relative">
                      <Image src={editingItem.src} alt="Preview" fill className="object-cover" sizes="48px" />
                    </div>
                    <span className="text-[12px] text-[var(--dim)]">Photo Preview</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">Marquee Row</label>
                  <select
                    value={editingItem.row}
                    onChange={(e) =>
                      setEditingItem({ ...editingItem, row: Number(e.target.value) as 1 | 2 })
                    }
                    className="w-full text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                  >
                    <option value={1}>Row 1 (Top forward)</option>
                    <option value={2}>Row 2 (Bottom reverse)</option>
                  </select>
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

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--line-2)] mt-1">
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
                  Save Photo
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
            setEditingItem({ ...editingItem, src: media.url })
          }
          setIsMediaPickerOpen(false)
        }}
      />
    </div>
  )
}
