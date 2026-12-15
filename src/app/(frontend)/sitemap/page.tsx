import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { db } from '@/db'
import { pageMetadata, seoGlobalSettings, blogPosts } from '@/db/schema'
import { scanFilesystemRoutes } from '@/lib/seo/routeScanner'
import { eq } from 'drizzle-orm'
import {
  Compass,
  FileCode,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Layers,
  GraduationCap,
  Building2,
  BookOpen,
  ShieldCheck,
  Users,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Sitemap & Complete Directory | Studio Incubator Pune',
  description:
    'Comprehensive directory of all programmes, admissions, studio information, student stories, AI blog insights, and legal policies at Studio Incubator Pune.',
  alternates: {
    canonical: 'https://www.studioincubator.com/sitemap',
  },
}

interface CategorizedGroup {
  name: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  items: Array<{
    title: string
    href: string
    description: string
  }>
}

export default async function HtmlSitemapPage() {
  const [globalRows, dbPages, publishedBlogs] = await Promise.all([
    db.select().from(seoGlobalSettings).where(eq(seoGlobalSettings.id, 1)).limit(1).catch(() => []),
    db.select().from(pageMetadata).catch(() => []),
    db
      .select({
        slug: blogPosts.slug,
        title: blogPosts.title,
        inShortText: blogPosts.inShortText,
        metaTitle: blogPosts.metaTitle,
        metaDescription: blogPosts.metaDescription,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .catch(() => []),
  ])

  const globalSettings = globalRows?.[0]
  const discovered = scanFilesystemRoutes()
  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  // Group pages by sitemap category
  const categoryOrder = [
    { name: 'Programmes & Curriculum', icon: GraduationCap, desc: '12-week immersive curriculum, tracks, and course guides' },
    { name: 'Admissions & Tuition', icon: Layers, desc: 'Fees, payment plans, scholarships, and free Saturday bookings' },
    { name: 'Campus & Studio', icon: Building2, desc: 'Shivajinagar studio, leadership, hiring partners, and careers' },
    { name: 'Student Stories & Work', icon: Users, desc: 'Portfolios, projects defended before industry panels, and alumni' },
    { name: 'Editorial & Blog', icon: BookOpen, desc: 'In-depth essays and guides on Agentic AI and AI product design' },
    { name: 'Policies & Compliance', icon: ShieldCheck, desc: 'Terms, privacy standards, payment terms, and refund policy' },
  ]

  const groups: Record<string, CategorizedGroup> = {}
  for (const cat of categoryOrder) {
    groups[cat.name] = {
      name: cat.name,
      icon: cat.icon,
      description: cat.desc,
      items: [],
    }
  }

  const addedHrefs = new Set<string>()

  for (const route of discovered) {
    if (route.routePath.includes('[') || route.routePath.includes('/preview')) continue

    const existing = dbPageMap.get(route.routePath)

    // Check if included in HTML sitemap
    const isIncluded = existing
      ? existing.htmlSitemapIncluded && existing.robotsIndex
      : route.category !== 'account' && route.category !== 'admin'

    if (!isIncluded) continue

    const categoryName = existing?.sitemapCategory || route.sitemapCategory || 'Programmes & Curriculum'
    const targetGroup = groups[categoryName] || groups['Programmes & Curriculum']

    const title = existing?.metaTitle?.split('|')[0]?.trim() || route.pageName
    const desc =
      existing?.metaDescription ||
      existing?.aeoDirectAnswer ||
      `Explore details about ${route.pageName} at Studio Incubator Pune.`

    addedHrefs.add(route.routePath)
    targetGroup.items.push({
      title,
      href: route.routePath,
      description: desc,
    })
  }

  // Add all published blog posts under Editorial & Blog
  const editorialGroup = groups['Editorial & Blog'] || groups['Programmes & Curriculum']
  for (const blog of publishedBlogs) {
    const blogRoute = `/blog/${blog.slug}`
    if (blogRoute.includes('[') || blogRoute.includes('/preview')) continue
    if (addedHrefs.has(blogRoute)) continue

    const existing = dbPageMap.get(blogRoute)
    if (existing && (!existing.htmlSitemapIncluded || !existing.robotsIndex)) continue

    addedHrefs.add(blogRoute)
    editorialGroup.items.push({
      title: existing?.metaTitle?.split('|')[0]?.trim() || blog.metaTitle || blog.title,
      href: blogRoute,
      description:
        existing?.metaDescription ||
        blog.metaDescription ||
        blog.inShortText ||
        `Read ${blog.title} on Studio Incubator design and AI editorial.`,
    })
  }

  // Also include any custom DB pages
  for (const p of dbPages) {
    if (p.routePath.includes('[') || p.routePath.includes('/preview')) continue
    if (addedHrefs.has(p.routePath)) continue

    if (!p.htmlSitemapIncluded || !p.robotsIndex) continue
    const catName = p.sitemapCategory || 'Programmes & Curriculum'
    const targetGroup = groups[catName] || groups['Programmes & Curriculum']

    addedHrefs.add(p.routePath)
    targetGroup.items.push({
      title: p.metaTitle?.split('|')[0]?.trim() || p.pageName,
      href: p.routePath,
      description: p.metaDescription || p.aeoDirectAnswer || '',
    })
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] font-sans text-fg">
      {/* Top Banner Header */}
      <section className="border-b border-[var(--line-2)] bg-white/70 backdrop-blur-md pt-12 pb-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="crumbs mb-6 text-xs text-[var(--fg-3)]">
            <Link href="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span className="mx-2 text-[var(--dim)]">/</span>
            <span aria-current="page" className="text-ink font-medium">
              Sitemap
            </span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 border border-[var(--line-2)] text-[11px] font-mono uppercase tracking-wider text-ink mb-3">
                <Compass className="w-3.5 h-3.5 text-ink" />
                <span>Site Directory & Navigational Index</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink">
                Studio Incubator Sitemap
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[var(--fg-2)] max-w-2xl leading-relaxed">
                Find every programme guide, admissions resource, studio credential, student
                portfolio, and AI design publication across our entire platform.
              </p>
            </div>

            {/* Machine & AI Endpoints Links */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/sitemap.xml"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-[var(--line-2)] text-xs font-mono text-ink transition-colors"
              >
                <FileCode className="w-3.5 h-3.5" />
                <span>XML Sitemap</span>
                <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
              </Link>
              <Link
                href="/llms.txt"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--yellow)] hover:opacity-90 border border-yellow text-xs font-mono text-ink font-medium transition-opacity"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>llms.txt (AI Index)</span>
                <ExternalLink className="w-3 h-3 text-ink/70" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Main Categorized Directory */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categoryOrder.map((cat) => {
            const group = groups[cat.name]
            if (!group || group.items.length === 0) return null
            const Icon = group.icon

            return (
              <div
                key={cat.name}
                className="bg-white rounded-2xl border border-[var(--line-2)] shadow-2xs overflow-hidden flex flex-col"
              >
                {/* Category Header */}
                <div className="p-5 sm:p-6 border-b border-[var(--line-2)] bg-slate-50/70">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white border border-[var(--line-2)] flex items-center justify-center text-ink shrink-0 shadow-2xs">
                      <Icon className="w-4 h-4 text-ink" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-ink">{group.name}</h2>
                      <p className="text-xs text-[var(--fg-3)] mt-0.5">{group.description}</p>
                    </div>
                  </div>
                </div>

                {/* List of Pages */}
                <div className="p-4 sm:p-5 flex-1 divide-y divide-[var(--line-2)]/60">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group block py-3 first:pt-1 last:pb-1 transition-all rounded-lg px-2 -mx-2 hover:bg-slate-50"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-ink group-hover:text-[var(--blue-link)] transition-colors">
                              {item.title}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-xs text-[var(--fg-2)] mt-1 line-clamp-2 leading-relaxed">
                              {item.description}
                            </p>
                          )}
                          <span className="inline-block mt-1 text-[11px] font-mono text-[var(--dim)] group-hover:text-[var(--blue-link)]">
                            {item.href}
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[var(--dim)] group-hover:text-[var(--blue-link)] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom Verification & Identity Card */}
        <div className="mt-12 p-6 rounded-2xl bg-[#081330] text-[#c9d2e3] border border-[#1a284e] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--yellow)]" />
              Verified Learning Studio — Shivajinagar, Pune
            </h3>
            <p className="text-xs text-[#9fb0cc] mt-1 max-w-xl">
              101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar,
              Pune 411005. Studio Incubator is the learning division of Qquench (432+ design projects; ISO 9001, 27001, 14001; UN preferred vendor).
            </p>
          </div>
          <Link
            href="/start-a-project"
            className="shrink-0 px-4 py-2 rounded-xl bg-[var(--yellow)] text-ink text-xs font-bold hover:opacity-90 transition-opacity"
          >
            Visit Studio Campus
          </Link>
        </div>
      </section>
    </div>
  )
}
