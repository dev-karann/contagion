'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { X, ShieldAlert } from 'lucide-react'
import { MaintenanceSettingsData } from '@/lib/maintenance/types'

interface MaintenanceNoticeRendererProps {
  maintenance: MaintenanceSettingsData | null
  isAdmin?: boolean
  children: React.ReactNode
}

export function MaintenanceNoticeRenderer({
  maintenance,
  isAdmin = false,
  children,
}: MaintenanceNoticeRendererProps) {
  const [isDismissed, setIsDismissed] = useState(false)
  const [isAdminBannerDismissed, setIsAdminBannerDismissed] = useState(false)
  const [mounted, setMounted] = useState(false)

  const contentRef = useRef<HTMLDivElement>(null)
  const bannerRef = useRef<HTMLElement>(null)
  const isSticky = Boolean(maintenance?.isSticky && maintenance?.position === 'top')

  const handleDismiss = () => {
    setIsDismissed(true)
  }

  const hasCustomCloseBtn = Boolean(
    maintenance?.htmlContent &&
      (maintenance.htmlContent.includes('id="si-notice-close"') ||
        maintenance.htmlContent.includes('data-dismiss') ||
        maintenance.htmlContent.includes('si-notice-close'))
  )

  const isDarkBanner = Boolean(
    maintenance?.htmlContent &&
      (maintenance.htmlContent.includes('text-white') ||
        maintenance.htmlContent.includes('#132855') ||
        maintenance.htmlContent.includes('bg-midnight') ||
        maintenance.htmlContent.includes('#081330') ||
        maintenance.htmlContent.includes('bg-slate-900') ||
        maintenance.htmlContent.includes('bg-slate-950') ||
        maintenance.htmlContent.includes('bg-black') ||
        maintenance.htmlContent.includes('bg-ink') ||
        maintenance.htmlContent.includes('bg-[#132855]'))
  )

  useEffect(() => {
    if (!contentRef.current) return
    const container = contentRef.current
    const handleCustomClose = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('#si-notice-close, [data-dismiss], .si-close')
      if (target) {
        e.preventDefault()
        handleDismiss()
      }
    }
    container.addEventListener('click', handleCustomClose)
    return () => container.removeEventListener('click', handleCustomClose)
  }, [isDismissed, maintenance?.htmlContent])

  useEffect(() => {
    if (typeof window === 'undefined') return

    if (isSticky && !isDismissed && bannerRef.current) {
      const updateHeight = () => {
        if (bannerRef.current) {
          const h = bannerRef.current.offsetHeight
          document.documentElement.style.setProperty('--si-banner-height', `${h}px`)
        }
      }
      updateHeight()
      window.addEventListener('resize', updateHeight)
      return () => {
        window.removeEventListener('resize', updateHeight)
        document.documentElement.style.removeProperty('--si-banner-height')
      }
    } else {
      document.documentElement.style.removeProperty('--si-banner-height')
    }
  }, [isSticky, isDismissed, maintenance?.htmlContent])

  useEffect(() => {
    setMounted(true)
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem('si-notice-closed')
        if (maintenance?.id) {
          sessionStorage.removeItem(`si_notice_dismissed_${maintenance.id}`)
        }
      } catch {}
    }
  }, [maintenance?.id])


  // If maintenance is disabled or not configured, render children as normal
  if (!maintenance || !maintenance.isEnabled) {
    return <>{children}</>
  }

  

  // Admin Preview Banner shown ONLY during Full Page Takeover when admin is logged in with bypass
  const renderAdminPreviewBanner = () => {
    if (!isAdmin || isAdminBannerDismissed) return null
    return (
      <aside
        suppressHydrationWarning
        aria-label="Admin Preview Mode"
        className="sticky top-0 z-[100000] bg-[#081330] text-[#fffc6a] px-4 py-2 text-xs font-mono border-b border-[#fffc6a]/30 shadow-md"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#fffc6a] animate-pulse" />
            <span className="font-semibold uppercase tracking-wider text-[11px]">
              Admin Preview Active:
            </span>
            <span className="text-[#c9d2e3] hidden sm:inline">
              Public visitors are locked out by Full-Page Maintenance. You see the live site via Admin Bypass.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/admin/maintenance"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#fffc6a] text-[#132855] text-[11px] font-bold hover:brightness-95 transition-all"
            >
              <span>Configure &rarr;</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsAdminBannerDismissed(true)}
              className="p-1 rounded text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Dismiss admin banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    )
  }

  // 1. Full Page Mode (Coming Soon / Full Maintenance Takeover)
  if (maintenance.position === 'page') {
    // If admin is browsing and bypass is allowed, show preview strip and normal page
    if (isAdmin && maintenance.allowAdminBypass) {
      return (
        <>
          {renderAdminPreviewBanner()}
          {children}
        </>
      )
    }

    // Public visitors see the full page takeover with custom HTML
    return (
      <div className="min-h-screen w-full relative z-[99999] bg-[var(--bg)] text-[var(--ink)]">
        {maintenance.customCss && (
          <style dangerouslySetInnerHTML={{ __html: maintenance.customCss }} />
        )}
        <div
          ref={contentRef}
          suppressHydrationWarning
          className="maintenance-custom-content w-full min-h-screen"
          dangerouslySetInnerHTML={{ __html: maintenance.htmlContent }}
        />
      </div>
    )
  }

  // 2. Top Banner Mode (Height strictly as per HTML)
  if (maintenance.position === 'top') {
    return (
      <>
        {!isDismissed && (
          <aside
            ref={bannerRef}
            suppressHydrationWarning
            aria-label="Site Announcement"
            className={`w-full h-auto min-h-0 transition-all ${isSticky ? 'sticky top-0 z-[100] shadow-sm' : 'relative z-40'}`}
          >
            {maintenance.customCss && (
              <style dangerouslySetInnerHTML={{ __html: maintenance.customCss }} />
            )}
            {!maintenance.dismissable && (
              <style dangerouslySetInnerHTML={{ __html: '#si-notice-close, [data-dismiss], .si-close, button[aria-label*="lose"], button[aria-label*="Close"] { display: none !important; }' }} />
            )}
            <div className="relative w-full h-auto min-h-0">
              <div
                ref={contentRef}
                suppressHydrationWarning
                className="w-full h-auto min-h-0"
                dangerouslySetInnerHTML={{ __html: maintenance.htmlContent }}
              />
              {maintenance.dismissable && !hasCustomCloseBtn && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 grid h-7 w-7 place-items-center rounded-full transition-all cursor-pointer z-20 ${
                    isDarkBanner
                      ? 'bg-white/15 hover:bg-white/25 text-white border border-white/20 shadow-sm'
                      : 'bg-ink/10 hover:bg-ink/20 text-ink border border-ink/15 shadow-sm'
                  }`}
                  title="Dismiss announcement"
                  aria-label="Dismiss banner"
                >
                  <X className={`w-4 h-4 ${isDarkBanner ? 'text-white' : 'text-ink'}`} strokeWidth={2.5} />
                </button>
              )}
            </div>
          </aside>
        )}
        {children}
      </>
    )
  }

  // 3. Bottom Banner Mode (Height strictly as per HTML)
  if (maintenance.position === 'bottom') {
    return (
      <>
        {children}
        {!isDismissed && (
          <aside
            suppressHydrationWarning
            aria-label="Site Notification"
            className="fixed bottom-0 left-0 right-0 z-50 w-full h-auto min-h-0 shadow-2xl">
            {maintenance.customCss && (
              <style dangerouslySetInnerHTML={{ __html: maintenance.customCss }} />
            )}
            <div className="relative w-full h-auto min-h-0">
              <div
                ref={contentRef}
                suppressHydrationWarning
                className="w-full h-auto min-h-0"
                dangerouslySetInnerHTML={{ __html: maintenance.htmlContent }}
              />
              {maintenance.dismissable && !hasCustomCloseBtn && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  className={`absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full transition-all cursor-pointer z-20 ${
                    isDarkBanner
                      ? 'bg-white/15 hover:bg-white/25 text-white border border-white/20 shadow-sm'
                      : 'bg-ink/10 hover:bg-ink/20 text-ink border border-ink/15 shadow-sm'
                  }`}
                  title="Dismiss notification"
                  aria-label="Dismiss banner"
                >
                  <X className={`w-4 h-4 ${isDarkBanner ? 'text-white' : 'text-ink'}`} strokeWidth={2.5} />
                </button>
              )}
            </div>
          </aside>
        )}
      </>
    )
  }

  return <>{children}</>
}
