export type FormFieldType =
  | 'text'
  | 'password'
  | 'email'
  | 'tel'
  | 'number'
  | 'textarea'
  | 'select'
  | 'combobox'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'date_chips'
  | 'url'
  | 'file'
  | 'hidden'
  | 'heading'
  | 'paragraph'
  | 'html'
  | 'callout'
  | 'divider'

export type FormDynamicSource = 'staff_recipients'

export type FormFieldWidth = '100' | '50' | '33' | '66'

export type ConditionOperator =
  | 'equals'
  | 'not_equals'
  | 'is_checked'
  | 'is_unchecked'
  | 'is_not_empty'
  | 'contains'
  | 'greater_than'
  | 'less_than'
  | 'greater_than_or_equal'
  | 'less_than_or_equal'

export interface FieldCondition {
  enabled: boolean
  dependsOnField: string // Key of the parent field it depends on
  operator: ConditionOperator
  value: string
}

export interface FormEmailTemplateConfig {
  enabled: boolean
  subject: string
  body: string
  targetRecipient?: string // Admin recipient list
}

export interface FormNotificationConfig {
  enabled: boolean // Master optional toggle: DISABLED by default
  emailNotificationsEnabled: boolean
  adminRecipients: string
  clientAutoReplyEnabled: boolean
  webhookEnabled: boolean
  webhookUrl: string
  inAppAlertsEnabled: boolean
  whatsappCandidateEnabled?: boolean
  whatsappAdminAlertEnabled?: boolean
  whatsappCandidateMessage?: string
  whatsappCandidateImageUrl?: string
  whatsappAdminMessage?: string
  whatsappAdminImageUrl?: string
  whatsappAdminPhone?: string
}

export interface FormFieldItem {
  id: string
  label: string
  name: string
  type: FormFieldType
  width?: FormFieldWidth // '100' | '50' | '33' | '66'
  required: boolean
  placeholder?: string
  defaultValue?: string // Fixed value for 'hidden' fields or input presets
  options?: string[]
  dynamicSource?: FormDynamicSource // When set, loads live options from DB
  autoComplete?: string // HTML autocomplete attribute ('name', 'email', 'tel-national', 'off', etc.)
  pattern?: string // HTML pattern regex for input validation
  title?: string // HTML title tooltip / format instruction
  hideLabel?: boolean // Whether to visually suppress the label (e.g. for date_chips)
  helpText?: string
  customErrorMessage?: string // Custom validation error message shown below field
  conditional?: FieldCondition // Dynamic "Show IF..." rule
  // Layout & Content Element metadata:
  subheading?: string // For 'heading'
  content?: string // For 'paragraph' / HTML text
  calloutVariant?: 'yellow' | 'blue' | 'green' | 'purple' | 'orange' | 'neutral' | 'midnight'
  calloutIcon?: 'shield' | 'check' | 'info' | 'alert' | 'star' | 'sparkles' | 'lock' | 'bell' | 'mail' | 'none'
  calloutIconBg?: 'ink' | 'yellow' | 'white' | 'none'
  calloutIconColor?: 'yellow' | 'ink' | 'white' | 'emerald' | 'blue' | 'current'
  checkboxVariant?: 'card' | 'inline'
  minLength?: number
  noPrefix?: boolean
  extraAction?: {
    label: string
    href?: string
    dataSiaOpen?: boolean
    id?: string
  }
}

export type FormSubmitActionType = 'card' | 'inline' | 'redirect' | 'custom_html'

export interface FormSubmitConfig {
  buttonText: string // e.g. "Send message", "Request access", "Submit Application"
  actionType: FormSubmitActionType // 'card' | 'inline' | 'redirect' | 'custom_html'
  fullWidthButton?: boolean // Whether to render full width button (e.g. Booking Card)
  showAsterisks?: boolean // Show red asterisk on required fields (default: false)
  // When actionType === 'card' (Replaces form with success card, matching Screenshots 2 & 3):
  successTitle?: string // e.g. "Thank you, we have your message." or "Thanks. We're verifying your details."
  successDescription?: string // e.g. "Juily or JB will reply within one working day via email."
  successIconStyle?: 'yellow_circle' | 'yellow_dot' | 'emerald_check' | 'none'
  primaryButtonLabel?: string // e.g. "Go to log in"
  primaryButtonUrl?: string // e.g. "/log-in"
  secondaryButtonLabel?: string // e.g. "Book a free session meanwhile"
  secondaryButtonUrl?: string // e.g. "/book-a-session"
  allowReset?: boolean // Show "Send another enquiry" button
  footnoteHtml?: string // e.g. Footnote shown on active form below submit button
  successFootnoteHtml?: string // e.g. Footnote shown exclusively on success card
  // When actionType === 'custom_html' (Custom raw HTML or embed block rendered on success):
  customHtml?: string // e.g. Custom confirmation card, Calendly embed, or badge markup
  // When actionType === 'inline':
  inlineMessage?: string // e.g. "Thank you! We have received your message."
  // When actionType === 'redirect':
  redirectUrl?: string // e.g. "/thank-you"
}

