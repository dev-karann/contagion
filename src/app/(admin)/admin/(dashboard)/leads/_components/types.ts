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

export type FormDynamicSource =
  | 'saturday_sessions'
  | 'active_cohorts'
  | 'staff_recipients'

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
    id: 'session_booking',
    name: 'Saturday Session Booking',
    slug: 'session_booking',
    route: '/book-a-session',
    description: 'Registrations for free in-person Saturday readiness evaluations and campus studio tours.',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      {
        id: 'sb_step1',
        label: '1. Choose a Saturday',
        name: 'step1_heading',
        type: 'heading',
        width: '100',
        required: false,
      },
      {
        id: 'sb_session',
        label: 'Choose a Saturday',
        name: 'session_id',
        type: 'date_chips',
        width: '100',
        required: true,
        dynamicSource: 'saturday_sessions',
        defaultValue: '',
        hideLabel: true,
      },
      {
        id: 'sb_step2',
        label: '2. Your details',
        name: 'step2_heading',
        type: 'heading',
        width: '100',
        required: false,
      },
      {
        id: 'sb_name',
        label: 'Full name',
        name: 'name',
        type: 'text',
        width: '100',
        required: true,
        minLength: 2,
        autoComplete: 'name',
        placeholder: 'Your full name',
      },
      {
        id: 'sb_phone',
        label: 'Mobile',
        name: 'phone',
        type: 'tel',
        width: '50',
        required: true,
        pattern: '^[6-9][0-9]{9}$',
        title: 'A 10-digit Indian mobile number',
        autoComplete: 'tel-national',
        placeholder: '98XXXXXXXX',
        helpText: 'A 10-digit Indian mobile number',
      },
      {
        id: 'sb_email',
        label: 'Email',
        name: 'email',
        type: 'email',
        width: '50',
        required: true,
        autoComplete: 'email',
        placeholder: 'you@example.com',
      },
      {
        id: 'sb_background',
        label: 'Where are you coming from?',
        name: 'background',
        type: 'select',
        width: '100',
        required: true,
        defaultValue: 'UX and UI designers',
        options: [
          'UX and UI designers',
          'Engineering graduates',
          'Developers and AI/ML',
          'Product managers',
          'Between roles',
          'Qualified freshers',
          'Ready for a change',
          'Business analysts',
          'Graphic and visual designers',
          'QA and test engineers',
          'Founders and business owners',
          'eLearning and instructional designers',
          'Career returners',
          'Marketing and content professionals',
          'Something else',
        ],
      },
      {
        id: 'sb_utm',
        label: 'Tracking Source (UTM)',
        name: 'utm_source',
        type: 'hidden',
        width: '100',
        required: false,
        defaultValue: 'website_book_session',
      },
    ],
    submitConfig: {
      buttonText: 'Book {{session_label}}',
      actionType: 'card',
      fullWidthButton: true,
      showAsterisks: false,
      successTitle: "You're booked in.",
      successDescription:
        "Thank you. We'll confirm your place by email shortly, with the address and what to bring. Questions before then? Ask SIA in the chat.",
      successIconStyle: 'emerald_check',
      allowReset: true,
      footnoteHtml:
        'We confirm your place by email and phone, send the address and reminder the day before. If a date is full, we offer the next one. Prefer a call? <a href="tel:{{studio_phone}}" class="text-ink underline underline-offset-[3px] hover:text-blue-link">{{studio_phone}}</a>',
    },
    clientTemplate: {
      enabled: true,
      subject: "You're booked in for Saturday Readiness, {{name}} — {{studio_name}}",
      body: `<!doctype html><html><body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; color: #132855; background: #ffffff;">
  <div style="background: #132855; padding: 20px 24px; border-radius: 12px 12px 0 0; border-bottom: 3px solid #fffc6a;">
    <span style="font-size: 16px; font-weight: 800; color: #ffffff; letter-spacing: -0.3px;">Studio Incubator</span>
    <span style="font-size: 11px; font-weight: 700; color: #fffc6a; background: rgba(255,252,106,0.15); padding: 3px 9px; border-radius: 6px; margin-left: 10px; text-transform: uppercase; letter-spacing: 0.5px;">Saturday Session Confirmed</span>
  </div>
  <div style="padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; font-size: 14.5px; line-height: 1.65; color: #1e293b;">
    <h2 style="margin: 0 0 16px; font-size: 20px; font-weight: 800; color: #132855; letter-spacing: -0.5px;">You're booked in, {{first_name}}!</h2>
    <p style="margin: 0 0 14px; color: #475569;">
      Thank you for booking your free Saturday Readiness Session at Studio Incubator Pune for: <strong>{{session_label}}</strong> (10:30 AM – 12:30 PM).
    </p>
    <div style="padding: 18px 20px; background: #fbf7d9; border-radius: 14px; border: 1px solid #fae69e; margin-bottom: 20px;">
      <h4 style="margin: 0 0 6px 0; color: #132855; font-size: 14px; font-weight: 800;">Campus Studio Location</h4>
      <p style="margin: 0 0 6px 0; color: #3d3a00; font-size: 13px; line-height: 1.5;">
        {{studio_address}}<br/>
        <em>Landmark: {{landmark_notice}}</em>
      </p>
      <p style="margin: 0; color: #3d3a00; font-size: 12.5px;">
        Front Desk: <a href="tel:{{studio_phone}}" style="color: #132855; font-weight: 700;">{{studio_phone}}</a> · WhatsApp: <a href="https://wa.me/{{studio_whatsapp}}" style="color: #132855; font-weight: 700;">{{studio_whatsapp}}</a>
      </p>
    </div>
    <p style="margin: 0 0 18px; color: #475569;">
      We will send your campus entry QR pass and preparation kit via WhatsApp and email the day before.
    </p>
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
      subject: '[New Saturday Booking] {{name}} - {{session_label}}',
      body: `New Saturday session reservation received:\n\nApplicant: {{name}}\nPhone: {{phone}}\nEmail: {{email}}\nSession: {{session_label}}\nBackground: {{background}}\n\nReview attendee roster in Admin Console: https://studio.qqenchei.ai/admin/readiness-sessions`,
    },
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
    id: 'create_account',
    name: 'Create Account / Request Access',
    slug: 'create_account',
    route: '/create-account',
    description: 'Registration form for prospective candidates to request gated access to the curriculum, fee computation, and assessment.',
    badgeColor: 'bg-yellow/20 text-ink border-yellow/40',
    dotColor: 'bg-yellow',
    status: 'Live',
    submissionCount: 0,
    fields: [
      {
        id: 'ca_heading',
        label: 'Request access',
        name: 'heading',
        type: 'heading',
        subheading: 'Free. It takes about two minutes.',
        width: '100',
        required: false,
      },
      {
        id: 'ca_first_name',
        label: 'First name',
        name: 'firstName',
        type: 'text',
        width: '50',
        required: true,
        minLength: 2,
        autoComplete: 'given-name',
      },
      {
        id: 'ca_last_name',
        label: 'Last name',
        name: 'lastName',
        type: 'text',
        width: '50',
        required: true,
        minLength: 1,
        autoComplete: 'family-name',
      },
      {
        id: 'ca_email',
        label: 'Email address',
        name: 'email',
        type: 'email',
        width: '100',
        required: true,
        autoComplete: 'email',
        placeholder: 'you@example.com',
      },
      {
        id: 'ca_phone',
        label: 'Mobile number',
        name: 'phone',
        type: 'tel',
        width: '100',
        required: true,
        pattern: '^[6-9][0-9]{9}$',
        title: 'A 10-digit Indian mobile number',
        autoComplete: 'tel-national',
        placeholder: '98XXXXXXXX',
        helpText: 'A 10-digit Indian mobile number',
      },
      {
        id: 'ca_linkedin',
        label: 'LinkedIn profile link',
        name: 'linkedin',
        type: 'url',
        width: '100',
        required: true,
        placeholder: 'https://www.linkedin.com/in/your-name',
        pattern: 'https?://([a-z]{2,3}\\.)?linkedin\\.com/in/.+',
        title: 'Your LinkedIn profile link, e.g. https://www.linkedin.com/in/your-name',
        helpText: 'We use it only to confirm who you are. No LinkedIn yet? Ask SIA for another way to verify.',
      },
      {
        id: 'ca_background',
        label: 'Where are you coming from?',
        name: 'background',
        type: 'select',
        width: '100',
        required: true,
        defaultValue: 'UX and UI designers',
        options: [
          'UX and UI designers',
          'Engineering graduates',
          'Developers and AI/ML',
          'Product managers',
          'Between roles',
          'Qualified freshers',
          'Ready for a change',
          'Business analysts',
          'Graphic and visual designers',
          'QA and test engineers',
          'Founders and business owners',
          'eLearning and instructional designers',
          'Career returners',
          'Marketing and content professionals',
          'Something else',
        ],
      },
      {
        id: 'ca_uiux_addon',
        label: 'Include Optional AI-first UI/UX Crash Course (+₹20,000)',
        name: 'hasUiuxAddon',
        type: 'checkbox',
        width: '100',
        required: false,
        checkboxVariant: 'inline',
        helpText: 'Recommended for learners without a prior UI/UX background. Runs alongside the AI programme in Pune.',
      },
      {
        id: 'ca_verify_note',
        label: 'Verification note',
        name: 'verify_note',
        type: 'callout',
        width: '100',
        required: false,
        hideLabel: true,
        calloutVariant: 'yellow',
        calloutIcon: 'shield',
        calloutIconBg: 'ink',
        calloutIconColor: 'yellow',
        content:
          "<strong>Your details will be verified first.</strong> To protect our curriculum, our team checks every request, usually within 1 working hour ({{enquiries_hours}}). Once you're verified, we email you a password to log in, and your {{credit_bonus}} credit is added.",
      },
      {
        id: 'ca_consent',
        label:
          'I agree that {{studio_name}} may verify these details and contact me about the programme. {{privacy_policy}}',
        name: 'consent',
        type: 'checkbox',
        width: '100',
        required: true,
        hideLabel: true,
        checkboxVariant: 'inline',
        customErrorMessage: 'Please agree to the terms to continue',
      },
      {
        id: 'ca_utm',
        label: 'Tracking Source (UTM)',
        name: 'utm_source',
        type: 'hidden',
        width: '100',
        required: false,
        defaultValue: 'website_create_account',
      },
    ],
    submitConfig: {
      buttonText: 'Request access',
      actionType: 'card',
      fullWidthButton: true,
      showAsterisks: false,
      successTitle: "Thanks. We're verifying your details.",
      successDescription:
        "You'll get an email with your password within 1 working hour ({{enquiries_hours}}). Then log in to see the full programme details, your fee and the assessment.",
      successIconStyle: 'yellow_circle',
      primaryButtonLabel: 'Go to log in',
      primaryButtonUrl: '/log-in',
      secondaryButtonLabel: 'Book a free session meanwhile',
      secondaryButtonUrl: '/book-a-session',
      allowReset: false,
      successFootnoteHtml:
        'Didn\'t get it? Check your spam folder, or <button type="button" data-sia-open="true" class="text-ink underline underline-offset-[3px] hover:text-blue-link cursor-pointer">ask SIA</button> in the chat.',
    },
    clientTemplate: {
      enabled: false, // Dispatched separately via Journey & Automations (welcome event)
      subject: '',
      body: '',
    },
    adminTemplate: {
      enabled: true,
      targetRecipient: 'hello@studioincubator.com',
      subject: '[New Access Request] {{firstName}} {{lastName}} - {{background}}',
      body: `New student access request received on /create-account:\n\nName: {{firstName}} {{lastName}}\nEmail: {{email}}\nMobile: {{phone}}\nLinkedIn: {{linkedin}}\nBackground: {{background}}\n\nReview dossier in Admin Console: https://studio.qqenchei.ai/admin/students`,
    },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: 'hello@studioincubator.com',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: true,
    },
  },
  {
    id: 'programme_guide',
    name: 'Programme Guide / Syllabus Download',
    slug: 'programme_guide',
    route: '/ai-programme',
    description: 'Modal form for downloading the comprehensive 12-week AI Product Design and Agentic AI programme syllabus PDF.',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotColor: 'bg-indigo-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      {
        id: 'pg_heading',
        label: 'Get the programme guide',
        name: 'heading',
        type: 'heading',
        subheading:
          "Levels, capstone, fees and dates in one PDF, to read later or share with family or an employer. Our team will send it to your email.",
        width: '100',
        required: false,
      },
      {
        id: 'pg_name',
        label: 'Full name',
        name: 'name',
        type: 'text',
        width: '100',
        required: true,
        minLength: 2,
        autoComplete: 'name',
      },
      {
        id: 'pg_email',
        label: 'Email',
        name: 'email',
        type: 'email',
        width: '100',
        required: true,
        autoComplete: 'email',
      },
      {
        id: 'pg_phone',
        label: 'Mobile',
        name: 'phone',
        type: 'tel',
        width: '100',
        required: true,
        pattern: '^[6-9][0-9]{9}$',
        title: 'A 10-digit Indian mobile number',
        autoComplete: 'tel',
        placeholder: '98XXXXXXXX',
        helpText: 'A 10-digit Indian mobile number',
        noPrefix: true,
      },
      {
        id: 'pg_consent',
        label:
          'I agree that {{studio_name}} may send me the programme guide and follow up about the course. {{privacy_policy}}',
        name: 'consent',
        type: 'checkbox',
        width: '100',
        required: true,
        hideLabel: true,
        checkboxVariant: 'inline',
        customErrorMessage: 'Please agree to the terms to continue',
      },
      {
        id: 'pg_utm',
        label: 'Tracking Source (UTM)',
        name: 'utm_source',
        type: 'hidden',
        width: '100',
        required: false,
        defaultValue: 'website_programme_guide',
      },
    ],
    submitConfig: {
      buttonText: 'Request Programme Guide',
      actionType: 'card',
      fullWidthButton: true,
      showAsterisks: false,
      successTitle: "Thank you! We've received your request.",
      successDescription:
        'Our admissions team will review your details and send the complete AI Programme Guide (PDF) directly to your email shortly.',
      successIconStyle: 'emerald_check',
      primaryButtonLabel: '',
      primaryButtonUrl: '',
      allowReset: false,
    },
    clientTemplate: {
      enabled: true,
      subject: 'Your Studio Incubator Programme Guide (PDF) — {{name}}',
      body: `Hi {{name}},\n\nThank you for requesting the Studio Incubator AI Product Design and Agentic AI programme guide.\n\nYou can download your complete PDF guide here:\n{{programme_guide_url}}\n\n(This secure download link is personalized for you and valid for {{programme_guide_expiry}}.)\n\nIf you have any questions about Cohort 1 admissions or curriculum, feel free to reply directly to this email or chat with SIA.\n\nWarm regards,\nJuily & JB\nFounders, Studio Incubator`,
    },
    adminTemplate: {
      enabled: true,
      targetRecipient: 'hello@studioincubator.com',
      subject: '[Programme Guide Download] {{name}} - {{email}}',
      body: `New programme guide download on /ai-programme:\n\nName: {{name}}\nEmail: {{email}}\nMobile: {{phone}}\n\nReview leads in Admin Console: https://studio.qqenchei.ai/admin/leads`,
    },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: 'hello@studioincubator.com',
      clientAutoReplyEnabled: false,
      webhookEnabled: false,
      webhookUrl: '',
      inAppAlertsEnabled: true,
    },
  },
  {
    id: 'login',
    name: 'Student Portal Login',
    slug: 'login',
    route: '/log-in',
    description: 'Authentication form for verified students to sign in to their gated learning and assessment portal.',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    status: 'Live',
    submissionCount: 0,
    fields: [
      {
        id: 'login_heading',
        label: 'Log in',
        name: 'heading',
        type: 'heading',
        subheading: 'Use the password we emailed you after verification.',
        width: '100',
        required: false,
      },
      {
        id: 'login_email',
        label: 'Email address',
        name: 'email',
        type: 'email',
        width: '100',
        required: true,
        autoComplete: 'username',
        placeholder: 'you@example.com',
      },
      {
        id: 'login_password',
        label: 'Password',
        name: 'password',
        type: 'password',
        width: '100',
        required: true,
        minLength: 4,
        autoComplete: 'current-password',
      },
      {
        id: 'login_remember',
        label: 'Keep me logged in',
        name: 'remember',
        type: 'checkbox',
        width: '100',
        required: false,
        hideLabel: true,
        checkboxVariant: 'inline',
        extraAction: {
          label: 'Forgot password?',
          dataSiaOpen: true,
          id: 'login-forgot-password-btn',
        },
      },
    ],
    submitConfig: {
      buttonText: 'Log in',
      actionType: 'redirect',
      redirectUrl: '/account',
      fullWidthButton: false,
      showAsterisks: false,
      successTitle: 'Logging you in…',
      successDescription: 'Redirecting to your student portal.',
      successIconStyle: 'yellow_dot',
      allowReset: false,
    },
    clientTemplate: {
      enabled: false,
      subject: '',
      body: '',
    },
    adminTemplate: {
      enabled: false,
      targetRecipient: '',
      subject: '',
      body: '',
    },
    notifications: {
      enabled: false,
      emailNotificationsEnabled: false,
      adminRecipients: '',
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

