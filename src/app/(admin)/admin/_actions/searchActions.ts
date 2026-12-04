'use server'

import { db } from '@/db'
import {
  students,
  blogPosts,
  contentBlocks,
  mediaAssets,
  formConfigs,
  cohorts,
  readinessSessions,
  emailTemplates,
  adminUsers,
} from '@/db/schema'
import { ilike, or, desc, sql } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'

export type SearchCategory =
  | 'Pages'
  | 'Applicants'
  | 'Content'
  | 'Media'
  | 'Forms'
  | 'Academics'
  | 'Automations'
  | 'Team'

export interface AdminSearchResultItem {
  id: string
  title: string
  subtitle?: string
  category: SearchCategory
  href: string
  badge?: string
  iconType?: string
}

export interface AdminSearchResponse {
  query: string
  results: AdminSearchResultItem[]
  totalCount: number
}

interface AdminPageItem {
  title: string
  path: string
  section: string
  keywords: string[]
  description?: string
  badge?: string
}

const ADMIN_PAGES: AdminPageItem[] = [
  // Overview
  {
    title: 'Dashboard Overview',
    path: '/admin',
    section: 'Overview',
    keywords: ['dashboard', 'metrics', 'stats', 'analytics', 'overview', 'home', 'kpi'],
    description: 'Executive dashboard with application volume, admission funnels, and real-time metrics',
  },
  // Admissions
  {
    title: 'Applicants & Gates (Admissions Pipeline)',
    path: '/admin/students',
    section: 'Admissions',
    keywords: ['students', 'applicants', 'candidates', 'pipeline', 'gates', 'dossier', 'selection', 'interview', 'evaluations', 'scores'],
    description: 'Manage candidate evaluations, gate progressions (1–8), and selection decisions',
    badge: 'Gates 1–8',
  },
  // Academics
  {
    title: 'Cohorts & Pricing',
    path: '/admin/cohorts',
    section: 'Academics',
    keywords: ['cohorts', 'pricing', 'batches', 'fees', 'tuition', 'scholarships', 'seats', 'capacity'],
    description: 'Configure cohort dates, seat capacities, launch offers, and fee structures',
  },
  {
    title: 'Saturday Sessions',
    path: '/admin/readiness-sessions',
    section: 'Academics',
    keywords: ['saturday', 'sessions', 'readiness', 'bookings', 'workshops', 'studio tour', 'campus visits'],
    description: 'Manage free Saturday studio readiness sessions and attendee rosters',
    badge: 'Free',
  },
  // Content & Editorial
  {
    title: 'Blog & Editorial CMS',
    path: '/admin/blogs',
    section: 'Content & Editorial',
    keywords: ['blog', 'articles', 'guides', 'editorial', 'posts', 'content', 'cms', 'publishing'],
    description: 'Publish, edit, and schedule blog articles and foundational guides',
    badge: 'CMS',
  },
  {
    title: 'New Blog Post',
    path: '/admin/blogs/new',
    section: 'Content & Editorial',
    keywords: ['new post', 'create blog', 'write article', 'add post', 'draft'],
    description: 'Open the editorial studio to compose a new blog post',
  },
  {
    title: 'Blog Categories & Taxonomy',
    path: '/admin/blogs/categories',
    section: 'Content & Editorial',
    keywords: ['categories', 'taxonomy', 'topics', 'tags', 'hierarchy', 'slugs'],
    description: 'Manage editorial categories and classification tree',
  },
  {
    title: 'Components & Blocks Studio',
    path: '/admin/blogs/components',
    section: 'Content & Editorial',
    keywords: ['components', 'blocks', 'widgets', 'callouts', 'stat grid', 'takeaways', 'shortcodes'],
    description: 'Create and configure reusable visual components and editorial shortcodes',
  },
  // AI & Automation
  {
    title: 'AI Gateway & MCP Server',
    path: '/admin/ai/gateway',
    section: 'AI & Automation',
    keywords: ['ai gateway', 'mcp', 'api keys', 'model context protocol', 'tokens', 'tools', 'vault'],
    description: 'Administer AI API keys, MCP tool registry, and LLM rate-limiting',
    badge: 'MCP',
  },
  {
    title: 'Blog Agent Engine',
    path: '/admin/ai/blog-engine',
    section: 'AI & Automation',
    keywords: ['blog agent', 'ai writer', 'personas', 'prompts', 'auto generation', 'claude', 'gemini'],
    description: 'Autonomous editorial writing engine and faculty author personas',
  },
  {
    title: 'AI SEO Suite',
    path: '/admin/ai/seo',
    section: 'AI & Automation',
    keywords: ['ai seo', 'ranking', 'keywords', 'optimization', 'serp'],
    description: 'Automated search optimization and AI visibility scoring',
    badge: 'Future',
  },
  {
    title: 'Comments & Moderation',
    path: '/admin/ai/moderation',
    section: 'AI & Automation',
    keywords: ['moderation', 'comments', 'safety', 'sentiment', 'approvals'],
    description: 'AI-assisted community moderation and feedback filtering',
    badge: 'Future',
  },
  {
    title: 'SIA Assistant Engine',
    path: '/admin/ai/assistant',
    section: 'AI & Automation',
    keywords: ['sia', 'assistant', 'chatbot', 'floating fab', 'knowledge base', 'rag'],
    description: 'Fine-tuning, prompts, and knowledge retrieval for SIA student assistant',
    badge: 'Future',
  },
  // Assets & Media
  {
    title: 'Media Library',
    path: '/admin/media',
    section: 'Assets & Media',
    keywords: ['media', 'images', 'photos', 'videos', 'uploads', 'r2', 's3', 'storage', 'assets', 'folders'],
    description: 'Upload, organize, and inspect Cloudflare R2 images and video assets',
  },
  // Communications
  {
    title: 'Inbox & Outreach',
    path: '/admin/inbox',
    section: 'Communications',
    keywords: ['inbox', 'outreach', 'messages', 'contact submissions', 'inquiries', 'replies', 'email'],
    description: 'Unified inbox for website contacts, partnership inquiries, and outbound emails',
  },
  {
    title: 'Website Forms & Schema Engine',
    path: '/admin/leads',
    section: 'Communications',
    keywords: ['forms', 'leads', 'schema', 'fields', 'submissions', 'contact form', 'validation', 'gtm'],
    description: 'Configure interactive dynamic forms, custom fields, and lead capture workflows',
  },
  {
    title: 'Journey & Automations (Triggers)',
    path: '/admin/email-templates',
    section: 'Communications',
    keywords: ['journeys', 'automations', 'triggers', 'email templates', 'lifecycle', 'dispatch', 'smtp'],
    description: 'Build email sequences, event-driven lifecycle triggers, and transactional templates',
    badge: 'Triggers',
  },
  {
    title: 'Journey Stage Copy CMS',
    path: '/admin/journey-steps',
    section: 'Communications',
    keywords: ['stage copy', 'copywriting', 'onboarding copy', 'journey text', 'step messages'],
    description: 'Edit student-facing portal copy for each admission and onboarding stage',
    badge: 'CMS',
  },
  {
    title: 'System Notifications',
    path: '/admin/notifications',
    section: 'Communications',
    keywords: ['notifications', 'alerts', 'activity bell', 'events', 'logs'],
    description: 'View real-time event logs, system notices, and broadcast alerts',
  },
  // Growth & Visibility (SEO)
  {
    title: 'SEO Central Dashboard',
    path: '/admin/seo',
    section: 'Growth & Visibility',
    keywords: ['seo', 'search engine', 'ranking', 'visibility', 'audit', 'health'],
    description: 'High-level SEO performance, indexing health, and meta audit metrics',
  },
  {
    title: 'Pages & Meta Audit',
    path: '/admin/seo/pages',
    section: 'Growth & Visibility',
    keywords: ['meta title', 'meta description', 'pages audit', 'social tags', 'og image', 'canonical'],
    description: 'Per-page metadata editor, OpenGraph previews, and indexing toggles',
  },
  {
    title: 'SEO Global Defaults',
    path: '/admin/seo/global',
    section: 'Growth & Visibility',
    keywords: ['global seo', 'site name', 'default og', 'twitter handle', 'title format'],
    description: 'Site-wide fallback meta tags, schema identifiers, and brand defaults',
  },
  {
    title: 'AEO & AI Search (Answer Engine Optimization)',
    path: '/admin/seo/aeo',
    section: 'Growth & Visibility',
    keywords: ['aeo', 'ai search', 'perplexity', 'chatgpt search', 'claude', 'citations', 'llm answer'],
    description: 'Optimize content for AI search engines, answer generation, and LLM citations',
    badge: 'AEO',
  },
  {
    title: 'Multi-Schema Markup (JSON-LD)',
    path: '/admin/seo/schemas',
    section: 'Growth & Visibility',
    keywords: ['schema', 'json-ld', 'structured data', 'rich snippets', 'course schema', 'faq schema'],
    description: 'Structured data generator for EducationalOrganization, Course, and FAQ schemas',
  },
  {
    title: 'Tracking & Script Injection',
    path: '/admin/seo/scripts',
    section: 'Growth & Visibility',
    keywords: ['scripts', 'tracking', 'gtm', 'google tag manager', 'meta pixel', 'analytics', 'head scripts'],
    description: 'Manage head/body script injections, Google Tag Manager IDs, and tracking pixels',
  },
  {
    title: 'Sitemaps (XML & HTML)',
    path: '/admin/seo/sitemaps',
    section: 'Growth & Visibility',
    keywords: ['sitemap', 'xml sitemap', 'html sitemap', 'google search console', 'index'],
    description: 'Inspect XML sitemap, view HTML sitemap, and copy links for Google Search Console',
  },
  {
    title: 'Redirects & URL Aliases (301/302)',
    path: '/admin/seo/redirects',
    section: 'Growth & Visibility',
    keywords: ['redirects', '301 redirect', '302', 'aliases', 'broken links', 'routing rules'],
    description: 'Create permanent and temporary URL redirection rules with hit counters',
  },
  // System Settings
  {
    title: 'My Profile & Credentials',
    path: '/admin/profile',
    section: 'System Settings',
    keywords: ['profile', 'account', 'password', 'avatar', 'security', 'my account'],
    description: 'Update your administrator name, email, avatar, and password',
  },
  {
    title: 'Team & Admins (RBAC)',
    path: '/admin/users',
    section: 'System Settings',
    keywords: ['users', 'admins', 'team', 'staff', 'rbac', 'permissions', 'invite user', 'roles'],
    description: 'Manage admin accounts, invite new collaborators, and assign security roles',
  },
  {
    title: 'Site Mode & Maintenance Notice',
    path: '/admin/maintenance',
    section: 'System Settings',
    keywords: ['maintenance', 'under construction', 'coming soon', 'banner', 'notice', 'countdown'],
    description: 'Toggle public maintenance mode, custom emergency banners, and countdown timers',
  },
  {
    title: 'Cookie Consent & Privacy Manager',
    path: '/admin/cookies',
    section: 'System Settings',
    keywords: ['cookie', 'cookies', 'privacy', 'consent', 'gdpr', 'eprivacy', 'banner', 'tracking', 'gtm', 'datalayer'],
    description: 'Configure visitor cookie consent banners, category preferences, live preview placement, and GTM dataLayer integration',
  },
  {
    title: 'General Campus & Tuition Settings',
    path: '/admin/settings',
    section: 'System Settings',
    keywords: ['settings', 'campus', 'tuition fees', 'standard fee', 'launch offer', 'deposit', 'credits'],
    description: 'Configure standard fee defaults, deposit thresholds, and milestone credit caps',
  },
]

