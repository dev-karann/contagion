'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Globe,
  Sparkles,
  Bot,
  Layers,
  Code,
  FileCode,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  ExternalLink,
  Edit3,
  SlidersHorizontal,
  Search,
  Check,
  ShieldCheck,
} from 'lucide-react'
import { SeoOverviewPayload, PageMetadataData } from '@/lib/seo/types'
import { EditPageSeoDrawer } from './EditPageSeoDrawer'

interface SeoDashboardOverviewProps {
  overview: SeoOverviewPayload
}

export function SeoDashboardOverview({ overview }: SeoDashboardOverviewProps) {
  const router = useRouter()
  const { stats, pages, schemas, scripts, globalSettings } = overview
  const [selectedPageForEdit, setSelectedPageForEdit] = useState<PageMetadataData | null>(null)

  // Compute distribution
  const highHealthPages = pages.filter((p) => (p.healthScore ?? 0) >= 80)
  const mediumHealthPages = pages.filter(
    (p) => (p.healthScore ?? 0) >= 50 && (p.healthScore ?? 0) < 80
  )
  const lowHealthPages = pages.filter((p) => (p.healthScore ?? 0) < 50)

  // Pages needing attention (lowest score and errors prioritized)
  const pagesNeedingAttention = [...pages]
    .filter((p) => (p.healthScore ?? 0) < 80 || (p.auditIssues && p.auditIssues.length > 0))
    .sort((a, b) => {
      const aErrors = a.auditIssues?.filter((i) => i.type === 'error').length ?? 0
      const bErrors = b.auditIssues?.filter((i) => i.type === 'error').length ?? 0
      if (bErrors !== aErrors) return bErrors - aErrors
      return (a.healthScore ?? 0) - (b.healthScore ?? 0)
    })
    .slice(0, 5)

  // AI Crawlers list
  const crawlerList = [
    { name: 'GPTBot (OpenAI / ChatGPT)', key: 'GPTBot' },
    { name: 'ClaudeBot (Anthropic Claude)', key: 'ClaudeBot' },
    { name: 'PerplexityBot (Perplexity AI)', key: 'PerplexityBot' },
    { name: 'Google-Extended (Gemini / Vertex)', key: 'Google-Extended' },
    { name: 'CCBot (Common Crawl)', key: 'CCBot' },
  ]

  const modules = [
    {
      id: 'pages',
      title: 'Pages & Health Audit',
      description:
        'Audit, edit, and configure per-page SEO titles, descriptions, canonicals, keywords, and robots indexing.',
      href: '/admin/seo/pages',
      icon: Globe,
      badge: `${pages.length} Pages`,
      stat: `${stats.averageHealthScore}% avg health`,
      color: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    {
      id: 'global',
      title: 'Global SEO & Social',
      description:
        'Manage platform brand defaults, title templates, OpenGraph images, and search engine verification tokens.',
      href: '/admin/seo/global',
      icon: Sparkles,
      badge: globalSettings?.siteName ? 'Configured' : 'Needs Setup',
      stat: globalSettings?.defaultTitleTemplate || 'Standard',
      color: 'bg-amber-50 text-amber-800 border-amber-200',
    },
    {
      id: 'aeo',
      title: 'AEO & AI Search Studio',
      description:
        'Control AI search crawler access (GPTBot, ClaudeBot, Perplexity) and maintain /llms.txt for answer engines.',
      href: '/admin/seo/aeo',
      icon: Bot,
      badge: 'Answer Engine Ready',
      stat: '5 AI crawlers monitored',
      color: 'bg-purple-50 text-purple-700 border-purple-200',
    },
    {
      id: 'schemas',
      title: 'Multi-Schema Studio',
      description:
        'Build and inject multiple JSON-LD rich snippets (Course, FAQPage, Organization, LocalBusiness, Event).',
      href: '/admin/seo/schemas',
      icon: Layers,
      badge: `${schemas.length} Schemas`,
      stat: `${stats.activeSchemasCount} active sitewide`,
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      id: 'scripts',
      title: 'Tracking & Scripts',
      description:
        'Inject analytics, tag managers, and pixels with placement in Header (<head>), Body Start, and Footer.',
      href: '/admin/seo/scripts',
      icon: Code,
      badge: `${scripts.length} Scripts`,
      stat: `${stats.activeScriptsCount} running live`,
      color: 'bg-slate-100 text-slate-800 border-slate-300',
    },
    {
      id: 'sitemaps',
      title: 'XML & HTML Sitemaps',
      description:
        'Manage automated machine XML sitemaps (/sitemap.xml) and human-navigable HTML sitemaps (/sitemap).',
      href: '/admin/seo/sitemaps',
      icon: FileCode,
      badge: 'Dual Sitemaps',
      stat: 'Auto-updating',
      color: 'bg-sky-50 text-sky-800 border-sky-200',
    },
  ]

  return (
    <div className="space-y-8 font-sans">
      {/* Executive Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            <span>Pages Discovered</span>
            <Globe className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-semibold text-ink mt-2">{stats.totalDiscovered}</div>
          <div className="text-2xs text-[var(--fg-3)] mt-1.5 flex items-center gap-1.5 font-mono">
            <span className="font-medium text-ink">{stats.publicPages}</span> core •{' '}
            <span className="font-medium text-ink">{stats.blogPages}</span> blog •{' '}
            <span className="text-[var(--dim)]">
              {stats.totalDiscovered - stats.publicPages - stats.blogPages} other
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            <span>Average SEO Health</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-3xl font-semibold text-ink">{stats.averageHealthScore}%</span>
            <span
              className={`text-2xs font-mono font-medium px-2 py-0.5 rounded-full ${
                stats.averageHealthScore >= 80
                  ? 'bg-emerald-100 text-emerald-800'
                  : stats.averageHealthScore >= 50
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
              }`}
            >
              {stats.averageHealthScore >= 80
                ? 'Strong'
                : stats.averageHealthScore >= 50
                  ? 'Needs Work'
                  : 'Critical'}
            </span>
          </div>
          <div className="text-2xs text-[var(--fg-3)] mt-1.5">Across all frontend routes</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            <span>Active Schemas</span>
            <Layers className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-3xl font-semibold text-ink mt-2">{stats.activeSchemasCount}</div>
          <div className="text-2xs text-[var(--fg-3)] mt-1.5">JSON-LD Rich Snippets live</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--dim)] font-medium">
            <span>Active Scripts</span>
            <Code className="w-4 h-4 text-slate-700" />
          </div>
          <div className="text-3xl font-semibold text-ink mt-2">{stats.activeScriptsCount}</div>
          <div className="text-2xs text-[var(--fg-3)] mt-1.5">Head, Body Start & Footer</div>
        </div>
      </div>

      {/* Health Audit Overview & Priority Fixes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Distribution Gauge */}
        <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-5">
          <div>
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-medium block">
              Health Breakdown
            </span>
            <h3 className="text-base font-semibold text-ink mt-0.5">Route Audit Distribution</h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Optimal (80–100%)</span>
                </span>
                <span className="font-mono font-medium text-ink">
                  {highHealthPages.length}{' '}
                  <span className="text-[var(--dim)] font-normal">
                    ({Math.round((highHealthPages.length / (pages.length || 1)) * 100)}%)
                  </span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{
                    width: `${Math.round((highHealthPages.length / (pages.length || 1)) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  <span>Needs Polish (50–79%)</span>
                </span>
                <span className="font-mono font-medium text-ink">
                  {mediumHealthPages.length}{' '}
                  <span className="text-[var(--dim)] font-normal">
                    ({Math.round((mediumHealthPages.length / (pages.length || 1)) * 100)}%)
                  </span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{
                    width: `${Math.round((mediumHealthPages.length / (pages.length || 1)) * 100)}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-ink flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>Attention Needed (&lt;50%)</span>
                </span>
                <span className="font-mono font-medium text-ink">
                  {lowHealthPages.length}{' '}
                  <span className="text-[var(--dim)] font-normal">
                    ({Math.round((lowHealthPages.length / (pages.length || 1)) * 100)}%)
                  </span>
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full transition-all"
                  style={{
                    width: `${Math.round((lowHealthPages.length / (pages.length || 1)) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--line-2)]">
            <Link
              href="/admin/seo/pages"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--blue-link)] hover:underline"
            >
              <span>Inspect All {pages.length} Pages &amp; Audits</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Priority Fixes List */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-medium block">
                  Action Required
                </span>
                <h3 className="text-base font-semibold text-ink mt-0.5">
                  Pages Requiring SEO Attention
                </h3>
              </div>
              <Link
                href="/admin/seo/pages"
                className="text-xs font-semibold text-[var(--fg-2)] hover:text-ink inline-flex items-center gap-1"
              >
                <span>View Full Matrix</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pagesNeedingAttention.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--dim)] flex flex-col items-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                <span className="font-semibold text-ink">All pages meet high SEO standards!</span>
                <span className="text-[11px] mt-0.5">
                  Every discovered route has meta titles, descriptions, and healthy audit scores.
                </span>
              </div>
            ) : (
              <div className="space-y-3">
                {pagesNeedingAttention.map((page) => {
                  const errorCount = page.auditIssues?.filter((i) => i.type === 'error').length ?? 0
                  const warningCount = page.auditIssues?.filter((i) => i.type === 'warning').length ?? 0

                  return (
                    <div
                      key={page.routePath}
                      className="p-3.5 rounded-xl border border-[var(--line-2)] hover:border-slate-300 bg-white hover:bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors shadow-3xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-ink truncate">{page.pageName}</span>
                          <span className="font-mono text-2xs text-[var(--dim)] truncate">
                            {page.routePath}
                          </span>
                          <span
                            className={`text-3xs font-mono font-medium px-1.5 py-0.2 rounded-full ${
                              (page.healthScore ?? 0) >= 80
                                ? 'bg-emerald-100 text-emerald-800'
                                : (page.healthScore ?? 0) >= 50
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {page.healthScore ?? 0}%
                          </span>
                          {errorCount > 0 ? (
                            <span className="text-3xs font-mono font-medium px-1.5 py-0.2 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                              {errorCount} {errorCount === 1 ? 'critical' : 'critical'}
                            </span>
                          ) : warningCount > 0 ? (
                            <span className="text-3xs font-mono font-medium px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                              {warningCount} {warningCount === 1 ? 'note' : 'notes'}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          {page.auditIssues && page.auditIssues.length > 0 ? (
                            page.auditIssues.slice(0, 3).map((issue, idx) => {
                              const isError = issue.type === 'error'
                              const isAeo = issue.text.toLowerCase().includes('aeo')
                              const isLengthOrCount =
                                issue.text.toLowerCase().includes('chars') ||
                                issue.text.toLowerCase().includes('short') ||
                                issue.text.toLowerCase().includes('exceeds')

                              // Differentiate styles so recommendations/notes are calm and readable
                              let badgeStyle = 'bg-amber-50/70 text-amber-800 border-amber-200/80'
                              let dotStyle = 'bg-amber-500'

                              if (isError) {
                                badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200'
                                dotStyle = 'bg-rose-500'
                              } else if (isAeo) {
                                badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200/80'
                                dotStyle = 'bg-purple-500'
                              } else if (isLengthOrCount) {
                                badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200'
                                dotStyle = 'bg-slate-400'
                              }

                              return (
                                <span
                                  key={idx}
                                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-3xs font-medium border ${badgeStyle}`}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotStyle}`} />
                                  <span>{issue.text}</span>
                                </span>
                              )
                            })
                          ) : (
                            <span className="text-2xs text-[var(--dim)] italic">
                              No critical issues detected
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedPageForEdit(page)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[var(--line-2)] text-xs font-semibold text-ink hover:bg-slate-100 transition-colors shrink-0 shadow-2xs cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-ink" />
                        <span>Quick Fix</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--line-2)] text-2xs text-[var(--dim)] flex items-center justify-between">
            <span>Click &apos;Quick Fix&apos; to immediately configure meta tags in the slide-over drawer.</span>
            <span className="font-mono text-ink font-medium">
              {stats.customizedCount} customized overrides
            </span>
          </div>
        </div>
      </div>

      {/* Module Navigation Grid (The 6 Dedicated Subpages) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-medium block">
              SEO Architecture
            </span>
            <h2 className="text-lg font-semibold text-ink">Dedicated Sub-Managers</h2>
          </div>
          <span className="text-xs text-[var(--fg-3)]">Click any section to manage</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.id}
                href={mod.href}
                className="group p-5 rounded-2xl bg-white border border-[var(--line-2)] hover:border-slate-400 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 border border-[var(--line-2)] flex items-center justify-center text-ink group-hover:bg-[var(--yellow)] transition-colors">
                      <Icon className="w-4 h-4 text-ink" />
                    </div>
                    <span className={`text-2xs font-mono font-medium px-2 py-0.5 rounded-md border ${mod.color}`}>
                      {mod.badge}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-ink group-hover:text-[var(--blue-link)] transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-[var(--fg-2)] mt-1.5 leading-relaxed line-clamp-2">
                    {mod.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[var(--line-2)] flex items-center justify-between text-2xs font-medium text-[var(--dim)]">
                  <span>{mod.stat}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ink group-hover:translate-x-1 transition-transform">
                    <span>Manage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Live Endpoints & AI Crawlers Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Public Endpoints */}
        <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-medium block">
                Verification &amp; Feeds
              </span>
              <h3 className="text-base font-semibold text-ink mt-0.5">Live SEO Endpoints</h3>
            </div>
            <span className="text-2xs font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 font-medium">
              Dynamic SSR
            </span>
          </div>

          <div className="divide-y divide-[var(--line-2)]">
            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink">XML Sitemap (Search Engines)</div>
                <div className="text-2xs text-[var(--dim)] font-mono">/sitemap.xml</div>
              </div>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-2xs font-semibold text-ink hover:bg-slate-50"
              >
                <span>Inspect XML</span>
                <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
              </a>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink">HTML Sitemap (Human Navigable)</div>
                <div className="text-2xs text-[var(--dim)] font-mono">/sitemap</div>
              </div>
              <a
                href="/sitemap"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-2xs font-semibold text-ink hover:bg-slate-50"
              >
                <span>Open Sitemap</span>
                <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
              </a>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink">Robots Directives</div>
                <div className="text-2xs text-[var(--dim)] font-mono">/robots.txt</div>
              </div>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-2xs font-semibold text-ink hover:bg-slate-50"
              >
                <span>View robots.txt</span>
                <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
              </a>
            </div>

            <div className="py-3 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink">LLMs Markdown Index (AI Search)</div>
                <div className="text-2xs text-[var(--dim)] font-mono">/llms.txt</div>
              </div>
              <a
                href="/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--line-2)] text-2xs font-semibold text-ink hover:bg-slate-50"
              >
                <span>View llms.txt</span>
                <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
              </a>
            </div>
          </div>
        </div>

        {/* AI Answer Engine Policy Status */}
        <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-2xs font-mono uppercase tracking-wider text-[var(--dim)] font-medium block">
                Answer Engine Optimization
              </span>
              <h3 className="text-base font-semibold text-ink mt-0.5">AI Crawlers Access Matrix</h3>
            </div>
            <Link
              href="/admin/seo/aeo"
              className="text-xs font-semibold text-[var(--blue-link)] hover:underline inline-flex items-center gap-1"
            >
              <span>Manage AEO</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--line-2)]">
            {crawlerList.map((crawler) => {
              const policy = globalSettings?.aiCrawlerPolicies?.[crawler.key] ?? 'allow'
              return (
                <div key={crawler.key} className="py-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">{crawler.name}</span>
                  <span
                    className={`text-3xs font-mono font-medium px-2 py-0.5 rounded-full ${
                      policy === 'allow'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {policy === 'allow' ? 'ALLOWED' : 'BLOCKED'}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pt-2 text-2xs text-[var(--fg-3)] leading-relaxed">
            Allowing AI bots indexes your curriculum into ChatGPT, Claude, and Perplexity answer citations.
          </div>
        </div>
      </div>

      {/* Slide-over Drawer for Quick Fixes */}
      {selectedPageForEdit && (
        <EditPageSeoDrawer
          page={selectedPageForEdit}
          onClose={() => setSelectedPageForEdit(null)}
          onSaved={() => {
            setSelectedPageForEdit(null)
            router.refresh()
          }}
        />
      )}
    </div>
  )
}