export interface FormConfigItem {
  id: string
  name: string
  slug: string
  route: string
  description: string
  badgeColor: string
  dotColor: string
  status: 'Live' | 'Draft' | 'Paused'
  submissionCount?: number
  fields: FormFieldItem[]
  submitConfig?: FormSubmitConfig
  clientTemplate: FormEmailTemplateConfig
  adminTemplate: FormEmailTemplateConfig
  notifications: FormNotificationConfig
}

export const INITIAL_FORM_CONFIGS: FormConfigItem[] = [
  {
    id: 'contact',
    name: 'Website Contact Form',
    slug: 'contact',
    route: '/contact',
    description: 'Inbound questions from aspiring students, industry visitors, and workshop queries.',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      {
        id: 'f1',
        label: 'Your name',
        name: 'name',
        type: 'text',
        width: '100',
        required: true,
        minLength: 2,
        placeholder: 'Your full name',
      },
      {
        id: 'f2',
        label: 'Mobile',
        name: 'phone',
        type: 'tel',
        width: '50',
        required: true,
        pattern: '^[6-9][0-9]{9}$',
        title: 'A 10-digit Indian mobile number',
        placeholder: '98XXXXXXXX',
        helpText: 'A 10-digit Indian mobile number',
      },
      {
        id: 'f3',
        label: 'Email',
        name: 'email',
        type: 'email',
        width: '50',
        required: true,
        placeholder: 'you@example.com',
      },
      {
        id: 'f4',
        label: "I'm asking about",
        name: 'topic',
        type: 'select',
        width: '100',
        required: true,
        defaultValue: 'The AI programme',
        options: [
          'The AI programme',
          'Fees and instalments',
          'The UI/UX crash course',
          'Booking a readiness session',
          'Hiring from Studio Incubator',
          "I'm an alumnus",
          'Something else',
        ],
      },
      {
        id: 'f5',
        label: 'Your question',
        name: 'message',
        type: 'textarea',
        width: '100',
        required: false,
        placeholder: 'How can we help?',
      },
      {
        id: 'f6',
        label: 'How should we reply?',
        name: 'replyMethod',
        type: 'radio',
        width: '100',
        required: true,
        defaultValue: 'Email',
        options: ['Email', 'Call me back'],
      },
      {
        id: 'f_utm',
        label: 'Tracking Source (UTM)',
        name: 'utm_source',
        type: 'hidden',
        width: '100',
        required: false,
        defaultValue: 'website_contact',
      },
    ],
    submitConfig: {
      buttonText: 'Send enquiry',
      actionType: 'card',
      successTitle: 'Thank you, we have your message.',
      successDescription: 'Juily or JB will reply within one working day via email.',
      successIconStyle: 'yellow_dot',
      allowReset: true,
      footnoteHtml: 'We use your details only to reply.',
    },
    clientTemplate: {
      enabled: true,
      subject: 'We received your message, {{name}} — {{studio_name}}',
      body: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
  <div style="background: #132855; padding: 20px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
    <span style="font-size: 16px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px;">Studio Incubator</span>
    <span style="font-size: 11px; font-weight: 700; color: #fffc6a; background: rgba(255,252,106,0.15); padding: 3px 9px; border-radius: 6px; margin-left: 10px; text-transform: uppercase; letter-spacing: 0.5px;">Admissions &amp; Inquiry</span>
  </div>
  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; font-size: 14.5px; line-height: 1.65; color: #1e293b;">
    <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 800; color: #132855; letter-spacing: -0.5px;">We received your inquiry, {{first_name}}.</h2>
    <p style="margin: 0 0 14px; color: #475569;">
      Thank you for reaching out to Studio Incubator Pune regarding: <strong>{{topic}}</strong>.
    </p>
    <p style="margin: 0 0 18px; color: #475569;">
      Our faculty and admissions team reviews inquiries within one working day (Monday to Friday, 8:00 am to 5:00 pm). If your inquiry is regarding our 12-week AI Product &amp; Agentic AI Programme, Cohort 1 admissions close {{cohort_deadline}}.
    </p>
    <div style="padding: 16px 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; margin-bottom: 22px;">
      <h4 style="margin: 0 0 6px; color: #132855; font-size: 13px; font-weight: 700;">Visiting our Pune Campus?</h4>
      <p style="margin: 0; color: #64748b; font-size: 12.5px; line-height: 1.5;">
        We host free in-person Saturday Discovery Sessions every weekend at 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune.
      </p>
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 20px;">
      <tr>
        <td bgcolor="#fffc6a" style="border-radius: 999px;">
          <a href="{{site_url}}/book-a-session" style="display: inline-block; padding: 12px 26px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 13.5px; font-weight: 700; color: #132855; text-decoration: none; border-radius: 999px;">Book a Free Saturday Session &rarr;</a>
        </td>
      </tr>
    </table>
    <p style="margin: 0; color: #64748b; font-size: 13px;">
      Warm regards,<br/>
      <strong style="color: #132855;">Juily &amp; JB</strong><br/>
      Founders, Studio Incubator Pune
    </p>
    <p style="font-size: 12px; color: #7f8699; margin-top: 24px; border-top: 1px solid #f1f5f9; padding-top: 16px;">
      {{studio_name}} · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005 · Desk: {{studio_phone}}
    </p>
  </div>
</body></html>`,
    },
    adminTemplate: {
      enabled: true,
      targetRecipient: 'hello@studioincubator.com',
      subject: '[New Contact Inquiry] {{name}} - {{topic}}',
      body: `New enquiry submitted on /contact:\n\nName: {{name}}\nEmail: {{email}}\nMobile: {{phone}}\nTopic: {{topic}}\nReply Preference: {{replyMethod}}\n\nQuestion:\n{{message}}\n\nOpen dossier in Admin Console: https://studio.qqenchei.ai/admin/leads`,
    },
    // Optional & Disabled by default
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: 'hello@studioincubator.com',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: false,
    },
  },
  {
    id: 'project_brief',
    name: 'Send Your Brief',
    slug: 'project_brief',
    route: '/contact',
    description: 'Project brief submission form on the Contact page.',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      { id: 'brief_first_name', label: 'First Name', name: 'firstName', type: 'text', width: '50', required: true, placeholder: 'First name' },
      { id: 'brief_last_name', label: 'Last Name', name: 'lastName', type: 'text', width: '50', required: false, placeholder: 'Last name' },
      { id: 'brief_email', label: 'Business Email', name: 'email', type: 'email', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_company', label: 'Company', name: 'company', type: 'text', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_website', label: 'Website', name: 'website', type: 'url', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_country', label: 'Country', name: 'country', type: 'select', width: '50', required: true, options: ['India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Singapore', 'Other'] },
      { id: 'brief_objective', label: 'Project objective', name: 'objective', type: 'text', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_capabilities', label: 'Capabilities you need', name: 'capabilities', type: 'text', width: '50', required: true, placeholder: 'What are you trying to solve? Share a bit of context.' },
      { id: 'brief_budget', label: 'Approximate budget (USD)', name: 'budget', type: 'text', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_timeframe', label: 'Intended timeframe', name: 'timeframe', type: 'text', width: '50', required: true, placeholder: 'Type here' },
      { id: 'brief_details', label: 'Your brief', name: 'brief', type: 'textarea', width: '100', required: true, placeholder: 'Type here..' },
    ],
    clientTemplate: { enabled: false, subject: '', body: '' },
    adminTemplate: { enabled: false, subject: '', body: '' },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: 'hello@contagion.com',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: true,
    },
  },
]

/**
 * Robust utility to resolve human-friendly submitter display name from dynamic form data
 */
export function getLeadDisplayName(
  data?: Record<string, unknown> | null,
  fallback = 'Anonymous Submitter'
): string {
  if (!data) return fallback

  if (typeof data.name === 'string' && data.name.trim()) {
    return data.name.trim()
  }

  const firstName = String(data.first_name || data.firstName || '').trim()
  const lastName = String(data.last_name || data.lastName || '').trim()
  const combined = [firstName, lastName].filter(Boolean).join(' ')
  if (combined) {
    return combined
  }

  if (typeof data.contactPerson === 'string' && data.contactPerson.trim()) {
    return data.contactPerson.trim()
  }

  if (typeof data.company === 'string' && data.company.trim()) {
    return data.company.trim()
  }

  return fallback
}

