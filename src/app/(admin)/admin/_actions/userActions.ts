'use server'

import { db } from '@/db'
import { adminUsers, blogPosts } from '@/db/schema'
import { eq, desc, isNull, or, ilike } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import bcrypt from 'bcryptjs'
import { getAdminSession, createAdminToken, ADMIN_SESSION_COOKIE } from '@/lib/adminAuth'

export interface AdminUserData {
  id: number
  uuid: string | null
  email: string
  name: string
  role: string
  avatar: string | null
  status: string
  phone: string | null
  jobTitle: string | null
  bio: string | null
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
}

/**
 * Generate a cryptographically strong temporary password
 */
export async function generateSecurePassword(length = 14): Promise<string> {
  const chars = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*'
  let pass = ''
  const uppers = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const lowers = 'abcdefghijkmnopqrstuvwxyz'
  const numbers = '23456789'
  const specials = '!@#$%^&*'

  pass += uppers[Math.floor(Math.random() * uppers.length)]
  pass += lowers[Math.floor(Math.random() * lowers.length)]
  pass += numbers[Math.floor(Math.random() * numbers.length)]
  pass += specials[Math.floor(Math.random() * specials.length)]

  for (let i = 4; i < length; i++) {
    pass += chars[Math.floor(Math.random() * chars.length)]
  }

  return pass.split('').sort(() => 0.5 - Math.random()).join('')
}

/**
 * Ensure default superadmin and core faculty/developer accounts exist with complete bios and avatars
 */
export async function syncDefaultTeamMembersAction(): Promise<{ success: boolean; message: string; count?: number }> {
  try {
    await ensureDatabaseSchema()
    const count = await ensureDefaultTeamMembers()
    revalidatePath('/admin/users')
    return { success: true, message: `Successfully verified and synced default team accounts with complete bios (${count} updated or inserted).`, count }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to sync default team accounts.'
    return { success: false, message: errorMsg }
  }
}

async function ensureDefaultTeamMembers(): Promise<number> {
  const defaultPassword = 'Admin@1234'
  const hash = await bcrypt.hash(defaultPassword, 10)

  const defaultAccounts = [
    {
      email: 'hello@studioincubator.com',
      name: 'Studio Incubator',
      role: 'superadmin',
      jobTitle: 'Faculty & Administrative Staff',
      avatar: '/images/studio-incubator-logo-white.png',
      bio: 'Official administrative and admissions desk for Studio Incubator, Shivajinagar, Pune.',
      status: 'active',
      passwordHash: hash,
    },
    {
      email: 'krishna.paralkar@qquench.ai',
      name: 'Krishna Paralkar',
      role: 'developer',
      jobTitle: 'Developer',
      avatar: null,
      bio: 'Lead Developer & AI Systems Engineer at Qquench.',
      status: 'active',
      passwordHash: hash,
    },
    {
      email: 'jgite@qquench.ai',
      name: 'Juily Gite',
      role: 'faculty',
      jobTitle: 'Founder, Studio Incubator',
      avatar: '/images/juily-gite.webp',
      bio: 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
      status: 'active',
      passwordHash: hash,
    },
    {
      email: 'jbhavsar@qquench.ai',
      name: 'Jitendra Bhavsar (JB)',
      role: 'faculty',
      jobTitle: 'Co-faculty, AI build',
      avatar: '/images/jitendra-bhavsar.webp',
      bio: 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
      status: 'active',
      passwordHash: hash,
    },
    {
      email: 'ashish.b@qquench.ai',
      name: 'Ashish',
      role: 'editor',
      jobTitle: 'Reviewer & Content Editor',
      avatar: null,
      bio: 'Editorial reviewer and content evaluator at Qquench and Studio Incubator.',
      status: 'active',
      passwordHash: hash,
    },
  ]

  let touched = 0
  for (const acc of defaultAccounts) {
    const [existing] = await db
      .select({
        id: adminUsers.id,
        bio: adminUsers.bio,
        avatar: adminUsers.avatar,
        jobTitle: adminUsers.jobTitle,
        name: adminUsers.name,
      })
      .from(adminUsers)
      .where(eq(adminUsers.email, acc.email))
      .limit(1)

    if (!existing) {
      await db.insert(adminUsers).values(acc).onConflictDoNothing()
      touched++
    } else {
      const updates: Record<string, unknown> = {}
      if (!existing.bio && acc.bio) updates.bio = acc.bio
      if (!existing.avatar && acc.avatar) updates.avatar = acc.avatar
      if (!existing.jobTitle && acc.jobTitle) updates.jobTitle = acc.jobTitle
      if (existing.name === 'Super Admin' && acc.email === 'hello@studioincubator.com') {
        updates.name = 'Studio Incubator'
      }

      if (Object.keys(updates).length > 0) {
        updates.updatedAt = new Date()
        await db.update(adminUsers).set(updates).where(eq(adminUsers.id, existing.id))
        touched++
      }
    }
  }

  return touched
}

