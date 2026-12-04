export interface SmtpProviderTemplate {
  id: string
  name: string
  host: string
  port: number
  secure: boolean
  userHint?: string
  passwordHint?: string
  notes?: string
}

export const SMTP_PROVIDER_TEMPLATES: SmtpProviderTemplate[] = [
  {
    id: 'custom',
    name: 'Custom SMTP Server',
    host: '',
    port: 587,
    secure: false,
    userHint: 'username / email',
    passwordHint: 'password / token',
  },
  {
    id: 'gmail',
    name: 'Google Workspace / Gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    userHint: 'you@domain.com',
    passwordHint: '16-character Google App Password',
    notes: 'Requires 2-Step Verification and a 16-character App Password',
  },
  {
    id: 'outlook',
    name: 'Microsoft 365 / Outlook',
    host: 'smtp.office365.com',
    port: 587,
    secure: false,
    userHint: 'you@domain.com',
    passwordHint: 'Account password or App Password',
    notes: 'Uses STARTTLS on port 587. Authenticated SMTP must be enabled on M365.',
  },
  {
    id: 'resend',
    name: 'Resend',
    host: 'smtp.resend.com',
    port: 587,
    secure: false,
    userHint: 'resend',
    passwordHint: 're_... API Key',
    notes: 'Username is "resend", password is your Resend API key',
  },
  {
    id: 'sendgrid',
    name: 'Twilio SendGrid',
    host: 'smtp.sendgrid.net',
    port: 587,
    secure: false,
    userHint: 'apikey',
    passwordHint: 'SG.... API Key',
    notes: 'Username is "apikey", password is your SendGrid API key',
  },
  {
    id: 'ses',
    name: 'Amazon SES (us-east-1)',
    host: 'email-smtp.us-east-1.amazonaws.com',
    port: 587,
    secure: false,
    userHint: 'SES SMTP Username',
    passwordHint: 'SES SMTP Password',
    notes: 'Change region in host if your SES configuration is in another AWS region',
  },
  {
    id: 'brevo',
    name: 'Brevo (Sendinblue)',
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    userHint: 'Brevo account email',
    passwordHint: 'Master SMTP Key (xsmtpsib-...)',
  },
  {
    id: 'mailgun',
    name: 'Mailgun',
    host: 'smtp.mailgun.org',
    port: 587,
    secure: false,
    userHint: 'postmaster@yourdomain.com',
    passwordHint: 'Domain SMTP password / API key',
  },
  {
    id: 'postmark',
    name: 'Postmark',
    host: 'smtp.postmarkapp.com',
    port: 587,
    secure: false,
    userHint: 'Server API Token',
    passwordHint: 'Server API Token',
  },
]
