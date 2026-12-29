'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import NewBadge from '@/components/ui/NewBadge'
import PrimaryButton from '@/components/ui/PrimaryButton'
import {
  AI_NATIVE_PATHS,
  NAV_SECTIONS,
  START_PROJECT,
  type NavGridSection,
  type NavItem,
  type NavSection,
  type NavTabsSection,
} from './navigation'
import styles from './Navbar.module.css'

const OPEN_DELAY = 110
const CLOSE_DELAY = 180

const within = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

const isSectionActive = (pathname: string, section: NavSection) => {
  if (section.match?.some((path) => within(pathname, path))) return true
  if (section.id === 'services' && AI_NATIVE_PATHS.some((path) => within(pathname, path))) {
    return false
  }
  return within(pathname, section.href)
}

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

const Chevron = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
    <path
      d="M1 1l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Arrow = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M2 10L10 2M4 2h6v6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const MENU_ICON = {
  menu: 'M3 5h14M3 10h14M3 15h14',
  close: 'M4 4l12 12M16 4L4 16',
  back: 'M17 10H3M9 4l-6 6 6 6',
}

const MenuIcon = ({ state }: { state: keyof typeof MENU_ICON }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path
      d={MENU_ICON[state]}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const PillButton = ({
  href,
  children,
  onNavigate,
}: {
  href: string
  children: string
  onNavigate: () => void
}) => (
  <Link href={href} className={styles.pill} onClick={onNavigate}>
    {children}
    <span className={styles.pillIcon}>
      <Arrow />
    </span>
  </Link>
)

const LinkTable = ({
  title,
  items,
  columns = 1,
  highlightFirst = false,
  onNavigate,
}: {
  title: string
  items: NavItem[]
  columns?: 1 | 2
  highlightFirst?: boolean
  onNavigate: () => void
}) => (
  <div>
    <p className={styles.tableTitle}>{title}</p>
    <ul className={styles.table} data-columns={columns}>
      {items.map((item, index) => (
        <li key={item.label}>
          <Link
            href={item.href}
            className={`${styles.row} ${highlightFirst && index === 0 ? styles.rowHighlight : ''}`}
            onClick={onNavigate}
          >
            {item.label}
            {item.badge && <NewBadge />}
          </Link>
        </li>
      ))}
    </ul>
  </div>
)

const TabsPanel = ({
  section,
  onNavigate,
}: {
  section: NavTabsSection
  onNavigate: () => void
}) => {
  const [activeTab, setActiveTab] = useState(0)

  return (
    <div className={styles.tabsPanel}>
      <div className={styles.tabList}>
        {section.tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            className={styles.dashLink}
            aria-pressed={activeTab === index}
            onClick={() => setActiveTab(index)}
          >
            {tab.label}
          </button>
        ))}
        <PillButton href={section.href} onNavigate={onNavigate}>
          {section.cta}
        </PillButton>
      </div>

      {section.tabs.map((tab, index) => (
        <div key={tab.label} className={styles.tabContent} hidden={activeTab !== index}>
          <div className={styles.tabMain}>
            <LinkTable
              title="Services"
              items={tab.services}
              columns={2}
              highlightFirst
              onNavigate={onNavigate}
            />
            <LinkTable
              title="Capabilities"
              items={tab.capabilities}
              columns={2}
              onNavigate={onNavigate}
            />
          </div>
          <div className={styles.tabSide}>
            <LinkTable title="Resources" items={tab.resources} onNavigate={onNavigate} />
            <LinkTable title="FAQ" items={[tab.faq]} onNavigate={onNavigate} />
          </div>
        </div>
      ))}
    </div>
  )
}

