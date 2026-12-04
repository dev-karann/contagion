import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import { getBlogForAi, updateBlogForAi, deleteBlogForAi } from '@/lib/ai-gateway/services/blogService'
import { logAiAudit } from '@/lib/ai-gateway/auditService'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

function parseIdentifier(idParam: string) {
  if (/^\d+$/.test(idParam)) {
    return { id: parseInt(idParam) }
  }
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idParam)) {
    return { uuid: idParam }
  }
  return { slug: idParam }
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const auth = await verifyAiGatewayRequest(req, 'blogs:read')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await getBlogForAi(parseIdentifier(id))
  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const body = await req.json().catch(() => ({}))
  const targetScope = body.status === 'published' ? 'blogs:publish' : 'blogs:update'

  const auth = await verifyAiGatewayRequest(req, targetScope)
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await updateBlogForAi(parseIdentifier(id), body, auth.settings)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:blogs:update',
    status: result.success ? 'success' : 'error',
    endpoint: `/api/gateway/v1/blogs/${id}`,
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  const auth = await verifyAiGatewayRequest(req, 'blogs:delete')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await deleteBlogForAi(parseIdentifier(id))

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:blogs:delete',
    status: result.success ? 'success' : 'error',
    endpoint: `/api/gateway/v1/blogs/${id}`,
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
