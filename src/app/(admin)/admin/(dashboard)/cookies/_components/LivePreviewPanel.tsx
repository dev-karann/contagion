'use client'

import React, { useState } from 'react'
import {
  CookieConsentSetting,
  CookieCategory,
} from './types'
import {
  Monitor,
  Tablet,
  Smartphone,
  Shield,
  Cookie,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Sliders,
  Lock,
} from 'lucide-react'

interface LivePreviewPanelProps {
  settings: CookieConsentSetting
}

export function LivePreviewPanel({ settings }: LivePreviewPanelProps) {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  const [categoryStates, setCategoryStates] = useState<Record<string, boolean>>({
    necessary: true,
    analytics: true,
    functional: true,
    marketing: false,
  })

  const {
    isEnabled,
    bannerMode = 'simple',
    layoutPosition,
    isFloating,
    themeMode,
    title,
    badgeText,
    description,
    privacyPolicyUrl,
    privacyPolicyLabel,
    continueButtonLabel = 'Continue →',
    acceptAllLabel,
    rejectLabel,
    showRejectButton,
    customizeLabel,
    saveLabel,
    buttonStyle = 'rounded',
    accentColor = 'blue',
    iconType = 'none',
    showReopenBadge,
    badgePosition,
    reopenBadgeStyle = 'pill',
    cardPadding = 'comfortable',
    customBgColor,
    customTextColor,
    customSubtextColor,
    customLinkColor,
    customBtnBg,
    customBtnText,
    customBorderColor,
    customIconColor,
    customIconBg,
    categories: rawCategories = [],
  } = settings

  const categories: CookieCategory[] = (() => {
    if (Array.isArray(rawCategories)) return rawCategories
    if (typeof rawCategories === 'string') {
      try {
        const parsed = JSON.parse(rawCategories)
        if (Array.isArray(parsed)) return parsed
      } catch {}
    }
    return []
  })()

  // Spacing & padding configuration based on cardPadding setting
  const previewSpacing = (() => {
    switch (cardPadding) {
      case 'compact':
        return {
          padding: 'p-3',
          space: 'space-y-2',
          catPad: 'p-1.5',
        }
      case 'spacious':
        return {
          padding: 'p-5 sm:p-6',
          space: 'space-y-3.5',
          catPad: 'p-2.5',
        }
      case 'comfortable':
      default:
        return {
          padding: 'p-4',
          space: 'space-y-2.5',
          catPad: 'p-2',
        }
    }
  })()

  // Button geometry classes
  const buttonRadiusClass = (() => {
    switch (buttonStyle) {
      case 'pill':
        return 'rounded-full'
      case 'minimal':
        return 'rounded-lg'
      case 'rounded':
      default:
        return 'rounded-xl'
    }
  })()

  // Primary CTA accent classes
  const primaryCtaClasses = (() => {
    switch (accentColor) {
      case 'ink':
        return 'bg-[#132855] text-white hover:bg-[#1c3872] border border-[#fffc6a]'
      case 'blue':
        return 'bg-[#3b49df] text-white hover:bg-[#323ecb] border border-[#3b49df]'
      case 'white':
        return 'bg-white text-[#132855] hover:bg-slate-100 border border-slate-200'
      case 'yellow':
      default:
        return 'bg-[#fffc6a] text-[#132855] hover:bg-[#fff945] border border-[#fffc6a]'
    }
  })()

  // Theme preset rules & light canvas high-contrast tuning
  const isMidnight = themeMode === 'midnight'
  const isInk = themeMode === 'ink'
  const isCanvas = themeMode === 'canvas'
  const isCustom = themeMode === 'custom'

  const themeStyles = (() => {
    if (isCanvas) {
      return {
        wrapper: 'bg-white text-[var(--ink,#132855)] border-[var(--line-2)] shadow-2xl',
        title: 'text-[var(--ink,#132855)]',
        desc: 'text-[var(--fg-2,#4d5670)]',
        policyLink: 'text-[var(--blue-link,#226cc5)] hover:underline',
        rejectBtn: 'bg-slate-100 hover:bg-slate-200 text-[var(--ink,#132855)] border-[var(--line-2)]',
        customizeBtn: 'text-[var(--fg-3)] hover:text-[var(--ink,#132855)]',
        iconBox: 'bg-[var(--yellow,#fffc6a)] text-[var(--ink,#132855)] border border-amber-300/60 shadow-xs',
        badge: 'bg-slate-100 text-[var(--ink,#132855)] border border-[var(--line-2)]',
        badgeDot: 'bg-amber-500',
        catContainer: 'bg-[var(--canvas-subtle,#f1f3f8)] border-[var(--line-2)]',
        catCard: 'bg-white border-[var(--line-2)] hover:border-slate-300',
        catTitle: 'text-[var(--ink,#132855)]',
        catDesc: 'text-[var(--dim,#7f8699)]',
        divider: 'border-[var(--line-2)]',
        requiredBadge: 'bg-blue-50 text-blue-700 border border-blue-200',
        activeBadge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        offBadge: 'bg-slate-100 text-[var(--dim)] border border-slate-200',
      }
    }
    if (isInk) {
      return {
        wrapper: 'bg-[#132855] text-white border-blue-900 shadow-2xl shadow-black/40',
        title: 'text-white',
        desc: 'text-blue-100/80',
        policyLink: 'text-[var(--yellow,#fffc6a)] hover:underline',
        rejectBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20',
        customizeBtn: 'text-blue-200 hover:text-white border-white/15 bg-white/5',
        iconBox: 'bg-[var(--yellow,#fffc6a)]/15 border border-[var(--yellow,#fffc6a)]/30 text-[var(--yellow,#fffc6a)]',
        badge: 'bg-white/10 text-white/90 border border-white/15',
        badgeDot: 'bg-amber-400',
        catContainer: 'bg-[#0e1e40] border-blue-900',
        catCard: 'bg-white/[0.06] border-white/15 hover:border-white/25',
        catTitle: 'text-white',
        catDesc: 'text-blue-100/70',
        divider: 'border-white/15',
        requiredBadge: 'bg-blue-500/20 text-blue-300 border border-blue-400/30',
        activeBadge: 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30',
        offBadge: 'bg-white/10 text-white/60 border border-white/10',
      }
    }
    // midnight / default fallback
    return {
      wrapper: 'bg-[#081330] text-[#c9d2e3] border-[#1a284e] shadow-2xl shadow-black/50',
      title: 'text-white',
      desc: 'text-[#9fb0cc]',
      policyLink: 'text-[var(--yellow,#fffc6a)] hover:underline',
      rejectBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20',
      customizeBtn: 'text-[#9fb0cc] hover:text-white border-white/10 bg-white/5',
      iconBox: 'bg-[var(--yellow,#fffc6a)]/15 border border-[var(--yellow,#fffc6a)]/30 text-[var(--yellow,#fffc6a)]',
      badge: 'bg-white/10 text-white/90 border border-white/15',
      badgeDot: 'bg-amber-400',
      catContainer: 'bg-[#060e24] border-[#1a284e]',
      catCard: 'bg-white/[0.04] border-white/10 hover:border-white/20',
      catTitle: 'text-white',
      catDesc: 'text-[#9fb0cc]/80',
      divider: 'border-white/10',
      requiredBadge: 'bg-blue-500/20 text-blue-300 border border-blue-400/30',
      activeBadge: 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30',
      offBadge: 'bg-white/10 text-white/60 border border-white/10',
    }
  })()

  // Custom inline style overrides
  const customWrapperStyle: React.CSSProperties = {}
  if (isCustom || customBgColor) {
    if (customBgColor) customWrapperStyle.backgroundColor = customBgColor
    if (customTextColor) customWrapperStyle.color = customTextColor
    if (customBorderColor) customWrapperStyle.borderColor = customBorderColor
  }

  const customTitleStyle: React.CSSProperties = customTextColor ? { color: customTextColor } : {}
  const customDescStyle: React.CSSProperties = customSubtextColor ? { color: customSubtextColor } : {}
  const customLinkStyle: React.CSSProperties = customLinkColor ? { color: customLinkColor } : {}

  const customPrimaryBtnStyle: React.CSSProperties = {}
  if (customBtnBg) {
    customPrimaryBtnStyle.backgroundColor = customBtnBg
    customPrimaryBtnStyle.borderColor = customBtnBg
  }
  if (customBtnText) {
    customPrimaryBtnStyle.color = customBtnText
  }

  const customIconBoxStyle: React.CSSProperties = {}
  if (customIconBg) customIconBoxStyle.backgroundColor = customIconBg
  if (customIconColor) {
    customIconBoxStyle.color = customIconColor
    customIconBoxStyle.borderColor = customIconColor
  }

  // Layout positioning styles for the preview viewport
  const positionClasses = (() => {
    switch (layoutPosition) {
      case 'bottom_left':
        return isFloating
          ? 'bottom-4 left-4 max-w-sm w-[calc(100%-2rem)] rounded-2xl'
          : 'bottom-0 left-0 max-w-md w-full rounded-tr-2xl'
      case 'bottom_right':
        return isFloating
          ? 'bottom-4 right-4 max-w-sm w-[calc(100%-2rem)] rounded-2xl'
          : 'bottom-0 right-0 max-w-md w-full rounded-tl-2xl'
      case 'top_left':
        return isFloating
          ? 'top-4 left-4 max-w-sm w-[calc(100%-2rem)] rounded-2xl'
          : 'top-0 left-0 max-w-md w-full rounded-br-2xl'
      case 'top_right':
        return isFloating
          ? 'top-4 right-4 max-w-sm w-[calc(100%-2rem)] rounded-2xl'
          : 'top-0 right-0 max-w-md w-full rounded-bl-2xl'
      case 'top_banner':
        return isFloating
          ? 'top-3 left-4 right-4 w-[calc(100%-2rem)] rounded-2xl max-w-3xl mx-auto'
          : 'top-0 left-0 right-0 w-full rounded-none'
      case 'bottom_banner':
      default:
        return isFloating
          ? 'bottom-3 left-4 right-4 w-[calc(100%-2rem)] rounded-2xl max-w-3xl mx-auto'
          : 'bottom-0 left-0 right-0 w-full rounded-none'
    }
  })()

  const viewportWidth = (() => {
    switch (viewport) {
      case 'mobile':
        return 'max-w-[340px]'
      case 'tablet':
        return 'max-w-[560px]'
      case 'desktop':
      default:
        return 'w-full'
    }
  })()

  const handleToggleCategory = (catId: string) => {
    if (catId === 'necessary') return
    setCategoryStates((prev) => ({ ...prev, [catId]: !prev[catId] }))
  }

  return (
    <div className="bg-white rounded-2xl border border-[var(--line-2)] p-4 shadow-3xs flex flex-col h-full font-sans">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)] flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <h3 className="text-xs font-bold text-[var(--ink)] tracking-tight">Interactive Live Preview</h3>
          <span className="font-mono text-3xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-3)] border border-[var(--line-2)]">
            Live DOM
          </span>
        </div>

        {/* Viewport Width Controls */}
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-2xs">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewport === 'desktop' ? 'bg-white text-[var(--ink)] shadow-3xs font-bold' : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
            title="Desktop (100% width)"
          >
            <Monitor className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewport === 'tablet' ? 'bg-white text-[var(--ink)] shadow-3xs font-bold' : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
            title="Tablet (560px)"
          >
            <Tablet className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              viewport === 'mobile' ? 'bg-white text-[var(--ink)] shadow-3xs font-bold' : 'text-[var(--dim)] hover:text-[var(--ink)]'
            }`}
            title="Mobile (340px)"
          >
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Simulated Website Canvas */}
      <div className="flex-1 bg-slate-900/5 rounded-xl p-3 mt-3 overflow-hidden flex items-center justify-center min-h-[440px]">
        <div
          className={`relative h-[500px] bg-slate-100 rounded-xl border border-slate-300 shadow-inner overflow-hidden flex flex-col transition-all duration-300 ${viewportWidth}`}
        >
          {/* Mock Browser Topbar */}
          <div className="px-3 py-2 bg-slate-200/90 border-b border-slate-300 flex items-center gap-1.5 shrink-0 select-none">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <div className="flex-1 max-w-[200px] mx-auto bg-white/70 rounded px-2 py-0.5 text-3xs font-mono text-slate-500 truncate text-center">
              studioincubator.com
            </div>
          </div>

          {/* Mock Website Body Content */}
          <div className="p-4 space-y-3 overflow-hidden opacity-35 select-none flex-1">
            <div className="h-4 w-1/3 bg-slate-300 rounded" />
            <div className="h-7 w-3/4 bg-slate-300 rounded" />
            <div className="h-3 w-full bg-slate-200 rounded" />
            <div className="h-3 w-5/6 bg-slate-200 rounded" />
            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="h-16 bg-slate-200 rounded-lg" />
              <div className="h-16 bg-slate-200 rounded-lg" />
              <div className="h-16 bg-slate-200 rounded-lg" />
            </div>
          </div>

          {/* Deactivated Banner Notice */}
          {!isEnabled && (
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 z-20">
              <div className="p-4 rounded-xl bg-white text-center shadow-lg max-w-xs">
                <Shield className="w-6 h-6 text-slate-400 mx-auto mb-1.5" />
                <h4 className="text-xs font-bold text-[var(--ink)]">Consent Manager Inactive</h4>
                <p className="text-3xs text-[var(--fg-3)] mt-1">
                  Master switch is OFF. Turn ON in the General tab to display the cookie consent banner.
                </p>
              </div>
            </div>
          )}

          {/* Floating Re-Open Badge Preview */}
          {isEnabled && showReopenBadge && (
            <div
              className={`absolute z-10 ${
                badgePosition === 'bottom_right' ? 'bottom-2.5 right-2.5' : 'bottom-2.5 left-2.5'
              }`}
            >
              <div
                title="Privacy & Cookie Preferences"
                className={`bg-[#081330] text-[#fffc6a] border border-[#fffc6a]/40 shadow-lg flex items-center gap-1.5 cursor-pointer hover:scale-105 transition-transform ${
                  reopenBadgeStyle === 'icon_only'
                    ? 'w-7 h-7 rounded-full justify-center'
                    : 'px-2.5 py-1 rounded-full font-mono text-4xs font-bold'
                }`}
              >
                {iconType === 'shield' ? (
                  <Shield className="w-3.5 h-3.5" />
                ) : (
                  <Cookie className="w-3.5 h-3.5" />
                )}
                {reopenBadgeStyle !== 'icon_only' && <span>Settings</span>}
              </div>
            </div>
          )}

          {/* Rendered Cookie Consent Banner */}
          {isEnabled && (
            <div
              style={customWrapperStyle}
              className={`absolute z-10 border transition-all duration-200 ${positionClasses} ${themeStyles.wrapper} ${previewSpacing.padding} text-xs flex flex-col max-h-[85%] overflow-y-auto`}
            >
              {/* Header: Icon, Title, Badge */}
              <div className="flex items-center gap-2 flex-wrap">
                {iconType !== 'none' && (
                  <div
                    style={customIconBoxStyle}
                    className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 shadow-xs ${themeStyles.iconBox}`}
                  >
                    {iconType === 'shield' ? (
                      <Shield className="w-3.5 h-3.5 text-current" />
                    ) : (
                      <Cookie className="w-3.5 h-3.5 text-current" />
                    )}
                  </div>
                )}
                <h4 style={customTitleStyle} className={`text-xs font-bold leading-tight ${themeStyles.title}`}>{title}</h4>
                {badgeText && (
                  <span className={`inline-flex items-center gap-1 font-mono text-4xs font-semibold px-2 py-0.5 rounded-full ${themeStyles.badge}`}>
                    <span className={`w-1 h-1 rounded-full ${themeStyles.badgeDot} animate-pulse`} />
                    {badgeText}
                  </span>
                )}
              </div>

              {/* Description & Policy Link */}
              <p style={customDescStyle} className={`text-3xs leading-relaxed mt-1.5 ${themeStyles.desc}`}>
                {description}{' '}
                {privacyPolicyUrl && (
                  <span
                    style={customLinkStyle}
                    className={`inline-flex items-center gap-0.5 font-semibold cursor-pointer ${themeStyles.policyLink}`}
                  >
                    {privacyPolicyLabel || 'Privacy Policy'}
                    <ExternalLink className="w-2.5 h-2.5 ml-0.5 inline" />
                  </span>
                )}
              </p>

              {/* Mode-specific Action & Content Rendering */}
              {bannerMode === 'simple' ? (
                /* Simple Notice Mode: Single full-width Continue button (matches user screenshot) */
                <div className="mt-3.5 pt-1">
                  <button
                    type="button"
                    style={customPrimaryBtnStyle}
                    className={`w-full py-2.5 px-3.5 ${buttonRadiusClass} ${primaryCtaClasses} text-xs font-bold cursor-pointer transition-all shadow-xs flex items-center justify-center gap-1.5`}
                  >
                    <span>{continueButtonLabel || 'Continue →'}</span>
                  </button>
                </div>
              ) : (
                /* Granular Preferences Mode (GDPR): Category drawer + multi-button controls */
                <>
                  {/* Category Accordion */}
                  {isCustomizeOpen && (
                    <div className={`mt-2.5 pt-2.5 border-t ${themeStyles.divider} ${previewSpacing.space} animate-in fade-in duration-150`}>
                      <div className="flex items-center justify-between pb-1">
                        <div className="flex items-center gap-1 text-current">
                          <Sliders className="w-3 h-3 text-current" />
                          <span className="font-mono text-4xs uppercase tracking-wider font-bold">
                            Categories &amp; Controls
                          </span>
                        </div>
                      </div>

                      {categories.map((cat: CookieCategory) => {
                        const isChecked = Boolean(cat.isRequired || categoryStates[cat.id])

                        return (
                          <div
                            key={cat.id}
                            onClick={() => handleToggleCategory(cat.id)}
                            className={`rounded-lg border flex items-start justify-between gap-2 cursor-pointer transition-colors ${previewSpacing.catPad} ${themeStyles.catCard}`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className={`text-3xs font-bold ${themeStyles.catTitle}`}>{cat.name}</span>
                                {cat.isRequired ? (
                                  <span className={`text-4xs font-mono font-bold px-1.5 py-0.2 rounded flex items-center gap-0.5 ${themeStyles.requiredBadge}`}>
                                    <Lock className="w-2 h-2" />
                                    Required
                                  </span>
                                ) : (
                                  <span className={`text-4xs font-mono px-1.5 py-0.2 rounded ${isChecked ? themeStyles.activeBadge : themeStyles.offBadge}`}>
                                    {isChecked ? 'On' : 'Off'}
                                  </span>
                                )}
                              </div>
                              <p className={`text-4xs leading-tight mt-0.5 ${themeStyles.catDesc}`}>{cat.description}</p>
                            </div>

                            {/* Checkbox Toggle */}
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-[#fffc6a] text-[#132855]'
                                  : isCanvas
                                  ? 'bg-white border border-slate-300'
                                  : 'bg-white/10 border border-white/20'
                              }`}
                            >
                              {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className={`mt-3 flex items-center justify-between gap-2 flex-wrap ${isCustomizeOpen ? `pt-2 border-t ${themeStyles.divider}` : 'pt-0.5'}`}>
                    <button
                      type="button"
                      onClick={() => setIsCustomizeOpen(!isCustomizeOpen)}
                      className={`inline-flex items-center gap-1 text-3xs font-semibold cursor-pointer py-1 transition-colors ${themeStyles.customizeBtn}`}
                    >
                      <Sliders className="w-3 h-3" />
                      <span>{isCustomizeOpen ? 'Hide Options' : customizeLabel}</span>
                      {isCustomizeOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <div className="flex items-center gap-1.5 ml-auto">
                      {showRejectButton !== false && (
                        <button
                          type="button"
                          className={`px-2.5 py-1 ${buttonRadiusClass} border text-3xs font-semibold cursor-pointer transition-colors ${themeStyles.rejectBtn}`}
                        >
                          {rejectLabel}
                        </button>
                      )}

                      <button
                        type="button"
                        style={customPrimaryBtnStyle}
                        className={`px-3 py-1 ${buttonRadiusClass} ${primaryCtaClasses} text-3xs font-bold cursor-pointer transition-all shadow-xs`}
                      >
                        {isCustomizeOpen ? saveLabel : acceptAllLabel}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
