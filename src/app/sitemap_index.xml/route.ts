import { NextResponse } from 'next/server'
import {
  generateSitemapIndexXml,
  getSitemapIndexData,
  renderSitemapIndexHtml,
  shouldServeHtmlSitemap,
} from '@/lib/seo/sitemapGenerator'
import { getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export async function GET(request: Request) {
  const baseUrl = getBaseUrlFromRequest(request)

  if (shouldServeHtmlSitemap(request)) {
    const { sitemaps } = await getSitemapIndexData(baseUrl, request)
    const rawXmlUrl = `${baseUrl}/sitemap_index.xml?format=xml`
    const html = renderSitemapIndexHtml(sitemaps, rawXmlUrl)

    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  }

  const xml = await generateSitemapIndexXml(baseUrl, request)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