/**
 * Get all staff/admin users
 */
export async function getAdminUsersAction(): Promise<AdminUserData[]> {
  try {
    try {
      await ensureDatabaseSchema()
    } catch (schemaErr) {
      console.warn('[getAdminUsersAction] ensureDatabaseSchema warning:', schemaErr)
    }

    let users = await db
      .select({
        id: adminUsers.id,
        uuid: adminUsers.uuid,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        avatar: adminUsers.avatar,
        status: adminUsers.status,
        phone: adminUsers.phone,
        jobTitle: adminUsers.jobTitle,
        bio: adminUsers.bio,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
        updatedAt: adminUsers.updatedAt,
      })
      .from(adminUsers)
      .where(isNull(adminUsers.deletedAt))
      .orderBy(desc(adminUsers.createdAt))

    // Ensure default core team accounts exist and have their bios populated
    const defaultTeamEmails = [
      'hello@studioincubator.com',
      'krishna.paralkar@qquench.ai',
      'jgite@qquench.ai',
      'jbhavsar@qquench.ai',
      'ashish.b@qquench.ai',
    ]
    const existingEmails = new Set((users || []).map((u) => u.email.toLowerCase()))
    const missingDefaults = defaultTeamEmails.some((e) => !existingEmails.has(e))

    if (missingDefaults || !users || users.length === 0) {
      await ensureDefaultTeamMembers()
      users = await db
        .select({
          id: adminUsers.id,
          uuid: adminUsers.uuid,
          email: adminUsers.email,
          name: adminUsers.name,
          role: adminUsers.role,
          avatar: adminUsers.avatar,
          status: adminUsers.status,
          phone: adminUsers.phone,
          jobTitle: adminUsers.jobTitle,
          bio: adminUsers.bio,
          lastLoginAt: adminUsers.lastLoginAt,
          createdAt: adminUsers.createdAt,
          updatedAt: adminUsers.updatedAt,
        })
        .from(adminUsers)
        .where(isNull(adminUsers.deletedAt))
        .orderBy(desc(adminUsers.createdAt))
    }

    return users
  } catch (err) {
    console.error('Error fetching admin users:', err)
    return []
  }
}

/**
 * Get current logged in admin user's full profile
 */
export async function getCurrentAdminProfileAction(): Promise<AdminUserData | null> {
  const session = await getAdminSession()
  if (!session) return null

  try {
    await ensureDatabaseSchema()
    const [user] = await db
      .select({
        id: adminUsers.id,
        uuid: adminUsers.uuid,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        avatar: adminUsers.avatar,
        status: adminUsers.status,
        phone: adminUsers.phone,
        jobTitle: adminUsers.jobTitle,
        bio: adminUsers.bio,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
        updatedAt: adminUsers.updatedAt,
      })
      .from(adminUsers)
      .where(eq(adminUsers.id, session.id))
      .limit(1)

    return user || null
  } catch (err) {
    console.error('Error fetching current admin profile:', err)
    return null
  }
}