const GridPanel = ({
  section,
  isOpen,
  onNavigate,
}: {
  section: NavGridSection
  isOpen: boolean
  onNavigate: () => void
}) => {
  const [hasOpened, setHasOpened] = useState(false)
  useEffect(() => {
    if (isOpen) setHasOpened(true)
  }, [isOpen])

  const { spotlight } = section
  return (
    <div className={styles.gridPanel}>
      <div>
        <div className={styles.gridHead}>
          <p className={styles.heading}>{section.heading}</p>
          <p className={styles.muted}>{section.intro}</p>
          <PillButton href={section.href} onNavigate={onNavigate}>
            {section.cta}
          </PillButton>
        </div>
        <ul className={styles.grid}>
          {section.items.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={styles.dashLink} onClick={onNavigate}>
                {item.label}
                {item.badge && <NewBadge />}
              </Link>
              {item.tagline && <p className={styles.muted}>{item.tagline}</p>}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.spotlight}>
        <p className={styles.spotlightLabel}>Spotlight</p>
        <div className={styles.spotlightImage}>
          {hasOpened && (
            <Image src={spotlight.image} alt="" fill sizes="340px" className="object-cover" />
          )}
        </div>
        <p className={styles.spotlightTitle}>{spotlight.title}</p>
        <p className={styles.muted}>{spotlight.text}</p>
        <Link href={spotlight.href} className={styles.spotlightCta} onClick={onNavigate}>
          {spotlight.cta}
        </Link>
      </div>
    </div>
  )
}

const PanelContent = ({
  section,
  isOpen,
  onNavigate,
}: {
  section: NavSection
  isOpen: boolean
  onNavigate: () => void
}) =>
  section.layout === 'tabs' ? (
    <TabsPanel section={section} onNavigate={onNavigate} />
  ) : (
    <GridPanel section={section} isOpen={isOpen} onNavigate={onNavigate} />
  )

