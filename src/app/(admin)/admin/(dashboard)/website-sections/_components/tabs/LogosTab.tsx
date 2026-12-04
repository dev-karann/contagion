'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { Plus, Trash2, ArrowUp, ArrowDown, ExternalLink, Image as ImageIcon, Eye, EyeOff, Edit2 } from 'lucide-react'
import { LogoItemData } from '../types'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

interface LogosTabProps {
  label: string
  title: string
  subtitle: string
  items: LogoItemData[]
  onUpdateHeader: (fields: { label?: string; title?: string; subtitle?: string }) => void
  onUpdateItems: (items: LogoItemData[]) => void
}

export default function LogosTab({
  label,
  title,
  subtitle,
  items,
  onUpdateHeader,
  onUpdateItems,
}: LogosTabProps) {
  const [filterRow, setFilterRow] = useState<'all' | 1 | 2>('all')
  const [editingItem, setEditingItem] = useState<LogoItemData | null>(null)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)

  // Filter items
  const filteredItems = items.filter((item) => {
    if (filterRow === 'all') return true
    return item.row === filterRow
  })

  // Reordering helpers
  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= items.length) return
    const newItems = [...items]
    const temp = newItems[index]
    newItems[index] = newItems[targetIndex]
    newItems[targetIndex] = temp
    // Re-index orders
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
    if (!confirm('Are you sure you want to remove this logo?')) return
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
            Section Header &amp; Subtitle
          </span>
          <span className="text-[11.5px] text-[var(--dim)]">Appears on Home &amp; Marketing Pages</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Small Label</label>
            <input
              type="text"
              value={label}
              onChange={(e) => onUpdateHeader({ label: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Where our students work"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Main Heading</label>
            <input
              type="text"
              value={title}
              onChange={(e) => onUpdateHeader({ title: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Our students have been hired by..."
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[var(--ink)] mb-1">Notice / Subtitle</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => onUpdateHeader({ subtitle: e.target.value })}
              className="w-full text-[13.5px] px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
              placeholder="Studio Incubator UI/UX alumni..."
            />
          </div>
        </div>
      </div>

      {/* 2. Action Bar & Row Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center p-1 rounded-xl bg-[var(--line-2)]/40 border border-[var(--line-2)] text-[13px] font-medium">
          <button
            type="button"
            onClick={() => setFilterRow('all')}
            className={`px-3 py-1 rounded-lg transition-all ${
              filterRow === 'all' ? 'bg-white text-[var(--ink)] shadow-2xs font-semibold' : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
            }`}
          >
            All Logos ({items.length})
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
              id: `logo_${Date.now()}`,
              name: '',
              src: '/images/logos/ibm.webp',
              row: 1,
              order: items.length,
              isActive: true,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--ink)] text-white hover:opacity-95 text-[13px] font-medium transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Company Logo
        </button>
      </div>

      {/* 3. Compact Logos Table */}
      <div className="rounded-2xl bg-white border border-[var(--line-2)] overflow-hidden shadow-2xs">
        <div className="divide-y divide-[var(--line-2)]">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-[13.5px] text-[var(--dim)]">
              No company logos found in this row. Click &quot;Add Company Logo&quot; to add one.
            </div>
          ) : (
            filteredItems.map((item, idx) => (
              <div
                key={item.id}
                className="p-3 sm:px-4 flex items-center justify-between gap-3 hover:bg-[#fafafb] transition-colors"
              >
                {/* Left: Thumbnail & Company Name */}
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-14 h-9 rounded-lg bg-[#f8f9fb] border border-[var(--line-2)] grid place-items-center p-1 shrink-0 overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain filter grayscale hover:grayscale-0 transition-all"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[var(--ink)] truncate">
                      {item.name || 'Unnamed Company'}
                    </p>
                    <span className="text-[11.5px] font-mono text-[var(--dim)] truncate block max-w-[220px] sm:max-w-[340px]">
                      {item.src}
                    </span>
                  </div>
                </div>

                {/* Right: Row Badge, Active Toggle, Reorder, Actions */}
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

                  {/* Active Toggle */}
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

                  {/* Move Up / Down */}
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

                  {/* Edit & Delete */}
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="p-1.5 rounded-lg text-[var(--ink)] hover:bg-slate-100 transition-colors"
                    title="Edit logo details"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete logo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 4. Edit / Add Logo Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[var(--line-2)] shadow-xl p-5 flex flex-col gap-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[var(--line-2)] pb-3">
              <h3 className="text-[16px] font-semibold text-[var(--ink)]">
                {items.some((i) => i.id === editingItem.id) ? 'Edit Company Logo' : 'Add Company Logo'}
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
                  Company Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  placeholder="e.g. Persistent, ThoughtWorks"
                  className="w-full text-[14px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)]"
                />
              </div>

              <div>
                <label className="block text-[12.5px] font-medium text-[var(--ink)] mb-1">
                  Logo Image URL <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={editingItem.src}
                    onChange={(e) => setEditingItem({ ...editingItem, src: e.target.value })}
                    placeholder="/images/logos/ibm.webp"
                    className="flex-1 text-[13.5px] px-3 py-2 rounded-xl border border-[var(--line-2)] bg-white text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] font-mono text-[12.5px]"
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
                  <div className="mt-2.5 p-2 rounded-xl bg-[#f8f9fb] border border-[var(--line-2)] flex items-center justify-center h-12">
                    <img src={editingItem.src} alt="Preview" className="max-h-full max-w-full object-contain" />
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
                  Save Logo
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
