/**
 * Utility for rendering dynamic HTML emails using Studio Incubator templates
 * and variable interpolation.
 */

export interface RenderEmailOptions {
  subject: string
  preheader?: string | null
  templateLayout: 'branded-card' | 'editorial-letter' | 'custom-code'
  bodyHtml?: string | null
  rawHtml?: string | null
  cta?: {
    enabled?: boolean | null
    buttonText?: string | null
    buttonUrl?: string | null
  } | null
  variables: Record<string, string | number | null | undefined>
  fallbackToDummy?: boolean
}

export interface RenderedEmailResult {
  subject: string
  html: string
}

export const DUMMY_FIELDS_TABLE = `
<table style="width: 100%; border-collapse: collapse; margin: 16px 0; border: 1px solid #e2e4ea; border-radius: 8px; overflow: hidden; background: #ffffff;">
  <thead style="background: #f1f3f8;">
    <tr>
      <th style="padding: 10px 14px; text-align: left; font-size: 12px; font-weight: 700; color: #132855; border-bottom: 2px solid #e2e4ea;">Field</th>
      <th style="padding: 10px 14px; text-align: left; font-size: 12px; font-weight: 700; color: #132855; border-bottom: 2px solid #e2e4ea;">Submitted Value</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; font-weight: 600; color: #132855; font-size: 13px; width: 35%;">First Name</td>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; color: #4d5670; font-size: 13px;">Aditi</td>
    </tr>
    <tr>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; font-weight: 600; color: #132855; font-size: 13px; width: 35%;">Email Address</td>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; color: #4d5670; font-size: 13px;">aditi.kulkarni@example.com</td>
    </tr>
    <tr>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; font-weight: 600; color: #132855; font-size: 13px; width: 35%;">Phone</td>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; color: #4d5670; font-size: 13px;">+91 98234 56789</td>
    </tr>
    <tr>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; font-weight: 600; color: #132855; font-size: 13px; width: 35%;">Inquiry Message</td>
      <td style="padding: 10px 14px; border-bottom: 1px solid #e2e4ea; color: #4d5670; font-size: 13px;">Looking forward to starting the incubation cohort.</td>
    </tr>
  </tbody>
</table>`

export const DEFAULT_SAMPLE_VARS: Record<string, string> = {
  // Submitter details
  firstName: 'Aditi',
  first_name: 'Aditi',
  lastName: 'Kulkarni',
  last_name: 'Kulkarni',
  name: 'Aditi Kulkarni',
  fullName: 'Aditi Kulkarni',
  email: 'aditi.kulkarni@example.com',
  userEmail: 'aditi.kulkarni@example.com',
  phone: '+91 98234 56789',
  mobile: '+91 98234 56789',
  message: 'I am applying for the upcoming incubation cohort and would like to review the portfolio checklist.',
  city: 'Pune',
  country: 'India',
  course: 'AI Product Design (Batch 2027)',
  date: 'Saturday, 15 Nov at 11:00 AM',
  time: '11:00 AM',
  actionUrl: 'https://studioincubator.com/account',
  studentId: 'SI-2027-048',

  // System & Mail-Tags
  formTitle: 'Admissions & Portfolio Inquiry',
  submissionDate: 'Friday, 30 Oct 2026 at 11:30 AM',
  submissionId: 'SUB-1049',
  submitterName: 'Aditi Kulkarni',
  submitterEmail: 'aditi.kulkarni@example.com',
  submitterPhone: '+91 98234 56789',
  allFieldsTable: DUMMY_FIELDS_TABLE,

  // Site Headers (CF7 style)
  _site_title: 'Studio Incubator',
  _site_admin_email: 'admissions@studioincubator.com',
  _site_url: 'https://studioincubator.com',

  // Studio Settings (Centralized from Admin Settings)
  studio_phone: '+91 70305 08811',
  studio_mobile: '+91 70305 08811',
  studioPhone: '+91 70305 08811',
  deskPhone: '+91 70305 08811',
  studio_whatsapp: '+91 70305 08822',
  studioWhatsapp: '+91 70305 08822',
  whatsappPhone: '+91 70305 08822',
  studio_email: 'hello@studioincubator.com',
  studioEmail: 'hello@studioincubator.com',
  supportEmail: 'hello@studioincubator.com',
  studio_name: 'Studio Incubator',
  studioName: 'Studio Incubator',
  instituteName: 'Studio Incubator',
  studio_address:
    '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005',
  studioAddress:
    '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005',
  campusLocation:
    '101, Anushree Apartment, Ghole Road, opposite MJM Hospital Lane, above Hotel Namaskar, Shivajinagar, Pune, Maharashtra 411005',
  landmark_notice:
    'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.',
  landmarkNotice:
    'Opposite MJM Hospital Lane, above Hotel Namaskar. Close to Deccan, FC Road, JM Road and Shivajinagar station.',
  maps_url:
    'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune',
  studio_hours: 'Monday to Friday, 8:00 am to 5:00 pm',
  studioHours: 'Monday to Friday, 8:00 am to 5:00 pm',
  enquiries_hours: 'Monday to Friday, 9:00 am to 4:00 pm',
  enquiriesHours: 'Monday to Friday, 9:00 am to 4:00 pm',
  privacy_url: '/privacy',
  terms_url: '/terms',
  privacy_link: '<a href="/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>',
  terms_link: '<a href="/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>',
  privacy_policy: '<a href="/privacy" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Privacy Policy</a>',
  terms_and_conditions: '<a href="/terms" target="_blank" rel="noopener noreferrer" class="text-ink underline underline-offset-[2px] hover:text-blue-link">Terms and Conditions</a>',
  linkedin_url: 'https://in.linkedin.com/company/studio-incubator',
  linkedinUrl: 'https://in.linkedin.com/company/studio-incubator',
  instagram_url: 'https://www.instagram.com/studio_incubator/',
  instagramUrl: 'https://www.instagram.com/studio_incubator/',
  facebook_url: 'https://www.facebook.com/PuneStudioIncubator/',
  facebookUrl: 'https://www.facebook.com/PuneStudioIncubator/',
  youtube_url: '',
  youtubeUrl: '',
  twitter_url: '',
  twitterUrl: '',
}

