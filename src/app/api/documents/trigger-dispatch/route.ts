import { NextRequest, NextResponse } from 'next/server'
import { dispatchDocumentLinkAction } from '@/app/(admin)/_actions/documentActions'
import { verifyDocumentApiAuth } from '@/lib/documentApiAuth'

export const dynamic = 'force-dynamic'

/**
 * Custom Webhook Trigger Endpoint for Document Deliveries.
 * Requires active Admin session OR API key (via x-api-key, Bearer, or ?key=).
 *
 * Usage:
 * - Admin can click in browser or WhatsApp:
 *   GET /api/documents/trigger-dispatch?token=si_doc_...&channel=email
 * - n8n, Zapier, Slack, or webhook automation:
 *   POST /api/documents/trigger-dispatch
 *   Body / Params: { token: 'si_doc_...', channel: 'email' | 'whatsapp' | 'n8n' }
 */
export async function GET(req: NextRequest) {
  return handleDispatch(req)
}

export async function POST(req: NextRequest) {
  return handleDispatch(req)
}

async function handleDispatch(req: NextRequest) {
  try {
    // 1. Verify User Login / API Key Authentication
    const auth = await verifyDocumentApiAuth(req)
    if (!auth.authorized) {
      return respond(
        req,
        {
          success: false,
          error: auth.error || 'Unauthorized: Admin authentication or valid API key required.',
        },
        401
      )
    }

    const url = new URL(req.url)
    let token = url.searchParams.get('token') || ''
    let channel = (url.searchParams.get('channel') || 'email') as 'email' | 'whatsapp' | 'n8n'
    let customWebhookUrl = url.searchParams.get('webhookUrl') || undefined

    // If POST, also check JSON body
    if (req.method === 'POST') {
      try {
        const body = await req.json()
        if (body?.token) token = String(body.token).trim()
        if (body?.channel) channel = body.channel
        if (body?.webhookUrl) customWebhookUrl = String(body.webhookUrl).trim()
      } catch {}
    }

    if (!token) {
      return respond(
        req,
        { success: false, error: 'Document token is required (?token=si_doc_...)' },
        400
      )
    }

    const result = await dispatchDocumentLinkAction({
      token,
      channel,
      triggeredBy: auth.user ? `admin (${auth.user.name})` : 'webhook_url',
      customWebhookUrl,
    })

    if (!result.success) {
      return respond(req, result as unknown as Record<string, unknown>, 400)
    }

    return respond(req, result as unknown as Record<string, unknown>, 200)
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return respond(req, { success: false, error: errorMsg }, 500)
  }
}

function respond(req: NextRequest, data: Record<string, unknown>, status = 200) {
  const accept = req.headers.get('accept') || ''
  const isHtml = accept.includes('text/html')

  if (isHtml) {
    const isSuccess = data.success !== false
    const recipient = (data.recipientName as string) || (data.recipientEmail as string) || 'Candidate'
    const recipientEmail = (data.recipientEmail as string) || ''
    const downloadUrl = (data.downloadUrl as string) || ''
    const message = (data.message as string) || (data.error as string) || ''

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${isSuccess ? 'Dispatch Triggered' : 'Dispatch Failed'} — Studio Incubator</title>
  <style>
    body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #f4f4f4; color: #132855; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
    .card { max-width: 540px; width: 90%; background: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; padding: 36px 32px; box-shadow: 0 20px 40px -10px rgba(19,40,85,0.12); text-align: left; }
    .badge { display: inline-flex; align-items: center; gap: 6px; font-family: monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px; }
    .badge.success { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge.error { background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; }
    .dot { width: 6px; height: 6px; border-radius: 50%; }
    .badge.success .dot { background: #10b981; }
    .badge.error .dot { background: #ef4444; }
    h1 { font-size: 24px; font-weight: 800; margin: 16px 0 8px; color: #132855; letter-spacing: -0.02em; }
    p { font-size: 14.5px; line-height: 1.6; color: #475569; margin: 0 0 16px; }
    .details { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px 18px; margin: 20px 0; font-size: 13px; line-height: 1.5; color: #334155; }
    .btn { display: inline-block; background: #fffc6a; color: #132855; font-weight: 800; font-size: 14px; padding: 12px 24px; border-radius: 9999px; text-decoration: none; border: none; cursor: pointer; transition: transform 0.1s; }
    .btn:hover { background: #fff940; }
    .btn-secondary { background: #ffffff; border: 1px solid #cbd5e1; color: #132855; margin-left: 10px; }
    .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; font-size: 11.5px; font-family: monospace; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge ${isSuccess ? 'success' : 'error'}">
      <span class="dot"></span>
      ${isSuccess ? 'Dispatch Succeeded' : 'Dispatch Blocked'}
    </div>
    <h1>${isSuccess ? 'Programme Guide Dispatched' : 'Could Not Dispatch Document'}</h1>
    <p>${message}</p>
    
    ${
      isSuccess
        ? `<div class="details">
            <div><strong>Recipient:</strong> ${recipient} &lt;${recipientEmail}&gt;</div>
            <div style="margin-top: 6px;"><strong>Dispatched At:</strong> ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
            ${downloadUrl ? `<div style="margin-top: 6px; word-break: break-all;"><strong>Download Link:</strong> <a href="${downloadUrl}" target="_blank" style="color: #2563eb;">${downloadUrl}</a></div>` : ''}
          </div>`
        : ''
    }

    <div style="margin-top: 24px;">
      <a href="/admin/documents" class="btn">Open Documents Console &rarr;</a>
      ${downloadUrl ? `<a href="${downloadUrl}" target="_blank" class="btn btn-secondary">Test Download Link</a>` : ''}
    </div>

    <div class="footer">
      Studio Incubator Dispatch Webhook &bull; Shivajinagar, Pune
    </div>
  </div>
</body>
</html>`
    return new NextResponse(html, {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
      },
    })
  }

  return NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'private, no-cache, no-store, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  })
}
