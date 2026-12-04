'use client'

import { useEffect, useRef } from 'react'
import {
  heartbeatBlogLockAction,
  checkOrAcquireBlogLockAction,
} from '@/app/(admin)/_actions/blogLockActions'

export interface UseBlogLockHeartbeatProps {
  postId?: number
  currentUserId?: number | null
}

export function useBlogLockHeartbeat({ postId, currentUserId }: UseBlogLockHeartbeatProps) {
  const lastActivityRef = useRef<number>(Date.now())
  const hasAcquiredOnMountRef = useRef<boolean>(false)

  useEffect(() => {
    if (!postId) return

    // 1. Immediately claim / renew lease on client mount
    if (!hasAcquiredOnMountRef.current) {
      hasAcquiredOnMountRef.current = true
      checkOrAcquireBlogLockAction(postId, { acquireIfAvailable: true }).catch((err) => {
        console.warn('Initial blog lock check failed:', err)
      })
    }

    // 2. Track user interaction to detect if tab is actively used vs abandoned
    const handleUserActivity = () => {
      lastActivityRef.current = Date.now()
    }

    window.addEventListener('mousemove', handleUserActivity, { passive: true })
    window.addEventListener('keydown', handleUserActivity, { passive: true })
    window.addEventListener('click', handleUserActivity, { passive: true })

    // 3. Heartbeat every 15 seconds while tab is active to refresh 60s lease
    const interval = setInterval(async () => {
      const isIdle = Date.now() - lastActivityRef.current > 15 * 60 * 1000 // 15 mins idle
      if (!isIdle) {
        try {
          await heartbeatBlogLockAction(postId)
        } catch (err) {
          console.warn('Blog lock heartbeat failed:', err)
        }
      }
    }, 15 * 1000)

    // 4. Release lock on tab close or navigation using beacon / keepalive fetch
    const handleUnloadRelease = () => {
      try {
        const payload = JSON.stringify({ postId, userId: currentUserId })
        if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
          const blob = new Blob([payload], { type: 'application/json' })
          navigator.sendBeacon('/api/admin/blog-lock', blob)
        }
      } catch (err) {
        console.warn('Error sending lock release beacon:', err)
      }
    }

    window.addEventListener('beforeunload', handleUnloadRelease)
    window.addEventListener('pagehide', handleUnloadRelease)

    return () => {
      clearInterval(interval)
      window.removeEventListener('mousemove', handleUserActivity)
      window.removeEventListener('keydown', handleUserActivity)
      window.removeEventListener('click', handleUserActivity)
      window.removeEventListener('beforeunload', handleUnloadRelease)
      window.removeEventListener('pagehide', handleUnloadRelease)
      // Note: Do NOT call handleUnloadRelease() here.
      // Component unmount in React lifecycle (StrictMode, re-renders) must not wipe the database lock.
      // Tab close and page exits are cleanly handled by beforeunload and pagehide.
    }
  }, [postId, currentUserId])
}
