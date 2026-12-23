import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import {
  listCategoriesForAi,
  createCategoryForAi,
  listTagsForAi,
  createTagForAi,
} from '@/lib/ai-gateway/services/taxonomyService'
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
  const auth = await verifyAiGatewayRequest(req, 'categories:read')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') // 'categories' | 'tags'

  if (type === 'tags') {
    const result = await listTagsForAi()
    return NextResponse.json(result, { headers: CORS_HEADERS })
  }

  const result = await listCategoriesForAi()
  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  const auth = await verifyAiGatewayRequest(req, 'categories:write')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const body = await req.json().catch(() => ({}))
  const isTag = body.entity === 'tag' || body.type === 'tag'
  const result = isTag ? await createTagForAi(body) : await createCategoryForAi(body)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: isTag ? 'rest:tags:create' : 'rest:categories:create',
    status: result.success ? 'success' : 'error',
    endpoint: '/api/gateway/v1/taxonomy',
    details: { name: body.name, entity: isTag ? 'tag' : 'category' },
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
