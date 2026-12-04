import { cookies } from 'next/headers'
import * as jose from 'jose'
import { getAdminJwtSecret } from '@/lib/security/jwtSecrets'

export const ADMIN_SESSION_COOKIE = 'studio-admin-session'

const getJwtSecret = getAdminJwtSecret

export interface AdminSession {
  id: number
  email: string
  name: string
  role: string
  avatar?: string
}

export interface AdminAuthResult {
  success: boolean
  error?: string
}

export async function createAdminToken(user: AdminSession): Promise<string> {
  return await new jose.SignJWT({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getJwtSecret())
}

export async function verifyAdminToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jose.jwtVerify(token, getJwtSecret())
    return {
      id: Number(payload.id),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role || 'admin'),
      avatar: payload.avatar ? String(payload.avatar) : undefined,
    }
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value
    if (!token) return null
    const payload = await verifyAdminToken(token)
    if (!payload) return null

    // Verify user actually exists in the database and is currently active
    try {
      const { db } = await import('@/db')
      const { adminUsers } = await import('@/db/schema')
      const { eq, and, isNull } = await import('drizzle-orm')

      const [user] = await db
        .select({
          id: adminUsers.id,
          email: adminUsers.email,
          name: adminUsers.name,
          role: adminUsers.role,
          avatar: adminUsers.avatar,
          status: adminUsers.status,
        })
        .from(adminUsers)
        .where(
          and(
            eq(adminUsers.id, payload.id),
            eq(adminUsers.email, payload.email),
            isNull(adminUsers.deletedAt)
          )
        )
        .limit(1)

      // If user does not exist in DB or was deactivated/deleted, session is invalid
      if (!user || user.status !== 'active') {
        return null
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar || undefined,
      }
    } catch {
      // If DB error occurs or connection fails, do not trust stale unverified session
      return null
    }
  } catch {
    return null
  }
}

/**
 * Requires an active, verified admin session. Throws an explicit error if unauthenticated.
 */
export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Unauthorized: Admin authentication required.')
  }
  return session
}
