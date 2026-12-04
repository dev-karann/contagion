import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db } from '@/db'
import { readinessSessions, readinessBookings } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { fetchInternalCampusSettings } from '@/lib/settings/campusSettingsService'

export async function sendCampusPassInternal(
  bookingId: number
): Promise<{ success: boolean; error?: string; id?: number }> {
  try {
    await ensureDatabaseSchema()
    const [booking] = await db
      .select()
      .from(readinessBookings)
      .where(eq(readinessBookings.id, bookingId))
      .limit(1)

    if (!booking) {
      return { success: false, error: 'Booking not found' }
    }

    const [session] = await db
      .select()
      .from(readinessSessions)
      .where(eq(readinessSessions.id, booking.sessionId))
      .limit(1)

    const sessionDateStr = session
      ? new Date(session.date).toLocaleDateString('en-IN', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : 'Upcoming Saturday'

    const timeSlotStr = session?.timeSlot || '10:30 AM – 12:30 PM'
    const firstName = booking.name.split(' ')[0] || 'Attendee'

    const settings = await fetchInternalCampusSettings().catch(() => null)
    const studioName = settings?.instituteLegalName || 'Studio Incubator'
    const campusVenue =
      settings?.campusLocation ||
      '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune 411005'
    const deskPhone = settings?.deskPhone || '+91 70305 08811'
    const whatsappPhone = settings?.whatsappPhone || '+91 70305 08822'
    const mapsLink =
      settings?.googleMapsUrl ||
      'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'

    const emailHtml = `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855;">
<div style="background: #132855; color: #fffc6a; padding: 8px 16px; border-radius: 8px; font-weight: bold; display: inline-block; margin-bottom: 20px; font-size: 13px; letter-spacing: 0.5px;">${studioName.toUpperCase()} · IN-PERSON PASS</div>
<h2>Your Saturday Readiness Session Pass is Confirmed!</h2>
<p>Hi ${firstName}, we look forward to welcoming you to our studio in Shivajinagar, Pune for your live interactive session.</p>

<div style="background: #f4f4f4; border: 1px solid #e2e4ea; border-radius: 14px; padding: 20px; margin: 24px 0;">
  <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #7f8699; font-weight: bold; letter-spacing: 1px;">Session Details</p>
  <h3 style="margin: 6px 0 12px; color: #132855; font-size: 17px;">${sessionDateStr} · ${timeSlotStr}</h3>
  <div style="border-top: 1px solid #e2e4ea; padding-top: 12px; font-size: 13px; line-height: 1.6;">
    <p style="margin: 0;"><strong>Attendee:</strong> ${booking.name}</p>
    <p style="margin: 4px 0 0;"><strong>Pass Code:</strong> <span style="font-family: monospace; background: #fffc6a; padding: 2px 6px; border-radius: 4px; font-weight: bold;">STUDIO-PASS-${booking.id}</span></p>
    <p style="margin: 4px 0 0;"><strong>Campus Venue:</strong> ${campusVenue}</p>
  </div>
</div>

<div style="background: #fbf7d9; border-radius: 12px; padding: 14px 18px; margin: 20px 0; font-size: 13px; color: #3d3a00;">
  <p style="margin: 0; font-weight: bold;">What to bring with you:</p>
  <ul style="margin: 6px 0 0; padding-left: 18px;">
    <li>Your laptop with Google Chrome installed.</li>
    <li>Photo ID for campus reception access.</li>
    <li>Arrive 10 minutes prior to start for tea and studio seating.</li>
  </ul>
</div>

<p><a href="${mapsLink}" style="display: inline-block; background: #132855; color: #fffc6a; padding: 12px 24px; border-radius: 999px; text-decoration: none; font-weight: bold; font-size: 13px;">View Campus on Google Maps →</a></p>
<p style="font-size: 12px; color: #7f8699; margin-top: 32px;">${studioName} · Questions? Reply directly, call ${deskPhone}, or WhatsApp us at ${whatsappPhone}.</p>
</body></html>`

    if (booking.email) {
      await sendOutboundEmail({
        to: booking.email,
        subject: `Your Studio Campus Pass for ${sessionDateStr} — ${studioName}`,
        html: emailHtml,
        text: `Your ${studioName} Saturday Readiness Session pass is confirmed for ${sessionDateStr} at ${timeSlotStr}. Venue: ${campusVenue}. Pass Code: STUDIO-PASS-${booking.id}. WhatsApp: ${whatsappPhone}`,
      })
    }

    await db
      .update(readinessBookings)
      .set({ passSent: true })
      .where(eq(readinessBookings.id, bookingId))

    try {
      revalidatePath('/admin/readiness-sessions')
    } catch {}
    return { success: true, id: bookingId }
  } catch (err: unknown) {
    console.error('Error in sendCampusPassInternal:', err)
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to send campus pass',
    }
  }
}
