import { NextResponse } from 'next/server'
import {
  generatePageSitemapXml,
  getPageSitemapData,
  renderUrlsetHtml,
  shouldServeHtmlSitemap,
} from '@/lib/seo/sitemapGenerator'
import { getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export async function GET(request: Request) {
  const baseUrl = getBaseUrlFromRequest(request)

  if (shouldServeHtmlSitemap(request)) {
    const { entries } = await getPageSitemapData(baseUrl, request)
    const rawXmlUrl = `${baseUrl}/page-sitemap.xml?format=xml`
    const html = renderUrlsetHtml(
      'Core Pages Sitemap',
      'This sub-sitemap contains all active institutional, marketing, and curriculum pages.',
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

  const xml = await generatePageSitemapXml(baseUrl, request)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
