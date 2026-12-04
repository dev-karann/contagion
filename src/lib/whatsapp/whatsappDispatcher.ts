import { db } from '@/db'
import { campusSettings } from '@/db/schema'

export interface SendWhatsAppParams {
  phone: string
  message: string
  imageUrl?: string | null
  metadata?: Record<string, unknown>
}

export interface SendWhatsAppResult {
  success: boolean
  whatsappId?: string
  status?: number
  data?: unknown
  error?: string
}

/**
 * Formats any raw input phone number (e.g. "+91 70305 08822", "7030508822", "917030508822")
 * into the exact WhatsApp JID format required by GoWA:
 * e.g. "917030508822@s.whatsapp.net"
 */
export function formatWhatsAppJid(phone: string): string {
  if (!phone) return ''
  let phoneDigits = phone.toString().replace(/[^0-9]/g, '')
  if (!phoneDigits) return ''

  // If 10 digits without country code, prefix with Indian country code "91"
  if (!phoneDigits.startsWith('91') && phoneDigits.length !== 12) {
    phoneDigits = '91' + phoneDigits
  }

  return `${phoneDigits}@s.whatsapp.net`
}

/**
 * Formats a phone number for clean human-readable UI display (+91 XXXXX XXXXX)
 */
export function formatPhoneForDisplay(phone: string): string {
  if (!phone) return ''
  const digits = phone.replace(/[^0-9]/g, '')
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`
  }
  return phone.trim()
}

/**
 * Dispatches an outbound WhatsApp text message via self-hosted GoWA multi-device gateway.
 * Endpoint: POST https://wa.qquench.com/send/message
 * Auth: HTTP Basic Auth (username & password configured in Settings)
 * Body: { phone: "<whatsappId>@s.whatsapp.net", message: "<text>" }
 */
export async function sendOutboundWhatsApp({
  phone,
  message,
  imageUrl,
  metadata = {},
}: SendWhatsAppParams): Promise<SendWhatsAppResult> {
  try {
    if (!phone || !phone.trim()) {
      return { success: false, error: 'Recipient phone number is required.' }
    }
    if (!message || !message.trim()) {
      return { success: false, error: 'Message content cannot be empty.' }
    }

    const whatsappId = formatWhatsAppJid(phone)
    if (!whatsappId || whatsappId === '@s.whatsapp.net') {
      return { success: false, error: `Invalid phone number format: "${phone}"` }
    }

    // Fetch live gateway configuration from database
    let webhookUrl = 'https://wa.qquench.com/send/message'
    let username = 'qquench'
    let password = ''
    let isEnabled = true

    try {
      const [settings] = await db.select().from(campusSettings).limit(1)
      if (settings) {
        if (settings.whatsappEnabled === false) {
          console.warn('[WhatsApp Dispatcher] Dispatch skipped: WhatsApp is disabled in Settings.')
          return { success: false, error: 'WhatsApp automated dispatch is disabled in Settings.' }
        }
        if ((metadata.isAdminAlert === true || metadata.recipient === 'admin') && settings.whatsappAdminAlertsEnabled === false) {
          console.warn('[WhatsApp Dispatcher] Admin alert skipped: Master toggle whatsappAdminAlertsEnabled is OFF in Settings.')
          return { success: false, error: 'Admissions Desk WhatsApp alerts are disabled in Settings (Master Switch is OFF).' }
        }
        if (settings.whatsappWebhookUrl) {
          webhookUrl = settings.whatsappWebhookUrl.trim()
        }
        if (settings.whatsappUsername) {
          username = settings.whatsappUsername.trim()
        }
        if (settings.whatsappPassword) {
          password = settings.whatsappPassword.trim()
        }
      }
    } catch (dbErr) {
      console.warn('[WhatsApp Dispatcher] Could not read campusSettings, using fallback defaults:', dbErr)
    }

    if (!isEnabled) {
      return { success: false, error: 'WhatsApp dispatch is disabled.' }
    }

    // Build Basic Auth header
    const authHeader = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`
    const cleanImageUrl = imageUrl?.trim()

    // -------------------------------------------------------------------------
    // OPTION A: Outbound Media Dispatch with Image Attachment via GoWA /send/image
    // -------------------------------------------------------------------------
    if (cleanImageUrl) {
      let imageEndpoint = webhookUrl.replace(/\/send\/message\/?$/, '/send/image')
      if (!imageEndpoint.includes('/send/image')) {
        const base = webhookUrl.replace(/\/+$/, '')
        imageEndpoint = `${base}/send/image`
      }

      console.info(
        `[WhatsApp Dispatcher] Dispatching media image to ${whatsappId} via ${imageEndpoint} (image: ${cleanImageUrl})`
      )

      try {
        const formData = new FormData()
        formData.append('phone', whatsappId)
        if (message && message.trim()) {
          formData.append('caption', message.trim())
        }
        formData.append('image_url', cleanImageUrl)
        formData.append('compress', 'true')

        const mediaRes = await fetch(imageEndpoint, {
          method: 'POST',
          headers: {
            Authorization: authHeader,
          },
          body: formData,
          signal: AbortSignal.timeout(12000), // 12-second timeout for media download & dispatch
        })

        const mediaResponseText = await mediaRes.text()
        let mediaResponseData: unknown = mediaResponseText
        try {
          mediaResponseData = JSON.parse(mediaResponseText)
        } catch {
          // plain text
        }

        if (mediaRes.ok) {
          console.info(`[WhatsApp Dispatcher] Successfully sent WhatsApp image message to ${whatsappId}`)
          return {
            success: true,
            whatsappId,
            status: mediaRes.status,
            data: mediaResponseData,
          }
        }

        console.warn(
          `[WhatsApp Dispatcher] /send/image returned HTTP ${mediaRes.status}. Falling back to standard text message with image link.`
        )
      } catch (mediaErr) {
        console.warn('[WhatsApp Dispatcher] /send/image dispatch exception, falling back to text:', mediaErr)
      }
    }

    // -------------------------------------------------------------------------
    // OPTION B: Standard Text Dispatch via GoWA /send/message
    // (Also acts as graceful fallback if /send/image failed)
    // -------------------------------------------------------------------------
    const finalMessage = cleanImageUrl
      ? `${message.trim()}\n\n🖼️ Attachment: ${cleanImageUrl}`
      : message.trim()

    const payload = {
      phone: whatsappId,
      message: finalMessage,
    }

    console.info(
      `[WhatsApp Dispatcher] Dispatching to ${whatsappId} via ${webhookUrl} (meta: ${JSON.stringify(metadata)})`
    )

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000), // 8-second timeout
    })

    const responseText = await res.text()
    let responseData: unknown = responseText

    try {
      responseData = JSON.parse(responseText)
    } catch {
      // plain text response
    }

    if (!res.ok) {
      const errorMessage =
        typeof responseData === 'object' && responseData && 'message' in responseData
          ? String((responseData as { message: unknown }).message)
          : responseText || `HTTP ${res.status} ${res.statusText}`

      console.error(
        `[WhatsApp Dispatcher] Failed to dispatch to ${whatsappId} (Status: ${res.status}):`,
        errorMessage
      )
      return {
        success: false,
        whatsappId,
        status: res.status,
        error: `Gateway Error (${res.status}): ${errorMessage}`,
        data: responseData,
      }
    }

    console.info(`[WhatsApp Dispatcher] Successfully sent WhatsApp message to ${whatsappId}`)
    return {
      success: true,
      whatsappId,
      status: res.status,
      data: responseData,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    console.error('[WhatsApp Dispatcher] Unhandled dispatch exception:', errorMsg)
    return {
      success: false,
      error: `Network/Dispatch Error: ${errorMsg}`,
    }
  }
}