export async function searchAdminAction(query: string): Promise<AdminSearchResponse> {
  const session = await getAdminSession()
  if (!session) {
    return { query, results: [], totalCount: 0 }
  }

  const cleanQuery = (query || '').trim()
  if (!cleanQuery) {
    return { query: '', results: [], totalCount: 0 }
  }

  const lowerQuery = cleanQuery.toLowerCase()
  const results: AdminSearchResultItem[] = []

  // 1. Search Static Admin Pages & Navigation
  const matchingPages = ADMIN_PAGES.filter((page) => {
    return (
      page.title.toLowerCase().includes(lowerQuery) ||
      page.section.toLowerCase().includes(lowerQuery) ||
      (page.description && page.description.toLowerCase().includes(lowerQuery)) ||
      page.keywords.some((k) => k.toLowerCase().includes(lowerQuery))
    )
  })

  for (const page of matchingPages) {
    results.push({
      id: `page-${page.path}`,
      title: page.title,
      subtitle: page.description || page.section,
      category: 'Pages',
      href: page.path,
      badge: page.badge || page.section,
      iconType: 'layout',
    })
  }

  // 2. Query Database in parallel for dynamic records
  const searchPattern = `%${cleanQuery}%`

  const [
    studentsRes,
    blogsRes,
    blocksRes,
    mediaRes,
    formsRes,
    cohortsRes,
    sessionsRes,
    templatesRes,
    usersRes,
  ] = await Promise.allSettled([
    // Candidates / Students
    db
      .select({
        id: students.id,
        name: students.name,
        email: students.email,
        phone: students.phone,
        status: students.status,
        cohort: students.cohort,
        background: students.background,
      })
      .from(students)
      .where(
        or(
          ilike(students.name, searchPattern),
          ilike(students.email, searchPattern),
          ilike(students.phone, searchPattern),
          ilike(students.background, searchPattern)
        )
      )
      .limit(6),

    // Blog Posts
    db
      .select({
        id: blogPosts.id,
        title: blogPosts.title,
        slug: blogPosts.slug,
        categorySlug: blogPosts.categorySlug,
        status: blogPosts.status,
        authorName: blogPosts.authorName,
      })
      .from(blogPosts)
      .where(
        or(
          ilike(blogPosts.title, searchPattern),
          ilike(blogPosts.slug, searchPattern),
          ilike(blogPosts.categorySlug, searchPattern)
        )
      )
      .limit(6),

    // Content Blocks
    db
      .select({
        id: contentBlocks.id,
        name: contentBlocks.name,
        slug: contentBlocks.slug,
        componentType: contentBlocks.componentType,
        category: contentBlocks.category,
      })
      .from(contentBlocks)
      .where(
        or(
          ilike(contentBlocks.name, searchPattern),
          ilike(contentBlocks.slug, searchPattern),
          ilike(contentBlocks.componentType, searchPattern)
        )
      )
      .limit(4),

    // Media Assets
    db
      .select({
        id: mediaAssets.id,
        filename: mediaAssets.filename,
        altText: mediaAssets.altText,
        mimeType: mediaAssets.mimeType,
        filesize: mediaAssets.filesize,
      })
      .from(mediaAssets)
      .where(
        or(
          ilike(mediaAssets.filename, searchPattern),
          ilike(mediaAssets.altText, searchPattern)
        )
      )
      .limit(5),

    // Form Configs
    db
      .select({
        id: formConfigs.id,
        name: formConfigs.name,
        slug: formConfigs.slug,
        route: formConfigs.route,
        status: formConfigs.status,
      })
      .from(formConfigs)
      .where(
        or(
          ilike(formConfigs.name, searchPattern),
          ilike(formConfigs.slug, searchPattern),
          ilike(formConfigs.route, searchPattern)
        )
      )
      .limit(5),

    // Cohorts
    db
      .select({
        id: cohorts.id,
        name: cohorts.name,
        slug: cohorts.slug,
        status: cohorts.status,
      })
      .from(cohorts)
      .where(
        or(
          ilike(cohorts.name, searchPattern),
          ilike(cohorts.slug, searchPattern)
        )
      )
      .limit(4),

    // Saturday Sessions
    db
      .select({
        id: readinessSessions.id,
        label: readinessSessions.label,
        timeSlot: readinessSessions.timeSlot,
        status: readinessSessions.status,
      })
      .from(readinessSessions)
      .where(
        or(
          ilike(readinessSessions.label, searchPattern),
          ilike(readinessSessions.notes, searchPattern)
        )
      )
      .limit(4),

    // Email Templates
    db
      .select({
        id: emailTemplates.id,
        name: emailTemplates.name,
        subject: emailTemplates.subject,
        slug: emailTemplates.slug,
      })
      .from(emailTemplates)
      .where(
        or(
          ilike(emailTemplates.name, searchPattern),
          ilike(emailTemplates.subject, searchPattern),
          ilike(emailTemplates.slug, searchPattern)
        )
      )
      .limit(4),

    // Admin Users
    db
      .select({
        id: adminUsers.id,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
      })
      .from(adminUsers)
      .where(
        or(
          ilike(adminUsers.name, searchPattern),
          ilike(adminUsers.email, searchPattern),
          ilike(adminUsers.role, searchPattern)
        )
      )
      .limit(4),
  ])

  // Process Applicants
  if (studentsRes.status === 'fulfilled' && studentsRes.value) {
    for (const student of studentsRes.value) {
      results.push({
        id: `student-${student.id}`,
        title: student.name,
        subtitle: `${student.email} • ${student.cohort || 'Cohort'}`,
        category: 'Applicants',
        href: `/admin/students/${student.id}`,
        badge: student.status.replace(/_/g, ' '),
        iconType: 'user',
      })
    }
  }

  // Process Blog Posts
  if (blogsRes.status === 'fulfilled' && blogsRes.value) {
    for (const blog of blogsRes.value) {
      results.push({
        id: `blog-${blog.id}`,
        title: blog.title,
        subtitle: `/${blog.slug} • ${blog.categorySlug || 'Article'}`,
        category: 'Content',
        href: `/admin/blogs/${blog.id}`,
        badge: blog.status,
        iconType: 'book',
      })
    }
  }

  // Process Content Blocks
  if (blocksRes.status === 'fulfilled' && blocksRes.value) {
    for (const block of blocksRes.value) {
      results.push({
        id: `block-${block.id}`,
        title: block.name,
        subtitle: `Component: ${block.componentType} • Slug: ${block.slug}`,
        category: 'Content',
        href: `/admin/blogs/components`,
        badge: block.category,
        iconType: 'box',
      })
    }
  }

  // Process Media Assets
  if (mediaRes.status === 'fulfilled' && mediaRes.value) {
    for (const asset of mediaRes.value) {
      const sizeKb = asset.filesize ? `${Math.round(asset.filesize / 1024)} KB` : ''
      results.push({
        id: `media-${asset.id}`,
        title: asset.filename,
        subtitle: `${asset.mimeType || 'Asset'} ${sizeKb ? `• ${sizeKb}` : ''}`,
        category: 'Media',
        href: `/admin/media`,
        badge: asset.mimeType?.split('/')[0] || 'file',
        iconType: 'image',
      })
    }
  }

  // Process Website Forms
  if (formsRes.status === 'fulfilled' && formsRes.value) {
    for (const form of formsRes.value) {
      results.push({
        id: `form-${form.id}`,
        title: form.name,
        subtitle: `Route: ${form.route} • Slug: ${form.slug}`,
        category: 'Forms',
        href: `/admin/leads/${form.id}`,
        badge: form.status,
        iconType: 'form',
      })
    }
  }

  // Process Cohorts
  if (cohortsRes.status === 'fulfilled' && cohortsRes.value) {
    for (const cohort of cohortsRes.value) {
      results.push({
        id: `cohort-${cohort.id}`,
        title: cohort.name,
        subtitle: `Cohort Code: ${cohort.slug}`,
        category: 'Academics',
        href: `/admin/cohorts`,
        badge: cohort.status,
        iconType: 'layers',
      })
    }
  }

  // Process Saturday Sessions
  if (sessionsRes.status === 'fulfilled' && sessionsRes.value) {
    for (const sessionItem of sessionsRes.value) {
      results.push({
        id: `session-${sessionItem.id}`,
        title: sessionItem.label,
        subtitle: `Timing: ${sessionItem.timeSlot}`,
        category: 'Academics',
        href: `/admin/readiness-sessions`,
        badge: sessionItem.status,
        iconType: 'calendar',
      })
    }
  }

  // Process Email Templates
  if (templatesRes.status === 'fulfilled' && templatesRes.value) {
    for (const template of templatesRes.value) {
      results.push({
        id: `template-${template.id}`,
        title: template.name,
        subtitle: `Subject: "${template.subject}"`,
        category: 'Automations',
        href: `/admin/email-templates`,
        badge: 'Email',
        iconType: 'mail',
      })
    }
  }

  // Process Admin Users
  if (usersRes.status === 'fulfilled' && usersRes.value) {
    for (const user of usersRes.value) {
      results.push({
        id: `user-${user.id}`,
        title: user.name,
        subtitle: `${user.email}`,
        category: 'Team',
        href: `/admin/users`,
        badge: user.role,
        iconType: 'shield',
      })
    }
  }

  return {
    query: cleanQuery,
    results,
    totalCount: results.length,
  }
}
