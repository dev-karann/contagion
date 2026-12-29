import { db } from '@/db'
import { pageMetadata, seoGlobalSettings, blogPosts, blogCategories, caseStudies } from '@/db/schema'
import { scanFilesystemRoutes } from '@/lib/seo/routeScanner'
import { eq, desc } from 'drizzle-orm'
import { getSiteBaseUrl, getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export interface SitemapImageItem {
  loc: string
  title?: string
  caption?: string
}

export interface SitemapVideoItem {
  thumbnailLoc: string
  title: string
  description: string
  contentLoc?: string
  playerLoc?: string
  duration?: number
}

export interface SitemapUrlEntry {
  loc: string
  lastmod: string
  changefreq?: string
  priority?: string
  images?: SitemapImageItem[]
  videos?: SitemapVideoItem[]
}

export interface SitemapIndexItem {
  loc: string
  lastmod: string
  count?: number
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function formatDate(date?: Date | string | null): string {
  if (!date) return new Date().toISOString()
  try {
    const d = typeof date === 'string' ? new Date(date) : date
    return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
  } catch {
    return new Date().toISOString()
  }
}

/**
 * Resolves active base URL for sitemaps, respecting incoming request headers, local dev vs production
 */
export async function resolveSitemapBaseUrl(request?: Request | null): Promise<string> {
  const globalRows = await db
    .select({ defaultCanonicalBase: seoGlobalSettings.defaultCanonicalBase })
    .from(seoGlobalSettings)
    .where(eq(seoGlobalSettings.id, 1))
    .limit(1)
    .catch(() => [])

  return getBaseUrlFromRequest(request, globalRows?.[0]?.defaultCanonicalBase).replace(/\/+$/, '')
}

/**
 * Retrieves raw data for the root Sitemap Index (/sitemap.xml)
 */
export async function getSitemapIndexData(
  customBaseUrl?: string,
  request?: Request | null
): Promise<{ baseUrl: string; sitemaps: SitemapIndexItem[] }> {
  const baseUrl = customBaseUrl || (await resolveSitemapBaseUrl(request))

  const [latestPage, latestPost, latestCategory] = await Promise.all([
    db
      .select({ updatedAt: pageMetadata.updatedAt })
      .from(pageMetadata)
      .orderBy(desc(pageMetadata.updatedAt))
      .limit(1)
      .catch(() => []),
    db
      .select({ updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(desc(blogPosts.updatedAt))
      .limit(1)
      .catch(() => []),
    db
      .select({ updatedAt: blogCategories.updatedAt })
      .from(blogCategories)
      .orderBy(desc(blogCategories.updatedAt))
      .limit(1)
      .catch(() => []),
  ])

  const sitemaps: SitemapIndexItem[] = [
    {
      loc: `${baseUrl}/page-sitemap.xml`,
      lastmod: formatDate(latestPage?.[0]?.updatedAt),
    },
    {
      loc: `${baseUrl}/post-sitemap.xml`,
      lastmod: formatDate(latestPost?.[0]?.updatedAt),
    },
    {
      loc: `${baseUrl}/category-sitemap.xml`,
      lastmod: formatDate(latestCategory?.[0]?.updatedAt),
    },
    {
      loc: `${baseUrl}/case-study-sitemap.xml`,
      lastmod: formatDate(latestPage?.[0]?.updatedAt),
    },
  ]

  return { baseUrl, sitemaps }
}

/**
 * Generates XML for the root Sitemap Index (/sitemap.xml)
 */
export async function generateSitemapIndexXml(
  customBaseUrl?: string,
  request?: Request | null
): Promise<string> {
  const { sitemaps } = await getSitemapIndexData(customBaseUrl, request)

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  xml += '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

  for (const s of sitemaps) {
    xml += '  <sitemap>\n'
    xml += `    <loc>${escapeXml(s.loc)}</loc>\n`
    xml += `    <lastmod>${s.lastmod}</lastmod>\n`
    xml += '  </sitemap>\n'
  }

  xml += '</sitemapindex>'
  return xml
}

/**
 * Retrieves raw data for Core Pages (/page-sitemap.xml)
 */
export async function getPageSitemapData(
  customBaseUrl?: string,
  request?: Request | null
): Promise<{ baseUrl: string; entries: SitemapUrlEntry[] }> {
  const baseUrl = customBaseUrl || (await resolveSitemapBaseUrl(request))

  const [dbPages, discovered] = await Promise.all([
    db.select().from(pageMetadata).catch(() => []),
    Promise.resolve(scanFilesystemRoutes()),
  ])

  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  const entries: SitemapUrlEntry[] = []
  const addedUrls = new Set<string>()

  // 1. Filesystem discovered routes
  for (const route of discovered) {
    if (route.routePath.includes('[') || route.routePath.includes('/preview')) continue
    if (route.routePath.startsWith('/blog')) continue // Blog handled in post-sitemap
    if (route.category === 'case_study' || route.routePath.startsWith('/case-study/')) continue // Case studies handled in case-study-sitemap

    const existing = dbPageMap.get(route.routePath)

    // Check inclusion & robots
    const isIncluded = existing
      ? existing.sitemapIncluded && existing.robotsIndex
      : route.category !== 'account' && route.category !== 'admin'

    if (!isIncluded) continue

    const fullUrl = `${baseUrl}${route.routePath === '/' ? '' : route.routePath}`
    if (!addedUrls.has(fullUrl)) {
      addedUrls.add(fullUrl)

      // Attach video content metadata for core video pages (excluding design-only images)
      let videos: SitemapVideoItem[] | undefined
      if (route.routePath === '/') {
        videos = [
          {
            thumbnailLoc: `${baseUrl}/videos/Studio%20Worries.webp`,
            title: 'Why this programme exists · Studio Incubator',
            description: 'Juily and JB discuss the 12-week intensive AI Product Design and Agentic AI programme in Shivajinagar, Pune.',
            contentLoc: `${baseUrl}/videos/Why%20this%20programme%20exists.mp4`,
            duration: 51,
          },
        ]
      } else if (route.routePath === '/ai-course-pune') {
        videos = [
          {
            thumbnailLoc: `${baseUrl}/videos/Studio%20Worries.webp`,
            title: 'Studio Worries · AI Product Design Dialogue',
            description: 'Juily and JB talk through real student worries, career pivots, and studio learning expectations.',
            contentLoc: `${baseUrl}/videos/Studio%20Worries.mp4`,
            duration: 60,
          },
        ]
      }

      entries.push({
        loc: fullUrl,
        lastmod: formatDate(existing?.updatedAt),
        changefreq: existing?.sitemapChangefreq || route.defaultChangefreq || 'weekly',
        priority: existing?.sitemapPriority || route.defaultPriority || '0.8',
        videos,
      })
    }
  }

  // 2. Custom DB pages (not in discovered)
  for (const p of dbPages) {
    if (p.routePath.includes('[') || p.routePath.includes('/preview')) continue
    if (p.routePath.startsWith('/blog')) continue

    if (!discovered.some((d) => d.routePath === p.routePath)) {
      if (!p.sitemapIncluded || !p.robotsIndex) continue

      const fullUrl = `${baseUrl}${p.routePath}`
      if (addedUrls.has(fullUrl)) continue
      addedUrls.add(fullUrl)

      entries.push({
        loc: fullUrl,
        lastmod: formatDate(p.updatedAt),
        changefreq: p.sitemapChangefreq || 'weekly',
        priority: p.sitemapPriority || '0.8',
      })
    }
  }

  return { baseUrl, entries }
}

/**
 * Generates XML for Core Pages (/page-sitemap.xml)
 */
export async function generatePageSitemapXml(
  customBaseUrl?: string,
  request?: Request | null
): Promise<string> {
  const { entries } = await getPageSitemapData(customBaseUrl, request)
  return formatUrlsetXml(entries)
}

/**
 * Retrieves raw data for Blog Posts (/post-sitemap.xml)
 */
export async function getPostSitemapData(
  customBaseUrl?: string,
  request?: Request | null
): Promise<{ baseUrl: string; entries: SitemapUrlEntry[] }> {
  const baseUrl = customBaseUrl || (await resolveSitemapBaseUrl(request))

  const [posts, dbPages] = await Promise.all([
    db
      .select({
        slug: blogPosts.slug,
        title: blogPosts.title,
        featuredImage: blogPosts.featuredImage,
        featuredImageAlt: blogPosts.featuredImageAlt,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(desc(blogPosts.updatedAt))
      .catch(() => []),
    db.select().from(pageMetadata).catch(() => []),
  ])

  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  const entries: SitemapUrlEntry[] = []

  for (const post of posts) {
    if (!post.slug) continue
    const routePath = `/post/${post.slug}`
    const existing = dbPageMap.get(routePath) || dbPageMap.get(`/blog/${post.slug}`)

    if (existing && (!existing.sitemapIncluded || !existing.robotsIndex)) {
      continue
    }

    // Include primary content image (editorial featured image only - design/layout backgrounds excluded)
    const images: SitemapImageItem[] = []
    if (post.featuredImage && typeof post.featuredImage === 'string' && post.featuredImage.trim()) {
      const rawImg = post.featuredImage.trim()
      const fullImg = rawImg.startsWith('http')
        ? rawImg
        : `${baseUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
      images.push({
        loc: fullImg,
        title: post.title,
        caption: post.featuredImageAlt || post.title,
      })
    }

    entries.push({
      loc: `${baseUrl}${routePath}`,
      lastmod: formatDate(post.updatedAt),
      changefreq: existing?.sitemapChangefreq || 'monthly',
      priority: existing?.sitemapPriority || '0.8',
      images: images.length > 0 ? images : undefined,
    })
  }

  return { baseUrl, entries }
}

/**
 * Generates XML for Blog Posts (/post-sitemap.xml)
 */
export async function generatePostSitemapXml(
  customBaseUrl?: string,
  request?: Request | null
): Promise<string> {
  const { entries } = await getPostSitemapData(customBaseUrl, request)
  return formatUrlsetXml(entries)
}

/**
 * Retrieves raw data for Case Studies (/case-study-sitemap.xml)
 */
export async function getCaseStudySitemapData(
  customBaseUrl?: string,
  request?: Request | null
): Promise<{ baseUrl: string; entries: SitemapUrlEntry[] }> {
  const baseUrl = customBaseUrl || (await resolveSitemapBaseUrl(request))

  const [studies, dbPages] = await Promise.all([
    db
      .select({
        slug: caseStudies.slug,
        title: caseStudies.title,
        coverImage: caseStudies.coverImage,
        coverImageAlt: caseStudies.coverImageAlt,
        updatedAt: caseStudies.updatedAt,
      })
      .from(caseStudies)
      .where(eq(caseStudies.status, 'published'))
      .orderBy(desc(caseStudies.updatedAt))
      .catch(() => []),
    db.select().from(pageMetadata).catch(() => []),
  ])

  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  const entries: SitemapUrlEntry[] = []

  for (const study of studies) {
    if (!study.slug) continue
    const routePath = `/case-study/${study.slug}`
    const existing = dbPageMap.get(routePath)

    if (existing && (!existing.sitemapIncluded || !existing.robotsIndex)) {
      continue
    }

    const images: SitemapImageItem[] = []
    if (study.coverImage && typeof study.coverImage === 'string' && study.coverImage.trim()) {
      const rawImg = study.coverImage.trim()
      const fullImg = rawImg.startsWith('http')
        ? rawImg
        : `${baseUrl}${rawImg.startsWith('/') ? '' : '/'}${rawImg}`
      images.push({
        loc: fullImg,
        title: study.title,
        caption: study.coverImageAlt || study.title,
      })
    }

    entries.push({
      loc: `${baseUrl}${routePath}`,
      lastmod: formatDate(study.updatedAt || existing?.updatedAt),
      changefreq: existing?.sitemapChangefreq || 'monthly',
      priority: existing?.sitemapPriority || '0.8',
      images,
    })
  }

  return { baseUrl, entries }
}

/**
 * Generates XML for Case Studies (/case-study-sitemap.xml)
 */
export async function generateCaseStudySitemapXml(
  customBaseUrl?: string,
  request?: Request | null
): Promise<string> {
  const { entries } = await getCaseStudySitemapData(customBaseUrl, request)
  return formatUrlsetXml(entries)
}

/**
 * Retrieves raw data for Categories (/category-sitemap.xml)
 */
export async function getCategorySitemapData(
  customBaseUrl?: string,
  request?: Request | null
): Promise<{ baseUrl: string; entries: SitemapUrlEntry[] }> {
  const baseUrl = customBaseUrl || (await resolveSitemapBaseUrl(request))

  const categories = await db
    .select({
      slug: blogCategories.slug,
      updatedAt: blogCategories.updatedAt,
    })
    .from(blogCategories)
    .orderBy(blogCategories.displayOrder)
    .catch(() => [])

  const entries: SitemapUrlEntry[] = categories.map((cat) => ({
    loc: `${baseUrl}/blog/category/${cat.slug}`,
    lastmod: formatDate(cat.updatedAt),
    changefreq: 'weekly',
    priority: '0.7',
  }))

  return { baseUrl, entries }
}

/**
 * Generates XML for Categories (/category-sitemap.xml)
 */
export async function generateCategorySitemapXml(
  customBaseUrl?: string,
  request?: Request | null
): Promise<string> {
  const { entries } = await getCategorySitemapData(customBaseUrl, request)
  return formatUrlsetXml(entries)
}

/**
 * Formats an array of URL entries into standard <urlset> XML with optional Google Video & Image extensions
 */
function formatUrlsetXml(entries: SitemapUrlEntry[]): string {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
  xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"\n'
  xml += '        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'

  for (const entry of entries) {
    xml += '  <url>\n'
    xml += `    <loc>${escapeXml(entry.loc)}</loc>\n`
    xml += `    <lastmod>${entry.lastmod}</lastmod>\n`
    if (entry.changefreq) {
      xml += `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>\n`
    }
    if (entry.priority) {
      xml += `    <priority>${escapeXml(entry.priority)}</priority>\n`
    }

    // Google Image Sitemap extension (meaningful editorial content images only, never design assets)
    if (entry.images && entry.images.length > 0) {
      for (const img of entry.images) {
        if (!img.loc) continue
        xml += '    <image:image>\n'
        xml += `      <image:loc>${escapeXml(img.loc)}</image:loc>\n`
        if (img.title) {
          xml += `      <image:title>${escapeXml(img.title)}</image:title>\n`
        }
        if (img.caption) {
          xml += `      <image:caption>${escapeXml(img.caption)}</image:caption>\n`
        }
        xml += '    </image:image>\n'
      }
    }

    // Google Video Sitemap extension (genuine video assets with verified titles & duration)
    if (entry.videos && entry.videos.length > 0) {
      for (const vid of entry.videos) {
        if (!vid.thumbnailLoc || !vid.title) continue
        xml += '    <video:video>\n'
        xml += `      <video:thumbnail_loc>${escapeXml(vid.thumbnailLoc)}</video:thumbnail_loc>\n`
        xml += `      <video:title>${escapeXml(vid.title)}</video:title>\n`
        xml += `      <video:description>${escapeXml(vid.description)}</video:description>\n`
        if (vid.contentLoc) {
          xml += `      <video:content_loc>${escapeXml(vid.contentLoc)}</video:content_loc>\n`
        }
        if (vid.playerLoc) {
          xml += `      <video:player_loc>${escapeXml(vid.playerLoc)}</video:player_loc>\n`
        }
        if (vid.duration) {
          xml += `      <video:duration>${vid.duration}</video:duration>\n`
        }
        xml += '    </video:video>\n'
      }
    }

    xml += '  </url>\n'
  }

  xml += '</urlset>'
  return xml
}

/**
 * Detects whether the incoming request is from a human browser desiring an HTML preview,
 * rather than a search engine bot, crawler, or explicit XML consumer.
 */
export function shouldServeHtmlSitemap(request: Request): boolean {
  try {
    const url = new URL(request.url)
    if (
      url.searchParams.get('format') === 'xml' ||
      url.searchParams.get('raw') === 'true' ||
      url.searchParams.get('raw') === '1'
    ) {
      return false
    }

    const userAgent = (request.headers.get('user-agent') || '').toLowerCase()
    const isBotOrCrawler =
      userAgent.includes('googlebot') ||
      userAgent.includes('bingbot') ||
      userAgent.includes('slurp') ||
      userAgent.includes('duckduckbot') ||
      userAgent.includes('baiduspider') ||
      userAgent.includes('yandex') ||
      userAgent.includes('sitemap') ||
      userAgent.includes('crawler') ||
      userAgent.includes('spider') ||
      userAgent.includes('curl') ||
      userAgent.includes('wget') ||
      userAgent.includes('python') ||
      userAgent.includes('httpie') ||
      userAgent.includes('postman') ||
      userAgent.includes('ahrefs') ||
      userAgent.includes('semrush') ||
      userAgent.includes('screaming frog')

    if (isBotOrCrawler) {
      return false
    }

    const accept = request.headers.get('accept') || ''
    return accept.includes('text/html')
  } catch {
    return false
  }
}

// Re-export HTML preview renderers (decoupled into sitemapHtmlRenderer.ts to preserve < 600 line limit)
export { renderSitemapIndexHtml, renderUrlsetHtml } from './sitemapHtmlRenderer'

/**
 * High-level multi-sitemap stats for Admin Overview
 */
export async function getMultiSitemapSummary() {
  const baseUrl = await resolveSitemapBaseUrl()

  const [dbPages, publishedBlogs, categories] = await Promise.all([
    db.select().from(pageMetadata).catch(() => []),
    db
      .select({ id: blogPosts.id, updatedAt: blogPosts.updatedAt })
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(desc(blogPosts.updatedAt))
      .catch(() => []),
    db
      .select({ id: blogCategories.id, updatedAt: blogCategories.updatedAt })
      .from(blogCategories)
      .orderBy(desc(blogCategories.updatedAt))
      .catch(() => []),
  ])

  const discovered = scanFilesystemRoutes()
  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  let pageCount = 0
  for (const route of discovered) {
    if (route.routePath.includes('[') || route.routePath.includes('/preview')) continue
    if (route.routePath.startsWith('/blog')) continue

    const existing = dbPageMap.get(route.routePath)
    const isIncluded = existing
      ? existing.sitemapIncluded && existing.robotsIndex
      : route.category !== 'account' && route.category !== 'admin'

    if (isIncluded) pageCount++
  }

  let postCount = 0
  for (const post of publishedBlogs) {
    const existing =
      dbPageMap.get(`/post/${(post as any).slug}`) ||
      dbPageMap.get(`/blog/${(post as any).slug}`)
    if (existing && (!existing.sitemapIncluded || !existing.robotsIndex)) continue
    postCount++
  }

  return {
    baseUrl,
    sitemaps: [
      {
        id: 'index',
        title: 'Sitemap Index',
        subpath: '/sitemap.xml',
        fullUrl: `${baseUrl}/sitemap.xml`,
        count: 3,
        countLabel: '3 Sub-Sitemaps',
        badge: 'Master Index',
        badgeColor: 'bg-purple-100 text-purple-800',
        description: 'Root index referenced by robots.txt and submitted to Google Search Console.',
      },
      {
        id: 'pages',
        title: 'Pages Sitemap',
        subpath: '/page-sitemap.xml',
        fullUrl: `${baseUrl}/page-sitemap.xml`,
        count: pageCount,
        countLabel: `${pageCount} URLs`,
        badge: 'Core Pages',
        badgeColor: 'bg-emerald-100 text-emerald-800',
        description: 'Institutional frontend routes (home, programmes, fees, about, legal).',
      },
      {
        id: 'posts',
        title: 'Blog Posts Sitemap',
        subpath: '/post-sitemap.xml',
        fullUrl: `${baseUrl}/post-sitemap.xml`,
        count: postCount,
        countLabel: `${postCount} Articles`,
        badge: 'Editorial',
        badgeColor: 'bg-amber-100 text-amber-800',
        description: 'All published articles, tutorials, guides, and agentic design essays.',
      },
      {
        id: 'categories',
        title: 'Categories Sitemap',
        subpath: '/category-sitemap.xml',
        fullUrl: `${baseUrl}/category-sitemap.xml`,
        count: categories.length,
        countLabel: `${categories.length} Categories`,
        badge: 'Taxonomy',
        badgeColor: 'bg-blue-100 text-blue-800',
        description: 'Curated blog topic archives and category hubs.',
      },
    ],
  }
}
