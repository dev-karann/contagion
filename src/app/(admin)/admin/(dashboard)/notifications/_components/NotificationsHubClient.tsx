'use client'

import React, { useState, useMemo, useTransition } from 'react'
import Link from 'next/link'
import {
  Bell,
  CheckCheck,
  Check,
  Search,
  Filter,
  ExternalLink,
  Trash2,
  Users,
  CalendarDays,
  Inbox,
  Sparkles,
  RefreshCw,
  ShieldAlert,
  ArrowRight,
  Radio,
} from 'lucide-react'
import {
  AdminNotificationItem,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
  deleteNotificationAction,
} from '@/app/(admin)/admin/_actions/notificationActions'

interface NotificationsHubClientProps {
  initialNotifications: AdminNotificationItem[]
  initialUnreadCount: number
}

type ChannelCategory = 'all' | 'admissions' | 'sessions' | 'forms' | 'system'

function formatTimestamp(dateInput: Date | string) {
  const d = new Date(dateInput)
  if (isNaN(d.getTime())) return ''
  const now = new Date()
  const diffSec = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (diffSec < 60) return 'Just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getChannelInfo(type: string) {
  switch (type) {
    case 'student_application':
    case 'gate_progression':
      return {
        category: 'admissions' as const,
        label: 'Admissions & Gates',
        badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        dotColor: 'bg-indigo-500',
        icon: Users,
      }
    case 'session_booking':
      return {
        category: 'sessions' as const,
        label: 'Saturday Session',
        badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
        dotColor: 'bg-amber-500',
        icon: CalendarDays,
      }
    case 'lead_submission':
    case 'employer_inquiry':
      return {
        category: 'forms' as const,
        label: type === 'employer_inquiry' ? 'Employer Partner' : 'Inbound Form',
        badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
        dotColor: 'bg-blue-500',
        icon: Inbox,
      }
    default:
      return {
        category: 'system' as const,
        label: 'System & Relay',
        badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
        dotColor: 'bg-purple-500',
        icon: Sparkles,
      }
  }
}

