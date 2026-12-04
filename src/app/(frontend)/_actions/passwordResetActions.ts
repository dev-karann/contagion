'use server'

import { db } from '@/db'
import { students, adminUsers, passwordResetTokens } from '@/db/schema'
import { eq, and, isNull, gt } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { sendOutboundEmail } from '@/lib/email/emailDispatcher'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'

export type PasswordResetAccountState =
  | 'verified'      // Account is verified, reset token created and emailed
  | 'in_review'     // Account exists but is not verified yet; password not yet issued
  | 'suspended'     // Account suspended
  | 'not_found'     // No student or staff account with this email

export interface PasswordResetResponse {
  success: boolean
  accountState: PasswordResetAccountState
  message: string
  candidateName?: string
  error?: string
  resetToken?: string // Included in non-production or for instant test feedback
  email?: string
}

/**
 * Request a password reset link for candidate/student or admin
 * STRICT RULE: Only accounts where a password has been sent (isVerified === true)
 * can reset their password. Unverified accounts show "under review".
 */
export async function requestPasswordResetAction(
  rawEmail: string
): Promise<PasswordResetResponse> {
  const email = rawEmail?.trim().toLowerCase()
  if (!email || !email.includes('@')) {
    return {
      success: false,
      accountState: 'not_found',
      message: 'Please provide a valid registered email address.',
      error: 'Invalid email address.',
    }
  }

  try {
    await ensureDatabaseSchema()

    // 1. Look up student/candidate in custom_students
    const [student] = await db
      .select({
        id: students.id,
        name: students.name,
        email: students.email,
        isVerified: students.isVerified,
        status: students.status,
        isSuspended: students.isSuspended,
      })
      .from(students)
      .where(eq(students.email, email))
      .limit(1)

    if (student) {
      // If student account is suspended
      if (student.isSuspended) {
        return {
          success: false,
          accountState: 'suspended',
          message:
            'Your student account is temporarily suspended. Please contact studio admissions support.',
          error: 'Account suspended',
          email,
        }
      }

      // CRITICAL: If candidate is not yet verified by admissions
      // Initial password has not been sent yet, so password reset is disallowed!
      if (!student.isVerified) {
        return {
          success: true,
          accountState: 'in_review',
          candidateName: student.name,
          email: student.email,
          message:
            'Your application is currently under review by our admissions team. Once your profile is verified, we will email your initial login credentials directly. You do not need to reset your password.',
        }
      }
    }

    let userType: 'student' | 'admin' = 'student'
    let userName = student?.name || 'Candidate'

    // If not a student, check if it's an admin user
    if (!student) {
      const [admin] = await db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          email: adminUsers.email,
          status: adminUsers.status,
        })
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1)

      if (admin) {
        if (admin.status === 'suspended') {
          return {
            success: false,
            accountState: 'suspended',
            message:
              'Your staff account is currently suspended. Please contact the administrator.',
            error: 'Account suspended',
            email,
          }
        }
        userType = 'admin'
        userName = admin.name
      } else {
        // Neither student nor admin found
        return {
          success: false,
          accountState: 'not_found',
          message:
            'No candidate or staff account was found with this email. Please check your spelling or request access if you have not registered yet.',
          error: 'Account not found',
          email,
        }
      }
    }

    // 2. Account is verified! Generate secure high-entropy token (32 chars)
    const token = crypto.randomBytes(24).toString('hex')
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour validity

    // Record token in database
    await db.insert(passwordResetTokens).values({
      email,
      token,
      userType,
      expiresAt,
    })

    // 3. Compose reset link
    const baseUrl = getSiteBaseUrl()
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

    // 4. Send outbound notification email
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Reset Your Studio Incubator Password</title>
</head>
<body style="margin: 0; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f8fafc; color: #132855;">
  <div style="max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(19, 40, 85, 0.05);">
    <div style="background: #132855; padding: 24px; text-align: left;">
      <h1 style="margin: 0; font-size: 18px; color: #fffc6a; font-weight: 700; letter-spacing: -0.02em;">STUDIO INCUBATOR</h1>
      <p style="margin: 4px 0 0; font-size: 12px; color: #c9d2e3;">Candidate & Staff Portal Security</p>
    </div>
    <div style="padding: 28px;">
      <h2 style="margin: 0 0 12px; font-size: 20px; font-weight: 700; color: #132855;">Password Reset Request</h2>
      <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #4d5670;">
        Hello ${userName}, we received a request to reset your password. Click the button below to choose a new password. This link is valid for 1 hour.
      </p>

      <div style="margin: 28px 0; text-align: center;">
        <a href="${resetUrl}" style="display: inline-block; background: #fffc6a; color: #132855; font-weight: 700; font-size: 14px; text-decoration: none; padding: 12px 28px; border-radius: 12px; border: 1px solid #e5e03b;">
          Reset My Password →
        </a>
      </div>

      <p style="margin: 0 0 8px; font-size: 12px; color: #7f8699;">
        Or copy and paste this secure link directly in your browser:
      </p>
      <p style="margin: 0 0 20px; font-size: 11px; word-break: break-all; color: #226cc5; background: #f1f3f8; padding: 10px; border-radius: 8px;">
        ${resetUrl}
      </p>

      <p style="margin: 0; font-size: 12px; color: #7f8699; line-height: 1.5;">
        If you did not request this password reset, you can safely ignore this email. Your account remains completely secure.
      </p>
    </div>
    <div style="background: #f8fafc; border-top: 1px solid #f1f5f9; padding: 16px 28px; font-size: 11px; color: #7f8699;">
      Studio Incubator · 101, Anushree Apartment, Ghole Road, Shivajinagar, Pune 411005
    </div>
  </div>
