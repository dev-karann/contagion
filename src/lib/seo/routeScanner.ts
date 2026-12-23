import fs from 'fs'
import path from 'path'
import { RouteCategory, PageMetadataData } from './types'

export interface DiscoveredRoute {
  routePath: string
  pageName: string
  category: RouteCategory
  sitemapCategory: string
  defaultPriority: string
  defaultChangefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
}

export const KNOWN_ROUTES: DiscoveredRoute[] = [
  // 1. Frontend Core
  {
    routePath: '/',
    pageName: 'Home',
    category: 'frontend_core',
    sitemapCategory: 'Programmes & Curriculum',
    defaultPriority: '1.0',
    defaultChangefreq: 'daily',
  },
  {
    routePath: '/about',
    pageName: 'About Studio Incubator',
    category: 'frontend_core',
    sitemapCategory: 'Campus & Studio',
    defaultPriority: '0.8',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/ai-programme',
    pageName: 'AI Programme Curriculum',
    category: 'frontend_core',
    sitemapCategory: 'Programmes & Curriculum',
    defaultPriority: '0.9',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/ai-course-in-pune',
    pageName: 'AI Course in Pune',
    category: 'frontend_core',
    sitemapCategory: 'Programmes & Curriculum',
    defaultPriority: '0.9',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/uiux-training-pune',
    pageName: 'UI/UX Training in Pune',
    category: 'frontend_core',
    sitemapCategory: 'Programmes & Curriculum',
    defaultPriority: '0.8',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/fees',
    pageName: 'Fees & Scholarships',
    category: 'frontend_core',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.9',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/book-a-session',
    pageName: 'Book a Free Saturday Session',
    category: 'frontend_core',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.9',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/apply',
    pageName: 'Apply for Cohort 1',
    category: 'frontend_core',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.9',
    defaultChangefreq: 'weekly',
  },
  {
    routePath: '/self-check',
    pageName: 'Self-Check Readiness Test',
    category: 'frontend_core',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.7',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/student-stories',
    pageName: 'Student Stories',
    category: 'frontend_core',
    sitemapCategory: 'Student Stories & Work',
    defaultPriority: '0.7',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/student-work',
    pageName: 'Student Work & Portfolios',
    category: 'frontend_core',
    sitemapCategory: 'Student Stories & Work',
    defaultPriority: '0.7',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/alumni',
    pageName: 'Alumni Network & Outcomes',
    category: 'frontend_core',
    sitemapCategory: 'Student Stories & Work',
    defaultPriority: '0.7',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/for-employers',
    pageName: 'Hire Talent / For Employers',
    category: 'frontend_core',
    sitemapCategory: 'Campus & Studio',
    defaultPriority: '0.7',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/careers',
    pageName: 'Careers at Studio Incubator',
    category: 'frontend_core',
    sitemapCategory: 'Campus & Studio',
    defaultPriority: '0.6',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/start-a-project',
    pageName: 'Contact & Campus Visit',
    category: 'frontend_core',
    sitemapCategory: 'Campus & Studio',
    defaultPriority: '0.8',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/faqs',
    pageName: 'Frequently Asked Questions',
    category: 'frontend_core',
    sitemapCategory: 'Programmes & Curriculum',
    defaultPriority: '0.8',
    defaultChangefreq: 'weekly',
  },

  // 2. Editorial & Blog
  {
    routePath: '/blog',
    pageName: 'Blog & AI Design Insights',
    category: 'blog',
    sitemapCategory: 'Editorial & Blog',
    defaultPriority: '0.8',
    defaultChangefreq: 'weekly',
  },

  // 3. Legal & Compliance
  {
    routePath: '/privacy',
    pageName: 'Privacy Policy',
    category: 'legal',
    sitemapCategory: 'Policies & Compliance',
    defaultPriority: '0.3',
    defaultChangefreq: 'yearly',
  },
  {
    routePath: '/terms',
    pageName: 'Terms & Conditions',
    category: 'legal',
    sitemapCategory: 'Policies & Compliance',
    defaultPriority: '0.3',
    defaultChangefreq: 'yearly',
  },
  {
    routePath: '/refund-policy',
    pageName: 'Refund Policy',
    category: 'legal',
    sitemapCategory: 'Policies & Compliance',
    defaultPriority: '0.3',
    defaultChangefreq: 'yearly',
  },
  {
    routePath: '/payment-policy',
    pageName: 'Payment & Fee Policy',
    category: 'legal',
    sitemapCategory: 'Policies & Compliance',
    defaultPriority: '0.3',
    defaultChangefreq: 'yearly',
  },

  // 4. Student Account (Default No-Index)
  {
    routePath: '/create-account',
    pageName: 'Register (Disabled)',
    category: 'account',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.5',
    defaultChangefreq: 'monthly',
  },
  {
    routePath: '/log-in',
    pageName: 'Login (Disabled)',
    category: 'account',
    sitemapCategory: 'Admissions & Tuition',
    defaultPriority: '0.3',
    defaultChangefreq: 'monthly',
  },
]

