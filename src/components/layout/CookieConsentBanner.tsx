'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { CookieConsentSetting, CookieCategory } from '@/db/schema'
import {
  Cookie,
  Shield,
  ChevronDown,
  ChevronUp,
  Check,
  Lock,
  ExternalLink,
  Sliders,
} from 'lucide-react'

interface CookieConsentBannerProps {
  settings: CookieConsentSetting
}

interface StoredConsent {
  timestamp: string
  preferences: Record<string, boolean>
}

const STORAGE_KEY = 'si_cookie_consent'

function parseCategories(input: unknown): CookieCategory[] {
  if (Array.isArray(input)) return input
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input)
      if (Array.isArray(parsed)) return parsed
    } catch {}
  }
  return [
    {
      id: 'necessary',
      name: 'Strictly Necessary',
      description: 'Essential for authentication sessions, CSRF protection, and application navigation. Cannot be disabled.',
      isRequired: true,
      defaultEnabled: true,
    },
    {
      id: 'analytics',
      name: 'Analytics & Performance',
      description: 'Helps us measure site traffic, cohort page engagement, and applicant funnel drop-offs (via Google Tag Manager & GA4).',
      isRequired: false,
      defaultEnabled: true,
    },
    {
      id: 'functional',
      name: 'Functional & AI Assistant',
      description: 'Powers SIA (Studio Incubator AI Assistant) context memory, interactive code previews, and UI theme preferences.',
      isRequired: false,
      defaultEnabled: true,
    },
    {
      id: 'marketing',
      name: 'Marketing & Outreach',
      description: 'Allows anonymous conversion measurement for applicant discovery campaigns on Google & LinkedIn.',
      isRequired: false,
      defaultEnabled: false,
    },
  ]
}

function getStoredConsent(): StoredConsent | null {
  if (typeof window === 'undefined') return null

  // 1. Check localStorage
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {
    // localStorage may be restricted or blocked
  }

  // 2. Fallback to document.cookie (1-year persistent first-party cookie)
  try {
    const prefix = `${STORAGE_KEY}=`
    const cookies = document.cookie.split(';')
    for (let c of cookies) {
      c = c.trim()
      if (c.indexOf(prefix) === 0) {
        const val = decodeURIComponent(c.substring(prefix.length))
        const parsed = JSON.parse(val)
        if (parsed && typeof parsed === 'object') return parsed
      }
    }
  } catch {
    // cookie parsing error
  }

  return null
}

