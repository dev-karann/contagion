import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'
import { htmlToPlainText } from '@/lib/htmlUtils'

export interface SmtpConfigOverride {
  host: string
  port?: number
  user?: string
  password?: string
  secure?: boolean
  fromName?: string
  fromEmail?: string
}

export interface SecondarySmtpConfig {
  host: string
  port: number
  user: string
  password?: string
  fromName: string
  fromEmail: string
  secure: boolean
  enabled: boolean
  profileName?: string
}

export interface SavedSmtpRelay {
  id: string
  name: string
  host: string
  port: number
  user: string
  password?: string
  fromName: string
  fromEmail: string
  secure: boolean
  createdAt: string
}

export interface OutboundEmailPayload {
  to: string | string[]
  subject: string
  html: string
  text?: string
  fromName?: string
  fromEmail?: string
  replyTo?: string
  metadata?: Record<string, unknown>
  smtpOverride?: SmtpConfigOverride
}

export interface OutboundEmailResult {
  success: boolean
  message: string
  messageId?: string
  driver: 'smtp' | 'webhook'
  details?: Record<string, unknown>
}

export async function resolveSmtpHost(
  rawHost: string
): Promise<{ resolvedHost: string; isIp: boolean }> {
  const clean = rawHost
    .replace(/^https?:\/\//i, '')
    .replace(/^smtp:\/\//i, '')
    .replace(/@/g, '.')
    .trim()
  if (!clean) return { resolvedHost: '127.0.0.1', isIp: true }

  const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(clean)
  if (isIp) return { resolvedHost: clean, isIp: true }

  try {
    const dns = await import('dns')
    const addresses = await dns.promises.resolve4(clean)
    if (addresses && addresses.length > 0) {
      return { resolvedHost: addresses[0], isIp: true }
    }
  } catch {
    // Fallback to raw hostname
  }

  return { resolvedHost: clean, isIp: false }
}

/**
 * Server-only outbound email dispatcher (never export directly from a 'use server' file).
 */
export async function sendOutboundEmail(
  payload: OutboundEmailPayload
): Promise<OutboundEmailResult> {
  try {
    const settings = await fetchInternalCampusSettings()
    const override = payload.smtpOverride
    const isOverride = Boolean(override?.host && override.host.trim().length > 0)

    const driver = isOverride ? 'smtp' : settings.emailDriver || 'smtp'

    const recipient = Array.isArray(payload.to) ? payload.to.join(', ') : payload.to.trim()
    if (!recipient) {
      return {
        success: false,
        message: 'No recipient email specified.',
        driver,
      }
    }

    const fromName =
      payload.fromName?.trim() ||
      (isOverride && override?.fromName?.trim()) ||
      settings.smtpFromName ||
      'Studio Incubator'
    const fromEmail =
      payload.fromEmail?.trim() ||
      (isOverride && override?.fromEmail?.trim()) ||
      settings.smtpFromEmail ||
      'hello@studioincubator.com'
    const subject = payload.subject.trim() || 'Notification from Studio Incubator'

    const envUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || ''
    const siteBaseUrl = (
      envUrl && !envUrl.includes('localhost') ? envUrl : 'https://studioincubator.com'
    ).replace(/\/$/, '')

    let normalizedHtml = payload.html || ''
    if (normalizedHtml) {
      normalizedHtml = normalizedHtml.replace(
        /src=["']https?:\/\/uploads\/([^"']+)["']/gi,
        (_m, p) => `src="${siteBaseUrl}/uploads/${p}"`
      )
      normalizedHtml = normalizedHtml.replace(
        /src=["']https?:\/\/localhost:\d+\/([^"']+)["']/gi,
        (_m, p) => `src="${siteBaseUrl}/${p}"`
      )
      normalizedHtml = normalizedHtml.replace(
        /\bsrc=(["'])(\/(?!\/)[^"']+)\1/gi,
        (_m, q, p) => `src=${q}${siteBaseUrl}${p}${q}`
      )
      normalizedHtml = normalizedHtml.replace(
        /src=["']\.\.\/email-assets\/([^"']+)["']/gi,
        (_m, p) => `src="${siteBaseUrl}/email-assets/${p}"`
      )
      normalizedHtml = normalizedHtml.replace(
        /src=["']email-assets\/([^"']+)["']/gi,
        (_m, p) => `src="${siteBaseUrl}/email-assets/${p}"`
      )
      normalizedHtml = normalizedHtml.replace(
        /url\(["']?(\/(?!\/)[^"')]+)["']?\)/gi,
        (_m, p) => `url('${siteBaseUrl}${p}')`
      )
      normalizedHtml = normalizedHtml.replace(
        /\bbackground=(["'])(\/(?!\/)[^"']+)\1/gi,
        (_m, q, p) => `background=${q}${siteBaseUrl}${p}${q}`
      )
    }

    const html = normalizedHtml
    const text = payload.text || htmlToPlainText(html)

    if (driver === 'webhook') {
      const webhookUrl = (settings.emailWebhookUrl || '').trim()
      if (!webhookUrl || !webhookUrl.startsWith('http')) {
        return {
          success: false,
          message:
            'n8n Webhook Mailer is selected, but no valid Webhook URL is configured in Admin Settings.',
          driver: 'webhook',
        }
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }
      if (settings.emailWebhookSecret?.trim()) {
        headers['Authorization'] = `Bearer ${settings.emailWebhookSecret.trim()}`
        headers['X-Webhook-Secret'] = settings.emailWebhookSecret.trim()
      }

      const n8nPayload = {
        event: 'email.send',
        to: recipient,
        fromName,
        fromEmail,
        subject,
        html,
        text,
        replyTo: payload.replyTo || fromEmail,
        metadata: payload.metadata || {},
        timestamp: new Date().toISOString(),
      }

      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(n8nPayload),
        signal: AbortSignal.timeout(15000),
      })

      if (res.ok) {
        return {
          success: true,
          message: `Dispatched successfully via n8n Webhook Mailer (HTTP ${res.status}).`,
          driver: 'webhook',
        }
      } else {
        const errorText = await res.text().catch(() => '')
        return {
          success: false,
          message: `n8n webhook returned HTTP ${res.status}: ${errorText.slice(0, 200)}`,
          driver: 'webhook',
        }
      }
    }

    const rawHost = (isOverride ? override?.host : settings.smtpHost)?.trim() || ''
    if (!rawHost) {
      return {
        success: false,
        message: isOverride
          ? 'Secondary SMTP relay selected, but host is empty.'
          : 'SMTP is selected as email driver, but no SMTP Host is configured in Admin Settings.',
        driver: 'smtp',
      }
    }

    const cleanHost = rawHost
      .replace(/^https?:\/\//i, '')
      .replace(/^smtp:\/\//i, '')
      .replace(/@/g, '.')
    const port = Number(isOverride ? override?.port : settings.smtpPort) || 587
    const isSecure = Boolean(isOverride ? override?.secure : settings.smtpSecure) || port === 465

    const dns = await import('dns')
    if (typeof dns.setDefaultResultOrder === 'function') {
      dns.setDefaultResultOrder('ipv4first')
    }

    const nodemailer = await import('nodemailer')
    const isGmail =
      cleanHost.toLowerCase().includes('gmail') || cleanHost.toLowerCase().includes('googlemail')
    const authUser = (isOverride ? override?.user : settings.smtpUser)?.trim() || ''
    const rawPassword = isOverride ? override?.password || '' : settings.smtpPassword || ''
    const cleanPassword = rawPassword ? rawPassword.replace(/\s+/g, '') : ''

    let transportConfig: Record<string, unknown>

    if (isGmail && port !== 587) {
      transportConfig = {
        service: 'gmail',
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: authUser
          ? {
              user: authUser,
              pass: cleanPassword,
            }
          : undefined,
        tls: {
          rejectUnauthorized: false,
        },
      }
    } else {
      const { resolvedHost, isIp } = await resolveSmtpHost(cleanHost)
      transportConfig = {
        host: resolvedHost,
        port,
        secure: isSecure,
        family: 4,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
        auth: authUser
          ? {
              user: authUser,
              pass: cleanPassword,
            }
          : undefined,
        tls: {
          servername: isIp ? cleanHost : undefined,
          rejectUnauthorized: false,
        },
      }
    }

    const transporter = nodemailer.createTransport(transportConfig as any)

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail || authUser}>`,
      to: recipient,
      replyTo: payload.replyTo || fromEmail,
      subject,
      text,
      html,
    })

    return {
      success: true,
      message: `Dispatched successfully via ${isOverride ? 'Secondary SMTP Relay' : 'Direct SMTP'} (${info.messageId || 'sent'}).`,
      messageId: info.messageId,
      driver: 'smtp',
    }
  } catch (err: any) {
    console.error('[sendOutboundEmail] Failed to dispatch email:', err)
    return {
      success: false,
      message: err.message || 'Failed to dispatch outbound email',
      driver: 'smtp',
    }
  }
}
