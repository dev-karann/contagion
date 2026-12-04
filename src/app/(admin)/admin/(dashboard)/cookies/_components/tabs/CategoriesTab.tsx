'use client'

import React from 'react'
import { CookieConsentSetting, CookieCategory } from '../types'
import { Sliders, Lock, Shield, Check } from 'lucide-react'

interface CategoriesTabProps {
  settings: CookieConsentSetting
  onChange: (patch: Partial<CookieConsentSetting>) => void
}

export function CategoriesTab({ settings, onChange }: CategoriesTabProps) {
  const categories: CookieCategory[] = (() => {
    if (Array.isArray(settings.categories)) return settings.categories
    if (typeof settings.categories === 'string') {
      try {
        const parsed = JSON.parse(settings.categories)
        if (Array.isArray(parsed)) return parsed
      } catch {}
    }
    return []
  })()

  const updateCategory = (id: string, patch: Partial<CookieCategory>) => {
    const updated = categories.map((cat) => {
      if (cat.id !== id) return cat
      // Ensure 'necessary' remains strictly required
      if (cat.id === 'necessary') {
        return { ...cat, ...patch, isRequired: true, defaultEnabled: true }
      }
      return { ...cat, ...patch }
    })
    onChange({ categories: updated })
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] flex items-center justify-center text-[var(--ink)]">
          <Sliders className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Privacy Categories &amp; Granular Toggles
          </h4>
          <p className="text-3xs text-[var(--fg-3)]">
            Configure how cookies are segmented. Visitors can selectively enable or disable non-essential categories.
          </p>
        </div>
      </div>

      {settings.bannerMode === 'simple' && (
        <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
          <span className="font-bold text-3xs font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200/60 shrink-0">
            Simple Notice Active
          </span>
          <p className="text-3xs leading-relaxed text-amber-800">
            The frontend is currently in <strong>Simple Notice Mode</strong> (single Continue button). All cookies are bundled and activated upon clicking Continue. If you want visitors to configure individual category checkboxes on the site, switch to <strong>Granular Preferences (GDPR Mode)</strong> under Placement &amp; Rules.
          </p>
        </div>
      )}

      {/* Category Cards */}
      <div className="space-y-4">
        {categories.map((category) => {
          const isNecessary = category.id === 'necessary'

          return (
            <div
              key={category.id}
              className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all ${
                isNecessary
                  ? 'border-blue-200 bg-blue-50/20'
                  : 'border-[var(--line-2)] shadow-3xs'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-3 flex-1 min-w-0">
                  {/* Category Header */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[var(--ink)]">
                      {category.name}
                    </span>
                    <span className="font-mono text-3xs px-2 py-0.5 rounded-full bg-[var(--canvas-subtle)] text-[var(--dim)] border border-[var(--line-2)]">
                      key: {category.id}
                    </span>
                    {isNecessary && (
                      <span className="inline-flex items-center gap-1 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                        <Lock className="w-2.5 h-2.5" />
                        Always Active (Required)
                      </span>
                    )}
                  </div>

                  {/* Name field */}
                  <div>
                    <label className="block text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1">
                      Display Title
                    </label>
                    <input
                      type="text"
                      value={category.name}
                      onChange={(e) => updateCategory(category.id, { name: e.target.value })}
                      className="w-full max-w-md px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none"
                    />
                  </div>

                  {/* Description field */}
                  <div>
                    <label className="block text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold mb-1">
                      Explanation
                    </label>
                    <textarea
                      rows={2}
                      value={category.description}
                      onChange={(e) => updateCategory(category.id, { description: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)]/40 text-xs text-[var(--ink)] placeholder:text-[var(--dim)] transition-colors focus:bg-white focus:border-[var(--yellow)] focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Right controls: Default State Toggle */}
                <div className="sm:w-44 flex-shrink-0 pt-1 border-t sm:border-t-0 sm:border-l border-[var(--line-2)] sm:pl-4 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <span className="block text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] font-semibold">
                      Default Initial State
                    </span>
                    <span className="text-3xs text-[var(--dim)] block leading-snug">
                      {isNecessary
                        ? 'Locked ON by browser standards.'
                        : 'Pre-selected state before visitor explicitly modifies.'}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between sm:justify-start gap-3">
                    <button
                      type="button"
                      disabled={isNecessary}
                      onClick={() =>
                        !isNecessary &&
                        updateCategory(category.id, {
                          defaultEnabled: !category.defaultEnabled,
                        })
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isNecessary || category.defaultEnabled
                          ? 'bg-[var(--ink)]'
                          : 'bg-slate-300'
                      } ${isNecessary ? 'opacity-80 cursor-not-allowed' : ''}`}
                      role="switch"
                      aria-checked={isNecessary || category.defaultEnabled}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-[var(--yellow)] shadow ring-0 transition duration-200 ease-in-out ${
                          isNecessary || category.defaultEnabled ? 'translate-x-4' : 'translate-x-0 bg-white'
                        }`}
                      />
                    </button>
                    <span className="font-mono text-2xs font-bold text-[var(--ink)]">
                      {isNecessary || category.defaultEnabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