/**
 * Helper to look up variable values with case-insensitivity and dash/underscore tolerance.
 */
export function lookupVariable(
  variables: Record<string, string | number | null | undefined>,
  rawKey: string
): string | number | null | undefined {
  if (variables[rawKey] !== undefined && variables[rawKey] !== null && String(variables[rawKey]) !== '') {
    return variables[rawKey]
  }

  // Case-insensitive, underscore & dash agnostic lookup
  const cleanKey = rawKey.toLowerCase().replace(/[-_]/g, '')
  for (const [k, v] of Object.entries(variables)) {
    if (k.toLowerCase().replace(/[-_]/g, '') === cleanKey) {
      if (v !== undefined && v !== null && String(v) !== '') return v
    }
  }

  return undefined
}

/**
 * Provides intelligent dummy content for any variable tag in preview mode.
 */
export function getDummyValueForTag(key: string): string {
  // 1. Check exact key in DEFAULT_SAMPLE_VARS
  if (DEFAULT_SAMPLE_VARS[key] !== undefined) {
    return DEFAULT_SAMPLE_VARS[key]
  }

  // 2. Normalized check in DEFAULT_SAMPLE_VARS
  const clean = key.toLowerCase().replace(/[-_]/g, '')
  for (const [k, v] of Object.entries(DEFAULT_SAMPLE_VARS)) {
    if (k.toLowerCase().replace(/[-_]/g, '') === clean) {
      return v
    }
  }

  // 3. Known system & special tags
  if (clean === 'allfieldstable' || clean === '*:table' || clean === '*') return DUMMY_FIELDS_TABLE
  if (clean.includes('formtitle') || clean === 'form') return 'Admissions & Portfolio Inquiry'
  if (clean.includes('submissiondate') || clean === 'date' || clean === 'time') return 'Friday, 30 Oct 2026 at 11:30 AM'
  if (clean.includes('submissionid') || clean === 'id') return 'SUB-1049'
  if (clean.includes('submitteremail') || clean.includes('useremail') || clean.includes('email')) return 'aditi.kulkarni@example.com'
  if (clean.includes('submitterphone') || clean.includes('phone') || clean.includes('mobile') || clean.includes('whatsapp') || clean.includes('contact')) return '+91 98234 56789'
  if (clean.includes('submittername') || clean.includes('fullname') || clean.includes('name')) return 'Aditi Kulkarni'
  if (clean.includes('course') || clean.includes('program') || clean.includes('batch')) return 'AI Product Design (Batch 2027)'
  if (clean.includes('url') || clean.includes('link') || clean.includes('site') || clean.includes('web') || clean.includes('portfolio')) return 'https://studioincubator.com/account'
  if (clean.includes('city') || clean.includes('location') || clean.includes('address')) return 'Pune, Maharashtra'
  if (clean.includes('message') || clean.includes('inquiry') || clean.includes('comment') || clean.includes('feedback') || clean.includes('note') || clean.includes('desc')) return 'Interested in applying for the upcoming incubation cohort.'
  if (clean.includes('student') || clean.includes('roll')) return 'SI-2027-048'
  if (clean.includes('resume') || clean.includes('cv') || clean.includes('file') || clean.includes('upload')) return 'aditi-portfolio-2026.pdf'
  if (clean === 'sitetitle' || clean === '_sitetitle') return 'Studio Incubator'
  if (clean === 'siteadminemail' || clean === '_siteadminemail') return 'hello@studioincubator.com'
  if (clean === 'siteurl' || clean === '_siteurl') return 'https://studioincubator.com'
  if (clean === 'studiophone' || clean === 'studiomobile' || clean === 'deskphone') return '+91 70305 08811'
  if (clean === 'studiowhatsapp' || clean === 'whatsappphone') return '+91 70305 08822'
  if (clean === 'studioemail' || clean === 'supportemail') return 'hello@studioincubator.com'
  if (clean === 'studioname' || clean === 'institutename') return 'Studio Incubator'
  if (clean === 'studioaddress' || clean === 'campuslocation') return '101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005'
  if (clean === 'mapsurl' || clean === 'googlemapsurl') return 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune'
  if (clean === 'studiohours' || clean === 'enquirieshours') return 'Monday to Friday, 9:00 am to 4:00 pm'
  if (clean === 'landmarknotice') return 'Opposite MJM Hospital Lane, above Hotel Namaskar.'

  // 4. For any custom form field, format as clean sample value rather than leaving raw brackets
  const humanLabel = key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()

  return `Sample ${humanLabel}`
}

