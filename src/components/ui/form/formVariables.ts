import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import { GLOBAL_VARIABLE_DEFAULTS } from '@/lib/globalVariables'

export function buildSettingsVarsFromData(
  s?: Partial<CampusSettingsData> | null
): Record<string, string> {
  const base = { ...GLOBAL_VARIABLE_DEFAULTS }

  const deskPhone = s?.deskPhone || base.desk_phone
  const whatsappPhone = s?.whatsappPhone || base.whatsapp_phone
  const supportEmail = s?.supportEmail || base.support_email
  const legalName = s?.instituteLegalName || base.studio_name
  const location = s?.campusLocation || base.campus_location
  const landmark = s?.landmarkNotice || base.landmark_notice
  const mapsUrl = s?.googleMapsUrl || base.maps_url
  const studioHours = s?.studioHours || base.studio_hours
  const enquiriesHours = s?.enquiriesHours || base.enquiries_hours
  const privacyUrl = s?.privacyUrl || base.privacy_url || 'https://www.studioincubator.com/privacy'
  const termsUrl = s?.termsUrl || base.terms_url || 'https://www.studioincubator.com/terms'

  return {
    ...base,
    studio_phone: deskPhone,
    studio_mobile: deskPhone,
    desk_phone: deskPhone,
    deskPhone: deskPhone,
    phone: deskPhone,
    mobile: deskPhone,
    studio_whatsapp: whatsappPhone,
    whatsapp_phone: whatsappPhone,
    whatsappPhone: whatsappPhone,
    studioWhatsapp: whatsappPhone,
    whatsapp: whatsappPhone,
    studio_email: supportEmail,
    support_email: supportEmail,
    supportEmail: supportEmail,
    email: supportEmail,
    studio_name: legalName,
    institute_name: legalName,
    instituteLegalName: legalName,
    tagline: s?.tagline || 'AI Product Design & Agentic AI Institute',
    separator: s?.titleSeparator || '|',
    title_separator: s?.titleSeparator || '|',
    site_logo: s?.siteLogo || '/email-assets/logo-navy.png',
    favicon: s?.faviconUrl || '/favicon.ico',
    studio_address: location,
    campus_location: location,
    campusLocation: location,
    landmark_notice: landmark,
    landmarkNotice: landmark,
    maps_url: mapsUrl,
    google_maps_url: mapsUrl,
    googleMapsUrl: mapsUrl,
    studio_hours: studioHours,
    studioHours: studioHours,
    enquiries_hours: enquiriesHours,
    enquiriesHours: enquiriesHours,
    privacy_url: privacyUrl,
    terms_url: termsUrl,
    privacy_link: `<a href="${privacyUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>`,
    terms_link: `<a href="${termsUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>`,
    privacy_policy: `<a href="${privacyUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>`,
    terms_and_conditions: `<a href="${termsUrl}" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>`,
    linkedin_url: s?.linkedinUrl || base.linkedin_url,
    instagram_url: s?.instagramUrl || base.instagram_url,
    facebook_url: s?.facebookUrl || base.facebook_url,
    youtube_url: s?.youtubeUrl || '',
    twitter_url: s?.twitterUrl || '',
    credit_bonus: '₹2,000',
    bonus_credit: '₹2,000',
    launch_offer_fee: s?.launchOfferFee ? `₹${s.launchOfferFee.toLocaleString('en-IN')}` : (base.launch_offer_fee || '₹1,30,000'),
    standard_fee: s?.standardFee ? `₹${s.standardFee.toLocaleString('en-IN')}` : (base.standard_fee || '₹1,50,000'),
  }
}
