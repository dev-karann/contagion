'use client'

import React, { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import NewBadge from '@/components/ui/NewBadge'
import PrimaryButton from '@/components/ui/PrimaryButton'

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

export const Navbar: React.FC = () => {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev)

  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const navWrapperRef = useRef<HTMLDivElement>(null)
  const [isLightBg, setIsLightBg] = useState(false)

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

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node)) {
        setIsMobileMenuOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const isLinkActive = (href: string) =>
    pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))

  return (
    <div ref={navWrapperRef} className={`navw ${isLightBg ? 'navw-light' : ''}`}>
      <header className="nav wrap" aria-label="Main">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link href="/" aria-label="Contagion Home" className="shrink-0 flex items-center">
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

          <PrimaryButton
            href="/start-a-project"
            size="sm"
            surface="nav"
            className="shrink-0"
            ariaLabel="Start a project"
          >
            Start a project
          </PrimaryButton>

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

            {isMobileMenuOpen && (
              <nav
                className="nav-drawer absolute right-0 top-14 z-50 flex w-72 max-w-[calc(100vw-28px)] flex-col gap-1 rounded-[20px] p-3 text-[15px] font-medium shadow-xl bg-white/95 backdrop-blur-md border border-[var(--line-2)]"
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
              </nav>
            )}
          </div>
        </div>
      </header>
    </div>
  )
}

export default Navbar
