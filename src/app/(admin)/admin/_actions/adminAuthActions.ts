'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { db } from '@/db'
import { adminUsers } from '@/db/schema'
import { and, eq, isNull } from 'drizzle-orm'
import { ADMIN_SESSION_COOKIE, createAdminToken, type AdminAuthResult } from '@/lib/adminAuth'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

const loginAttempts = new Map<string, { count: number; resetAt: number }>()
const MAX_LOGIN_ATTEMPTS = 10
const LOGIN_WINDOW_MS = 15 * 60 * 1000

function checkLoginRateLimit(email: string): boolean {
  const now = Date.now()
  const entry = loginAttempts.get(email)
  if (!entry || now > entry.resetAt) {
    return true
  }
  return entry.count < MAX_LOGIN_ATTEMPTS
}

function recordFailedLogin(email: string): void {
  const now = Date.now()
  const entry = loginAttempts.get(email)
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(email, { count: 1, resetAt: now + LOGIN_WINDOW_MS })
  } else {
    entry.count += 1
  }
}

export async function adminLoginAction(
  prevState: unknown,
  formData: FormData
): Promise<AdminAuthResult> {
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const password = formData.get('password') as string

  if (!email || !password) {
    return { success: false, error: 'Email and password are required.' }
  }

  if (!checkLoginRateLimit(email)) {
    return {
      success: false,
      error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
    }
  }

  try {
    await ensureDatabaseSchema()
    // 1. Fetch active, non-deleted admin user from custom_admin_users table
    const [user] = await db
      .select()
      .from(adminUsers)
      .where(and(eq(adminUsers.email, email), isNull(adminUsers.deletedAt)))
      .limit(1)

    if (!user) {
      recordFailedLogin(email)
      return { success: false, error: 'Invalid email or password.' }
    }

    // 2. Check if account is suspended or inactive
    if (user.status === 'suspended') {
      return {
        success: false,
        error: 'Your staff account has been suspended. Please contact the administrator.',
      }
    }
    if (user.status !== 'active') {
      return {
        success: false,
        error: 'Your staff account is not active. Please contact the administrator.',
      }
    }

    // 3. Validate password with bcryptjs
    const isValid = await bcrypt.compare(password, user.passwordHash)
    if (!isValid) {
      recordFailedLogin(email)
      return { success: false, error: 'Invalid email or password.' }
    }
    loginAttempts.delete(email)

    // 4. Update last_login_at timestamp
    try {
      await db
        .update(adminUsers)
        .set({ lastLoginAt: new Date(), updatedAt: new Date() })
        .where(eq(adminUsers.id, user.id))
    } catch {
      // Non-blocking if column not yet queried
    }

    // 5. Create session token (7-day duration)
    const token = await createAdminToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar || undefined,
    })

    // 6. Set HTTP-only secure cookie (7-day max-age)
    const cookieStore = await cookies()
    cookieStore.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    })

    return { success: true }
  } catch (err: unknown) {
    console.error('Admin login error:', err)
    return {
      success: false,
      error: 'An unexpected database or authentication error occurred.',
    }
  }
}

export async function adminLogoutAction(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_SESSION_COOKIE)
  redirect('/admin/login')
}