</body>
</html>
    `

    // Attempt to dispatch via configured email gateway
    try {
      await sendOutboundEmail({
        to: email,
        subject: 'Reset your Studio Incubator password',
        html: emailHtml,
        text: `Reset your password by opening: ${resetUrl}`,
      })
    } catch (mailErr) {
      console.warn('[PasswordReset] Failed to send outbound email:', mailErr)
    }

    return {
      success: true,
      accountState: 'verified',
      candidateName: userName,
      message:
        'Password reset link sent to your email. Please check your inbox and spam folder.',
      resetToken: process.env.NODE_ENV !== 'production' ? token : undefined,
      email,
    }
  } catch (err: unknown) {
    console.error('[PasswordReset] Error requesting reset:', err)
    return {
      success: false,
      accountState: 'not_found',
      message: 'Unable to initiate password reset at this moment. Please try again shortly.',
      error: err instanceof Error ? err.message : 'Database error',
    }
  }
}

/**
 * Validate whether a password reset token is active and valid
 */
export async function validatePasswordResetTokenAction(token: string): Promise<{
  valid: boolean
  email?: string
  error?: string
}> {
  if (!token || token.trim().length < 8) {
    return { valid: false, error: 'Invalid or missing reset token.' }
  }

  try {
    await ensureDatabaseSchema()
    const cleanToken = token.trim()

    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.token, cleanToken),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      )
      .limit(1)

    if (!record) {
      return {
        valid: false,
        error:
          'This password reset link has expired or has already been used. Please request a new one.',
      }
    }

    return { valid: true, email: record.email }
  } catch (err) {
    console.error('[PasswordReset] Validation error:', err)
    return { valid: false, error: 'Verification failed. Please try again.' }
  }
}

/**
 * Execute the password reset with verified token
 */
export async function executePasswordResetAction(
  token: string,
  newPassword: string
): Promise<PasswordResetResponse> {
  if (!token || !token.trim()) {
    return {
      success: false,
      accountState: 'not_found',
      message: 'Reset token is missing.',
      error: 'Invalid token',
    }
  }

  if (!newPassword || newPassword.length < 6) {
    return {
      success: false,
      accountState: 'verified',
      message: 'Password must be at least 6 characters long.',
      error: 'Short password',
    }
  }

  try {
    await ensureDatabaseSchema()
    const cleanToken = token.trim()

    // 1. Validate token record
    const [record] = await db
      .select()
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.token, cleanToken),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date())
        )
      )
      .limit(1)

    if (!record) {
      return {
        success: false,
        accountState: 'not_found',
        message: 'This password reset link is invalid or has already been used.',
        error: 'Invalid or expired token',
      }
    }

    // 2. Hash new password
    const passwordHash = await bcrypt.hash(newPassword.trim(), 10)

    // 3. Update student or admin user
    if (record.userType === 'student') {
      await db
        .update(students)
        .set({
          passwordHash,
          updatedAt: new Date(),
        })
        .where(eq(students.email, record.email))
    } else {
      await db
        .update(adminUsers)
        .set({
          passwordHash,
          updatedAt: new Date(),
        })
        .where(eq(adminUsers.email, record.email))
    }

    // 4. Mark token as consumed
    await db
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, record.id))

    return {
      success: true,
      accountState: 'verified',
      message:
        'Your password has been reset successfully! You can now log in with your new password.',
      email: record.email,
    }
  } catch (err: unknown) {
    console.error('[PasswordReset] Execution error:', err)
    return {
      success: false,
      accountState: 'not_found',
      message: 'Failed to update password. Please try again.',
      error: err instanceof Error ? err.message : 'Database error',
    }
  }
}
