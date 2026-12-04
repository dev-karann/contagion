'use server'

import { db } from '@/db'
import { adminNotifications } from '@/db/schema'
import { eq, desc } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'

export interface AdminNotificationItem {
  id: number
  type: string
  title: string
  message: string
  link: string | null
  isRead: boolean
  createdAt: Date
}

const DEMO_NOTIFICATIONS = [
  {
    type: 'student_application',
    title: '[New Application] Priya Sharma applied for Cohort 1 AI Programme',
    message:
      'Profile: Senior Visual Designer (6 yrs exp) applying for Agentic AI track. Portfolio & statement submitted.',
    link: '/admin/students',
    isRead: false,
  },
  {
    type: 'gate_progression',
    title: '[Gate Advancement] Vikram Sen passed Gate 2: Creative AI Diagnostic',
    message:
      'Candidate scored 92% on Generative UI & Agent workflows. Ready for Gate 3 in-person review.',
    link: '/admin/students',
    isRead: false,
  },
  {
    type: 'session_booking',
    title: '[Saturday Booking] Aditi Rao registered for 14 Dec Readiness Session',
    message:
      'Senior Product Manager booked free Pune Studio Tour & Evaluation at Shivajinagar campus.',
    link: '/admin/readiness-sessions',
    isRead: false,
  },
  {
    type: 'lead_submission',
    title: '[Inbound Form] Rohan Deshmukh submitted Website Contact Form',
    message: 'Inquiring about Cohort 1 Weekend Format & Offline Studio Attendance.',
    link: '/admin/inbox?form=contact',
    isRead: false,
  },
  {
    type: 'employer_inquiry',
    title: '[Employer Partner] ThoughtWorks Pune inquiry from Pooja Nair',
    message: 'Corporate hiring partner request: Capstone sponsorship and 2 Agentic AI UX Designer roles.',
    link: '/admin/inbox?form=employer_inquiry',
    isRead: true,
  },
  {
    type: 'system',
    title: '[System Relay] Webhook Dispatcher & SMTP Gateway Operational',
    message: 'Outbound relay tested and confirmed active for Pune Region endpoints.',
    link: '/admin/settings',
    isRead: true,
  },
]

export async function getAdminNotificationsAction(): Promise<{
  notifications: AdminNotificationItem[]
  unreadCount: number
}> {
  const session = await getAdminSession()
  if (!session) {
    return { notifications: [], unreadCount: 0 }
  }

  try {
    const existing = await db
      .select()
      .from(adminNotifications)
      .orderBy(desc(adminNotifications.createdAt))
      .limit(30)

    if (existing.length === 0) {
      for (const item of DEMO_NOTIFICATIONS) {
        await db.insert(adminNotifications).values(item)
      }

      const seeded = await db
        .select()
        .from(adminNotifications)
        .orderBy(desc(adminNotifications.createdAt))

      const unreadCount = seeded.filter((n) => !n.isRead).length
      return {
        notifications: seeded.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          link: n.link,
          isRead: n.isRead,
          createdAt: n.createdAt,
        })),
        unreadCount,
      }
    }

    const unreadCount = existing.filter((n) => !n.isRead).length
    return {
      notifications: existing.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link,
        isRead: n.isRead,
        createdAt: n.createdAt,
      })),
      unreadCount,
    }
  } catch (err) {
    console.error('Error fetching admin notifications:', err)
    return { notifications: [], unreadCount: 0 }
  }
}

export async function markNotificationAsReadAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await db
      .update(adminNotifications)
      .set({ isRead: true })
      .where(eq(adminNotifications.id, id))

    revalidatePath('/admin')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to update' }
  }
}

export async function markAllNotificationsAsReadAction() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await db
      .update(adminNotifications)
      .set({ isRead: true })
      .where(eq(adminNotifications.isRead, false))

    revalidatePath('/admin')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to mark all read' }
  }
}

export async function deleteNotificationAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await db.delete(adminNotifications).where(eq(adminNotifications.id, id))
    revalidatePath('/admin')
    revalidatePath('/admin/notifications')
    return { success: true }
  } catch (err: unknown) {
    return { success: false, error: err instanceof Error ? err.message : 'Failed to delete' }
  }
}
