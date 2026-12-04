'use client'

import React, { useState, useEffect, useRef, useTransition } from 'react'
import Link from 'next/link'
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  Inbox,
  Calendar,
  Sparkles,
  X,
} from 'lucide-react'
import {
  AdminNotificationItem,
  getAdminNotificationsAction,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
} from '../_actions/notificationActions'

function formatNotificationTime(dateInput: Date | string) {
  const d = new Date(dateInput)
  if (isNaN(d.getTime())) return ''
  const now = new Date()
  const diffSec = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (diffSec < 60) return 'Just now'
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function AdminNotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isPending, startTransition] = useTransition()
  const menuRef = useRef<HTMLDivElement>(null)

  // Fetch notifications on mount
  useEffect(() => {
    let active = true
    getAdminNotificationsAction().then((res) => {
      if (active) {
        setNotifications(res.notifications)
        setUnreadCount(res.unreadCount)
      }
    })
    return () => {
      active = false
    }
  }, [])

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('touchstart', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('touchstart', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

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

  return (
    <div className="relative font-sans flex items-center" ref={menuRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[var(--line-2)] hover:bg-[var(--canvas-subtle)] text-[var(--ink)] transition-colors cursor-pointer"
        title="Admin Notifications"
        aria-label="Admin Notifications"
      >
        <Bell className="w-4 h-4 text-[var(--ink)]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-[var(--yellow)] border border-[#132855] text-[9.5px] font-mono font-bold text-[#132855] shadow-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Popover Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="p-3.5 border-b border-[var(--line-2)] bg-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-[var(--ink)]">
                Notifications System
              </span>
              {unreadCount > 0 ? (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                  {unreadCount} unread
                </span>
              ) : (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 text-[var(--dim)]">
                  All caught up
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={isPending}
                className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-[var(--line-2)]">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--dim)] space-y-1">
                <p className="font-semibold text-[var(--ink)]">No notifications</p>
                <p>New inbound leads and session alerts will appear here.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 transition-colors flex items-start gap-3 ${
                    item.isRead ? 'bg-white opacity-80' : 'bg-blue-50/40 hover:bg-blue-50/70'
                  }`}
                >
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      item.type === 'session_booking'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {item.type === 'session_booking' ? (
                      <Calendar className="w-3.5 h-3.5" />
                    ) : (
                      <Inbox className="w-3.5 h-3.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      {item.link ? (
                        <Link
                          href={item.link}
                          onClick={() => {
                            if (!item.isRead) handleMarkAsRead(item.id)
                            setIsOpen(false)
                          }}
                          className="font-bold text-xs text-[var(--ink)] hover:text-blue-700 truncate block cursor-pointer"
                        >
                          {item.title}
                        </Link>
                      ) : (
                        <span className="font-bold text-xs text-[var(--ink)] truncate block">
                          {item.title}
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-[var(--dim)] shrink-0">
                        {formatNotificationTime(item.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--fg-2)] line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>

                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(item.id)}
                        className="text-[10.5px] font-semibold text-blue-700 hover:underline pt-0.5 inline-block cursor-pointer"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-2.5 bg-slate-50 border-t border-[var(--line-2)] text-center">
            <Link
              href="/admin/notifications"
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-[var(--ink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>View All in Notifications Center</span>
              <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
