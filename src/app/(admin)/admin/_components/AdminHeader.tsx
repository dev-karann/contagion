'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ExternalLink,
  Search,
  ChevronRight,
  Command,
} from 'lucide-react'
import { AdminNotificationBell } from './AdminNotificationBell'
import { AdminGlobalSearchModal } from './AdminGlobalSearchModal'

const routeNameMap: Record<string, string> = {
  admin: 'Dashboard',
  students: 'Admissions Pipeline',
  cohorts: 'Cohorts & Pricing',
  'readiness-sessions': 'Saturday Sessions',
  media: 'Media Library',
  inbox: 'Inbox & Outreach',
  leads: 'Website Forms',
  'email-templates': 'Journey & Automations',
  'variables': 'Global Variables',
  documents: 'Downloadable Documents',
  'journey-steps': 'Journey Stage Copy',
  notifications: 'Notifications',
  users: 'Team & Admins',
  cookies: 'Cookie & Privacy',
  settings: 'Settings',
  // Forms & Submissions Subroutes
  contact: 'Website Contact Form',
  employer_inquiry: 'Employer Partnership',
  session_booking: 'Saturday Session Booking',
  programme_application: 'AI Programme Application',
  self_check: '5-Minute Self-Check',
  new: 'Create New Form',
}

export default function AdminHeader() {
  const pathname = usePathname()
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  // Global keyboard shortcut: Cmd+K or Ctrl+K opens Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const segments = pathname
    .split('/')
    .filter(Boolean)
    .filter((s) => s !== '(admin)')

  const getBreadcrumbLabel = (seg: string, idx: number) => {
    if (idx === 0 && seg === 'admin') return 'Console'
    if (idx > 0 && segments[idx - 1] === 'students') {
      return 'Candidate Dossier'
    }
    return routeNameMap[seg] || seg.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  }

  return (
    <header className="h-14 border-b border-[var(--line-2)] bg-white/90 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
      {/* Left: Breadcrumbs in Clean Manrope Sans */}
      <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-xs font-sans">
        <Link
          href="/admin"
          className="text-[var(--fg-3)] hover:text-[var(--ink)] transition-colors flex items-center gap-1.5"
        >
          <span className="text-[var(--fg-2)]">Studio</span>
        </Link>

        {segments.map((segment, index) => {
          const isLast = index === segments.length - 1
          const href = `/${segments.slice(0, index + 1).join('/')}`
          const label = getBreadcrumbLabel(segment, index)

          return (
            <React.Fragment key={href}>
              <ChevronRight className="w-3.5 h-3.5 text-[var(--dim)]/60" />
              {isLast ? (
                <span className="text-[var(--ink)] font-semibold truncate max-w-[200px] sm:max-w-xs">
                  {label}
                </span>
              ) : (
                <Link
                  href={href}
                  className="text-[var(--fg-2)] hover:text-[var(--ink)] transition-colors truncate max-w-[150px]"
                >
                  {label}
                </Link>
              )}
            </React.Fragment>
          )
        })}
      </nav>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        {/* Quick Search Shortcut Trigger (Desktop) */}
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)] hover:bg-white hover:border-[var(--line)] text-[var(--fg-3)] text-xs font-sans transition-colors cursor-pointer"
          title="Search across all admin (⌘K or Ctrl+K)"
          aria-label="Search across all admin"
        >
          <Search className="w-3.5 h-3.5 text-[var(--dim)]" />
          <span className="text-[var(--dim)]">Search...</span>
          <span className="inline-flex items-center gap-0.5 text-[10px] font-sans px-1.5 py-0.5 rounded bg-white border border-[var(--line-2)] text-[var(--fg-3)] leading-none shadow-2xs">
            <Command className="w-2.5 h-2.5" /> K
          </span>
        </button>

        {/* Quick Search Trigger (Mobile/Tablet) */}
        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[var(--line-2)] bg-[var(--canvas-subtle)] hover:bg-white text-[var(--dim)] hover:text-[var(--ink)] transition-colors cursor-pointer"
          title="Search across all admin"
          aria-label="Search across all admin"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Live Site Link */}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-medium text-[var(--ink)] hover:bg-[var(--canvas-subtle)] border border-[var(--line-2)] transition-colors"
          title="Open Public Website in new tab"
        >
          <span>Live Site</span>
          <ExternalLink className="w-3.5 h-3.5 text-[var(--dim)]" />
        </a>

        {/* Real-Time Notification System Bell */}
        <AdminNotificationBell />
      </div>

      {/* Global Admin Command Palette Search Modal */}
      <AdminGlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </header>
  )
}