export const Navbar: React.FC = () => {
  const pathname = usePathname() ?? '/'
  const navWrapperRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobileSheetRef = useRef<HTMLElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const [isLightBg, setIsLightBg] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [mobileSection, setMobileSection] = useState<string | null>(null)

  const closeAll = useCallback(() => {
    clearTimeout(timer.current)
    setOpenId(null)
    setIsMobileOpen(false)
    setMobileSection(null)
  }, [])

  const schedule = (id: string | null) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpenId(id), id === null ? CLOSE_DELAY : OPEN_DELAY)
  }

  const openMobileSection = (id: string) => {
    setMobileSection(id)
    mobileSheetRef.current?.scrollTo({ top: 0 })
    menuButtonRef.current?.focus({ preventScroll: true })
  }

  useEffect(() => {
    const updateNavContrast = () => {
      const navEl = navWrapperRef.current
      if (!navEl) return
      const rect = navEl.getBoundingClientRect()
      const sampleX = Math.floor(window.innerWidth / 2)
      const sampleY = Math.max(0, Math.floor(rect.top + rect.height / 2))

      const stack = document.elementsFromPoint(sampleX, sampleY)
      for (const el of stack) {
        if (navEl.contains(el)) continue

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

  useEffect(() => closeAll(), [pathname, closeAll])
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!openId && !isMobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (isMobileOpen) menuButtonRef.current?.focus()
      else if (document.activeElement?.closest(`#nav-panel-${openId}`)) {
        document.getElementById(`nav-trigger-${openId}`)?.focus()
      }
      closeAll()
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!navWrapperRef.current?.contains(e.target as Node)) closeAll()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [openId, isMobileOpen, closeAll])

  useEffect(() => {
    if (!isMobileOpen) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const desktop = window.matchMedia('(min-width: 1280px)')
    desktop.addEventListener('change', closeAll)
    return () => {
      document.body.style.overflow = overflow
      desktop.removeEventListener('change', closeAll)
    }
  }, [isMobileOpen, closeAll])

  return (
    <div
      ref={navWrapperRef}
      className={`navw ${isLightBg ? 'navw-light' : ''}`}
      onBlur={(e) => {
        if (openId && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
          setOpenId(null)
        }
      }}
    >
      <div
        className={styles.backdrop}
        data-open={openId !== null}
        aria-hidden="true"
        onClick={closeAll}
      />
      <header className={`nav wrap ${styles.bar}`} aria-label="Main">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/"
            aria-label="Contagion Home"
            className="shrink-0 flex items-center"
            onClick={closeAll}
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

        <div className="flex min-w-0 items-center gap-5 lg:gap-7 ml-auto">
          <nav aria-label="Main" className="hidden xl:block" onMouseLeave={() => schedule(null)}>
            <ul className="flex items-center gap-1 lg:gap-2 text-[14.5px] font-normal">
              {NAV_SECTIONS.map((section) => {
                const isOpen = openId === section.id
                const isActive = isSectionActive(pathname, section)
                return (
                  <li key={section.id} onMouseEnter={() => schedule(section.id)}>
                    <button
                      type="button"
                      id={`nav-trigger-${section.id}`}
                      className={`${styles.trigger} ${
                        isOpen
                          ? 'text-[#0b0b0b]'
                          : isLightBg
                            ? isActive
                              ? 'text-black font-medium'
                              : 'text-black hover:text-black/70'
                            : isActive
                              ? 'text-white font-medium'
                              : 'text-white hover:text-white/80'
                      }`}
                      data-active={isActive}
                      aria-expanded={isOpen}
                      aria-controls={`nav-panel-${section.id}`}
                      onClick={(e) => {
                        clearTimeout(timer.current)
                        setOpenId(isOpen && e.detail === 0 ? null : section.id)
                      }}
                    >
                      {section.label}
                      <Chevron className={styles.chevron} />
                    </button>

                    <div id={`nav-panel-${section.id}`} className={styles.panel} data-open={isOpen}>
                      <div className={`wrap ${styles.panelInner}`}>
                        <div className={styles.card}>
                          <PanelContent section={section} isOpen={isOpen} onNavigate={closeAll} />
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          </nav>

          <PrimaryButton
            href={START_PROJECT.href}
            size="sm"
            surface="nav"
            className="shrink-0"
            ariaLabel={START_PROJECT.label}
          >
            {START_PROJECT.label}
          </PrimaryButton>

          <button
            ref={menuButtonRef}
            type="button"
            className={`relative z-50 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors xl:hidden ${
              isLightBg
                ? 'border-black/20 bg-black/5 text-black hover:bg-black/10'
                : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
            }`}
            aria-label={mobileSection ? 'Back to menu' : isMobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileOpen}
            aria-controls="nav-mobile"
            onClick={() => {
              if (mobileSection) setMobileSection(null)
              else if (isMobileOpen) closeAll()
              else setIsMobileOpen(true)
            }}
          >
            <MenuIcon state={mobileSection ? 'back' : isMobileOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      <nav
        ref={mobileSheetRef}
        id="nav-mobile"
        aria-label="Main"
        className={`xl:hidden ${styles.mobile}`}
        data-open={isMobileOpen}
      >
        <div className="wrap" hidden={mobileSection !== null}>
          <ul className={styles.mobileList}>
            {NAV_SECTIONS.map((section) => (
              <li key={section.id}>
                <button
                  type="button"
                  className={styles.mobileTrigger}
                  data-active={isSectionActive(pathname, section)}
                  onClick={() => openMobileSection(section.id)}
                >
                  {section.label}
                  <Chevron />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 sm:hidden">
            <PrimaryButton
              href={START_PROJECT.href}
              size="sm"
              surface="nav"
              ariaLabel={START_PROJECT.label}
            >
              {START_PROJECT.label}
            </PrimaryButton>
          </div>
        </div>

        {NAV_SECTIONS.map((section) => (
          <div
            key={section.id}
            id={`nav-mobile-${section.id}`}
            className="wrap"
            hidden={mobileSection !== section.id}
          >
            <PanelContent
              section={section}
              isOpen={mobileSection === section.id}
              onNavigate={closeAll}
            />
          </div>
        ))}
      </nav>
    </div>
  )
}

export default Navbar
