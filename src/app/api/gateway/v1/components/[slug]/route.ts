import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import {
  getComponentForAi,
  updateComponentForAi,
  deleteComponentForAi,
} from '@/lib/ai-gateway/services/componentService'
import { logAiAudit } from '@/lib/ai-gateway/auditService'

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-api-key',
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const auth = await verifyAiGatewayRequest(req, 'components:read')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await getComponentForAi(slug)
  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const auth = await verifyAiGatewayRequest(req, 'components:write')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const body = await req.json().catch(() => ({}))
  const result = await updateComponentForAi(slug, body)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:components:update',
    status: result.success ? 'success' : 'error',
    endpoint: `/api/gateway/v1/components/${slug}`,
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const auth = await verifyAiGatewayRequest(req, 'components:delete')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const result = await deleteComponentForAi(slug)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:components:delete',
    status: result.success ? 'success' : 'error',
    endpoint: `/api/gateway/v1/components/${slug}`,
    details: { code: result.code },
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
