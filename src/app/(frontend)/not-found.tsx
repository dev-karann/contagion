import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { seoRedirects } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import {
  Compass,
  Sparkles,
  CalendarDays,
  FileCheck,
  CreditCard,
  ArrowRight,
} from 'lucide-react'
import Button from '@/components/ui/Button'

export const metadata: Metadata = {
  title: '404 — Page Not Found | Contagion',
  description: 'The requested page could not be found.',
  robots: {
    index: false,
    follow: true,
  },
}

export function NotFoundContent() {
  return (
    <section className="min-h-[75vh] py-12 md:py-20 flex flex-col justify-center items-center px-4 sm:px-6 relative overflow-hidden">
      <div className="max-w-2xl w-full mx-auto relative z-10 text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[var(--line-2)] shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b] animate-pulse" />
          <span className="text-[11px] font-mono tracking-wider uppercase text-[var(--ink)] font-semibold">
            Status 404 &bull; Page Not Found
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[var(--ink)] tracking-tight">
            Page not found.
          </h1>
          <p className="text-sm sm:text-base text-[var(--fg-2)] max-w-xl mx-auto leading-relaxed">
            The page you requested may have been moved, renamed, or does not exist.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button variant="primary" size="md" href="/">
            Return Home
          </Button>
          <Button variant="ghost" size="md" href="/blog">
            Explore Blog
          </Button>
        </div>
      </div>
    </section>
  )
}

export default async function NotFoundPage() {
  const headerList = await headers()
  const pathname = headerList.get('x-current-path') || ''

  if (pathname && pathname !== '/' && !pathname.startsWith('/api') && !pathname.startsWith('/admin')) {
    try {
      const activeRules = await db
        .select()
        .from(seoRedirects)
        .where(eq(seoRedirects.isActive, true))
        .catch(() => [])

      for (const rule of activeRules) {
        const src = rule.sourceUrl?.trim()
        const dest = rule.destinationUrl?.trim()
        if (!src || !dest) continue

        let isMatch = false

        if (rule.matchType === 'prefix') {
          const prefix = src.replace(/\/\*$/, '').replace(/\/$/, '')
          const testPath = rule.ignoreCase ? pathname.toLowerCase() : pathname
          const testPrefix = rule.ignoreCase ? prefix.toLowerCase() : prefix

          if (testPath === testPrefix || testPath.startsWith(`${testPrefix}/`)) {
            isMatch = true
          }
        } else if (rule.matchType === 'regex') {
          try {
            const regex = new RegExp(src, rule.ignoreCase ? 'i' : '')
            if (regex.test(pathname)) isMatch = true
          } catch {
            // Invalid regex, skip
          }
        } else {
          // Exact match
          const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '')
          const cleanSrc = src === '/' ? '/' : src.replace(/\/+$/, '')

          if (rule.ignoreCase) {
            isMatch = cleanPath.toLowerCase() === cleanSrc.toLowerCase()
          } else {
            isMatch = cleanPath === cleanSrc
          }
        }

        if (isMatch && dest !== pathname) {
          // Record hit asynchronously
          db.update(seoRedirects)
            .set({
              hitCount: sql`${seoRedirects.hitCount} + 1`,
              lastAccessedAt: new Date(),
            })
            .where(eq(seoRedirects.id, rule.id))
            .catch(() => {})

          redirect(dest)
        }
      }
    } catch (err) {
      if (err && typeof err === 'object' && 'digest' in err) {
        throw err
      }
    }
  }

  return <NotFoundContent />
}
