'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'
import NewBadge from '@/components/ui/NewBadge'
import { useStudent, StudentData } from '@/components/account/StudentContext'
import { logoutStudentAction } from '@/app/(frontend)/_actions/studentAuth'
import { KeyRound, ArrowUpRight } from 'lucide-react'
import { ChangePasswordModal } from '@/components/account/ChangePasswordModal'

export interface NavbarProps {
  /**
   * 'public' for visitor pages (index, fees, ai-programme, etc.)
   * 'account' for gated student portal pages (account, account-programme, etc.)
   * 'auto' automatically detects based on current URL path
   */
  variant?: 'public' | 'account' | 'auto'
  /**
   * Dynamic student credits earned so far
   * Defaults to '₹2,000'
   */
  credits?: string | number
  /**
   * Student user initials badge fallback
   */
  userInitials?: string
  /**
   * Dynamic application deadline text
   */
  deadlineText?: string
  /**
   * Initial authenticated student passed from server layout
   */
  initialStudent?: StudentData | null
}

function getInitials(name?: string | null): string {
  if (!name) return 'SI'
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'SI'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

const PUBLIC_NAV_LINKS: { href: string; label: string; badge?: boolean }[] = [
  { href: '/work', label: 'Work' },
  { href: '/services', label: 'What We Do' },
  { href: '/ai-native', label: 'AI-Native' },
  { href: '/solutions', label: 'Solutions' },
  { href: '/industries', label: 'Industries' },
  { href: '/thinking', label: 'Thinking' },
  { href: '/approach', label: 'Approach' },
  { href: '/about', label: 'About' },
]

export const Navbar: React.FC<NavbarProps> = ({
  variant = 'auto',
  credits = '₹2,000',
  userInitials = 'AK',
  deadlineText = 'Applications close 20 Dec',
  initialStudent,
}) => {
  const pathname = usePathname()
  const { student: contextStudent } = useStudent()
  const currentStudent = contextStudent || initialStudent || null

  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Mutex toggles: Ensure ONLY ONE menu can be open at a time
  const toggleMobileMenu = () => {
    setIsAccountMenuOpen(false)
    setIsMobileMenuOpen((prev) => !prev)
  }

  const toggleAccountMenu = () => {
    setIsMobileMenuOpen(false)
    setIsAccountMenuOpen((prev) => !prev)
  }

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isLoggingOut) return
    setIsLoggingOut(true)
    try {
      await fetch('/api/student/logout', { method: 'POST' }).catch(() => {})
      await logoutStudentAction().catch(() => {})
    } finally {
      setIsAccountMenuOpen(false)
      window.location.href = '/log-in'
    }
  }

  const accountMenuRef = useRef<HTMLDivElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const navWrapperRef = useRef<HTMLDivElement>(null)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [isLightBg, setIsLightBg] = useState(false)

  // Detect whether the section underneath the navbar is light/white vs dark/colored
  useEffect(() => {
    const parseRgb = (color: string): [number, number, number, number] | null => {
      const match = color.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/i)
      if (!match) return null
      return [
        Number(match[1]),
        Number(match[2]),
        Number(match[3]),
        match[4] !== undefined ? Number(match[4]) : 1,
      ]
    }

    const updateNavContrast = () => {
      const navEl = navWrapperRef.current
      if (!navEl) return
      const rect = navEl.getBoundingClientRect()
      const sampleX = Math.floor(window.innerWidth / 2)
      const sampleY = Math.max(0, Math.floor(rect.top + rect.height / 2))

      const stack = document.elementsFromPoint(sampleX, sampleY)
      for (const el of stack) {
        if (navEl.contains(el)) continue

        // Respect explicit section theme hint if provided
        const themed = (el as HTMLElement).closest?.('[data-nav-theme]') as HTMLElement | null
        if (themed) {
          const theme = themed.getAttribute('data-nav-theme')
          if (theme === 'light') {
            setIsLightBg(true)
            return
          }
          if (theme === 'dark') {
            setIsLightBg(false)
            return
          }
        }

        const style = window.getComputedStyle(el)
        if (style.backgroundImage && style.backgroundImage !== 'none') {
          setIsLightBg(false)
          return
        }
        const rgba = parseRgb(style.backgroundColor)
        if (rgba && rgba[3] > 0.15) {
          const luminance = (0.299 * rgba[0] + 0.587 * rgba[1] + 0.114 * rgba[2]) / 255
          setIsLightBg(luminance > 0.72)
          return
        }
      }
      setIsLightBg(false)
    }

    let rafId = 0
    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(updateNavContrast)
    }

    updateNavContrast()
    window.addEventListener('scroll', onScrollOrResize, { passive: true })
    window.addEventListener('resize', onScrollOrResize, { passive: true })
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScrollOrResize)
      window.removeEventListener('resize', onScrollOrResize)
    }
  }, [pathname])

  // Listen for global open-change-password-modal trigger
  useEffect(() => {
    const handleOpenModal = () => setIsChangePasswordOpen(true)
    window.addEventListener('open-change-password-modal', handleOpenModal)
    return () => window.removeEventListener('open-change-password-modal', handleOpenModal)
  }, [])

  // Close menus on click outside or Escape key
  useEffect(() => {
    if (!isAccountMenuOpen && !isMobileMenuOpen) return

    const handleOutsideClick = (event: Event) => {
      const target = event.target as Node | null
      if (!target) return

      const clickedInsideAccount = accountMenuRef.current?.contains(target)
      const clickedInsideMobile = mobileMenuRef.current?.contains(target)

      if (isAccountMenuOpen && !clickedInsideAccount) {
        setIsAccountMenuOpen(false)
      }
      if (isMobileMenuOpen && !clickedInsideMobile) {
        setIsMobileMenuOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsAccountMenuOpen(false)
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener('pointerdown', handleOutsideClick)
    window.addEventListener('mousedown', handleOutsideClick)
    window.addEventListener('touchstart', handleOutsideClick)
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('pointerdown', handleOutsideClick)
      window.removeEventListener('mousedown', handleOutsideClick)
      window.removeEventListener('touchstart', handleOutsideClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isAccountMenuOpen, isMobileMenuOpen])

  // Close menus on route navigation
  useEffect(() => {
    setIsAccountMenuOpen(false)
    setIsMobileMenuOpen(false)
  }, [pathname])

  const isAccountRoute = pathname.startsWith('/account')

  // Standalone distraction-free views & dedicated landing pages
  if (
    pathname.startsWith('/account/assessment/studio') ||
    pathname.startsWith('/record') ||
    pathname.startsWith('/ai-course-pune')
  ) {
    return null
  }
  const isLinkActive = (href: string) => {
    if (href === '/') return pathname === '/'
    if (href === '/account') return pathname === '/account'
    return pathname === href || pathname.startsWith(`${href}/`)
  }
  const isRealStudent = Boolean(
    currentStudent && currentStudent.id && currentStudent.id !== 'demo-student-1'
  )

  // Toggle student controls: active if logged in as a real student, or on /account pages in demo mode
  const showStudentControls =
    variant === 'account' || isRealStudent || (variant === 'auto' && isAccountRoute)

  // Format dynamic credits
  const dynamicCreditsNum = currentStudent?.creditsEarned ?? (typeof credits === 'number' ? credits : 2000)
  const formattedCredits = `₹${dynamicCreditsNum.toLocaleString('en-IN')}`

  // Format avatar & initials
  const dynamicInitials = currentStudent?.name ? getInitials(currentStudent.name) : userInitials
  const avatarUrl =
    typeof currentStudent?.avatar === 'object' && currentStudent?.avatar && 'url' in currentStudent.avatar
      ? (currentStudent.avatar as { url: string }).url
      : typeof currentStudent?.avatar === 'string'
        ? currentStudent.avatar
        : null

  // Determine dynamic application status route
  const statusRoute =
    currentStudent?.status === 'selected' || currentStudent?.status === 'enrolled'
      ? '/account/status/selected'
      : currentStudent?.status === 'on_hold'
        ? '/account/status/on-hold'
        : currentStudent?.status === 'not_selected'
          ? '/account/status/not-selected'
          : '/account/status/submitted'

  const hasNotification = Boolean(currentStudent?.hasUnreadNotification)

  // Reusable Public Website Navigation Drawer
  const renderPublicDrawer = (align: 'left' | 'right' = 'left') => (
    <nav
      className={`nav-drawer absolute ${
        align === 'left' ? 'left-0' : 'right-0'
      } top-14 z-50 flex w-72 max-w-[calc(100vw-28px)] flex-col gap-1 rounded-[20px] p-3 text-[15px] font-medium shadow-xl bg-white/95 backdrop-blur-md border border-[var(--line-2)]`}
      aria-label="Public website navigation"
      onClick={(e) => {
        const target = e.target as HTMLElement | null
        if (target?.closest('a') || target?.closest('button')) {
          setIsMobileMenuOpen(false)
        }
      }}
    >
      {PUBLIC_NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          className={`flex items-center gap-2 rounded-xl px-3 py-2.5 transition-colors ${
            isLinkActive(item.href)
              ? 'bg-ink text-white font-semibold shadow-xs'
              : 'text-fg-2 hover:text-ink hover:bg-black/5'
          }`}
          href={item.href}
        >
          <span>{item.label}</span>
          {item.badge && <NewBadge />}
        </Link>
      ))}
      {!showStudentControls && (
        <Link
          className={`block rounded-xl px-3 py-2.5 transition-colors ${
            isLinkActive('/log-in')
              ? 'bg-ink text-white font-semibold shadow-xs'
              : 'text-ink font-semibold hover:bg-black/5'
          }`}
          href="/log-in"
        >
          Log in
        </Link>
      )}
    </nav>
  )

  return (
    <div ref={navWrapperRef} className={`navw ${isLightBg ? 'navw-light' : ''}`}>
      <header
        className="nav wrap"
        aria-label="Main"
      >
        {/* Left Side: Brand Logo + (When Logged in < 1280px) Public Navigation Hamburger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {showStudentControls && (
            <div ref={mobileMenuRef} className="relative xl:hidden">
              <button
                type="button"
                onClick={toggleMobileMenu}
                className={`relative z-30 grid h-10 w-10 cursor-pointer place-items-center rounded-full border transition-colors ${
                  isLightBg
                    ? 'border-black/20 bg-black/5 hover:bg-black/10'
                    : 'border-white/25 bg-white/10 hover:bg-white/20'
                }`}
                aria-label="Open website navigation"
                aria-expanded={isMobileMenuOpen}
              >
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
                  <path
                    d="M1.5 2H18.5M1.5 7H18.5M1.5 12H18.5"
                    stroke={isLightBg ? '#000000' : '#ffffff'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {isMobileMenuOpen && renderPublicDrawer('left')}
            </div>
          )}

          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="Contagion Home"
            className="shrink-0 flex items-center"
          >
            <Image
              src="/Contagion Logo White.svg"
              alt="Contagion"
              width={150}
              height={22}
              priority
              className={`h-[20px] sm:h-[22px] w-auto transition-[filter] duration-200 ${
                isLightBg ? 'brightness-0' : ''
              }`}
            />
          </Link>
        </div>

        {/* ---------------------------------------------------- */}
        {/* RIGHT ACTION CONTROLS: TOGGLED BY AUTH STATUS        */}
        {/* ---------------------------------------------------- */}
        {showStudentControls ? (
          /* LOGGED IN STUDENT CONTROLS */
          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            {/* Ask SIA Quick Trigger (Desktop only to prevent clutter on <1280px) */}
            <button
              type="button"
              data-sia-open="true"
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-[14px] font-medium text-ink hover:bg-white/70 xl:inline-flex transition-colors cursor-pointer"
              aria-label="Ask SIA"
            >
              <span className="h-2 w-2 rounded-full bg-[#25D366] animate-pulse" aria-hidden="true" />
              Ask SIA
            </button>

            {/* Dynamic Student Credits Badge */}
            <Link
              href="/account/fees"
              className="inline-flex h-11 items-center gap-1.5 sm:gap-2 rounded-full border border-[var(--line-2)] bg-white/70 hover:bg-white px-3.5 sm:px-5 text-[15px] sm:text-[16px] font-semibold text-ink transition-colors shadow-2xs"
              aria-label={`Credits: ${formattedCredits}`}
            >
              <span>{formattedCredits}</span>
            </Link>

            {/* Student Avatar / Initials Dropdown Button (AS ∨) */}
            <div ref={accountMenuRef} className="relative">
              <button
                type="button"
                onClick={toggleAccountMenu}
                className="flex h-11 items-center gap-2 rounded-full bg-ink pl-1.5 pr-3 sm:pr-3.5 text-white shadow-sm hover:opacity-95 transition-all cursor-pointer select-none"
                aria-label="Account Menu"
                aria-expanded={isAccountMenuOpen}
                title={currentStudent?.name ? `Signed in as ${currentStudent.name}` : 'Student Account'}
              >
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/20 text-white text-[12px] font-bold tracking-tight overflow-hidden">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={currentStudent?.name || "Student avatar"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{dynamicInitials}</span>
                  )}
                </div>
                <svg
                  width="11"
                  height="7"
                  viewBox="0 0 11 7"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className={`transition-transform duration-200 ${isAccountMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                >
                  <path
                    d="M1 1.5L5.5 5.5L10 1.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {hasNotification && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center pointer-events-none">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--yellow)] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--yellow)] ring-2 ring-white" />
                </span>
              )}

              {/* Student Portal Dropdown Menu */}
              {isAccountMenuOpen && (
                <nav
                  className="nav-drawer absolute right-0 top-14 z-50 flex w-72 sm:w-80 max-w-[calc(100vw-28px)] flex-col gap-1 rounded-[20px] p-3 text-[15px] font-medium shadow-xl bg-white/95 backdrop-blur-md border border-[var(--line-2)]"
                  aria-label="Account menu"
                  onClick={(e) => {
                    const target = e.target as HTMLElement | null
                    if (target?.closest('a')) {
                      setIsAccountMenuOpen(false)
                    }
                  }}
                >
                  <div className="flex items-center gap-3 px-3 py-2 border-b border-[var(--line)] mb-1">
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[11.5px] font-semibold text-white overflow-hidden">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={currentStudent?.name || 'Avatar'}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        dynamicInitials
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-ink truncate leading-tight">
                        {currentStudent?.name || 'Student'}
                      </p>
                      <p className="text-[11px] text-fg-3 leading-tight">{formattedCredits} credits</p>
                    </div>
                  </div>

                  {currentStudent?.latestNotification && (
                    <div className="mx-1 my-1 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs flex items-start gap-2 shadow-2xs">
                      <span className="text-amber-600 font-bold mt-0.5 text-xs">✨</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[11.5px] leading-tight text-ink">
                          {currentStudent.latestNotification.title}
                        </p>
                        <p className="text-[10.5px] text-fg-2 leading-snug mt-0.5 line-clamp-2">
                          {currentStudent.latestNotification.message}
                        </p>
                      </div>
                    </div>
                  )}

                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      isLinkActive('/account')
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account"
                  >
                    Dashboard
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      pathname === '/account/programme'
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account/programme"
                  >
                    What you&apos;ll learn and build
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      pathname === '/account/studio' || pathname === '/account/programme#studio'
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account/studio"
                  >
                    How the studio works
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      isLinkActive('/account/selection')
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account/selection"
                  >
                    How selection works
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      pathname === '/account/fees' || pathname === '/account#fees'
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account/fees"
                  >
                    Your fee and scholarship
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      isLinkActive('/account/before-you-begin') || isLinkActive('/account/credits')
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/account/before-you-begin"
                  >
                    Earn credits
                  </Link>
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      pathname.startsWith('/account/status')
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href={statusRoute}
                  >
                    Application status
                  </Link>
                  <hr className="my-1 border-[var(--line)]" />
                  <Link
                    className={`rounded-xl px-3 py-2 transition-colors ${
                      isLinkActive('/book-a-session')
                        ? 'bg-ink text-white font-semibold shadow-xs'
                        : 'text-fg-2 hover:text-ink hover:bg-black/5'
                    }`}
                    href="/book-a-session"
                  >
                    Book a readiness session
                  </Link>
                  <button
                    type="button"
                    data-sia-open="true"
                    className="rounded-xl px-3 py-2 text-left hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    Help: ask SIA
                  </button>
                  <Link className="rounded-xl px-3 py-2 hover:bg-black/5 transition-colors" href="/">
                    Back to the website
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAccountMenuOpen(false)
                      setIsChangePasswordOpen(true)
                    }}
                    className="w-full text-left rounded-xl px-3 py-2 text-fg-2 hover:bg-black/5 hover:text-ink transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-slate-500" />
                      <span>Change password</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    id="navbar-student-logout-btn"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="w-full text-left rounded-xl px-3 py-2 text-fg-3 hover:bg-black/5 hover:text-ink transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="opacity-60"
                      aria-hidden="true"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                  </button>
                </nav>
              )}
            </div>
          </div>
        ) : (
          /* VISITOR / PUBLIC CONTROLS */
          <div className="flex min-w-0 items-center gap-5 lg:gap-7 ml-auto">
            {Boolean(PUBLIC_NAV_LINKS.length) && (
              <ul className="hidden items-center gap-6 lg:gap-8 text-[14.5px] font-normal xl:flex">
                {PUBLIC_NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      className={`inline-flex items-center gap-1.5 transition-colors ${
                        isLightBg
                          ? isLinkActive(item.href)
                            ? 'text-black font-medium'
                            : 'text-black hover:text-black/70'
                          : isLinkActive(item.href)
                            ? 'text-white font-medium'
                            : 'text-white hover:text-white/80'
                      }`}
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <Link
              href="/start-a-project"
              className="btn-grad-outline shrink-0"
              aria-label="Start a project"
            >
              <span>Start a project</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Link>

            {/* Mobile Drawer for Visitors (Right side) */}
            <div ref={mobileMenuRef} className="relative xl:hidden">
              <button
                type="button"
                onClick={toggleMobileMenu}
                className={`relative z-50 grid h-10 w-10 cursor-pointer place-items-center rounded-full border transition-colors ${
                  isLightBg
                    ? 'border-black/20 bg-black/5 hover:bg-black/10'
                    : 'border-white/25 bg-white/10 hover:bg-white/20'
                }`}
                aria-label="Open menu"
                aria-expanded={isMobileMenuOpen}
              >
                <svg width="20" height="14" viewBox="0 0 20 14" fill="none" aria-hidden="true">
                  <path
                    d="M1.5 2H18.5M1.5 7H18.5M1.5 12H18.5"
                    stroke={isLightBg ? '#000000' : '#ffffff'}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {isMobileMenuOpen && renderPublicDrawer('right')}
            </div>
          </div>
        )}
      </header>

      {/* Student Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        userEmail={currentStudent?.email}
      />
    </div>
  )
}

export default Navbar
