import { NextResponse } from 'next/server'
import {
  generateCategorySitemapXml,
  getCategorySitemapData,
  renderUrlsetHtml,
  shouldServeHtmlSitemap,
} from '@/lib/seo/sitemapGenerator'
import { getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export async function GET(request: Request) {
  const baseUrl = getBaseUrlFromRequest(request)

  if (shouldServeHtmlSitemap(request)) {
    const { entries } = await getCategorySitemapData(baseUrl, request)
    const rawXmlUrl = `${baseUrl}/category-sitemap.xml?format=xml`
    const html = renderUrlsetHtml(
      'Categories Sitemap',
      'This sub-sitemap contains curated blog topic archives and category hubs.',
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

  const xml = await generateCategorySitemapXml(baseUrl, request)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
