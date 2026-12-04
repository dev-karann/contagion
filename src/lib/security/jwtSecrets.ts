/**
 * Centralized runtime JWT secret resolution (fails closed in production if secrets are missing).
 */

export function getAdminJwtSecret(): Uint8Array {
  const secret = process.env.ADMIN_AUTH_SECRET || process.env.AUTH_SECRET
  if (!secret || secret.trim().length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'CRITICAL SECURITY ERROR: ADMIN_AUTH_SECRET or AUTH_SECRET (min 16 chars) must be configured in production.'
      )
    }
    return new TextEncoder().encode(secret || 'studio-incubator-dev-only-admin-key')
  }
  return new TextEncoder().encode(secret)
}

export function getStudentJwtSecret(): Uint8Array {
  const secret = process.env.STUDENT_AUTH_SECRET || process.env.AUTH_SECRET
  if (!secret || secret.trim().length < 16) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'CRITICAL SECURITY ERROR: STUDENT_AUTH_SECRET or AUTH_SECRET (min 16 chars) must be configured in production.'
      )
    }
    return new TextEncoder().encode(secret || 'studio-incubator-dev-only-student-key')
  }
  return new TextEncoder().encode(secret)
}
