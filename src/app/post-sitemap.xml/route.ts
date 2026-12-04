import { NextResponse } from 'next/server'
import {
  generatePostSitemapXml,
  getPostSitemapData,
  renderUrlsetHtml,
  shouldServeHtmlSitemap,
} from '@/lib/seo/sitemapGenerator'
import { getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export async function GET(request: Request) {
  const baseUrl = getBaseUrlFromRequest(request)

  if (shouldServeHtmlSitemap(request)) {
    const { entries } = await getPostSitemapData(baseUrl, request)
    const rawXmlUrl = `${baseUrl}/post-sitemap.xml?format=xml`
    const html = renderUrlsetHtml(
      'Blog Posts Sitemap',
      'This sub-sitemap contains all published editorial thought leadership articles, design guides, and agentic AI essays.',
      entries,
      rawXmlUrl
    )

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  }

  const xml = await generatePostSitemapXml(baseUrl, request)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