/**
 * Dynamically scans the filesystem for any new pages in src/app/(frontend) or dynamic blog folders
 */
export function scanFilesystemRoutes(): DiscoveredRoute[] {
  const discovered: DiscoveredRoute[] = [...KNOWN_ROUTES]
  const frontendDir = path.join(process.cwd(), 'src', 'app', '(frontend)')

  if (!fs.existsSync(frontendDir)) {
    return discovered
  }

  try {
    const entries = fs.readdirSync(frontendDir, { withFileTypes: true })

    for (const entry of entries) {
      if (
        entry.isDirectory() &&
        !entry.name.startsWith('_') &&
        !entry.name.startsWith('.') &&
        !entry.name.startsWith('[') &&
        !entry.name.startsWith('blog-') &&
        entry.name !== 'preview' &&
        entry.name !== 'record'
      ) {
        // Only discover routes that have an actual routable page.tsx/jsx/js
        const dirPath = path.join(frontendDir, entry.name)
        const hasDirectPage =
          fs.existsSync(path.join(dirPath, 'page.tsx')) ||
          fs.existsSync(path.join(dirPath, 'page.jsx')) ||
          fs.existsSync(path.join(dirPath, 'page.js')) ||
          fs.existsSync(path.join(dirPath, 'page.ts'))

        if (!hasDirectPage) {
          continue
        }

        const routePath = `/${entry.name}`
        const alreadyExists = discovered.some((r) => r.routePath === routePath)

        if (!alreadyExists) {
          const isAccount = entry.name.startsWith('account')
          const category: RouteCategory = isAccount ? 'account' : 'frontend_core'
          const pageName = entry.name
            .split('-')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')

          discovered.push({
            routePath,
            pageName,
            category,
            sitemapCategory: isAccount ? 'Admissions & Tuition' : 'Programmes & Curriculum',
            defaultPriority: isAccount ? '0.3' : '0.7',
            defaultChangefreq: 'monthly',
          })
        }
      }
    }

    // Scan hardcoded Case Studies under src/app/(frontend)/case-study/<slug>/page.tsx
    const caseStudyDir = path.join(frontendDir, 'case-study')
    if (fs.existsSync(caseStudyDir)) {
      const csEntries = fs.readdirSync(caseStudyDir, { withFileTypes: true })
      for (const csEntry of csEntries) {
        if (
          csEntry.isDirectory() &&
          !csEntry.name.startsWith('_') &&
          !csEntry.name.startsWith('[') &&
          !csEntry.name.startsWith('(')
        ) {
          const csPath = path.join(caseStudyDir, csEntry.name)
          const hasPage =
            fs.existsSync(path.join(csPath, 'page.tsx')) ||
            fs.existsSync(path.join(csPath, 'page.jsx')) ||
            fs.existsSync(path.join(csPath, 'page.js')) ||
            fs.existsSync(path.join(csPath, 'page.ts'))

          if (!hasPage) continue

          const routePath = `/case-study/${csEntry.name}`
          if (!discovered.some((r) => r.routePath === routePath)) {
            const pageName = csEntry.name
              .split('-')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' ')

            discovered.push({
              routePath,
              pageName,
              category: 'case_study',
              sitemapCategory: 'Case Studies',
              defaultPriority: '0.8',
              defaultChangefreq: 'monthly',
            })
          }
        }
      }
    }
  } catch (err) {
    console.warn('[RouteScanner] Failed to scan directory:', err)
  }

  // Ensure internal preview routes or bracketed dynamic folder paths are never included
  return discovered.filter(
    (r) =>
      r.routePath &&
      !r.routePath.includes('[') &&
      !r.routePath.includes(']') &&
      !r.routePath.includes('/preview') &&
      !r.routePath.startsWith('/blog-')
  )
}

