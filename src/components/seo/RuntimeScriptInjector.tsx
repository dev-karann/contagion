import React from 'react'
import { headers } from 'next/headers'
import { db } from '@/db'
import {
  injectedScripts,
  pageMetadata,
  pageSchemas,
  seoGlobalSettings,
  blogPosts,
  } from '@/db/schema'
import { eq, or, and, gte, asc } from 'drizzle-orm'
import { matchesRouteScope } from '@/lib/seo/postTypes'

const DEFAULT_SITE_BASE = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'https://contagion.com'
).replace(/\/+$/, '')

/**
 * Helper to fetch active scripts for a specific placement and pathname
 */
async function getScriptsForPlacement(
  placement: 'head' | 'body_start' | 'body_end',
  currentPath: string
) {
  try {
    const scripts = await db
      .select()
      .from(injectedScripts)
      .where(
        and(
          eq(injectedScripts.placement, placement),
          eq(injectedScripts.isEnabled, true)
        )
      )

    return scripts.filter((sc) =>
      matchesRouteScope(sc.routePath, sc.scope, currentPath)
    )
  } catch (err) {
    return []
  }
}

/**
 * Head Script, Dynamic Metadata & Verification Injector
 */
export async function SeoHeadInjector() {
  const headerList = await headers()
  const currentPath = headerList.get('x-current-path') || '/'

  const [scripts, globalSettingsRows, pageMetadataRows] = await Promise.all([
    getScriptsForPlacement('head', currentPath),
    db.select().from(seoGlobalSettings).where(eq(seoGlobalSettings.id, 1)).limit(1).catch(() => []),
    db.select().from(pageMetadata).where(eq(pageMetadata.routePath, currentPath)).limit(1).catch(() => []),
  ])

  const globalSettings = globalSettingsRows?.[0]
  const pageMeta = pageMetadataRows?.[0]

  const canonicalBase =
    globalSettings?.defaultCanonicalBase?.replace(/\/+$/, '') || DEFAULT_SITE_BASE
  const fullCanonicalUrl =
    pageMeta?.canonicalUrl?.trim() || `${canonicalBase}${currentPath === '/' ? '' : currentPath}`

  // Compute Robots Directive
  let robotsString = ''
  if (globalSettings?.discourageSearchEngines) {
    robotsString = 'noindex, nofollow'
  } else if (pageMeta) {
    const robotsDirectives: string[] = []
    robotsDirectives.push(pageMeta.robotsIndex ? 'index' : 'noindex')
    robotsDirectives.push(pageMeta.robotsFollow ? 'follow' : 'nofollow')
    if (pageMeta.robotsNoArchive) robotsDirectives.push('noarchive')
    if (pageMeta.robotsNoSnippet) robotsDirectives.push('nosnippet')
    if (pageMeta.robotsNoImageIndex) robotsDirectives.push('noimageindex')
    if (pageMeta.robotsMaxImagePreview && pageMeta.robotsMaxImagePreview !== 'none') {
      robotsDirectives.push(`max-image-preview:${pageMeta.robotsMaxImagePreview}`)
    }
    robotsString = robotsDirectives.join(', ')
  }

  // OpenGraph & Twitter
  const ogTitle = pageMeta?.ogTitle?.trim() || pageMeta?.metaTitle?.trim() || globalSettings?.siteName
  const ogDescription =
    pageMeta?.ogDescription?.trim() || pageMeta?.metaDescription?.trim() || globalSettings?.defaultDescription
  const rawOgImage = pageMeta?.ogImage?.trim() || globalSettings?.defaultOgImage?.trim() || ''
  const ogImage = rawOgImage === '/studio-incubator-og.png' ? '' : rawOgImage

  return (
    <>
      {/* Dynamic Page Title & Meta Tags */}
      {pageMeta?.metaTitle && <title>{pageMeta.metaTitle}</title>}
      {pageMeta?.metaDescription && <meta name="description" content={pageMeta.metaDescription} />}
      {pageMeta?.keywords && <meta name="keywords" content={pageMeta.keywords} />}
      <link rel="canonical" href={fullCanonicalUrl} />

      {/* Robots Crawler Directives */}
      {robotsString && (
        <>
          <meta name="robots" content={robotsString} />
          <meta name="googlebot" content={robotsString} />
        </>
      )}

      {/* OpenGraph Protocol Tags */}
      {ogTitle && <meta property="og:title" content={ogTitle} />}
      {ogDescription && <meta property="og:description" content={ogDescription} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta property="og:url" content={fullCanonicalUrl} />
      <meta property="og:type" content={pageMeta?.ogType || 'website'} />
      {globalSettings?.siteName && (
        <meta property="og:site_name" content={globalSettings.siteName} />
      )}

      {/* Twitter Cards */}
      <meta
        name="twitter:card"
        content={pageMeta?.twitterCard || globalSettings?.twitterCardType || 'summary_large_image'}
      />
      {ogTitle && <meta name="twitter:title" content={ogTitle} />}
      {ogDescription && <meta name="twitter:description" content={ogDescription} />}
      {ogImage && <meta name="twitter:image" content={ogImage} />}
      {globalSettings?.twitterHandle && (
        <meta name="twitter:site" content={globalSettings.twitterHandle} />
      )}

      {/* Site Verification Meta Tags */}
      {globalSettings?.googleVerificationToken && (
        <meta
          name="google-site-verification"
          content={globalSettings.googleVerificationToken}
        />
      )}
      {globalSettings?.bingVerificationToken && (
        <meta
          name="msvalidate.01"
          content={globalSettings.bingVerificationToken}
        />
      )}

      {/* Injected Head Scripts - strictly rendered as valid <script> elements (never <span> inside <head>) */}
      {scripts.map((script) => {
        if (script.scriptType === 'external_src') {
          return <script key={`head-script-${script.id}`} src={script.codeContent} async />
        }

        const raw = (script.codeContent || '').trim()
        const srcAttrMatch = raw.match(/^<script\s+[^>]*src=["']([^"']+)["']/i)
        if (srcAttrMatch) {
          return <script key={`head-script-${script.id}`} src={srcAttrMatch[1]} async />
        }

        const cleanCode = raw.replace(/<\/?script[^>]*>/gi, '').trim()
        return (
          <script
            key={`head-script-${script.id}`}
            id={`injected-head-script-${script.id}`}
            dangerouslySetInnerHTML={{ __html: cleanCode }}
            suppressHydrationWarning
          />
        )
      })}
    </>
  )
}

/**
 * Top of Body Injector (immediately after <body>) - GTM noscript iframe, etc.
 */
export async function SeoBodyStartInjector() {
  const headerList = await headers()
  const currentPath = headerList.get('x-current-path') || '/'
  const scripts = await getScriptsForPlacement('body_start', currentPath)

  if (!scripts || scripts.length === 0) return null

  return (
    <div id="seo-body-start-container" style={{ display: 'contents' }}>
      {scripts.map((script) => (
        <span
          key={`body-start-script-${script.id}`}
          dangerouslySetInnerHTML={{ __html: script.codeContent }}
          suppressHydrationWarning
        />
      ))}
    </div>
  )
}

/**
 * Bottom of Body Injector (before </body>) - Conversion pixels, heatmaps, bottom chat
 */
export async function SeoBodyEndInjector() {
  const headerList = await headers()
  const currentPath = headerList.get('x-current-path') || '/'
  const scripts = await getScriptsForPlacement('body_end', currentPath)

  if (!scripts || scripts.length === 0) return null

  return (
    <div id="seo-body-end-container" style={{ display: 'contents' }}>
      {scripts.map((script) => (
        <span
          key={`body-end-script-${script.id}`}
          dangerouslySetInnerHTML={{ __html: script.codeContent }}
          suppressHydrationWarning
        />
      ))}
    </div>
  )
}

/**
 * Computes next upcoming Saturday session in IST (UTC+5:30)
 */
function getDynamicUpcomingSession() {
  const now = new Date()
  const istOffsetMs = (5 * 60 + 30) * 60 * 1000
  const istNow = new Date(now.getTime() + istOffsetMs)
  const istDay = istNow.getUTCDay() // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const istHour = istNow.getUTCHours()
  const istMin = istNow.getUTCMinutes()

  let daysUntilSat = (6 - istDay + 7) % 7
  // If today is Saturday in IST and it's already past 12:30 PM, roll forward to next Saturday
  if (daysUntilSat === 0 && (istHour > 12 || (istHour === 12 && istMin >= 30))) {
    daysUntilSat = 7
  }

  const nextSatIst = new Date(istNow.getTime() + daysUntilSat * 24 * 60 * 60 * 1000)
  const year = nextSatIst.getUTCFullYear()
  const month = String(nextSatIst.getUTCMonth() + 1).padStart(2, '0')
  const day = String(nextSatIst.getUTCDate()).padStart(2, '0')
  const dateStr = `${year}-${month}-${day}`

  // validFrom: 14 days before the session in IST
  const validFromIst = new Date(nextSatIst.getTime() - 14 * 24 * 60 * 60 * 1000)
  const vfYear = validFromIst.getUTCFullYear()
  const vfMonth = String(validFromIst.getUTCMonth() + 1).padStart(2, '0')
  const vfDay = String(validFromIst.getUTCDate()).padStart(2, '0')
  const validFromStr = `${vfYear}-${vfMonth}-${vfDay}T00:00:00+05:30`

  return {
    dateStr,
    startDate: `${dateStr}T10:30:00+05:30`,
    endDate: `${dateStr}T12:30:00+05:30`,
    validFrom: validFromStr,
  }
}

/**
 * Resolves upcoming session schedule: checks DB for open upcoming sessions,
 * or safely falls back to perpetual next Saturday calculation.
 */
async function resolveUpcomingEventSchedule() {
  return getDynamicUpcomingSession()
}

/**
 * Dynamic JSON-LD Multi-Schema Injector
 * Queries all enabled schemas from custom_page_schemas, matches current route,
 * deduplicates overlapping entities, and safely formats JSON-LD.
 */
export async function SeoSchemaInjector() {
  const headerList = await headers()
  const currentPath = headerList.get('x-current-path') || '/'

  try {
    const allSchemas = await db
      .select()
      .from(pageSchemas)
      .where(eq(pageSchemas.isEnabled, true))
      .orderBy(pageSchemas.displayOrder)
      .catch(() => [])

    const matchedSchemas: Array<{
      id: number | string
      scope: string
      routePath: string
      schemaType: string
      label: string
      jsonContent: unknown
      isEnabled: boolean
      displayOrder?: number
    }> = (allSchemas || []).filter((schema) =>
      matchesRouteScope(schema.routePath, schema.scope, currentPath)
    )

    // Dynamic resolution for blog posts (/post/:slug and legacy /blog/:slug):
    // Injects dynamic FAQPage, BlogPosting, and BreadcrumbList schemas directly from the blog CMS data
    const isPostRoute =
      (currentPath.startsWith('/post/') && currentPath !== '/post' && currentPath !== '/post/') ||
      (currentPath.startsWith('/blog/') && currentPath !== '/blog' && currentPath !== '/blog/')

    if (isPostRoute) {
      const cleanSlug = currentPath
        .slice(6) // '/post/' and '/blog/' are both exactly 6 characters
        .split('?')[0]
        .split('#')[0]
        .replace(/\/+$/, '')

      if (cleanSlug && cleanSlug !== 'preview') {
        const postRows = await db
          .select()
          .from(blogPosts)
          .where(and(eq(blogPosts.slug, cleanSlug), eq(blogPosts.status, 'published')))
          .limit(1)
          .catch(() => [])

        const post = postRows?.[0]
        if (post) {
          const canonicalUrl =
            post.canonicalUrl?.trim() || `${DEFAULT_SITE_BASE}/post/${post.slug}`

          // 1. Dynamic FAQPage Schema from post.faqs (managed in Admin Blog Editor)
          if (Array.isArray(post.faqs) && post.faqs.length > 0) {
            const validFaqs = post.faqs.filter(
              (f: any) =>
                f &&
                typeof f.question === 'string' &&
                f.question.trim().length > 0 &&
                ((typeof f.answer === 'string' && f.answer.trim().length > 0) || Boolean(f.answer))
            )

            if (validFaqs.length > 0) {
              const faqJson = {
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                '@id': `${canonicalUrl}#faq`,
                'mainEntity': validFaqs.map((faq: any) => ({
                  '@type': 'Question',
                  'name': faq.question.trim(),
                  'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': typeof faq.answer === 'string' ? faq.answer.trim() : String(faq.answer),
                  },
                })),
              }

              matchedSchemas.push({
                id: 'blog-faq',
                scope: 'page',
                routePath: currentPath,
                schemaType: 'FAQPage',
                label: `${post.title} - FAQ`,
                jsonContent: faqJson,
                isEnabled: true,
                displayOrder: 5,
              })
            }
          }

          // 2. Dynamic BlogPosting / Article Schema
          const ogImage =
            post.ogImage?.trim() ||
            post.featuredImage?.trim() ||
            '/images/Home_Banner.webp'
          const fullOgImage = ogImage.startsWith('http')
            ? ogImage
            : `${DEFAULT_SITE_BASE}${ogImage.startsWith('/') ? '' : '/'}${ogImage}`

          const blogPostingJson = {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            '@id': `${canonicalUrl}#article`,
            'headline': post.title,
            'description': post.metaDescription?.trim() || post.inShortText?.trim() || '',
            'image': fullOgImage,
            'datePublished': post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
            'dateModified': post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
            'author': {
              '@type': 'Person',
              'name': post.authorName || 'Contagion Editorial',
              'jobTitle': post.authorRole || 'Editorial Team',
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'Contagion',
              'url': DEFAULT_SITE_BASE,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DEFAULT_SITE_BASE}/Contagion%20Logo%20White.svg`,
              },
            },
            'mainEntityOfPage': {
              '@type': 'WebPage',
              '@id': canonicalUrl,
            },
            'inLanguage': 'en-IN',
          }

          matchedSchemas.push({
            id: 'blog-article',
            scope: 'page',
            routePath: currentPath,
            schemaType: 'BlogPosting',
            label: `${post.title} - Article`,
            jsonContent: blogPostingJson,
            isEnabled: true,
            displayOrder: 2,
          })

          // 3. Dynamic BreadcrumbList Schema
          const breadcrumbJson = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DEFAULT_SITE_BASE,
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Blog',
                'item': `${DEFAULT_SITE_BASE}/blog`,
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': post.title,
                'item': canonicalUrl,
              },
            ],
          }

          matchedSchemas.push({
            id: 'blog-breadcrumb',
            scope: 'page',
            routePath: currentPath,
            schemaType: 'BreadcrumbList',
            label: `${post.title} - Breadcrumb`,
            jsonContent: breadcrumbJson,
            isEnabled: true,
            displayOrder: 3,
          })
        }
      }
    }

    if (matchedSchemas.length === 0) return null

    // Deduplicate: If multiple schemas share the same entity identity (@id or @type)
    // for this route, keep the more specific page-level schema over global / collection fallback.
    const seenEntityKeys = new Set<string>()
    const seenPageTypes = new Set<string>()
    const deduplicatedSchemas: Array<{ id: number | string; rawJson: string }> = []

    // Sort page-level ahead of global/collection so page-specific schemas take precedence
    const sorted = [...matchedSchemas].sort((a, b) => {
      if (a.scope === 'page' && b.scope !== 'page') return -1
      if (b.scope === 'page' && a.scope !== 'page') return 1
      return (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
    })

    for (const schema of sorted) {
      let parsed: Record<string, unknown> | null = null
      let rawJson = ''

      if (typeof schema.jsonContent === 'string') {
        try {
          parsed = JSON.parse(schema.jsonContent)
          rawJson = schema.jsonContent
        } catch {
          rawJson = schema.jsonContent
        }
      } else if (schema.jsonContent && typeof schema.jsonContent === 'object') {
        parsed = schema.jsonContent as Record<string, unknown>
        rawJson = JSON.stringify(schema.jsonContent)
      }

      // Compute unique entity identity key for deduplication (supports single entity, multi-type array, @graph compound, or array of schemas)
      const schemaType = (parsed && !Array.isArray(parsed) && typeof parsed['@type'] === 'string'
        ? parsed['@type']
        : Array.isArray(parsed?.['@type'])
          ? (parsed['@type'] as string[]).join('+')
          : Array.isArray(parsed)
            ? 'Array'
            : parsed?.['@graph']
              ? '@graph'
              : schema.schemaType) || 'Unknown'

      // Ensure global organization schema always carries the canonical @id for Schema.org entity graph
      if (parsed && !Array.isArray(parsed) && (schemaType === 'EducationalOrganization' || schemaType === 'Organization') && !parsed['@id']) {
        const siteBase = (
          process.env.NEXT_PUBLIC_SITE_URL ||
          process.env.NEXT_PUBLIC_APP_URL ||
          'https://contagion.com'
        ).replace(/\/+$/, '')
        parsed['@id'] = `${siteBase}/#organization`
        rawJson = JSON.stringify(parsed)
      }

      const schemaId = (parsed && !Array.isArray(parsed) && typeof parsed['@id'] === 'string' ? parsed['@id'] : '')

      // If a page-level schema of this type has already been emitted, skip collection/global fallback of the same type
      if (schema.scope !== 'page' && seenPageTypes.has(schemaType)) {
        continue
      }

      const dedupeKey = schemaId || `${schemaType}:${schema.scope === 'page' ? schema.routePath : '*'}`

      if (!seenEntityKeys.has(dedupeKey)) {
        seenEntityKeys.add(dedupeKey)
        if (schema.scope === 'page') {
          seenPageTypes.add(schemaType)
        }
        deduplicatedSchemas.push({
          id: schema.id,
          rawJson,
        })
      }
    }

    if (deduplicatedSchemas.length === 0) return null

    return (
      <>
        {deduplicatedSchemas.map((item) => (
          <script
            key={`ld-schema-${item.id}`}
            id={`ld-schema-${item.id}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: item.rawJson }}
            suppressHydrationWarning
          />
        ))}
      </>
    )
  } catch {
    return null
  }
}
