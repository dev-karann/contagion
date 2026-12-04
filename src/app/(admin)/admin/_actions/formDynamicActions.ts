'use server'

import { and, asc, eq, gte } from 'drizzle-orm'
import { db } from '@/db'
import { readinessSessions, cohorts, adminUsers } from '@/db/schema'
import { FormDynamicSource } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'
import { getAdminSession } from '@/lib/adminAuth'
import { getTodayStartIst } from '@/lib/sessions/bookingRules'

export interface DynamicOptionItem {
  value: string
  label: string
  description?: string
  meta?: {
    dayMonth?: string
    weekday?: string
    label?: string
    timeSlot?: string
    dateStr?: string
    [key: string]: any
  }
}

export async function getDynamicFormOptionsAction(
  source: FormDynamicSource
): Promise<DynamicOptionItem[]> {
  try {
    if (source === 'saturday_sessions') {
      const todayStart = getTodayStartIst()
      const sessions = await db
        .select()
        .from(readinessSessions)
        .where(and(eq(readinessSessions.status, 'open'), gte(readinessSessions.date, todayStart)))
        .orderBy(asc(readinessSessions.date))
        .limit(4)

      if (!sessions || sessions.length === 0) {
        return []
      }

      return sessions.slice(0, 4).map((s) => {
        const d = new Date(s.date)
        const day = d.getUTCDate()
        const monthNames = [
          'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
          'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
        ]
        const month = monthNames[d.getUTCMonth()]
        const dayMonth = `${day} ${month}`
        const cleanLabel = s.label.replace(/\s+\d{4}$/, '')

        return {
          value: String(s.id),
          label: cleanLabel,
          meta: {
            dayMonth,
            weekday: 'SAT',
            label: cleanLabel,
            timeSlot: s.timeSlot,
            dateStr: d.toISOString().split('T')[0],
          },
        }
      })
    }

    if (source === 'active_cohorts') {
      const rawCohorts = await db
        .select()
        .from(cohorts)
        .where(eq(cohorts.status, 'open'))
        .orderBy(asc(cohorts.startDate))

      return rawCohorts.map((c) => ({
        value: String(c.id),
        label: c.name,
        description: c.startDate
          ? `Starts ${new Date(c.startDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })} · ${c.seatCapacity} seats`
          : undefined,
      }))
    }

    if (source === 'staff_recipients') {
      const session = await getAdminSession()
      if (!session) return []

      const users = await db
        .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email, role: adminUsers.role })
        .from(adminUsers)

      return users.map((u) => ({
        value: u.email,
        label: `${u.name} (${u.email})`,
        description: u.role,
      }))
    }

    return []
  } catch (err) {
    console.error('Failed to get dynamic form options for source:', source, err)
    return []
  }
}

/**
 * Returns dynamic studio settings variables for client-side forms and previews,
 * resolving live from database with STUDIO_SETTINGS_DEFAULTS fallback.
 */
export async function getFormStudioSettingsVariablesAction(): Promise<Record<string, string>> {
  try {
    const s = await getCampusSettingsAction()
    const privacyUrl = s.privacyUrl || '/privacy'
    const termsUrl = s.termsUrl || '/terms'

    return {
      ...GLOBAL_VARIABLE_DEFAULTS,
      studio_phone: s.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_phone,
      studio_mobile: s.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_mobile,
      desk_phone: s.deskPhone || GLOBAL_VARIABLE_DEFAULTS.desk_phone,
      studio_whatsapp: s.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.studio_whatsapp,
      whatsapp_phone: s.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.whatsapp_phone,
      studio_email: s.supportEmail || GLOBAL_VARIABLE_DEFAULTS.studio_email,
      support_email: s.supportEmail || GLOBAL_VARIABLE_DEFAULTS.support_email,
      studio_name: s.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.studio_name,
      institute_name: s.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.institute_name,
      studio_address: s.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
      campus_location: s.campusLocation || GLOBAL_VARIABLE_DEFAULTS.campus_location,
      landmark_notice: s.landmarkNotice || GLOBAL_VARIABLE_DEFAULTS.landmark_notice,
      maps_url: s.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
      google_maps_url: s.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.google_maps_url,
      studio_hours: s.studioHours || GLOBAL_VARIABLE_DEFAULTS.studio_hours,
      enquiries_hours: s.enquiriesHours || GLOBAL_VARIABLE_DEFAULTS.enquiries_hours,
      privacy_url: privacyUrl,
      terms_url: termsUrl,
      privacy_link: `<a href="${privacyUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>`,
      terms_link: `<a href="${termsUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>`,
      privacy_policy: `<a href="${privacyUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>`,
      terms_and_conditions: `<a href="${termsUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>`,
      linkedin_url: s.linkedinUrl || GLOBAL_VARIABLE_DEFAULTS.linkedin_url,
      instagram_url: s.instagramUrl || GLOBAL_VARIABLE_DEFAULTS.instagram_url,
      facebook_url: s.facebookUrl || GLOBAL_VARIABLE_DEFAULTS.facebook_url,
      youtube_url: s.youtubeUrl || '',
      twitter_url: s.twitterUrl || '',
      credit_bonus: '₹2,000',
      bonus_credit: '₹2,000',
      launch_offer_fee: s.launchOfferFee ? `₹${s.launchOfferFee.toLocaleString('en-IN')}` : GLOBAL_VARIABLE_DEFAULTS.launch_offer_fee,
      standard_fee: s.standardFee ? `₹${s.standardFee.toLocaleString('en-IN')}` : GLOBAL_VARIABLE_DEFAULTS.standard_fee,
    }
  } catch (err) {
    console.error('Failed to load live settings for dynamic form variables:', err)
    return GLOBAL_VARIABLE_DEFAULTS
  }
}
