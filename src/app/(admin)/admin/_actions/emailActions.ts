'use server'

import { db } from '@/db'
import { emailTemplates } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { DEFAULT_DOCUMENT_DISPATCH_HTML } from '@/lib/documents/documentTemplateDefaults'
import { getAdminSession } from '@/lib/adminAuth'

export interface EmailTemplateItem {
  id: number
  slug: string
  name: string
  subject: string
  htmlContent: string
  description: string | null
  variables: string[] | null
  updatedAt: Date
}

// Default template seeds if database is empty
const DEFAULT_TEMPLATES = [
  {
    slug: 'welcome-login-credentials',
    name: 'Candidate Login & Access Approval',
    subject: 'Welcome to Studio Incubator — Your Candidate Portal Access is Approved',
    description: 'Triggered when admin approves candidate verification. Dispatches student login instructions.',
    variables: ['student_name', 'email', 'login_url', 'cohort_name'],
    htmlContent: `<h1>Welcome, {{student_name}}</h1>\n<p>Your candidate account for Studio Incubator (Cohort 1) has been verified and approved.</p>\n<p>You can now sign in to your applicant portal using your registered email: <strong>{{email}}</strong>.</p>\n<p><a href="{{login_url}}" style="padding:10px 20px; background:#fffc6a; color:#132855; font-weight:bold; text-decoration:none; border-radius:8px;">Sign In to Student Portal</a></p>`,
  },
  {
    slug: 'offer-letter-issued',
    name: 'Selection & Formal Seat Offer',
    subject: 'Congratulations: Formal Offer of Selection for Studio Incubator Cohort 1',
    description: 'Sent when faculty admissions board issues selection decision.',
    variables: ['student_name', 'cohort_name', 'net_fee', 'deposit_amount', 'deadline_date'],
    htmlContent: `<h1>Offer of Selection — Studio Incubator</h1>\n<p>Dear {{student_name}},</p>\n<p>We are delighted to extend a formal offer of admission to {{cohort_name}} at our Shivajinagar, Pune campus.</p>\n<p>Your net payable fee is: <strong>₹{{net_fee}}</strong>.</p>\n<p>Please confirm your seat with a ₹{{deposit_amount}} deposit before {{deadline_date}}.</p>`,
  },
  {
    slug: 'seat-deposit-confirmed',
    name: 'Seat Deposit Receipt & Enrollment Confirmation',
    subject: 'Seat Confirmed — Your Studio Incubator Workspace is Reserved',
    description: 'Sent immediately after candidate pays the ₹10,000 seat booking deposit.',
    variables: ['student_name', 'cohort_name', 'start_date', 'receipt_id'],
    htmlContent: `<h1>Your Seat is Locked!</h1>\n<p>Dear {{student_name}},</p>\n<p>We have successfully recorded your ₹10,000 seat confirmation deposit for {{cohort_name}}.</p>\n<p>Orientation starts on: <strong>{{start_date}}</strong>.</p>`,
  },
  {
    slug: 'saturday-campus-pass',
    name: 'Saturday Readiness Session Campus Pass',
    subject: 'Your Pune Studio Campus Pass — Saturday Readiness Session',
    description: 'Dispatched to attendees booking a Saturday studio discovery session.',
    variables: ['attendee_name', 'session_date', 'time_slot', 'campus_address', 'qr_link'],
    htmlContent: `<h1>Saturday Studio Readiness Pass</h1>\n<p>Hello {{attendee_name}},</p>\n<p>Your seat is confirmed for the Studio Readiness Session on <strong>{{session_date}}</strong> at <strong>{{time_slot}}</strong>.</p>\n<p>Location: {{campus_address}}</p>`,
  },
  {
    slug: 'document_dispatch',
    name: 'Document Delivery Dossier (Default)',
    subject: 'Your {{document_title}} — Studio Incubator',
    description: 'Auto-dispatched email template when a candidate requests or receives a downloadable document or guide.',
    variables: ['recipient_name', 'first_name', 'document_title', 'download_url', 'view_url', 'studio_phone', 'support_email'],
    htmlContent: DEFAULT_DOCUMENT_DISPATCH_HTML,
  },
]

export async function getEmailTemplatesAction(): Promise<EmailTemplateItem[]> {
  const session = await getAdminSession()
  if (!session) return []

  try {
    const existing = await db.select().from(emailTemplates)
    if (existing.length === 0) {
      // Seed default templates
      for (const t of DEFAULT_TEMPLATES) {
        await db.insert(emailTemplates).values({
          slug: t.slug,
          name: t.name,
          subject: t.subject,
          description: t.description,
          variables: t.variables,
          htmlContent: t.htmlContent,
        })
      }
      return await db.select().from(emailTemplates)
    }
    return existing
  } catch (err) {
    console.error('Error fetching email templates:', err)
    return []
  }
}

export async function updateEmailTemplateAction(
  id: number,
  data: { subject: string; htmlContent: string }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await db
      .update(emailTemplates)
      .set({
        subject: data.subject.trim(),
        htmlContent: data.htmlContent,
        updatedAt: new Date(),
      })
      .where(eq(emailTemplates.id, id))

    revalidatePath('/admin/email-templates')
    return { success: true, message: 'Email template updated successfully.' }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to update template'
    return { success: false, error: msg }
  }
}
