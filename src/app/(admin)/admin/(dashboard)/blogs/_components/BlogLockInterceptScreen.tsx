'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Lock,
  RefreshCw,
  ArrowLeft,
  AlertTriangle,
  User,
  Clock,
  Zap,
  CheckCircle2,
} from 'lucide-react'
import {
  type BlogLockData,
  checkOrAcquireBlogLockAction,
  forceTakeOverBlogLockAction,
} from '@/app/(admin)/_actions/blogLockActions'

export interface BlogLockInterceptScreenProps {
  postIdentifier: string | number
  postTitle?: string
  lockedBy: BlogLockData
}

export const BlogLockInterceptScreen: React.FC<BlogLockInterceptScreenProps> = ({
  postIdentifier,
  postTitle = 'Article',
  lockedBy: initialLockedBy,
}) => {
  const router = useRouter()
  const [lockedBy, setLockedBy] = useState<BlogLockData>(initialLockedBy)
  const [countdown, setCountdown] = useState<number>(initialLockedBy.secondsRemaining || 60)
  const [isChecking, setIsChecking] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [isTakeOverConfirmOpen, setIsTakeOverConfirmOpen] = useState(false)
  const [isTakingOver, setIsTakingOver] = useState(false)

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          // Automatically re-check when countdown reaches 0
          handleCheckAgain(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [countdown])

  const handleCheckAgain = async (isAuto = false) => {
    setIsChecking(true)
    setStatusMessage(null)

    try {
      const res = await checkOrAcquireBlogLockAction(postIdentifier, { acquireIfAvailable: true })

      if (res.success && !res.isLocked && res.isCurrentEditor) {
        setStatusMessage('Lock released! Access granted. Opening editor...')
        setTimeout(() => {
          window.location.reload()
        }, 300)
        return
      }

      if (res.lockedBy) {
        setLockedBy(res.lockedBy)
        setCountdown(res.lockedBy.secondsRemaining)
        if (!isAuto) {
          setStatusMessage(
            `Article is still being edited by ${res.lockedBy.name}. Please wait or ask them to close the tab.`
          )
        }
      } else {
        if (!isAuto) {
          setStatusMessage('Article is currently unavailable. Please try again in a few moments.')
        }
      }
    } catch (err: any) {
      setStatusMessage('Unable to check lock status. Please check your network connection.')
    } finally {
      setIsChecking(false)
    }
  }

  const handleTakeOver = async () => {
    setIsTakingOver(true)
    try {
      const res = await forceTakeOverBlogLockAction(postIdentifier)
      if (res.success && !res.isLocked) {
        window.location.reload()
      } else {
        setStatusMessage(res.error || 'Failed to take over editing lock.')
      }
    } catch (err: any) {
      setStatusMessage(err.message || 'Takeover failed.')
    } finally {
      setIsTakingOver(false)
      setIsTakeOverConfirmOpen(false)
    }
  }

  const avatarInitial = lockedBy.name ? lockedBy.name.charAt(0).toUpperCase() : 'U'

  return (
    <div className="min-h-screen bg-[var(--bg)] flex flex-col justify-between p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="w-full max-w-3xl mx-auto flex items-center justify-between py-3">
        <Link
          href="/admin/blogs"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-ink transition-colors shadow-3xs"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-fg-3" />
          <span>Back to Articles</span>
        </Link>
        <span className="font-mono text-2xs uppercase tracking-wider text-fg-3">
          Editorial Concurrency Guard
        </span>
      </div>

      {/* Main Lock Interception Card */}
      <div className="w-full max-w-xl mx-auto my-auto">
        <div className="rounded-2xl border border-[var(--line-2)] bg-white p-6 sm:p-8 shadow-xl space-y-6 text-center">
          {/* Animated Lock Icon */}
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 shadow-xs relative">
            <Lock className="w-7 h-7" />
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-500" />
            </span>
          </div>

          {/* Heading & Target Article */}
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-ink tracking-tight">
              Article Currently Being Edited
            </h2>
            <p className="text-xs text-fg-2 max-w-md mx-auto line-clamp-1 font-medium bg-slate-50 px-3 py-1 rounded-lg border border-[var(--line-2)]/60">
              &ldquo;{postTitle}&rdquo;
            </p>
          </div>

          {/* Active Editor Details Card */}
          <div className="rounded-xl border border-[var(--line-2)] bg-slate-50/80 p-4 text-left space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-mono font-bold uppercase tracking-wider text-fg-3">
                Active Editor
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-200">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Live Session Active
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 text-white font-bold grid place-items-center text-sm shadow-xs shrink-0">
                {avatarInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-ink truncate">{lockedBy.name}</p>
                {lockedBy.email && (
                  <p className="text-2xs text-fg-3 font-mono truncate">{lockedBy.email}</p>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--line-2)]/60 text-2xs text-fg-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-fg-3" />
                <span>Lock auto-expires in:</span>
              </div>
              <span className="font-mono font-bold text-ink bg-white px-2 py-0.5 rounded border border-[var(--line-2)]">
                {countdown}s
              </span>
            </div>
          </div>

          {/* User Guidance Note */}
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-2xs text-blue-900 text-left leading-relaxed space-y-1">
            <p className="font-semibold text-blue-950 flex items-center gap-1.5">
              <span>What should I do?</span>
            </p>
            <p>
              Please ask <strong>{lockedBy.name}</strong> to save and close the article tab. Once they close it, click <strong>&quot;Check Again&quot;</strong> to claim edit access.
            </p>
            <p className="text-fg-3 text-[11px] pt-0.5">
              💡 <em>Crash / Outage Protection:</em> If the user&apos;s computer lost power or crashed without closing the tab, the lock will automatically release when the countdown reaches zero.
            </p>
          </div>

          {/* Feedback Toast if any */}
          {statusMessage && (
            <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-2xs font-semibold animate-in fade-in duration-150">
              {statusMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => handleCheckAgain(false)}
              disabled={isChecking}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-yellow hover:opacity-90 border border-yellow text-xs font-bold text-ink transition-opacity shadow-3xs cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'Checking Access...' : 'Check Again'}</span>
            </button>

            <Link
              href="/admin/blogs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-fg-2 transition-colors cursor-pointer"
            >
              <span>Back to Articles</span>
            </Link>
          </div>

          {/* Emergency Take Over Trigger */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setIsTakeOverConfirmOpen(true)}
              className="text-2xs text-fg-3 hover:text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer font-mono"
            >
              <Zap className="w-3 h-3 text-amber-500" />
              <span>Override &amp; Force Take Over (Emergency)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Force Take Over */}
      {isTakeOverConfirmOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-100 text-rose-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-ink">Force Take Over Editing?</h4>
                <p className="text-xs text-fg-3 mt-0.5">
                  Breaking the lock while <strong>{lockedBy.name}</strong> is typing will prevent them from saving any further edits in their tab.
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-2xs text-amber-900 leading-relaxed">
              Only use this if you have verified that {lockedBy.name} has left their computer or is unable to close their tab.
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--line-2)]">
              <button
                type="button"
                onClick={() => setIsTakeOverConfirmOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleTakeOver}
                disabled={isTakingOver}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
              >
                {isTakingOver ? 'Taking Over...' : 'Confirm Take Over'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="text-center text-2xs text-[var(--dim)] py-2 font-mono">
        Studio Incubator &middot; Single-Editor Concurrency Protection
      </div>
    </div>
  )
}