/**
 * Replaces all instances of {{variableName}} or [variableName] with corresponding values.
 * When fallbackToDummy is true (for preview mode), any tag without a custom value
 * is automatically rendered with realistic dummy content.
 */
export function interpolateVariables(
  template: string,
  variables: Record<string, string | number | null | undefined>,
  fallbackToDummy: boolean = false
): string {
  if (!template) return ''

  // 1. Replace {{key}} syntax
  let result = template.replace(/\{\{\s*([*a-zA-Z0-9_:.-]+)\s*\}\}/g, (match, key) => {
    const val = lookupVariable(variables, key)
    if (val !== undefined && val !== null && String(val) !== '') {
      return String(val)
    }
    if (fallbackToDummy) {
      return getDummyValueForTag(key)
    }
    return ''
  })

  // 2. Replace [key] syntax (Contact Form 7 style)
  result = result.replace(/\[\s*([*a-zA-Z0-9_:.-]+)\s*\]/g, (match, key) => {
    const val = lookupVariable(variables, key)
    if (val !== undefined && val !== null && String(val) !== '') {
      return String(val)
    }
    if (fallbackToDummy) {
      return getDummyValueForTag(key)
    }
    return match
  })

  return result
}

/**
 * Converts Lexical rich text JSON tree to clean HTML for email rendering.
 */
export function extractHtmlFromLexical(node: any): string {
  if (!node) return ''
  if (typeof node === 'string') return node

  if (node.text) {
    let t = node.text
    if (typeof t !== 'string') return ''
    if (node.format & 1) t = `<strong>${t}</strong>`
    if (node.format & 2) t = `<em>${t}</em>`
    if (node.format & 8) t = `<u>${t}</u>`
    if (node.format & 16) t = `<code>${t}</code>`
    return t
  }

  if (Array.isArray(node.children)) {
    const inner = node.children.map(extractHtmlFromLexical).join('')

    if (node.type === 'paragraph') {
      return `<p style="margin: 0 0 16px 0; line-height: 1.6;">${inner || '&nbsp;'}</p>`
    }
    if (node.type === 'heading') {
      const tag = node.tag?.slice(1) || '2'
      return `<h${tag} style="margin: 20px 0 12px 0; color: #132855; font-weight: 700;">${inner}</h${tag}>`
    }
    if (node.type === 'list') {
      const tag = node.listType === 'number' ? 'ol' : 'ul'
      return `<${tag} style="margin: 0 0 16px 0; padding-left: 20px; line-height: 1.6;">${inner}</${tag}>`
    }
    if (node.type === 'listitem') {
      return `<li style="margin-bottom: 6px;">${inner}</li>`
    }
    if (node.type === 'quote') {
      return `<blockquote style="border-left: 3px solid #fffc6a; margin: 16px 0; padding-left: 16px; color: #4d5670; font-style: italic;">${inner}</blockquote>`
    }
    return inner
  }

  if (node.root) {
    return extractHtmlFromLexical(node.root)
  }

  return ''
}

