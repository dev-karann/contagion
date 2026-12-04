import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import { listBlogsForAi, createBlogForAi } from '@/lib/ai-gateway/services/blogService'
import { logAiAudit } from '@/lib/ai-gateway/auditService'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(req: NextRequest) {
  const auth = await verifyAiGatewayRequest(req, 'blogs:read')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const { searchParams } = new URL(req.url)
  const result = await listBlogsForAi({
    search: searchParams.get('search') || undefined,
    categorySlug: searchParams.get('categorySlug') || undefined,
    status: searchParams.get('status') || undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined,
  })

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:blogs:list',
    status: result.success ? 'success' : 'error',
    endpoint: '/api/gateway/v1/blogs',
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const targetScope = body.status === 'published' ? 'blogs:publish' : body.status === 'scheduled' ? 'blogs:schedule' : 'blogs:create'
  
  const auth = await verifyAiGatewayRequest(req, targetScope)
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await createBlogForAi(body, auth.apiKey.id, auth.settings)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:blogs:create',
    status: result.success ? 'success' : 'error',
    endpoint: '/api/gateway/v1/blogs',
    details: { code: result.code, title: body.title },
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
