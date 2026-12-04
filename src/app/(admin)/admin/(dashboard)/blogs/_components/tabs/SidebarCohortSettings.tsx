'use client'

import React from 'react'
import { Calendar, RefreshCw, EyeOff, Sparkles, ExternalLink } from 'lucide-react'
import type { SidebarCohortOverride } from '@/lib/blog/cohortResolver'
import type { StudioCohortWidget } from '@/components/blog/BlogRightSidebar'

export interface SidebarCohortSettingsProps {
  override?: SidebarCohortOverride
  onChange: (updated: SidebarCohortOverride) => void
  upcomingCohortWidget?: StudioCohortWidget
}

export const SidebarCohortSettings: React.FC<SidebarCohortSettingsProps> = ({
  override = {},
  onChange,
  upcomingCohortWidget,
}) => {
  const isHidden = Boolean(override?.hide)

  // Default values resolved from live upcoming cohort
  const defaultStudio = upcomingCohortWidget?.studio || 'SHIVAJINAGAR STUDIO'
  const defaultTitle = upcomingCohortWidget?.title || 'Cohort 1 · 18 Jan 2027'
  const defaultDetails = upcomingCohortWidget?.details || '12 seats · apply by 11 Jan 2027'
  const defaultCtaText = upcomingCohortWidget?.ctaText || 'See the programme'
  const defaultCtaHref = upcomingCohortWidget?.ctaHref || '/ai-programme'

  const hasCustomOverrides = Boolean(
    override?.studio ||
      override?.title ||
      override?.details ||
      override?.ctaText ||
      override?.ctaHref
  )

  const handleFieldChange = (field: keyof SidebarCohortOverride, value: string | boolean) => {
    onChange({
      ...override,
      [field]: value,
    })
  }

  const handleResetToAuto = () => {
    onChange({
      hide: false,
      studio: '',
      title: '',
      details: '',
      ctaText: '',
      ctaHref: '',
    })
  }

  return (
    <div className="rounded-xl border border-[var(--line-2)] p-3.5 space-y-3.5 bg-slate-50/70 shadow-3xs">
      {/* Top Header & Mode Indicators */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-2)]/50 pb-2.5">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-ink shrink-0" />
          <h3 className="text-2xs font-bold text-ink uppercase tracking-wider font-mono">
            Sidebar Cohort Card (CTA)
          </h3>
          {/* Status Badge */}
          {isHidden ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-slate-200 text-fg-2">
              <EyeOff className="w-3 h-3 text-fg-3" />
              Hidden
            </span>
          ) : hasCustomOverrides ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-[var(--yellow)] text-ink border border-yellow-300">
              <Sparkles className="w-3 h-3 text-ink" />
              Custom Override Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Auto: Dynamic Upcoming Cohort
            </span>
          )}
        </div>

        {/* Reset Action */}
        {(hasCustomOverrides || isHidden) && (
          <button
            type="button"
            onClick={handleResetToAuto}
            className="inline-flex items-center gap-1 text-2xs text-blue-link hover:underline font-mono cursor-pointer transition-colors"
            title="Reset card to auto-inherit upcoming cohort settings"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset to Auto</span>
          </button>
        )}
      </div>

      {/* Dynamic Source Context Pill */}
      <div className="flex items-center justify-between rounded-lg border border-[var(--line-2)]/40 bg-white/80 px-3 py-2 text-2xs text-fg-2">
        <div className="flex items-center gap-2 truncate">
          <span className="font-mono text-fg-3 uppercase tracking-wider text-[10px] shrink-0">
            Source:
          </span>
          <span className="font-semibold text-ink truncate">
            {defaultTitle}
          </span>
          <span className="text-fg-3 truncate">· {defaultDetails}</span>
        </div>

        {/* Hide Checkbox */}
        <label className="flex items-center gap-1.5 shrink-0 ml-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isHidden}
            onChange={(e) => handleFieldChange('hide', e.target.checked)}
            className="w-3.5 h-3.5 rounded border-[var(--line-2)] text-ink accent-[var(--ink)] cursor-pointer"
          />
          <span className="text-2xs font-semibold text-ink">Hide on this article</span>
        </label>
      </div>

      {/* Inputs Grid (Dimmed when Hidden) */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 gap-3 transition-opacity ${
          isHidden ? 'opacity-40 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Studio / Location Overline */}
        <div>
          <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3 mb-1">
            Studio / Badge Overline
          </label>
          <input
            type="text"
            value={override.studio ?? ''}
            onChange={(e) => handleFieldChange('studio', e.target.value)}
            placeholder={`Default: ${defaultStudio}`}
            className="w-full rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
          />
        </div>

        {/* Cohort Title */}
        <div>
          <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3 mb-1">
            Cohort Title
          </label>
          <input
            type="text"
            value={override.title ?? ''}
            onChange={(e) => handleFieldChange('title', e.target.value)}
            placeholder={`Default: ${defaultTitle}`}
            className="w-full rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
          />
        </div>

        {/* Details / Seats Subtext */}
        <div>
          <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3 mb-1">
            Details / Capacity Subtext
          </label>
          <input
            type="text"
            value={override.details ?? ''}
            onChange={(e) => handleFieldChange('details', e.target.value)}
            placeholder={`Default: ${defaultDetails}`}
            className="w-full rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
          />
        </div>

        {/* CTA Button Text */}
        <div>
          <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3 mb-1">
            CTA Button Text
          </label>
          <input
            type="text"
            value={override.ctaText ?? ''}
            onChange={(e) => handleFieldChange('ctaText', e.target.value)}
            placeholder={`Default: ${defaultCtaText}`}
            className="w-full rounded-lg border border-[var(--line-2)] bg-white px-2.5 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
          />
        </div>

        {/* CTA Button Link */}
        <div className="md:col-span-2">
          <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-fg-3 mb-1">
            CTA Destination URL
          </label>
          <div className="relative flex items-center">
            <input
              type="text"
              value={override.ctaHref ?? ''}
              onChange={(e) => handleFieldChange('ctaHref', e.target.value)}
              placeholder={`Default: ${defaultCtaHref}`}
              className="w-full rounded-lg border border-[var(--line-2)] bg-white pl-2.5 pr-8 py-1.5 text-xs text-ink placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
            />
            <ExternalLink className="absolute right-2.5 w-3.5 h-3.5 text-fg-3 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>
  )
}
