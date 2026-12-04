import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import { auditBlogForAi } from '@/lib/ai-gateway/services/blogService'
import { logAiAudit } from '@/lib/ai-gateway/auditService'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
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

  const result = await auditBlogForAi(parseIdentifier(id))

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:blogs:audit',
    status: result.success ? 'success' : 'error',
    endpoint: `/api/gateway/v1/blogs/${id}/audit`,
    details: { articleId: id },
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
