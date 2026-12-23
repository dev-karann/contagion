import { NextResponse } from 'next/server'
import {
  generateCaseStudySitemapXml,
  getCaseStudySitemapData,
  renderUrlsetHtml,
  shouldServeHtmlSitemap,
} from '@/lib/seo/sitemapGenerator'
import { getBaseUrlFromRequest } from '@/lib/seo/siteUrl'

export const dynamic = 'force-dynamic'
export const revalidate = 3600

export async function GET(request: Request) {
  const baseUrl = getBaseUrlFromRequest(request)

  if (shouldServeHtmlSitemap(request)) {
    const { entries } = await getCaseStudySitemapData(baseUrl, request)
    const rawXmlUrl = `${baseUrl}/case-study-sitemap.xml?format=xml`
    const html = renderUrlsetHtml(
      'Case Studies Sitemap',
      'This sub-sitemap contains all published case study pages.',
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

  const xml = await generateCaseStudySitemapXml(baseUrl, request)

  return new NextResponse(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