export function NotificationsHubClient({
  initialNotifications,
  initialUnreadCount,
}: NotificationsHubClientProps) {
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>(initialNotifications)
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount)
  const [selectedCategory, setSelectedCategory] = useState<ChannelCategory>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isPending, startTransition] = useTransition()

  // Dynamic filter
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const channel = getChannelInfo(item.type)

      // Category filter
      if (selectedCategory !== 'all' && channel.category !== selectedCategory) {
        return false
      }

      // Read status filter
      if (statusFilter === 'unread' && item.isRead) {
        return false
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const matchesTitle = item.title.toLowerCase().includes(q)
        const matchesMessage = item.message.toLowerCase().includes(q)
        if (!matchesTitle && !matchesMessage) return false
      }

      return true
    })
  }, [notifications, selectedCategory, statusFilter, searchQuery])

  // Category counts
  const counts = useMemo(() => {
    return {
      all: notifications.length,
      admissions: notifications.filter((n) => ['student_application', 'gate_progression'].includes(n.type)).length,
      sessions: notifications.filter((n) => n.type === 'session_booking').length,
      forms: notifications.filter((n) => ['lead_submission', 'employer_inquiry'].includes(n.type)).length,
      system: notifications.filter((n) => !['student_application', 'gate_progression', 'session_booking', 'lead_submission', 'employer_inquiry'].includes(n.type)).length,
    }
  }, [notifications])

  const handleMarkAsRead = (id: number) => {
    startTransition(async () => {
      await markNotificationAsReadAction(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      )
      setUnreadCount((prev) => Math.max(0, prev - 1))
    })
  }

  const handleMarkAllRead = () => {
    startTransition(async () => {
      await markAllNotificationsAsReadAction()
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
      setUnreadCount(0)
    })
  }

  const handleDelete = (id: number) => {
    startTransition(async () => {
      const target = notifications.find((n) => n.id === id)
      await deleteNotificationAction(id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      if (target && !target.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1))
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* 1. TOP HEADER & INTRO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
              Notifications Center
            </h1>
            {unreadCount > 0 ? (
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[var(--yellow)] border border-[#132855] text-[#132855]">
                {unreadCount} Unread
              </span>
            ) : (
              <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-slate-100 text-[var(--dim)] border border-[var(--line-2)]">
                All Caught Up
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] mt-1 max-w-2xl">
            Central event hub tracking live operations across Studio Incubator: candidate admissions gates, Saturday session registrations, website leads, and automated system relays.
          </p>
        </div>

        {/* Global Quick Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-[var(--canvas-subtle)] text-xs font-semibold text-[var(--ink)] transition-colors shadow-2xs cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. PLATFORM METRIC STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-1">
          <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
            Total Event Log
          </span>
          <div className="text-xl font-bold text-[var(--ink)]">
            {notifications.length}
          </div>
          <span className="text-[11px] text-[var(--fg-3)]">
            System-wide telemetry events
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-1">
          <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
            Admissions & Gates
          </span>
          <div className="text-xl font-bold text-indigo-700">
            {counts.admissions}
          </div>
          <span className="text-[11px] text-[var(--fg-3)]">
            Candidate stage advancements
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-1">
          <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
            Saturday Sessions
          </span>
          <div className="text-xl font-bold text-amber-700">
            {counts.sessions}
          </div>
          <span className="text-[11px] text-[var(--fg-3)]">
            Campus studio tour bookings
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-1">
          <span className="text-[10.5px] font-mono uppercase tracking-wider text-[var(--dim)] block">
            Forms & Inbound Leads
          </span>
          <div className="text-xl font-bold text-blue-700">
            {counts.forms}
          </div>
          <span className="text-[11px] text-[var(--fg-3)]">
            Contact & corporate inquiries
          </span>
        </div>
      </div>

      {/* 3. FILTER & SEARCH CONTROL BAR */}
      <div className="p-3 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Channel Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'all'
                  ? 'bg-[var(--ink)] text-white shadow-xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              <Bell className="w-3.5 h-3.5" />
              <span>All Events</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                selectedCategory === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--dim)]'
              }`}>
                {counts.all}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('admissions')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'admissions'
                  ? 'bg-indigo-700 text-white shadow-xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Admissions</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                selectedCategory === 'admissions' ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--dim)]'
              }`}>
                {counts.admissions}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('sessions')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'sessions'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Saturday Sessions</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                selectedCategory === 'sessions' ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--dim)]'
              }`}>
                {counts.sessions}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('forms')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'forms'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              <Inbox className="w-3.5 h-3.5" />
              <span>Forms & Leads</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                selectedCategory === 'forms' ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--dim)]'
              }`}>
                {counts.forms}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('system')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === 'system'
                  ? 'bg-purple-700 text-white shadow-xs'
                  : 'text-[var(--fg-2)] hover:bg-[var(--canvas-subtle)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>System & Relay</span>
              <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                selectedCategory === 'system' ? 'bg-white/20 text-white' : 'bg-slate-100 text-[var(--dim)]'
              }`}>
                {counts.system}
              </span>
            </button>
          </div>

          {/* Right Filter & Search */}
          <div className="flex items-center gap-2">
            {/* Read status filter */}
            <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-[var(--line-2)] text-xs font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  statusFilter === 'all'
                    ? 'bg-white text-[var(--ink)] shadow-2xs'
                    : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('unread')}
                className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                  statusFilter === 'unread'
                    ? 'bg-white text-[var(--ink)] shadow-2xs'
                    : 'text-[var(--fg-2)] hover:text-[var(--ink)]'
                }`}
              >
                <span>Unread</span>
                {unreadCount > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                )}
              </button>
            </div>

            {/* Keyword search input */}
            <div className="relative min-w-[200px] flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dim)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter notifications..."
                className="w-full h-8 pl-8 pr-3 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] placeholder:text-[var(--dim)] bg-white focus:border-[var(--yellow)] outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. NOTIFICATIONS FEED LIST */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-[var(--dim)] flex items-center justify-center mx-auto">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[var(--ink)]">
              No notifications found
            </h3>
            <p className="text-xs text-[var(--fg-2)] max-w-sm mx-auto">
              {searchQuery || selectedCategory !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your search query or channel filters.'
                : 'There are currently no notifications in the central event hub.'}
            </p>
            {(searchQuery || selectedCategory !== 'all' || statusFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all')
                  setStatusFilter('all')
                  setSearchQuery('')
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-[var(--ink)] hover:bg-[var(--canvas-subtle)] transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          filteredNotifications.map((item) => {
            const channel = getChannelInfo(item.type)
            const ChannelIcon = channel.icon

            return (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                  !item.isRead
                    ? 'bg-amber-50/20 border-amber-200/80 shadow-2xs'
                    : 'bg-white border-[var(--line-2)] shadow-2xs hover:border-slate-300'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Channel icon badge */}
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${channel.badgeColor}`}
                  >
                    <ChannelIcon className="w-4 h-4" />
                  </div>

                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Channel Pill */}
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-md border font-semibold flex items-center gap-1 ${channel.badgeColor}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${channel.dotColor}`} />
                        <span>{channel.label}</span>
                      </span>

                      {/* Unread Pill */}
                      {!item.isRead && (
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--yellow)] text-[#132855] border border-[#132855]/30">
                          NEW
                        </span>
                      )}

                      <span className="text-[11px] font-mono text-[var(--dim)]">
                        {formatTimestamp(item.createdAt)}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-sm text-[var(--ink)] leading-snug pt-0.5">
                      {item.title}
                    </h3>

                    {/* Descriptive Message */}
                    <p className="text-xs text-[var(--fg-2)] leading-relaxed max-w-3xl">
                      {item.message}
                    </p>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--line-2)] w-full sm:w-auto justify-end">
                  {/* Open Destination Console */}
                  {item.link && (
                    <Link
                      href={item.link}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-[var(--canvas-subtle)] text-xs font-semibold text-[var(--ink)] transition-colors shadow-2xs"
                    >
                      <span>Open Dossier</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--fg-2)]" />
                    </Link>
                  )}

                  {/* Mark Read Toggle */}
                  {!item.isRead ? (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item.id)}
                      className="p-1.5 rounded-lg border border-[var(--line-2)] hover:bg-[var(--canvas-subtle)] text-[var(--fg-2)] hover:text-emerald-700 transition-colors cursor-pointer"
                      title="Mark as read"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  ) : (
                    <span
                      className="p-1.5 text-slate-300"
                      title="Read"
                    >
                      <CheckCheck className="w-4 h-4" />
                    </span>
                  )}

                  {/* Delete Notification */}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 text-[var(--dim)] hover:text-red-700 transition-colors cursor-pointer"
                    title="Delete notification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* 5. FOOTER CONTEXT NOTICE */}
      <div className="p-4 rounded-2xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] flex items-start gap-3">
        <Radio className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
        <div className="text-xs text-[var(--fg-2)] leading-relaxed">
          <span className="font-bold text-[var(--ink)] block mb-0.5">
            About the Studio Incubator Notifications Architecture
          </span>
          Notifications are emitted platform-wide across student admissions, gate progressions, Saturday sessions, and inbound form inquiries. Form-level outbound webhooks (under Forms &amp; Submissions) are strictly optional and disabled by default, allowing external systems like Slack and n8n to be attached per form endpoint without interfering with internal platform events.
        </div>
      </div>
    </div>
  )
}
