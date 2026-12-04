import { NextRequest } from 'next/server'
import { GET as getHandler } from '@/app/api/forms/submissions/route'

export const dynamic = 'force-dynamic'

interface RouteContext {
  params: Promise<{ slug: string }>
}

export async function GET(req: NextRequest, { params }: RouteContext) {
  const { slug } = await params
  const url = new URL(req.url)
  url.searchParams.set('form', slug)
  const forwardedReq = new NextRequest(url, { headers: req.headers })
  return getHandler(forwardedReq)
}

