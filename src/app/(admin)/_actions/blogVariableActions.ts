'use server'

import { getCampusSettingsAction, getPublicAdmissionDetailsAction } from './settingsActions'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

/**
 * Resolves live studio, cohort, and article dynamic variables directly from PostgreSQL.
 * Used across blog articles, previews, and editor so no values are statically hardcoded.
 */
export async function getBlogLiveVariablesAction(
  postContext?: Record<string, string | undefined | null>
): Promise<Record<string, string>> {
  try {
    const [settings, admissions] = await Promise.all([
      getCampusSettingsAction().catch(() => null),
      getPublicAdmissionDetailsAction().catch(() => null),
    ])

    const activeCohort = admissions?.activeCohort

    const liveVars: Record<string, string> = {
      ...GLOBAL_VARIABLE_DEFAULTS,

      // Live Campus Settings from DB
      studio_name: settings?.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.studio_name,
      institute_name: settings?.instituteLegalName || GLOBAL_VARIABLE_DEFAULTS.institute_name,
      tagline: settings?.tagline || GLOBAL_VARIABLE_DEFAULTS.tagline,
      studio_phone: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_phone,
      studio_mobile: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.studio_mobile,
      desk_phone: settings?.deskPhone || GLOBAL_VARIABLE_DEFAULTS.desk_phone,
      studio_whatsapp: settings?.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.studio_whatsapp,
      whatsapp_phone: settings?.whatsappPhone || GLOBAL_VARIABLE_DEFAULTS.whatsapp_phone,
      studio_email: settings?.supportEmail || GLOBAL_VARIABLE_DEFAULTS.studio_email,
      support_email: settings?.supportEmail || GLOBAL_VARIABLE_DEFAULTS.support_email,
      studio_address: settings?.campusLocation || GLOBAL_VARIABLE_DEFAULTS.studio_address,
      campus_location: settings?.campusLocation || GLOBAL_VARIABLE_DEFAULTS.campus_location,
      landmark_notice: settings?.landmarkNotice || GLOBAL_VARIABLE_DEFAULTS.landmark_notice,
      maps_url: settings?.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.maps_url,
      google_maps_url: settings?.googleMapsUrl || GLOBAL_VARIABLE_DEFAULTS.google_maps_url,
      studio_hours: settings?.studioHours || GLOBAL_VARIABLE_DEFAULTS.studio_hours,
      enquiries_hours: settings?.enquiriesHours || GLOBAL_VARIABLE_DEFAULTS.enquiries_hours,
      privacy_url: settings?.privacyUrl || '/privacy',
      terms_url: settings?.termsUrl || '/terms',
      linkedin_url: settings?.linkedinUrl || GLOBAL_VARIABLE_DEFAULTS.linkedin_url,
      instagram_url: settings?.instagramUrl || GLOBAL_VARIABLE_DEFAULTS.instagram_url,
      facebook_url: settings?.facebookUrl || GLOBAL_VARIABLE_DEFAULTS.facebook_url,

      // Live Cohort & Admissions Settings from DB
      cohort_name: activeCohort?.name || GLOBAL_VARIABLE_DEFAULTS.cohort_name || 'Cohort 1',
      cohort_start_date: activeCohort?.startDateLabel || 'TBA',
      programme_start: activeCohort?.startDateLabel || 'TBA',
      cohort_deadline: activeCohort?.deadlineLabel || 'TBA',
      deadline_date: activeCohort?.deadlineLabel || 'TBA',
      balance_due_date: activeCohort?.balanceDueDate || 'TBA',
      cohort_balance_due_date: activeCohort?.balanceDueDate || 'TBA',
      seat_capacity: String(activeCohort?.seatCapacity ?? 12),
      cohort_seats: String(activeCohort?.seatCapacity ?? 12),
      seats_remaining: String(activeCohort?.seatsRemaining ?? 12),
      launch_offer_fee: settings?.launchOfferFee
        ? `₹${settings.launchOfferFee.toLocaleString('en-IN')}`
        : GLOBAL_VARIABLE_DEFAULTS.launch_offer_fee || '₹1,30,000',
      standard_fee: settings?.standardFee
        ? `₹${settings.standardFee.toLocaleString('en-IN')}`
        : GLOBAL_VARIABLE_DEFAULTS.standard_fee || '₹1,50,000',
      credit_bonus: activeCohort?.signupCredit
        ? `₹${activeCohort.signupCredit.toLocaleString('en-IN')}`
        : GLOBAL_VARIABLE_DEFAULTS.credit_bonus || '₹2,000',
      signup_credit: activeCohort?.signupCredit
        ? `₹${activeCohort.signupCredit.toLocaleString('en-IN')}`
        : '2,000',
      duration: '12 weeks',
      campus_city: 'Pune',
      year: String(new Date().getFullYear()),
      whatsapp_link: `https://wa.me/${(settings?.whatsappPhone || '+91 70305 08822').replace(/\D/g, '')}`,
      apply_url: '/apply',
      programme_url: '/ai-programme',
      fees_url: '/fees',
      faqs_url: '/faqs',
    }

    if (postContext) {
      for (const [k, v] of Object.entries(postContext)) {
        if (v !== undefined && v !== null && typeof v === 'string') {
          liveVars[k.toLowerCase()] = v
        }
      }
    }

    return liveVars
  } catch (err) {
    console.error('Failed to resolve live blog variables:', err)
    return {
      ...GLOBAL_VARIABLE_DEFAULTS,
      ...(postContext as any),
    }
  }
}

/**
 * Universal Server Action alias for global variable resolution across emails, blogs, and preview simulators.
 */
export const getLiveGlobalVariablesAction = getBlogLiveVariablesAction