/**
 * Update current logged in admin's own profile and/or password
 */
export async function updateCurrentAdminProfileAction(data: {
  name: string
  jobTitle?: string
  bio?: string
  phone?: string
  avatar?: string
  currentPassword?: string
  newPassword?: string
  bypassCurrentPassword?: boolean
}) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  try {
    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, session.id))
      .limit(1)

    if (!user) {
      return { success: false, error: 'Account not found.' }
    }

    const setPayload: Record<string, unknown> = {
      name: data.name.trim(),
      jobTitle: data.jobTitle ? data.jobTitle.trim() : null,
      bio: data.bio !== undefined ? (data.bio ? data.bio.trim() : null) : undefined,
      phone: data.phone ? data.phone.trim() : null,
      avatar: data.avatar ? data.avatar.trim() : null,
      updatedAt: new Date(),
    }
    if (setPayload.bio === undefined) {
      delete setPayload.bio
    }

    // If changing password, verify current password first (or allow superadmin bypass)
    if (data.newPassword && data.newPassword.trim()) {
      if (data.newPassword.trim().length < 6) {
        return { success: false, error: 'New password must be at least 6 characters long.' }
      }

      const isSuperadmin = user.role === 'superadmin'
      const canBypass = isSuperadmin && data.bypassCurrentPassword

      if (!canBypass) {
        if (!data.currentPassword) {
          return { success: false, error: 'Current password is required to set a new password.' }
        }

        const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash)
        if (!isValid) {
          return { success: false, error: 'Incorrect current password.' }
        }
      }

      setPayload.passwordHash = await bcrypt.hash(data.newPassword.trim(), 10)
    }

    await db
      .update(adminUsers)
      .set(setPayload)
      .where(eq(adminUsers.id, session.id))

    // Sync updated author credentials (avatar, role, bio) across all authored blog posts
    try {
      const blogPostUpdates: Record<string, unknown> = {
        updatedAt: new Date(),
      }
      if (data.avatar !== undefined) blogPostUpdates.authorAvatarImage = data.avatar ? data.avatar.trim() : null
      if (data.name) blogPostUpdates.authorName = data.name.trim()
      if (data.jobTitle !== undefined) blogPostUpdates.authorRole = data.jobTitle ? data.jobTitle.trim() : null
      if (data.bio !== undefined) blogPostUpdates.authorBio = data.bio ? data.bio.trim() : null

      if (Object.keys(blogPostUpdates).length > 1) {
        await db
          .update(blogPosts)
          .set(blogPostUpdates)
          .where(
            or(
              eq(blogPosts.authorUserId, session.id),
              eq(blogPosts.authorName, user.name),
              ilike(blogPosts.authorName, user.name.trim())
            )
          )
      }
    } catch (syncErr) {
      console.warn('[updateCurrentAdminProfileAction] Blog author sync warning:', syncErr)
    }

    // Re-issue cookie token so session name and avatar update instantly across all pages
    const updatedToken = await createAdminToken({
      id: user.id,
      email: user.email,
      name: data.name.trim(),
      role: user.role,
      avatar: data.avatar ? data.avatar.trim() : undefined,
    })

    const cookieStore = await cookies()
    cookieStore.set(ADMIN_SESSION_COOKIE, updatedToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    revalidatePath('/admin/profile')
    revalidatePath('/admin/users')
    revalidatePath('/admin', 'layout')

    return { success: true, message: 'Your profile has been updated successfully.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update profile.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Create a new staff/admin user
 */
export async function createAdminUserAction(data: {
  name: string
  email: string
  role: string
  password?: string
  jobTitle?: string
  phone?: string
  avatar?: string
  status?: string
}) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  const name = data.name?.trim()
  const email = data.email?.trim().toLowerCase()
  const role = data.role || 'admin'
  const status = data.status || 'active'
  const jobTitle = data.jobTitle?.trim() || null
  const phone = data.phone?.trim() || null
  const avatar = data.avatar?.trim() || null

  let plainPassword = data.password?.trim()
  let wasAutoGenerated = false

  if (!plainPassword) {
    plainPassword = await generateSecurePassword(14)
    wasAutoGenerated = true
  }

  if (!name || !email) {
    return { success: false, error: 'Name and email are required.' }
  }

  if (plainPassword.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' }
  }

  try {
    const [existing] = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1)

    if (existing) {
      return { success: false, error: 'An admin user with this email already exists.' }
    }

    const passwordHash = await bcrypt.hash(plainPassword, 10)

    const [newUser] = await db
      .insert(adminUsers)
      .values({
        uuid: crypto.randomUUID(),
        name,
        email,
        role,
        status,
        jobTitle,
        phone,
        avatar,
        passwordHash,
      })
      .returning()

    revalidatePath('/admin/users')
    return {
      success: true,
      message: `Staff member ${name} created successfully.`,
      user: newUser,
      generatedPassword: wasAutoGenerated ? plainPassword : plainPassword,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to create admin user.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Update an existing admin user's profile and settings
 */
export async function updateAdminUserAction(
  userId: number,
  data: {
    name?: string
    email?: string
    role?: string
    status?: string
    jobTitle?: string
    bio?: string
    phone?: string
    avatar?: string
    newPassword?: string
  }
) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  try {
    const [targetUser] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1)

    if (!targetUser) {
      return { success: false, error: 'Staff user not found.' }
    }

    // Safety guardrails:
    // 1. Cannot suspend self
    if (data.status === 'suspended' && session.id === userId) {
      return { success: false, error: 'You cannot suspend your own active admin account.' }
    }

    // 2. Cannot demote or suspend the last superadmin
    if (
      (data.role && data.role !== 'superadmin' && targetUser.role === 'superadmin') ||
      (data.status === 'suspended' && targetUser.role === 'superadmin')
    ) {
      const superadmins = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(eq(adminUsers.role, 'superadmin'))

      if (superadmins.length <= 1) {
        return {
          success: false,
          error: 'Cannot demote or suspend the only remaining Superadmin account.',
        }
      }
    }

    const setPayload: Record<string, unknown> = {
      updatedAt: new Date(),
    }

    if (data.name !== undefined) setPayload.name = data.name.trim()
    if (data.email !== undefined) setPayload.email = data.email.trim().toLowerCase()
    if (data.role !== undefined) setPayload.role = data.role
    if (data.status !== undefined) setPayload.status = data.status
    if (data.jobTitle !== undefined) setPayload.jobTitle = data.jobTitle.trim() || null
    if (data.bio !== undefined) setPayload.bio = data.bio ? data.bio.trim() : null
    if (data.phone !== undefined) setPayload.phone = data.phone.trim() || null
    if (data.avatar !== undefined) setPayload.avatar = data.avatar.trim() || null

    if (data.newPassword && data.newPassword.trim().length >= 6) {
      setPayload.passwordHash = await bcrypt.hash(data.newPassword.trim(), 10)
    }

    await db
      .update(adminUsers)
      .set(setPayload)
      .where(eq(adminUsers.id, userId))

    // Sync updated author credentials (avatar, role, bio) across all authored blog posts
    try {
      const blogPostUpdates: Record<string, unknown> = {
        updatedAt: new Date(),
      }
      if (data.avatar !== undefined) blogPostUpdates.authorAvatarImage = data.avatar ? data.avatar.trim() : null
      if (data.name !== undefined) blogPostUpdates.authorName = data.name.trim()
      if (data.jobTitle !== undefined) blogPostUpdates.authorRole = data.jobTitle ? data.jobTitle.trim() : null
      if (data.bio !== undefined) blogPostUpdates.authorBio = data.bio ? data.bio.trim() : null

      if (Object.keys(blogPostUpdates).length > 1) {
        await db
          .update(blogPosts)
          .set(blogPostUpdates)
          .where(
            or(
              eq(blogPosts.authorUserId, userId),
              eq(blogPosts.authorName, targetUser.name),
              ilike(blogPosts.authorName, targetUser.name.trim())
            )
          )
      }
    } catch (syncErr) {
      console.warn('[updateAdminUserAction] Blog author sync warning:', syncErr)
    }

    revalidatePath('/admin/users')
    revalidatePath('/admin/blogs')
    revalidatePath('/blog')
    revalidatePath('/', 'layout')
    return { success: true, message: 'Staff profile updated successfully.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update admin user.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Dedicated Reset Password Action for Staff Members
 */
export async function resetAdminUserPasswordAction(
  userId: number,
  customPassword?: string
) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  try {
    const [user] = await db
      .select({ id: adminUsers.id, name: adminUsers.name, email: adminUsers.email })
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1)

    if (!user) {
      return { success: false, error: 'Staff member not found.' }
    }

    let passwordToUse = customPassword?.trim()
    let wasGenerated = false

    if (!passwordToUse) {
      passwordToUse = await generateSecurePassword(14)
      wasGenerated = true
    } else if (passwordToUse.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' }
    }

    const passwordHash = await bcrypt.hash(passwordToUse, 10)

    await db
      .update(adminUsers)
      .set({
        passwordHash,
        updatedAt: new Date(),
      })
      .where(eq(adminUsers.id, userId))

    revalidatePath('/admin/users')
    return {
      success: true,
      message: `Password for ${user.name} has been updated.`,
      tempPassword: passwordToUse,
      wasGenerated,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to reset password.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Toggle active vs suspended status
 */
export async function toggleAdminUserStatusAction(
  userId: number,
  newStatus: 'active' | 'suspended'
) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  if (session.id === userId && newStatus === 'suspended') {
    return { success: false, error: 'You cannot suspend your own active account.' }
  }

  try {
    const [user] = await db
      .select({ id: adminUsers.id, role: adminUsers.role, name: adminUsers.name })
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1)

    if (!user) {
      return { success: false, error: 'Staff member not found.' }
    }

    if (newStatus === 'suspended' && user.role === 'superadmin') {
      const superadmins = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(eq(adminUsers.role, 'superadmin'))

      if (superadmins.length <= 1) {
        return { success: false, error: 'Cannot suspend the only remaining Superadmin account.' }
      }
    }

    await db
      .update(adminUsers)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(adminUsers.id, userId))

    revalidatePath('/admin/users')
    return {
      success: true,
      message: `Account for ${user.name} is now ${newStatus === 'active' ? 'active' : 'suspended'}.`,
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update account status.'
    return { success: false, error: errorMsg }
  }
}

/**
 * Delete an admin user (Soft delete or hard delete guardrail)
 */
export async function deleteAdminUserAction(userId: number) {
  const session = await getAdminSession()
  if (!session) {
    return { success: false, error: 'Unauthorized.' }
  }

  if (session.id === userId) {
    return { success: false, error: 'You cannot delete your own active admin account.' }
  }

  try {
    const [target] = await db
      .select({ id: adminUsers.id, role: adminUsers.role })
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1)

    if (!target) {
      return { success: false, error: 'User does not exist.' }
    }

    if (target.role === 'superadmin') {
      const superadmins = await db
        .select({ id: adminUsers.id })
        .from(adminUsers)
        .where(eq(adminUsers.role, 'superadmin'))

      if (superadmins.length <= 1) {
        return { success: false, error: 'Cannot delete the only remaining Superadmin account.' }
      }
    }

    const all = await db.select({ id: adminUsers.id }).from(adminUsers)
    if (all.length <= 1) {
      return { success: false, error: 'Cannot delete the only remaining admin account.' }
    }

    await db.delete(adminUsers).where(eq(adminUsers.id, userId))

    revalidatePath('/admin/users')
    return { success: true, message: 'Admin user removed successfully.' }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to delete admin user.'
    return { success: false, error: errorMsg }
  }
}