/**
 * Calculates SEO & AEO Health Score (0 - 100) and returns structured audit issues
 */
export function calculateSeoHealthAudit(page: PageMetadataData): {
  score: number
  issues: Array<{ type: 'error' | 'warning' | 'info'; text: string }>
} {
  let score = 100
  const issues: Array<{ type: 'error' | 'warning' | 'info'; text: string }> = []

  // Check Title
  if (!page.metaTitle || page.metaTitle.trim().length === 0) {
    score -= 25
    issues.push({ type: 'error', text: 'Missing Meta Title (critical for search ranking)' })
  } else {
    const len = page.metaTitle.length
    if (len < 30) {
      score -= 8
      issues.push({ type: 'warning', text: `Meta Title is short (${len} chars, recommend 50-60)` })
    } else if (len > 65) {
      score -= 5
      issues.push({ type: 'warning', text: `Meta Title may truncate in SERP (${len} chars, recommend 50-60)` })
    }
  }

  // Check Meta Description
  if (!page.metaDescription || page.metaDescription.trim().length === 0) {
    score -= 20
    issues.push({ type: 'error', text: 'Missing Meta Description' })
  } else {
    const descLen = page.metaDescription.length
    if (descLen < 80) {
      score -= 7
      issues.push({ type: 'warning', text: `Meta Description is short (${descLen} chars, recommend 120-160)` })
    } else if (descLen > 165) {
      score -= 4
      issues.push({ type: 'warning', text: `Meta Description exceeds 160 characters (${descLen} chars)` })
    }
  }

  // Check Canonical URL
  if (!page.canonicalUrl || page.canonicalUrl.trim().length === 0) {
    score -= 5
    issues.push({ type: 'info', text: 'No explicit canonical URL (using self-referencing default)' })
  }

  // Check Open Graph Image
  if (!page.ogImage || page.ogImage.trim().length === 0) {
    score -= 10
    issues.push({ type: 'warning', text: 'Missing custom Open Graph image (falling back to global brand card)' })
  }

  // Check Robots Indexing
  if (!page.robotsIndex) {
    if (page.category === 'frontend_core') {
      score -= 15
      issues.push({ type: 'warning', text: 'Page is set to noindex (hidden from search engines)' })
    } else {
      issues.push({ type: 'info', text: 'Page is intentionally excluded from search engines (noindex)' })
    }
  }

  // Check Schemas
  const schemaCount = page.attachedSchemasCount ?? 0
  if (schemaCount === 0 && page.category !== 'account' && page.category !== 'admin') {
    score -= 15
    issues.push({ type: 'warning', text: 'No JSON-LD structured data schemas attached to this page' })
  }

  // Check AEO (Answer Engine Optimization)
  if (!page.aeoDirectAnswer || page.aeoDirectAnswer.trim().length === 0) {
    if (page.category === 'frontend_core' || page.category === 'blog' || page.category === 'case_study') {
      score -= 12
      issues.push({ type: 'warning', text: 'Missing AEO Direct Answer summary (reduces visibility in AI Overviews)' })
    }
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)))
  return { score: clampedScore, issues }
}
