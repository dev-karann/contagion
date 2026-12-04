'use client'

import React from 'react'
import {
  CookieConsentSetting,
  POSITION_OPTIONS,
  THEME_OPTIONS,
  BANNER_MODE_OPTIONS,
  CookieLayoutPosition,
  CookieThemeMode,
  CookieBannerMode,
} from '../types'
import { Check, ShieldCheck, Layout, Palette, Layers, Sparkles } from 'lucide-react'

interface GeneralTabProps {
  settings: CookieConsentSetting
  onChange: (patch: Partial<CookieConsentSetting>) => void
}

export function GeneralTab({ settings, onChange }: GeneralTabProps) {
  const currentMode: CookieBannerMode = (settings.bannerMode as CookieBannerMode) || 'simple'

  return (
    <div className="space-y-6 font-sans">
      {/* 1. Master Activation Switch */}
      <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-[var(--ink)]">Cookie Consent Engine</span>
            <span
              className={`font-mono text-3xs font-bold px-2 py-0.5 rounded-full ${
                settings.isEnabled
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {settings.isEnabled ? 'Active in Root Layout' : 'Disabled'}
            </span>
          </div>
          <p className="text-xs text-[var(--fg-3)]">
            When active, renders the consent modal across public frontend pages according to your layout rules.
          </p>
        </div>

        {/* Toggle Switch */}
        <button
          type="button"
          onClick={() => onChange({ isEnabled: !settings.isEnabled })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            settings.isEnabled ? 'bg-[var(--ink)]' : 'bg-slate-300'
          }`}
          role="switch"
          aria-checked={settings.isEnabled}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[var(--yellow)] shadow-lg ring-0 transition duration-200 ease-in-out ${
              settings.isEnabled ? 'translate-x-5' : 'translate-x-0 bg-white'
            }`}
          />
        </button>
      </div>

      {/* 2. Consent Experience Mode (2 Modes) */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Consent Experience Mode
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Select how visitors interact with cookies. Choose between the clean 1-click notice card or comprehensive GDPR category controls.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {BANNER_MODE_OPTIONS.map((mode) => {
            const isSelected = currentMode === mode.value

            return (
              <div
                key={mode.value}
                onClick={() => onChange({ bannerMode: mode.value })}
                className={`p-4 sm:p-5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/30 ring-2 ring-[var(--yellow)] shadow-sm'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-bold text-[var(--ink)]">{mode.label}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono text-3xs font-semibold px-2 py-0.5 rounded-full ${
                          isSelected
                            ? 'bg-[var(--yellow)] text-[var(--ink)] font-bold'
                            : 'bg-slate-100 text-[var(--fg-3)]'
                        }`}
                      >
                        {mode.badge}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--fg-2)] leading-relaxed">{mode.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--line-2)]/60 space-y-1.5">
                  {mode.points.map((pt, i) => (
                    <div key={i} className="flex items-center gap-2 text-2xs text-[var(--fg-3)]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[var(--ink)]" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. Layout Position Options */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Layout className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Banner Layout &amp; Screen Position
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Select where the consent prompt appears on the visitor's screen.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
          {POSITION_OPTIONS.map((opt) => {
            const isSelected = settings.layoutPosition === opt.value

            return (
              <div
                key={opt.value}
                onClick={() => onChange({ layoutPosition: opt.value as CookieLayoutPosition })}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-xs font-bold text-[var(--ink)]">{opt.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{opt.description}</p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--line-2)]/60 flex items-center gap-1.5">
                  <span className="font-mono text-4xs uppercase tracking-wider text-[var(--dim)]">Type:</span>
                  <span className="font-mono text-3xs font-semibold text-[var(--ink)]">
                    {opt.isBanner ? 'Full Bar' : 'Corner Box'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 3. Floating vs Attached Switch */}
      <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-3xs flex items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-bold text-[var(--ink)]">Floating Card Geometry</span>
          <p className="text-xs text-[var(--fg-3)]">
            Floating cards render with rounded corners and screen padding. Disabled renders attached directly to the viewport edge.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChange({ isFloating: !settings.isFloating })}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            settings.isFloating ? 'bg-[var(--ink)]' : 'bg-slate-300'
          }`}
          role="switch"
          aria-checked={settings.isFloating}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[var(--yellow)] shadow-lg ring-0 transition duration-200 ease-in-out ${
              settings.isFloating ? 'translate-x-5' : 'translate-x-0 bg-white'
            }`}
          />
        </button>
      </div>

      {/* 4. Color & Theme Mode */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-[var(--ink)]" />
          <h4 className="text-xs font-mono uppercase tracking-wider font-bold text-[var(--ink)]">
            Color Theme &amp; Contrast
          </h4>
        </div>
        <p className="text-xs text-[var(--fg-3)]">
          Choose the color surface that matches your brand tone.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {THEME_OPTIONS.map((thm) => {
            const isSelected = settings.themeMode === thm.value

            return (
              <div
                key={thm.value}
                onClick={() => onChange({ themeMode: thm.value as CookieThemeMode })}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'border-[var(--yellow)] bg-amber-50/40 ring-1 ring-[var(--yellow)] shadow-2xs'
                    : 'border-[var(--line-2)] bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-xs font-bold text-[var(--ink)]">{thm.label}</span>
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-[var(--yellow)] text-[var(--ink)] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <p className="text-3xs text-[var(--fg-3)] leading-relaxed">{thm.description}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[var(--line-2)]/60">
                  <span className={`inline-block text-3xs font-mono font-semibold px-2 py-0.5 rounded-md ${thm.badgeClass}`}>
                    Sample Surface
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
