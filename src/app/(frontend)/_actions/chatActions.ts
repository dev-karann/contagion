'use server'

import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'

export interface ChatReplyResult {
  success: boolean
  reply: string
  error?: string
}

export async function sendChatMessageAction(input: {
  message: string
  sessionId?: string
}): Promise<ChatReplyResult> {
  const settings = await fetchInternalCampusSettings().catch(() => null)
  const contactEmail = settings?.supportEmail || 'hello@studioincubator.com'
  const contactPhone = settings?.deskPhone || '+91 70305 08811'
  const unavailableMessage =
    `SIA is currently unavailable or experiencing a connection issue. Please try again in a moment, or reach our admissions team directly at ${contactEmail} or ${contactPhone}.`

  try {
    const text = input.message.trim()
    if (!text) {
      return { success: false, reply: '', error: 'Message cannot be empty.' }
    }

    if (settings && !settings.chatEnabled) {
      return {
        success: false,
        reply: 'The SIA admissions assistant is currently offline.',
        error: 'Chat disabled',
      }
    }

    const webhookUrl = settings?.chatWebhookUrl?.trim()

    if (!webhookUrl || !webhookUrl.startsWith('http')) {
      return {
        success: false,
        reply: `SIA is currently undergoing maintenance and is not connected to an active AI service. Please contact ${contactEmail}.`,
        error: 'Webhook URL not configured',
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (settings?.chatWebhookSecret?.trim()) {
      headers['Authorization'] = `Bearer ${settings.chatWebhookSecret.trim()}`
      headers['X-Webhook-Secret'] = settings.chatWebhookSecret.trim()
    }

    const payload = {
      chatInput: text,
      message: text,
      sessionId: input.sessionId || 'sia-web-session',
      source: 'studio-incubator-web',
      timestamp: new Date().toISOString(),
    }

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000), // 25-second timeout for n8n LLM generation
    })

    if (!response.ok) {
      console.warn(`[sendChatMessageAction] n8n returned HTTP ${response.status} ${response.statusText}`)
      return {
        success: false,
        reply: unavailableMessage,
        error: `HTTP ${response.status}`,
      }
    }

    const data = await response.json().catch(() => null)
    const replyText =
      data?.output ||
      data?.response ||
      data?.message ||
      data?.text ||
      (typeof data === 'string' ? data : null)

    if (replyText && typeof replyText === 'string') {
      return { success: true, reply: replyText }
    }

    return {
      success: false,
      reply: unavailableMessage,
      error: 'Empty or invalid response from n8n agent',
    }
  } catch (err: unknown) {
    console.error('[sendChatMessageAction] n8n connection failure:', err)
    return {
      success: false,
      reply: unavailableMessage,
      error: err instanceof Error ? err.message : 'Connection failed',
    }
  }
}
