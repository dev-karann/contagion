import React from 'react'
import Link from 'next/link'
import {
  BookOpen,
  Inbox,
  Layers,
  Image as ImageIcon,
  FileDown,
  Bot,
  Globe,
  ArrowRight,
  Clock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { db } from '@/db'
import {
  blogPosts,
  formSubmissions,
  formConfigs,
  mediaAssets,
  downloadableDocuments,
  aiApiKeys,
} from '@/db/schema'
import { desc, isNull } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  let publishedPosts = 0
  let scheduledPosts = 0
  let draftPosts = 0
  let totalSubmissions = 0
  let newSubmissions = 0
  let activeForms = 0
  let totalMedia = 0
  let totalDocuments = 0
  let activeAiKeys = 0

  let recentSubmissions: Array<{
    id: number
    formName: string
    status: string
    createdAt: Date
    name: string
    email: string
  }> = []

  let recentPosts: Array<{
    id: number
    title: string
    slug: string
    status: string
    updatedAt: Date
  }> = []

  try {
    const [posts, submissions, forms, media, docs, keys] = await Promise.all([
      db.select().from(blogPosts).where(isNull(blogPosts.deletedAt)).orderBy(desc(blogPosts.updatedAt)),
      db.select().from(formSubmissions).orderBy(desc(formSubmissions.createdAt)),
      db.select().from(formConfigs),
      db.select({ id: mediaAssets.id }).from(mediaAssets),
      db.select({ id: downloadableDocuments.id }).from(downloadableDocuments),
      db.select({ id: aiApiKeys.id, isActive: aiApiKeys.isActive }).from(aiApiKeys),
    ])

    publishedPosts = posts.filter((p) => p.status === 'published').length
    scheduledPosts = posts.filter((p) => p.status === 'scheduled').length
    draftPosts = posts.filter((p) => p.status === 'draft').length
    recentPosts = posts.slice(0, 5).map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      updatedAt: p.updatedAt,
    }))

    totalSubmissions = submissions.length
    newSubmissions = submissions.filter((s) => s.status === 'new').length
    recentSubmissions = submissions.slice(0, 5).map((s) => {
      const data = (s.data as Record<string, unknown>) || {}
      return {
        id: s.id,
        formName: s.formName,
        status: s.status,
        createdAt: s.createdAt,
        name: String(data.name || data.firstName || data.first_name || 'Visitor'),
        email: String(data.email || ''),
      }
    })

    activeForms = forms.length
    totalMedia = media.length
    totalDocuments = docs.length
    activeAiKeys = keys.filter((k) => k.isActive).length
  } catch (err) {
    console.error('Failed to query CMS dashboard statistics:', err)
  }

  const statCards = [
    {
      label: 'Published Articles',
      value: publishedPosts,
      sub: `${scheduledPosts} scheduled · ${draftPosts} drafts`,
      href: '/admin/blogs',
      icon: BookOpen,
    },
    {
      label: 'Form Inquiries',
      value: totalSubmissions,
      sub: `${newSubmissions} unread · ${activeForms} active forms`,
      href: '/admin/inbox',
      icon: Inbox,
    },
    {
      label: 'Media Assets',
      value: totalMedia,
      sub: `${totalDocuments} downloadable docs`,
      href: '/admin/media',
      icon: ImageIcon,
    },
    {
      label: 'AI Gateway Keys',
      value: activeAiKeys,
      sub: 'MCP & REST API access',
      href: '/admin/ai/gateway',
      icon: Bot,
    },
  ]

  const quickLinks = [
    { label: 'Write & Manage Blogs', href: '/admin/blogs', icon: BookOpen },
    { label: 'Review Inbox', href: '/admin/inbox', icon: Inbox },
    { label: 'Website Forms', href: '/admin/leads', icon: Layers },
    { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
    { label: 'SEO & Sitemap', href: '/admin/seo', icon: Globe },
    { label: 'AI Gateway & MCP', href: '/admin/ai/gateway', icon: Sparkles },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">Contagion CMS Overview</h1>
          <p className="text-sm text-fg-3 mt-1">
            Editorial publishing, inbound inquiries, media assets, and AI Gateway controls.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Manage Articles</span>
          </Link>
          <Link
            href="/admin/inbox"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--line-2)] bg-white px-4 py-2.5 text-xs font-semibold text-ink hover:bg-slate-50 transition-colors"
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Open Inbox</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs hover:border-ink/30 transition-all"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xs uppercase tracking-wider text-fg-3">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-fg-3 group-hover:text-ink transition-colors" />
              </div>
              <div className="mt-3 text-3xl font-bold text-ink">{card.value}</div>
              <div className="mt-1 text-xs text-fg-3">{card.sub}</div>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {quickLinks.map((q) => {
          const Icon = q.icon
          return (
            <Link
              key={q.href}
              href={q.href}
              className="flex items-center gap-2.5 rounded-xl border border-[var(--line-2)] bg-white px-3.5 py-3 text-xs font-semibold text-ink hover:border-ink/40 transition-colors"
            >
              <Icon className="w-4 h-4 text-fg-3 shrink-0" />
              <span className="truncate">{q.label}</span>
            </Link>
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-ink">Recent Form Inquiries</h2>
            <Link
              href="/admin/inbox"
              className="text-xs font-medium text-fg-3 hover:text-ink inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentSubmissions.length === 0 ? (
            <p className="text-xs text-fg-3 py-6 text-center">No form submissions yet.</p>
          ) : (
            <div className="divide-y divide-[var(--line)]">
              {recentSubmissions.map((item) => (
                <Link
                  key={item.id}
                  href={`/admin/inbox?selected=${item.id}`}
                  className="flex items-center justify-between py-3 hover:bg-slate-50/60 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink truncate">{item.name}</div>
                    <div className="text-2xs text-fg-3 truncate">
                      {item.email || item.formName}
                    </div>
                  </div>
                  <span className="font-mono text-2xs uppercase px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 shrink-0">
                    {item.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--line-2)] bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-ink">Recent Articles</h2>
            <Link
              href="/admin/blogs"
              className="text-xs font-medium text-fg-3 hover:text-ink inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentPosts.length === 0 ? (
            <p className="text-xs text-fg-3 py-6 text-center">No articles created yet.</p>
          ) : (
            <div className="divide-y divide-[var(--line)]">
              {recentPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/admin/blogs/${post.id}`}
                  className="flex items-center justify-between py-3 hover:bg-slate-50/60 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-ink truncate">{post.title}</div>
                    <div className="text-2xs text-fg-3 truncate font-mono">/post/{post.slug}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-2xs uppercase px-2 py-0.5 rounded-full bg-slate-100 text-fg-2 shrink-0">
                    {post.status === 'published' ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Clock className="w-3 h-3 text-amber-600" />
                    )}
                    {post.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
