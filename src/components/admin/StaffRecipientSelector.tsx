'use client'

import React, { useState, useRef, useEffect, useMemo } from 'react'
import {
  Users,
  Check,
  X,
  Plus,
  ChevronDown,
  Building2,
  Mail,
  RotateCcw,
  ExternalLink,
} from 'lucide-react'
import Link from 'next/link'

export interface AdminUserOption {
  id: number | string
  name: string
  email: string
  role?: string
}

export interface StaffRecipientSelectorProps {
  value: string // Comma-separated list of emails e.g. "hello@studioincubator.com, admissions@studioincubator.com"
  onChange: (value: string) => void
  defaultSupportEmail?: string // From Settings e.g. "hello@studioincubator.com"
  adminUsersList?: AdminUserOption[]
  label?: string
  className?: string
}

export const StaffRecipientSelector: React.FC<StaffRecipientSelectorProps> = ({
  value = '',
  onChange,
  defaultSupportEmail = 'hello@studioincubator.com',
  adminUsersList = [],
  label = 'Staff Recipient Email(s)',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Parse value into array of trimmed, unique emails
  const selectedEmails = useMemo(() => {
    return value
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  }, [value])

  // Only real Settings Default + real Database Admin Users (Zero dummy entries)
  const allAvailableRecipients = useMemo(() => {
    const list: Array<{
      email: string
      name: string
      role: string
      isSettingsDefault?: boolean
    }> = []

    // 1. Settings Default Email (Top priority from Settings)
    const settingsEmail = defaultSupportEmail.toLowerCase().trim()
    list.push({
      email: settingsEmail,
      name: 'Admissions Support (Settings)',
      role: 'Global Default',
      isSettingsDefault: true,
    })

    // 2. Database Admin Users (Real staff loaded from system)
    adminUsersList.forEach((u) => {
      const email = u.email.toLowerCase().trim()
      if (email && !list.some((item) => item.email === email)) {
        list.push({
          email,
          name: u.name || email,
          role: u.role || 'Staff',
        })
      }
    })

    return list
  }, [defaultSupportEmail, adminUsersList])

  // Filtered available list based on search
  const filteredRecipients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return allAvailableRecipients
    return allAvailableRecipients.filter(
      (r) =>
        r.email.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
    )
  }, [allAvailableRecipients, searchQuery])

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Helper to update selected emails
  const updateEmails = (newEmails: string[]) => {
    const unique = Array.from(new Set(newEmails.map((e) => e.trim().toLowerCase()))).filter(Boolean)
    onChange(unique.join(', '))
  }

  // Toggle an email on or off
  const toggleEmail = (email: string) => {
    const normalized = email.toLowerCase().trim()
    if (selectedEmails.includes(normalized)) {
      updateEmails(selectedEmails.filter((e) => e !== normalized))
    } else {
      updateEmails([...selectedEmails, normalized])
    }
  }

  // Remove email chip
  const removeEmail = (emailToRemove: string) => {
    updateEmails(selectedEmails.filter((e) => e !== emailToRemove.toLowerCase().trim()))
  }

  // Add custom typed email
  const handleAddCustomEmail = (customEmail: string) => {
    const trimmed = customEmail.trim().toLowerCase()
    if (trimmed && !selectedEmails.includes(trimmed)) {
      updateEmails([...selectedEmails, trimmed])
      setSearchQuery('')
    }
  }

  // Handle keyboard inputs in search input
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (searchQuery.trim()) {
        handleAddCustomEmail(searchQuery)
      }
    } else if (e.key === 'Backspace' && !searchQuery && selectedEmails.length > 0) {
      removeEmail(selectedEmails[selectedEmails.length - 1])
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  // Quick reset to platform Settings Default
  const handleResetToDefault = () => {
    updateEmails([defaultSupportEmail.toLowerCase().trim()])
  }

  const isSettingsEmailSelected = selectedEmails.includes(
    defaultSupportEmail.toLowerCase().trim()
  )

  return (
    <div ref={containerRef} className={`space-y-1.5 ${className}`}>
      {/* Header with Title and Settings Default Indicator */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label className="font-semibold text-[var(--ink)] block text-xs">
          {label}
        </label>

        <div className="flex items-center gap-2">
          {/* Default from Settings Chip / Button */}
          <button
            type="button"
            onClick={handleResetToDefault}
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-mono border transition-all cursor-pointer ${
              isSettingsEmailSelected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold'
                : 'bg-slate-50 hover:bg-slate-100 text-[var(--fg-2)] border-slate-200'
            }`}
            title="Reset to default Admissions Support Email configured in Settings"
          >
            <Building2 className="w-3 h-3 text-[var(--dim)]" />
            <span>Default from Settings:</span>
            <span className="font-bold underline decoration-dotted">{defaultSupportEmail}</span>
            {!isSettingsEmailSelected && (
              <span className="ml-0.5 text-[9.5px] px-1 py-0.2 rounded bg-slate-200 text-slate-800 font-bold">
                Set Default
              </span>
            )}
          </button>

          <Link
            href="/admin/settings"
            target="_blank"
            className="text-[10px] text-[var(--blue-link)] hover:underline inline-flex items-center gap-0.5"
            title="Open Institute Settings"
          >
            <span>Edit in Settings</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </Link>
        </div>
      </div>

      {/* Interactive Chips + Input Box */}
      <div
        onClick={() => {
          setIsOpen(true)
          inputRef.current?.focus()
        }}
        className={`w-full min-h-[44px] p-1.5 rounded-xl border transition-all bg-white shadow-2xs flex flex-wrap items-center gap-1.5 cursor-text ${
          isOpen
            ? 'border-[var(--yellow)] ring-0'
            : 'border-[var(--line-2)] hover:border-slate-300'
        }`}
      >
        {/* Selected Email Chips */}
        {selectedEmails.map((email) => {
          const match = allAvailableRecipients.find((r) => r.email === email)
          const isDefault = email === defaultSupportEmail.toLowerCase().trim()

          return (
            <span
              key={email}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-medium border shadow-2xs transition-colors ${
                isDefault
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                  : 'bg-slate-100 text-[var(--ink)] border-slate-200 hover:bg-slate-200/80'
              }`}
            >
              <Mail className="w-3 h-3 text-[var(--dim)] shrink-0" />
              <span>{match?.name ? `${match.name} (${email})` : email}</span>
              {isDefault && (
                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-emerald-200/70 text-emerald-950 font-bold">
                  Settings
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  removeEmail(email)
                }}
                className="p-0.5 rounded hover:bg-slate-300/60 text-[var(--dim)] hover:text-red-700 cursor-pointer ml-0.5 transition-colors"
                title={`Remove ${email}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )
        })}

        {/* Search / Custom Email Input */}
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            if (!isOpen) setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            selectedEmails.length === 0
              ? 'Select staff from list or type email...'
              : 'Add another email...'
          }
          className="flex-1 min-w-[180px] h-7 px-2 bg-transparent text-xs text-[var(--ink)] placeholder:text-[var(--dim)] outline-none border-none font-mono"
        />

        <div className="flex items-center gap-1 ml-auto shrink-0 pr-1 text-[var(--dim)]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setIsOpen(!isOpen)
            }}
            className="p-1 rounded-md hover:bg-slate-100 cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${
                isOpen ? 'rotate-180 text-[var(--ink)]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Floating Multi-Select Combobox Dropdown */}
      {isOpen && (
        <div className="relative z-50">
          <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white border border-[var(--line-2)] shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 max-h-72 flex flex-col font-sans">
            {/* Header / Filter Notice */}
            <div className="p-2.5 bg-slate-50/80 border-b border-[var(--line-2)] flex items-center justify-between text-[11px] text-[var(--dim)] font-mono">
              <span className="flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>Available Staff &amp; Team Recipients</span>
              </span>
              <span>Click to toggle · Multi-select</span>
            </div>

            {/* Recipient Options List */}
            <div className="overflow-y-auto p-1.5 space-y-0.5 divide-y divide-slate-100">
              {filteredRecipients.map((recipient) => {
                const isSelected = selectedEmails.includes(recipient.email)

                return (
                  <div
                    key={recipient.email}
                    onClick={() => toggleEmail(recipient.email)}
                    className={`flex items-center justify-between gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-yellow-50/70 text-[var(--ink)]'
                        : 'hover:bg-slate-50 text-[var(--ink)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {/* Checkbox Icon */}
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[var(--ink)] border-[var(--ink)] text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 text-[var(--yellow)] stroke-[3]" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--ink)] truncate">
                            {recipient.name}
                          </span>
                          {recipient.isSettingsDefault && (
                            <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded-full font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                              Settings Default
                            </span>
                          )}
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 text-[var(--fg-2)]">
                            {recipient.role}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-[var(--dim)] block truncate">
                          {recipient.email}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10.5px] font-mono font-medium text-[var(--dim)] shrink-0">
                      {isSelected ? 'Selected' : 'Click to add'}
                    </span>
                  </div>
                )
              })}

              {/* If search query does not match, allow adding as custom email */}
              {searchQuery.trim() &&
                !filteredRecipients.some(
                  (r) => r.email === searchQuery.trim().toLowerCase()
                ) && (
                  <div
                    onClick={() => handleAddCustomEmail(searchQuery)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-blue-50/60 hover:bg-blue-100/70 text-blue-900 cursor-pointer transition-colors mt-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                    <span className="text-xs font-medium">
                      Add custom recipient: <strong>{searchQuery.trim().toLowerCase()}</strong>
                    </span>
                  </div>
                )}
            </div>

            {/* Quick Actions Footer */}
            <div className="p-2 border-t border-[var(--line-2)] bg-slate-50 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const allEmails = allAvailableRecipients.map((r) => r.email)
                    updateEmails(allEmails)
                  }}
                  className="text-[11px] text-[var(--ink)] hover:underline font-semibold cursor-pointer"
                >
                  Select All Staff ({allAvailableRecipients.length})
                </button>
                <span className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={() => updateEmails([])}
                  className="text-[11px] text-[var(--dim)] hover:text-red-700 cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-[var(--ink)] hover:bg-slate-100 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffRecipientSelector
