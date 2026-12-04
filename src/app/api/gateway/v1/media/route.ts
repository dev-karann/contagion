import { NextRequest, NextResponse } from 'next/server'
import { verifyAiGatewayRequest } from '@/lib/ai-gateway/authMiddleware'
import { searchMediaForAi, uploadMediaFromUrl } from '@/lib/ai-gateway/services/mediaService'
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
  const auth = await verifyAiGatewayRequest(req, 'media:read')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q') || searchParams.get('query') || undefined
  const folderSlug = searchParams.get('folder') || 'blog-assets'

  const result = await searchMediaForAi(query, folderSlug)
  return NextResponse.json(result, { headers: CORS_HEADERS })
}

export async function POST(req: NextRequest) {
  const auth = await verifyAiGatewayRequest(req, 'media:upload')
  if (!auth.authenticated) {
    return NextResponse.json(auth.error, { status: 403, headers: CORS_HEADERS })
  }

  const body = await req.json().catch(() => ({}))
  const result = await uploadMediaFromUrl(body)

  await logAiAudit({
    apiKeyId: auth.apiKey.id,
    action: 'rest:media:upload',
    status: result.success ? 'success' : 'error',
    endpoint: '/api/gateway/v1/media',
    details: { url: result.url, filename: result.filename },
  })

  return NextResponse.json(result, { headers: CORS_HEADERS })
}