/**
 * Renders complete HTML email document with variables substituted.
 */
export function renderEmailTemplate(options: RenderEmailOptions): RenderedEmailResult {
  const {
    subject,
    preheader,
    templateLayout,
    bodyHtml = '',
    rawHtml = '',
    cta,
    variables,
    fallbackToDummy = false,
  } = options

  const interpolatedSubject = interpolateVariables(subject, variables, fallbackToDummy)
  const interpolatedPreheader = preheader
    ? interpolateVariables(preheader, variables, fallbackToDummy)
    : ''

  if (templateLayout === 'custom-code' && rawHtml) {
    return {
      subject: interpolatedSubject,
      html: interpolateVariables(rawHtml, variables, fallbackToDummy),
    }
  }

  const interpolatedBody = interpolateVariables(bodyHtml || '', variables, fallbackToDummy)
  const ctaButtonHtml =
    cta?.enabled && cta?.buttonText && cta?.buttonUrl
      ? `
      <div style="margin: 32px 0 16px 0; text-align: left;">
        <a href="${interpolateVariables(cta.buttonUrl, variables, fallbackToDummy)}"
           style="display: inline-block; background-color: #fffc6a; color: #132855; font-size: 14px; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 6px; letter-spacing: -0.01em;">
          ${interpolateVariables(cta.buttonText, variables, fallbackToDummy)} &rarr;
        </a>
      </div>`
      : ''

  if (templateLayout === 'editorial-letter') {
    const letterHtml = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${interpolatedSubject}</title>
          ${interpolatedPreheader ? `<meta name="description" content="${interpolatedPreheader}">` : ''}
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #ffffff; color: #132855; margin: 0; padding: 40px 20px; line-height: 1.6; font-size: 15px;">
          <div style="max-width: 580px; margin: 0 auto;">
            <div style="margin-bottom: 28px;">
              <span style="font-weight: 800; font-size: 16px; letter-spacing: -0.02em; color: #132855;">Studio Incubator</span>
            </div>
            <div>
              ${interpolatedBody}
            </div>
            ${ctaButtonHtml}
            <div style="margin-top: 48px; padding-top: 24px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #7f8699;">
              <p style="margin: 0 0 6px 0;">Studio Incubator · The learning studio of Qquench Media, Pune</p>
              <p style="margin: 0;">101, Anushree Apt, Ghole Road, Shivajinagar, Pune 411005</p>
            </div>
          </div>
        </body>
      </html>
    `
    return { subject: interpolatedSubject, html: letterHtml }
  }

  // Default: branded-card layout
  const brandedCardHtml = `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${interpolatedSubject}</title>
        ${
          interpolatedPreheader
            ? `<div style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">${interpolatedPreheader}</div>`
            : ''
        }
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f4f4f4; color: #132855; margin: 0; padding: 40px 16px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e4ea; overflow: hidden; border-collapse: separate;">
          <!-- Header Banner -->
          <tr>
            <td style="background-color: #081330; padding: 24px 32px; border-bottom: 3px solid #fffc6a;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <span style="color: #ffffff; font-weight: 800; font-size: 18px; letter-spacing: -0.02em;">
                      Studio Incubator
                    </span>
                  </td>
                  <td style="text-align: right;">
                    <span style="display: inline-block; background-color: rgba(255, 252, 106, 0.15); color: #fffc6a; font-family: monospace; font-size: 11px; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.08em;">
                      Pune Campus
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Body -->
          <tr>
            <td style="padding: 36px 32px; font-size: 15px; line-height: 1.6; color: #132855;">
              ${interpolatedBody}
              ${ctaButtonHtml}
            </td>
          </tr>

          <!-- Campus Credentials Footer -->
          <tr>
            <td style="background-color: #f1f3f8; padding: 24px 32px; font-size: 12px; line-height: 1.5; color: #5a6178; border-top: 1px solid #e2e4ea;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <strong style="color: #132855;">Studio Incubator</strong> · Qquench Media<br />
                    101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005<br />
                    Phone: <a href="tel:+917030508811" style="color: #132855; text-decoration: none;">+91 70305 08811</a> ·
                    WhatsApp: <a href="https://wa.me/917030508822" style="color: #132855; text-decoration: none;">+91 70305 08822</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `

  return {
    subject: interpolatedSubject,
    html: brandedCardHtml,
  }
}
