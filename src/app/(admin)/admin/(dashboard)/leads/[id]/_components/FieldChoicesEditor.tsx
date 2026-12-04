'use client'

import React, { useState, useEffect } from 'react'
import { ListFilter, X } from 'lucide-react'
import { FieldChoicesEditorProps } from './types'

export function FieldChoicesEditor({ type, options = [], onChange }: FieldChoicesEditorProps) {
  const [draftText, setDraftText] = useState(() => (options || []).join(', '))

  // Keep draft in sync if external options change, without wiping trailing comma while typing
  useEffect(() => {
    const currentParsed = draftText.split(',').map((s) => s.trim()).filter(Boolean)
    if (currentParsed.join('|') !== (options || []).join('|')) {
      setDraftText((options || []).join(', '))
    }
  }, [options])

  const handleInputChange = (newVal: string) => {
    setDraftText(newVal)
    const nextOptions = newVal
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    onChange(nextOptions)
  }

  const handleRemoveOption = (indexToRemove: number) => {
    const nextOptions = (options || []).filter((_, idx) => idx !== indexToRemove)
    setDraftText(nextOptions.join(', '))
    onChange(nextOptions)
  }

  const labelTitle =
    type === 'radio'
      ? 'Radio Choices / Options'
      : type === 'combobox'
        ? 'Searchable Combobox Choices'
        : 'Dropdown Select Choices'

  const placeholderText =
    type === 'radio'
      ? 'e.g. Male, Female, Prefer not to say'
      : 'e.g. The AI Programme, Hiring Partner, Studio Tour, Other'

  return (
    <div className="space-y-2 p-3 rounded-lg bg-white border border-slate-200">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5">
          <ListFilter className="w-3.5 h-3.5 text-blue-600" />
          <span>
            {labelTitle} ({options?.length || 0})
          </span>
        </span>
        <span className="text-[10.5px] font-mono text-[var(--dim)]">
          Type comma (,) to add next option
        </span>
      </div>
      <input
        type="text"
        value={draftText}
        onChange={(e) => handleInputChange(e.target.value)}
        className="w-full h-8 px-2.5 rounded-lg border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] outline-none font-sans"
        placeholder={placeholderText}
      />
      {options && options.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {options.map((opt, oIdx) => (
            <span
              key={oIdx}
              className="inline-flex items-center gap-1.5 text-[10.5px] px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-[var(--ink)] border border-slate-200 font-medium transition-colors"
            >
              <span>{opt}</span>
              <button
                type="button"
                onClick={() => handleRemoveOption(oIdx)}
                className="hover:text-[#c2410c] text-[var(--dim)] cursor-pointer"
                title={`Remove "${opt}"`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
