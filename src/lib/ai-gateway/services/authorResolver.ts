import { db } from '@/db'
import { adminUsers } from '@/db/schema'

type AdminUser = typeof adminUsers.$inferSelect
import { eq, ilike, or } from 'drizzle-orm'

export interface ResolvedAuthor {
  authorUserId: number | null
  authorName: string
  authorRole: string
  authorAvatarText: string
  authorAvatarImage: string | null
  authorBio: string | null
}

const DEFAULT_AUTHOR: ResolvedAuthor = {
  authorUserId: 2,
  authorName: 'Juily Gite',
  authorRole: 'Founder, Studio Incubator',
  authorAvatarText: 'J',
  authorAvatarImage: '/images/juily-gite.webp',
  authorBio:
    'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
}

/**
 * Resolves an author from custom_admin_users by user ID, email, or name.
 * If no author is found, falls back safely to default Studio Incubator faculty.
 */
export async function resolveAuthorCredentials(
  identifier?: {
    userId?: number | null
    name?: string | null
    email?: string | null
  } | null
): Promise<ResolvedAuthor> {
  try {
    let matchedUser: AdminUser | null = null

    // 1. Resolve by User ID
    if (identifier?.userId) {
      const [user] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, identifier.userId))
        .limit(1)
      if (user) matchedUser = user
    }

    // 2. Resolve by Email
    if (!matchedUser && identifier?.email?.trim()) {
      const [user] = await db
        .select()
        .from(adminUsers)
        .where(ilike(adminUsers.email, identifier.email.trim()))
        .limit(1)
      if (user) matchedUser = user
    }

    // 3. Resolve by Name / Substring
    if (!matchedUser && identifier?.name?.trim()) {
      const q = identifier.name.trim().toLowerCase()

      // Handle common aliases
      if (q.includes('jb') || q.includes('jitendra') || q.includes('bhavsar')) {
        const [user] = await db
          .select()
          .from(adminUsers)
          .where(or(ilike(adminUsers.email, '%jbhavsar%'), ilike(adminUsers.name, '%Jitendra%')))
          .limit(1)
        if (user) matchedUser = user
      } else if (q.includes('juily') || q.includes('gite')) {
        const [user] = await db
          .select()
          .from(adminUsers)
          .where(or(ilike(adminUsers.email, '%jgite%'), ilike(adminUsers.name, '%Juily%')))
          .limit(1)
        if (user) matchedUser = user
      } else if (q.includes('krishna') || q.includes('paralkar')) {
        const [user] = await db
          .select()
          .from(adminUsers)
          .where(or(ilike(adminUsers.email, '%krishna%'), ilike(adminUsers.name, '%Krishna%')))
          .limit(1)
        if (user) matchedUser = user
      } else {
        const [user] = await db
          .select()
          .from(adminUsers)
          .where(ilike(adminUsers.name, `%${identifier.name.trim()}%`))
          .limit(1)
        if (user) matchedUser = user
      }
    }

    if (matchedUser) {
      const authorName = matchedUser.name || 'Studio Incubator'
      const authorRole =
        matchedUser.jobTitle ||
        (matchedUser.role === 'developer'
          ? 'Lead Developer'
          : matchedUser.role === 'faculty'
            ? 'Faculty Lead'
            : 'Editorial Team')
      const authorAvatarText = authorName ? authorName.charAt(0).toUpperCase() : 'S'
      const authorAvatarImage = matchedUser.avatar || null
      const authorBio = (matchedUser.bio || '').replace(/\s*\[photo\]\s*$/i, '').trim() || null

      return {
        authorUserId: matchedUser.id,
        authorName,
        authorRole,
        authorAvatarText,
        authorAvatarImage,
        authorBio,
      }
    }

    return DEFAULT_AUTHOR
  } catch (error) {
    console.error('[authorResolver] Failed to resolve author from DB, using fallback:', error)
    return DEFAULT_AUTHOR
  }
}
