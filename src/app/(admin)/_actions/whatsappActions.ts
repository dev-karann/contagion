'use server'

import { getAdminSession } from '@/lib/adminAuth'
import { sendOutboundWhatsApp, SendWhatsAppResult } from '@/lib/whatsapp/whatsappDispatcher'

export interface TestWhatsAppParams {
  phone: string
  message: string
  imageUrl?: string | null
}

/**
 * Server Action for admin to test live WhatsApp dispatch through the configured gateway.
 */
export async function sendTestWhatsAppAction({
  phone,
  message,
  imageUrl,
}: TestWhatsAppParams): Promise<SendWhatsAppResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    if (!phone || !phone.trim()) {
      return { success: false, error: 'Recipient phone number is required.' }
    }

    if (!message || !message.trim()) {
      return { success: false, error: 'Message content cannot be empty.' }
    }

    const result = await sendOutboundWhatsApp({
      phone: phone.trim(),
      message: message.trim(),
      imageUrl: imageUrl || undefined,
      metadata: { source: 'admin_test_button', adminEmail: session.email },
    })

    return result
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return {
      success: false,
      error: `Failed to trigger test WhatsApp: ${errorMsg}`,
    }
  }
}
