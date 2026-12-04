'use client'

import React, { useState } from 'react'
import { X, Plus, Braces } from 'lucide-react'

interface AddVariableModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (data: {
    key: string
    label: string
    category: string
    value: string
    description?: string
  }) => Promise<boolean>
}

export const AddVariableModal: React.FC<AddVariableModalProps> = ({
  isOpen,
  onClose,
  onAdd,
}) => {
  const [key, setKey] = useState('')
  const [label, setLabel] = useState('')
  const [category, setCategory] = useState('urls')
  const [value, setValue] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const cleanKey = key.toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '')
  const tokenPreview = cleanKey ? `{{${cleanKey}}}` : '{{variable_key}}'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cleanKey) {
      setError('Variable key is required.')
      return
    }
    if (!label.trim()) {
      setError('Variable display label is required.')
      return
    }
    setError(null)
    setIsSubmitting(true)

    const success = await onAdd({
      key: cleanKey,
      label: label.trim(),
      category,
      value: value.trim(),
      description: description.trim(),
    })

    setIsSubmitting(false)
    if (success) {
      setKey('')
      setLabel('')
      setValue('')
      setDescription('')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-[var(--line-2)] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--line-2)] bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--yellow)]/30 border border-[var(--yellow)] flex items-center justify-center text-[var(--ink)]">
              <Braces className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[var(--ink)]">Add Custom Variable</h3>
              <p className="text-2xs text-[var(--dim)]">Create a new fixed variable token for templates &amp; triggers</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--dim)] hover:text-[var(--ink)] hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Key & Token Preview */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
              Variable Key (Unique Identifier) *
            </label>
            <input
              type="text"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="e.g. webinar_url or alumni_brochure"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
            <p className="text-3xs font-mono text-[var(--dim)] mt-1">
              Token Tag Preview: <strong className="text-[var(--ink)]">{tokenPreview}</strong>
            </p>
          </div>

          {/* Display Label */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
              Display Label *
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. Monthly Live Webinar Link"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors cursor-pointer"
            >
              <option value="urls">Programme &amp; Site URLs</option>
              <option value="programme">Programme &amp; Schedule</option>
              <option value="studio">Studio Campus &amp; Contact</option>
              <option value="social">Social Media Profiles</option>
              <option value="custom">Custom Variable</option>
            </select>
          </div>

          {/* Initial Value */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
              Initial Value (URL or Text)
            </label>
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="https://... or textual value"
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1 font-semibold">
              Description / Usage Notes (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Where or how this variable is used in templates..."
              className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] transition-colors"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--fg-2)] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !cleanKey || !label.trim()}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff945] border border-[var(--yellow)] shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Creating...' : 'Create Variable'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
