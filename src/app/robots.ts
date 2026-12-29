import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { db } from '@/db'
import { seoGlobalSettings } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { parseRobotsTxt } from '@/lib/seo/robotsParser'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'

export default async function robots(): Promise<MetadataRoute.Robots> {
  const globalRows = await db
    .select()
    .from(seoGlobalSettings)
    .where(eq(seoGlobalSettings.id, 1))
    .limit(1)
    .catch(() => [])

  const globalSettings = globalRows?.[0]

  if (globalSettings?.discourageSearchEngines) {
    return {
      rules: {
        userAgent: '*',
        disallow: '/',
      },
    }
  }

  let baseUrl = getSiteBaseUrl(globalSettings?.defaultCanonicalBase).replace(/\/$/, '')

  try {
    const h = await headers()
    const host = h.get('x-forwarded-host') || h.get('host')
    if (host && (host.includes('localhost') || host.includes('127.0.0.1') || process.env.NODE_ENV === 'development')) {
      const proto = h.get('x-forwarded-proto') || 'http'
      baseUrl = `${proto}://${host}`.replace(/\/$/, '')
    }
  } catch {
    // static generation fallback
  }

  // If customRobotsTxt is configured, parse and serve exact rules
  if (globalSettings?.customRobotsTxt && globalSettings.customRobotsTxt.trim().length > 0) {
    const parsed = parseRobotsTxt(globalSettings.customRobotsTxt)
    const rules: NonNullable<MetadataRoute.Robots['rules']> = []

    // 1. General rules for *
    const allowGeneral = parsed.generalRules.filter((r) => r.type === 'allow').map((r) => r.path)
    const disallowGeneral = parsed.generalRules.filter((r) => r.type === 'disallow').map((r) => r.path)
    // Always shield token download links and raw downloads directory from search indexing
    if (!disallowGeneral.includes('/d/')) disallowGeneral.push('/d/')
    if (!disallowGeneral.includes('/downloads/')) disallowGeneral.push('/downloads/')

    rules.push({
      userAgent: '*',
      ...(allowGeneral.length > 0
        ? { allow: allowGeneral }
        : disallowGeneral.includes('/')
          ? {}
          : { allow: '/' }),
      disallow: disallowGeneral,
    })

    // 2. Specific bot blocks
    for (const block of parsed.blocks) {
      const allows = block.rules.filter((r) => r.type === 'allow').map((r) => r.path)
      const disallows = block.rules.filter((r) => r.type === 'disallow').map((r) => r.path)

      if (allows.length > 0 || disallows.length > 0) {
        rules.push({
          userAgent: block.userAgent,
          allow: allows.length > 0 ? allows : undefined,
          disallow: disallows.length > 0 ? disallows : undefined,
        })
      } else if (block.policy === 'allow') {
        rules.push({
          userAgent: block.userAgent,
          allow: '/',
        })
      } else if (block.policy === 'disallow') {
        rules.push({
          userAgent: block.userAgent,
          disallow: '/',
        })
      }
    }

    const sitemaps = parsed.sitemaps.length > 0 ? parsed.sitemaps : [`${baseUrl}/sitemap.xml`]

    return {
      rules,
      sitemap: sitemaps.length === 1 ? sitemaps[0] : sitemaps,
    }
  }

  // Default fallback rules
  const policies = (globalSettings?.aiCrawlerPolicies as Record<string, 'allow' | 'disallow'>) || {}

  const rules: NonNullable<MetadataRoute.Robots['rules']> = [
    {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', '/account/', '/account-*', '/record/', '/d/', '/downloads/'],
    },
  ]

  for (const [bot, policy] of Object.entries(policies)) {
    if (policy === 'allow') {
      rules.push({
        userAgent: bot,
        allow: '/',
        disallow: ['/admin/', '/api/', '/account/', '/record/', '/d/', '/downloads/'],
      })
    } else if (policy === 'disallow') {
      rules.push({
        userAgent: bot,
        disallow: '/',
      })
    }
  }

  return {
    rules,
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