function setStoredConsent(record: StoredConsent) {
  if (typeof window === 'undefined') return
  const serialized = JSON.stringify(record)

  // 1. Write to localStorage
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized)
  } catch {
    // localStorage write error (e.g. quota/sandboxing)
  }

  // 2. Write to document.cookie (1-year persistent cookie)
  try {
    const oneYearSeconds = 365 * 24 * 60 * 60
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(serialized)}; path=/; max-age=${oneYearSeconds}; SameSite=Lax`
  } catch {
    // cookie write error
  }
}

// Standard Google Consent Mode v2 helper
function dispatchGtagConsent(action: 'default' | 'update', params: Record<string, string>) {
  if (typeof window === 'undefined') return
  const win = window as unknown as {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
  win.dataLayer = win.dataLayer || []
  if (typeof win.gtag !== 'function') {
    win.gtag = function () {
      win.dataLayer?.push(arguments)
    }
  }
  win.gtag('consent', action, params)
}

// Push to GTM dataLayer and dispatch DOM event
function pushToDataLayer(prefs: Record<string, boolean>) {
  if (typeof window === 'undefined') return
  const win = window as unknown as {
    dataLayer?: (Record<string, unknown> | unknown[])[]
    gtag?: (...args: unknown[]) => void
  }
  win.dataLayer = win.dataLayer || []

  // 1. Studio Incubator Custom Event for custom GTM Triggers
  win.dataLayer.push({
    event: 'cookie_consent_update',
    consent_necessary: true,
    consent_analytics: Boolean(prefs.analytics),
    consent_functional: Boolean(prefs.functional),
    consent_marketing: Boolean(prefs.marketing),
  })

  // 2. Official Google Consent Mode v2 command for Google Tags (GA4, Google Ads)
  dispatchGtagConsent('update', {
    security_storage: 'granted',
    functionality_storage: prefs.functional ? 'granted' : 'denied',
    personalization_storage: prefs.functional ? 'granted' : 'denied',
    analytics_storage: prefs.analytics ? 'granted' : 'denied',
    ad_storage: prefs.marketing ? 'granted' : 'denied',
    ad_user_data: prefs.marketing ? 'granted' : 'denied',
    ad_personalization: prefs.marketing ? 'granted' : 'denied',
  })

  // 3. Custom browser event for local scripts
  window.dispatchEvent(new CustomEvent('si:cookie-consent', { detail: prefs }))
}

export function CookieConsentBanner({ settings }: CookieConsentBannerProps) {
  const [mounted, setMounted] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [isCustomizing, setIsCustomizing] = useState(false)
  const [hasDecided, setHasDecided] = useState(false)
  const [preferences, setPreferences] = useState<Record<string, boolean>>({})

  const categoriesList = parseCategories(settings.categories)

  // Initialize preferences & check persistence on mount
  useEffect(() => {
    setMounted(true)
    if (!settings.isEnabled) return

    const initialPrefs: Record<string, boolean> = {
      necessary: true,
      analytics: true,
      functional: true,
      marketing: true,
    }
    categoriesList.forEach((cat) => {
      initialPrefs[cat.id] = Boolean(cat.isRequired || cat.defaultEnabled)
    })

    const stored = getStoredConsent()
    if (stored) {
      setPreferences(stored.preferences || initialPrefs)
      setHasDecided(true)
      setIsOpen(false)

      // Sync dataLayer on initial load for returning visitors
      pushToDataLayer(stored.preferences || initialPrefs)
    } else {
      setPreferences(initialPrefs)
      setHasDecided(false)
      setIsOpen(true)

      // Push default Google Consent Mode v2 state for first-time visitors
      dispatchGtagConsent('default', {
        security_storage: 'granted',
        functionality_storage: 'granted',
        personalization_storage: 'granted',
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
      })
    }

    // Listen for programmatic open requests (e.g. from Footer "Cookie Settings" link)
    const handleOpenRequest = () => {
      setIsOpen(true)
      setIsCustomizing(true)
    }

    window.addEventListener('si:open-cookie-settings', handleOpenRequest)
    return () => window.removeEventListener('si:open-cookie-settings', handleOpenRequest)
  }, [settings.isEnabled])

  if (!mounted || !settings.isEnabled) {
    return null
  }

  const saveDecision = (prefs: Record<string, boolean>) => {
    const record: StoredConsent = {
      timestamp: new Date().toISOString(),
      preferences: prefs,
    }
    setStoredConsent(record)
    setPreferences(prefs)
    setHasDecided(true)
    setIsOpen(false)
    setIsCustomizing(false)
    pushToDataLayer(prefs)
  }

  const handleAcceptAll = () => {
    const allOn: Record<string, boolean> = {
      necessary: true,
      analytics: true,
      functional: true,
      marketing: true,
    }
    categoriesList.forEach((cat: CookieCategory) => {
      allOn[cat.id] = true
    })
    saveDecision(allOn)
  }

  const handleRejectOptional = () => {
    const essentialOnly: Record<string, boolean> = { necessary: true }
    categoriesList.forEach((cat: CookieCategory) => {
      essentialOnly[cat.id] = Boolean(cat.isRequired)
    })
    saveDecision(essentialOnly)
  }

  const handleSavePreferences = () => {
    saveDecision(preferences)
  }

  const toggleCategory = (id: string, isRequired: boolean) => {
    if (isRequired) return
    setPreferences((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  // Spacing & padding class (100% standard Tailwind classes)
  const paddingClass = (() => {
    switch (settings.cardPadding) {
      case 'compact':
        return 'p-3.5 sm:p-4'
      case 'spacious':
        return 'p-6 sm:p-7'
      case 'comfortable':
      default:
        return 'p-5 sm:p-6'
    }
  })()

  const innerSpacingClass = (() => {
    switch (settings.cardPadding) {
      case 'compact':
        return 'space-y-2.5 sm:space-y-3'
      case 'spacious':
        return 'space-y-4 sm:space-y-5'
      case 'comfortable':
      default:
        return 'space-y-3 sm:space-y-4'
    }
  })()

  // Button radius styles
  const buttonRadiusClass = (() => {
    switch (settings.buttonStyle) {
      case 'pill':
        return 'rounded-full'
      case 'minimal':
        return 'rounded-lg'
      case 'rounded':
      default:
        return 'rounded-xl'
    }
  })()

  // Primary CTA preset accent styles
  const primaryCtaClasses = (() => {
    switch (settings.accentColor) {
      case 'ink':
        return 'bg-[var(--ink,#132855)] text-white hover:bg-[#1c3872] border border-[var(--yellow,#fffc6a)]'
      case 'blue':
        return 'bg-[#3b49df] text-white hover:bg-[#323ecb] border border-[#3b49df]'
      case 'white':
        return 'bg-white text-[var(--ink,#132855)] hover:bg-slate-100 border border-slate-200'
      case 'yellow':
      default:
        return 'bg-[var(--yellow,#fffc6a)] text-[var(--ink,#132855)] hover:bg-[#fff945] border border-[var(--yellow,#fffc6a)]'
    }
  })()

  const isSimpleMode = settings.bannerMode === 'simple' || !settings.bannerMode

  // Theme preset rules
  const isMidnight = settings.themeMode === 'midnight'
  const isInk = settings.themeMode === 'ink'
  const isCanvas = settings.themeMode === 'canvas'
  const isCustom = settings.themeMode === 'custom'

  const containerThemeClasses = isCanvas
    ? 'bg-white text-[var(--ink,#132855)] border-[var(--line-2)] shadow-2xl'
    : isInk
    ? 'bg-[#132855] text-white border-blue-900 shadow-2xl shadow-black/50'
    : 'bg-[#081330] text-[#c9d2e3] border-[#1a284e] shadow-2xl shadow-black/60'

  const subtextClasses = isCanvas
    ? 'text-[var(--fg-2,#4d5670)]'
    : isInk
    ? 'text-blue-100/80'
    : 'text-[#9fb0cc]'

  const drawerBgClasses = isCanvas
    ? 'bg-[var(--canvas-subtle)] border-[var(--line-2)]'
    : isInk
    ? 'bg-[#0e1e40] border-blue-900'
    : 'bg-[#060e24] border-[#1a284e]'

  const categoryCardClasses = isCanvas
    ? 'bg-white border-[var(--line-2)] hover:border-slate-300'
    : isInk
    ? 'bg-white/[0.06] border-white/15 hover:border-white/25'
    : 'bg-white/[0.04] border-white/10 hover:border-white/20'

  const defaultLinkColorClass = isCanvas
    ? 'text-[var(--blue-link,#226cc5)] hover:underline'
    : 'text-[var(--yellow,#fffc6a)] hover:underline'

  const iconBoxPresetClasses = isCanvas
    ? 'bg-[var(--yellow,#fffc6a)] text-[var(--ink,#132855)] border border-amber-300/60 shadow-xs'
    : 'bg-[var(--yellow,#fffc6a)]/15 border border-[var(--yellow,#fffc6a)]/30 text-[var(--yellow,#fffc6a)]'

  const badgePresetClasses = isCanvas
    ? 'bg-slate-100 text-[var(--ink,#132855)] border border-[var(--line-2)]'
    : 'bg-white/10 text-white/90 border border-white/15'

  const requiredBadgeClasses = isCanvas
    ? 'bg-blue-50 text-blue-700 border border-blue-200'
    : 'bg-blue-500/20 text-blue-300 border border-blue-400/30'

  const activeBadgeClasses = isCanvas
    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-400/30'

  const inactiveBadgeClasses = isCanvas
    ? 'bg-slate-100 text-[var(--dim,#7f8699)] border border-slate-200'
    : 'bg-white/10 text-white/60 border border-white/10'

  // Custom Inline Color Overrides
  const customWrapperStyle: React.CSSProperties = {}
  if (isCustom || settings.customBgColor) {
    if (settings.customBgColor) customWrapperStyle.backgroundColor = settings.customBgColor
    if (settings.customTextColor) customWrapperStyle.color = settings.customTextColor
    if (settings.customBorderColor) customWrapperStyle.borderColor = settings.customBorderColor
  }

  const customTitleStyle: React.CSSProperties = settings.customTextColor ? { color: settings.customTextColor } : {}
  const customDescStyle: React.CSSProperties = settings.customSubtextColor ? { color: settings.customSubtextColor } : {}
  const customLinkStyle: React.CSSProperties = settings.customLinkColor ? { color: settings.customLinkColor } : {}

  const customPrimaryBtnStyle: React.CSSProperties = {}
  if (settings.customBtnBg) {
    customPrimaryBtnStyle.backgroundColor = settings.customBtnBg
    customPrimaryBtnStyle.borderColor = settings.customBtnBg
  }
  if (settings.customBtnText) {
    customPrimaryBtnStyle.color = settings.customBtnText
  }

  const customIconBoxStyle: React.CSSProperties = {}
  if (settings.customIconBg) customIconBoxStyle.backgroundColor = settings.customIconBg
  if (settings.customIconColor) {
    customIconBoxStyle.color = settings.customIconColor
    customIconBoxStyle.borderColor = settings.customIconColor
  }

  // Position wrapper classes (with paddingClass guaranteed on all positions!)
  const isTopBanner = settings.layoutPosition === 'top_banner'
  const isBottomBanner = settings.layoutPosition === 'bottom_banner'
  const isBanner = isTopBanner || isBottomBanner

  let positionWrapperClasses = ''
  if (isBottomBanner) {
    positionWrapperClasses = `fixed bottom-0 left-0 right-0 z-50 ${paddingClass} border-t`
  } else if (isTopBanner) {
    positionWrapperClasses = `fixed top-0 left-0 right-0 z-50 ${paddingClass} border-b`
  } else if (settings.layoutPosition === 'bottom_left') {
    positionWrapperClasses = `fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl border ${paddingClass}`
  } else if (settings.layoutPosition === 'top_left') {
    positionWrapperClasses = `fixed top-4 left-4 sm:top-6 sm:left-6 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl border ${paddingClass}`
  } else if (settings.layoutPosition === 'top_right') {
    positionWrapperClasses = `fixed top-4 right-4 sm:top-6 sm:right-6 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl border ${paddingClass}`
  } else {
    // default: bottom_right
    positionWrapperClasses = `fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 max-w-md w-[calc(100%-2rem)] rounded-2xl border ${paddingClass}`
  }

  // Floating reopen badge
  const showBadge = hasDecided && !isOpen && settings.showReopenBadge
  const badgePositionClasses =
    settings.badgePosition === 'bottom_right'
      ? 'bottom-5 right-5'
      : 'bottom-5 left-5'

  const iconType = settings.iconType || 'cookie'

  return (
    <>
      {/* Optional Injected Custom CSS */}
      {settings.customCss && (
        <style dangerouslySetInnerHTML={{ __html: settings.customCss }} />
      )}

      {/* Floating Reopen Badge Button */}
      {showBadge && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true)
            setIsCustomizing(true)
          }}
          className={`fixed ${badgePositionClasses} z-40 group flex items-center gap-2 bg-[var(--ink)] text-white font-mono uppercase tracking-wider font-semibold border border-white/10 shadow-xl hover:border-[var(--yellow)] hover:scale-105 transition-all cursor-pointer ${
            settings.reopenBadgeStyle === 'icon_only'
              ? 'p-2.5 rounded-full'
              : 'px-3.5 py-2 rounded-full text-2xs'
          }`}
          title="Open Cookie &amp; Privacy Preferences"
          aria-label="Cookie Settings"
        >
          {iconType === 'shield' ? (
            <Shield className="w-4 h-4 text-[var(--yellow)] group-hover:rotate-12 transition-transform" />
          ) : (
            <Cookie className="w-4 h-4 text-[var(--yellow)] group-hover:rotate-12 transition-transform" />
          )}
          {settings.reopenBadgeStyle !== 'icon_only' && (
            <span className="hidden sm:inline">Cookie Settings</span>
          )}
        </button>
      )}

      {/* Main Consent Banner / Modal */}
      {isOpen && (
        <div
          id="si-cookie-consent"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-consent-title"
          style={customWrapperStyle}
          className={`${positionWrapperClasses} ${containerThemeClasses} font-sans animate-in fade-in slide-in-from-bottom-4 duration-300 backdrop-blur-xl`}
        >
          <div className={`${isBanner ? 'max-w-7xl mx-auto' : ''} ${innerSpacingClass}`}>
            {/* Header row: Icon, Title, Badge */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {iconType !== 'none' && (
                <div
                  style={customIconBoxStyle}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 shadow-xs ${iconBoxPresetClasses}`}
                >
                  {iconType === 'shield' ? (
                    <Shield className="w-4 h-4 text-current" />
                  ) : (
                    <Cookie className="w-4 h-4 text-current" />
                  )}
                </div>
              )}

              <h3
                id="cookie-consent-title"
                style={customTitleStyle}
                className="text-sm font-bold tracking-tight text-current"
              >
                {settings.title}
              </h3>

              {settings.badgeText && (
                <span
                  className={`inline-flex items-center gap-1 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full ${badgePresetClasses}`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  {settings.badgeText}
                </span>
              )}
            </div>

            {/* Body Description & Policy Link spanning full natural card width */}
            <p
              style={customDescStyle}
              className={`text-xs leading-relaxed ${subtextClasses}`}
            >
              {settings.description}{' '}
              {settings.privacyPolicyUrl && (
                <Link
                  href={settings.privacyPolicyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={customLinkStyle}
                  className={`inline-flex items-center gap-0.5 font-semibold ml-1 cursor-pointer underline hover:text-[var(--blue-link)] ${defaultLinkColorClass}`}
                >
                  <span>{settings.privacyPolicyLabel || 'Cookie Policy'}</span>
                  <ExternalLink className="w-3 h-3 ml-0.5" />
                </Link>
              )}
            </p>

            {/* Mode-specific Action & Content Rendering */}
            {isSimpleMode ? (
              /* Simple Notice Mode: Single full-width Continue button (matches user screenshot) */
              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  style={customPrimaryBtnStyle}
                  className={`w-full py-2.5 px-4 ${buttonRadiusClass} ${primaryCtaClasses} text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-98 flex items-center justify-center gap-1.5`}
                >
                  <span>{settings.continueButtonLabel || 'Continue →'}</span>
                </button>
              </div>
            ) : (
              /* Granular Preferences Mode (GDPR): Category drawer + multi-button controls */
              <>
                {/* Granular Categories Drawer */}
                {isCustomizing && (
                  <div
                    className={`p-4 rounded-xl border ${drawerBgClasses} space-y-3 animate-in fade-in duration-200`}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-current/10">
                      <div className="flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-current" />
                        <span className="font-mono text-2xs uppercase tracking-wider font-bold text-current">
                          Cookie Categories &amp; Permissions
                        </span>
                      </div>
                      <span className="text-3xs font-mono text-current/60">
                        Session &amp; Token Controls
                      </span>
                    </div>

                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {categoriesList.map((cat: CookieCategory) => {
                        const isRequired = Boolean(cat.isRequired)
                        const isChecked = isRequired || Boolean(preferences[cat.id])

                        return (
                          <div
                            key={cat.id}
                            onClick={() => toggleCategory(cat.id, isRequired)}
                            className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-all ${categoryCardClasses} ${
                              isRequired ? 'cursor-default' : 'cursor-pointer'
                            } ${
                              isChecked
                                ? 'ring-1 ring-amber-400/40'
                                : ''
                            }`}
                          >
                            <div className="space-y-0.5 flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-current">
                                  {cat.name}
                                </span>
                                {isRequired ? (
                                  <span className={`inline-flex items-center gap-1 font-mono text-3xs font-semibold px-2 py-0.5 rounded-full ${requiredBadgeClasses}`}>
                                    <Lock className="w-2.5 h-2.5" />
                                    Required
                                  </span>
                                ) : (
                                  <span
                                    className={`font-mono text-3xs font-semibold px-2 py-0.5 rounded-full ${
                                      isChecked
                                        ? activeBadgeClasses
                                        : inactiveBadgeClasses
                                    }`}
                                  >
                                    {isChecked ? 'Active' : 'Off'}
                                  </span>
                                )}
                              </div>
                              <p className={`text-3xs leading-relaxed ${subtextClasses}`}>
                                {cat.description}
                              </p>
                            </div>

                            {/* Interactive Toggle Indicator */}
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center border flex-shrink-0 mt-0.5 transition-colors ${
                                isChecked
                                  ? 'bg-[var(--yellow,#fffc6a)] border-[var(--yellow,#fffc6a)] text-[var(--ink,#132855)] font-bold'
                                  : isCanvas
                                  ? 'border-slate-300 bg-white'
                                  : 'border-current/30 bg-transparent'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Action Buttons Row */}
                <div className={`flex flex-wrap items-center justify-between gap-2.5 ${isCustomizing ? 'pt-2.5 border-t border-current/10' : 'pt-1'}`}>
                  {/* Customize Accordion Toggle - Clean ghost style with no box border */}
                  <button
                    type="button"
                    onClick={() => setIsCustomizing((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-current/80 hover:text-current transition-colors cursor-pointer py-1 select-none"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>{isCustomizing ? 'Hide Options' : settings.customizeLabel}</span>
                    {isCustomizing ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {/* Action Buttons Group */}
                  <div className="flex items-center gap-2 flex-wrap ml-auto">
                    {settings.showRejectButton !== false && (
                      <button
                        type="button"
                        onClick={handleRejectOptional}
                        className={`px-3.5 py-1.5 ${buttonRadiusClass} border border-current/20 hover:border-current/40 hover:bg-current/5 text-xs font-semibold text-current transition-all cursor-pointer`}
                      >
                        {settings.rejectLabel}
                      </button>
                    )}

                    {isCustomizing ? (
                      <button
                        type="button"
                        onClick={handleSavePreferences}
                        style={customPrimaryBtnStyle}
                        className={`px-4 py-1.5 ${buttonRadiusClass} ${primaryCtaClasses} text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95`}
                      >
                        {settings.saveLabel}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleAcceptAll}
                        style={customPrimaryBtnStyle}
                        className={`px-4 py-1.5 ${buttonRadiusClass} ${primaryCtaClasses} text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95`}
                      >
                        {settings.acceptAllLabel}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
