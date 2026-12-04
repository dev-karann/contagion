'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  ExternalLink,
  Copy,
  Check,
  ShieldCheck,
  Bot,
  FileCode,
  Globe,
  Layers,
  BookOpen,
  Tag,
} from 'lucide-react'
import { PageMetadataData, SeoGlobalSettingsData } from '@/lib/seo/types'
import { SitemapsDirectoryTable } from './SitemapsDirectoryTable'

interface SitemapsRobotsSectionProps {
  pages: PageMetadataData[]
  globalSettings?: SeoGlobalSettingsData
  onRefresh?: () => void
}

export function SitemapsRobotsSection({ pages, onRefresh }: SitemapsRobotsSectionProps) {
  const xmlIncludedPages = pages.filter((p) => !p.routePath.startsWith('/blog') && p.sitemapIncluded && p.robotsIndex).length
  const xmlIncludedPosts = pages.filter((p) => p.routePath.startsWith('/blog') && p.sitemapIncluded && p.robotsIndex).length
  const htmlIncludedCount = pages.filter((p) => p.htmlSitemapIncluded && p.robotsIndex).length
  const noindexCount = pages.filter((p) => !p.robotsIndex).length

  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopy = async (shortPath: string, key: string) => {
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const fullUrl = `${origin}${shortPath}`
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(fullUrl)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = fullUrl
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopiedKey(key)
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 2000)
    } catch {
      // fallback
    }
  }

  const sitemapsConfig = [
    {
      id: 'index',
      name: 'Master Index',
      shortPath: '/sitemap.xml',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
      countLabel: '3 Sitemaps',
      icon: Layers,
    },
    {
      id: 'pages',
      name: 'Core Pages',
      shortPath: '/page-sitemap.xml',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      countLabel: `${xmlIncludedPages} URLs`,
      icon: FileCode,
    },
    {
      id: 'posts',
      name: 'Blog Posts',
      shortPath: '/post-sitemap.xml',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      countLabel: `${xmlIncludedPosts} Posts`,
      icon: BookOpen,
    },
    {
      id: 'categories',
      name: 'Categories',
      shortPath: '/category-sitemap.xml',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      countLabel: 'Topics',
      icon: Tag,
    },
    {
      id: 'html',
      name: 'HTML Sitemap',
      shortPath: '/sitemap',
      badgeColor: 'bg-teal-50 text-teal-700 border-teal-200',
      countLabel: `${htmlIncludedCount} Pages`,
      icon: Globe,
    },
  ]

  return (
    <div className="space-y-4 font-sans w-full">
      {/* Compact Multi-Sitemap Row (5 Cards in 1 Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {sitemapsConfig.map((item) => {
          const Icon = item.icon
          const isCopied = copiedKey === item.id

          return (
            <div
              key={item.id}
              className="bg-white p-3.5 rounded-2xl border border-[var(--line-2)] shadow-2xs hover:border-[var(--ink)]/30 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-ink group-hover:bg-[var(--yellow)] transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border ${item.badgeColor}`}
                  >
                    {item.countLabel}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-ink truncate">{item.name}</h4>
                  <p className="text-[11px] font-mono text-[var(--fg-3)] truncate mt-0.5" title={item.shortPath}>
                    {item.shortPath}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[var(--line-2)] flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleCopy(item.shortPath, item.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[11px] font-medium text-ink transition-colors cursor-pointer shadow-3xs"
                  title={`Copy ${item.shortPath}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-[var(--fg-2)]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <a
                  href={item.shortPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center p-1.5 rounded-lg bg-[var(--ink)] hover:bg-[#0c1b3b] text-[var(--yellow)] transition-colors cursor-pointer shadow-3xs"
                  title={`Open ${item.shortPath} in new tab`}
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Slim Audit Ribbon */}
      <div className="p-3 px-4 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs text-[var(--fg-2)] flex flex-wrap items-center justify-between gap-3 shadow-3xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 font-semibold text-ink">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{xmlIncludedPages + xmlIncludedPosts} URLs in XML</span>
          </div>
          <span className="text-[var(--dim)]">•</span>
          <span className="text-[11.5px]">
            <strong className="text-ink font-semibold">{noindexCount}</strong> sensitive routes protected (<code className="font-mono text-2xs bg-white px-1 py-0.5 rounded border border-[var(--line-2)]">noindex</code>)
          </span>
          <span className="text-[var(--dim)]">•</span>
          <span className="text-[10.5px] font-mono text-[var(--dim)] uppercase tracking-wider">
            Multi-Sitemap Index active
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-[var(--fg-3)]">
          <Bot className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span>AI crawler rules (/robots.txt &amp; /llms.txt)</span>
          <Link
            href="/admin/seo/aeo"
            className="inline-flex items-center gap-0.5 font-semibold text-[var(--blue-link)] hover:underline ml-1"
          >
            <span>Manage AEO</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>

      {/* Per-Page Sitemaps Configuration Table */}
      <SitemapsDirectoryTable pages={pages} onRefresh={onRefresh} />
    </div>
  )
}
