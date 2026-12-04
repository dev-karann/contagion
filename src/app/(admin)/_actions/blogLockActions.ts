'use server'

import { db } from '@/db'
import { sql } from 'drizzle-orm'
import { getAdminSession } from '@/lib/adminAuth'

export interface BlogLockData {
  userId: number
  name: string
  email: string
  avatar?: string
  lockedAt: string
  lockExpiresAt: string
  secondsRemaining: number
}

export interface CheckLockResult {
  success: boolean
  isLocked: boolean
  isCurrentEditor: boolean
  postId?: number
  postTitle?: string
  lockedBy?: BlogLockData
  error?: string
}

function extractRows(result: any): any[] {
  if (!result) return []
  if (Array.isArray(result)) return result
  if (Array.isArray(result.rows)) return result.rows
  return []
}

/**
 * Ensure lock columns exist in custom_blog_posts table
 */
async function ensureLockColumns() {
  try {
    await db.execute(sql`
      ALTER TABLE custom_blog_posts 
      ADD COLUMN IF NOT EXISTS locked_by_user_id INTEGER,
      ADD COLUMN IF NOT EXISTS locked_by_name TEXT,
      ADD COLUMN IF NOT EXISTS locked_by_email TEXT,
      ADD COLUMN IF NOT EXISTS locked_at TIMESTAMP WITH TIME ZONE,
      ADD COLUMN IF NOT EXISTS lock_expires_at TIMESTAMP WITH TIME ZONE;
    `)
  } catch (err) {
    console.error('Error ensuring blog lock columns:', err)
  }
}

/**
 * Check if article is locked by another user or acquire editing lease for current user
 */
export async function checkOrAcquireBlogLockAction(
  postIdentifier: string | number,
  options: { acquireIfAvailable?: boolean } = { acquireIfAvailable: true }
): Promise<CheckLockResult> {
  try {
    await ensureLockColumns()
    const session = await getAdminSession()
    if (!session) {
      return {
        success: false,
        isLocked: false,
        isCurrentEditor: false,
        error: 'Authentication required to edit articles',
      }
    }

    // Lookup post by id, uuid, or slug
    const isNumeric = typeof postIdentifier === 'number' || /^\d+$/.test(String(postIdentifier))
    const isUuid =
      typeof postIdentifier === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(postIdentifier)

    let postRow: any = null
    if (isNumeric) {
      const res = await db.execute(sql`
        SELECT 
          id, title, locked_by_user_id, locked_by_name, locked_by_email, locked_at, lock_expires_at,
          (lock_expires_at IS NOT NULL AND lock_expires_at > NOW()) as is_lock_active,
          COALESCE(EXTRACT(EPOCH FROM (lock_expires_at - NOW()))::integer, 0) as seconds_remaining
        FROM custom_blog_posts
        WHERE id = ${Number(postIdentifier)}
        LIMIT 1;
      `)
      postRow = extractRows(res)[0]
    } else if (isUuid) {
      const res = await db.execute(sql`
        SELECT 
          id, title, locked_by_user_id, locked_by_name, locked_by_email, locked_at, lock_expires_at,
          (lock_expires_at IS NOT NULL AND lock_expires_at > NOW()) as is_lock_active,
          COALESCE(EXTRACT(EPOCH FROM (lock_expires_at - NOW()))::integer, 0) as seconds_remaining
        FROM custom_blog_posts
        WHERE uuid = ${String(postIdentifier)}
        LIMIT 1;
      `)
      postRow = extractRows(res)[0]
    } else {
      const res = await db.execute(sql`
        SELECT 
          id, title, locked_by_user_id, locked_by_name, locked_by_email, locked_at, lock_expires_at,
          (lock_expires_at IS NOT NULL AND lock_expires_at > NOW()) as is_lock_active,
          COALESCE(EXTRACT(EPOCH FROM (lock_expires_at - NOW()))::integer, 0) as seconds_remaining
        FROM custom_blog_posts
        WHERE slug = ${String(postIdentifier)}
        LIMIT 1;
      `)
      postRow = extractRows(res)[0]
    }

    if (!postRow) {
      return {
        success: false,
        isLocked: false,
        isCurrentEditor: false,
        error: 'Article not found',
      }
    }

    const postId = Number(postRow.id)
    const postTitle = String(postRow.title || 'Untitled Article')
    const lockedByUserId = postRow.locked_by_user_id ? Number(postRow.locked_by_user_id) : null
    const lockedByName = postRow.locked_by_name ? String(postRow.locked_by_name) : 'Another editor'
    const lockedByEmail = postRow.locked_by_email ? String(postRow.locked_by_email) : ''
    const lockedAt = postRow.locked_at ? new Date(postRow.locked_at) : null
    const lockExpiresAt = postRow.lock_expires_at ? new Date(postRow.lock_expires_at) : null

    const isLockActive = Boolean(
      postRow.is_lock_active === true ||
      postRow.is_lock_active === 't' ||
      postRow.is_lock_active === 1
    )
    const isLockedBySomeoneElse = isLockActive && lockedByUserId !== session.id

    // CASE 1: Active lock held by another user
    if (isLockedBySomeoneElse) {
      const secondsRemaining = Math.max(0, Number(postRow.seconds_remaining) || 0)
      return {
        success: true,
        isLocked: true,
        isCurrentEditor: false,
        postId,
        postTitle,
        lockedBy: {
          userId: lockedByUserId!,
          name: lockedByName,
          email: lockedByEmail,
          lockedAt: lockedAt ? lockedAt.toISOString() : new Date().toISOString(),
          lockExpiresAt: lockExpiresAt ? lockExpiresAt.toISOString() : new Date().toISOString(),
          secondsRemaining,
        },
      }
    }

    // CASE 2: No lock or lock expired or already held by current user -> Acquire or renew
    if (options.acquireIfAvailable) {
      await db.execute(sql`
        UPDATE custom_blog_posts
        SET 
          locked_by_user_id = ${session.id},
          locked_by_name = ${session.name},
          locked_by_email = ${session.email},
          locked_at = NOW(),
          lock_expires_at = NOW() + INTERVAL '60 seconds'
        WHERE id = ${postId};
      `)
    }

    return {
      success: true,
      isLocked: false,
      isCurrentEditor: true,
      postId,
      postTitle,
    }
  } catch (err: any) {
    console.error('Error in checkOrAcquireBlogLockAction:', err)
    return {
      success: false,
      isLocked: false,
      isCurrentEditor: false,
      error: err.message || 'Failed to check lock status',
    }
  }
}

/**
 * Heartbeat action to extend the editing lease every 15-20 seconds while the editor is open and active
 */
export async function heartbeatBlogLockAction(postId: number): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    await db.execute(sql`
      UPDATE custom_blog_posts
      SET 
        locked_by_user_id = ${session.id},
        locked_by_name = ${session.name},
        locked_by_email = ${session.email},
        locked_at = COALESCE(locked_at, NOW()),
        lock_expires_at = NOW() + INTERVAL '60 seconds'
      WHERE id = ${postId} AND (locked_by_user_id = ${session.id} OR locked_by_user_id IS NULL OR lock_expires_at <= NOW());
    `)

    return { success: true }
  } catch (err: any) {
    console.error('Error in heartbeatBlogLockAction:', err)
    return { success: false, error: err.message }
  }
}

/**
 * Release the editing lock when user leaves the editor, saves, or closes tab
 */
export async function releaseBlogLockAction(
  postId: number,
  userIdOverride?: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    const targetUserId = userIdOverride || session?.id

    if (!targetUserId) {
      return { success: false, error: 'User identifier required to release lock' }
    }

    await db.execute(sql`
      UPDATE custom_blog_posts
      SET 
        locked_by_user_id = NULL,
        locked_by_name = NULL,
        locked_by_email = NULL,
        locked_at = NULL,
        lock_expires_at = NULL
      WHERE id = ${postId} AND (locked_by_user_id = ${targetUserId} OR lock_expires_at <= NOW());
    `)

    return { success: true }
  } catch (err: any) {
    console.error('Error in releaseBlogLockAction:', err)
    return { success: false, error: err.message }
  }
}

/**
 * Force break an existing lock (e.g. if editor is idle or emergency takeover by admin)
 */
export async function forceTakeOverBlogLockAction(postIdentifier: number | string): Promise<CheckLockResult> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, isLocked: false, isCurrentEditor: false, error: 'Unauthorized' }
    }

    const isNumeric = typeof postIdentifier === 'number' || /^\d+$/.test(String(postIdentifier))
    const isUuid =
      typeof postIdentifier === 'string' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(postIdentifier)

    let whereClause = sql`id = ${Number(postIdentifier)}`
    if (!isNumeric && isUuid) {
      whereClause = sql`uuid = ${String(postIdentifier)}`
    } else if (!isNumeric) {
      whereClause = sql`slug = ${String(postIdentifier)}`
    }

    const res = await db.execute(sql`
      UPDATE custom_blog_posts
      SET 
        locked_by_user_id = ${session.id},
        locked_by_name = ${session.name},
        locked_by_email = ${session.email},
        locked_at = NOW(),
        lock_expires_at = NOW() + INTERVAL '60 seconds'
      WHERE ${whereClause}
      RETURNING id;
    `)

    const firstUpdatedRow = extractRows(res)[0]
    const updatedId = firstUpdatedRow?.id ? Number(firstUpdatedRow.id) : undefined

    return {
      success: true,
      isLocked: false,
      isCurrentEditor: true,
      postId: updatedId,
    }
  } catch (err: any) {
    console.error('Error in forceTakeOverBlogLockAction:', err)
    return { success: false, isLocked: false, isCurrentEditor: false, error: err.message }
  }
}

export interface ActiveBlogLockInfo {
  postId: number
  userId: number
  userName: string
  userEmail: string
  lockedAt: string
  lockExpiresAt: string
}

/**
 * Fetch all currently active editor locks across all blog posts
 */
export async function getActiveBlogLocksAction(): Promise<Record<number, ActiveBlogLockInfo>> {
  try {
    await ensureLockColumns()
    const res = await db.execute(sql`
      SELECT id, locked_by_user_id, locked_by_name, locked_by_email, locked_at, lock_expires_at
      FROM custom_blog_posts
      WHERE lock_expires_at > NOW();
    `)
    const map: Record<number, ActiveBlogLockInfo> = {}
    const rows = extractRows(res)
    for (const row of rows) {
      map[Number(row.id)] = {
        postId: Number(row.id),
        userId: Number(row.locked_by_user_id),
        userName: String(row.locked_by_name || 'Another editor'),
        userEmail: String(row.locked_by_email || ''),
        lockedAt: new Date(row.locked_at).toISOString(),
        lockExpiresAt: new Date(row.lock_expires_at).toISOString(),
      }
    }
    return map
  } catch (err) {
    console.error('Error fetching active blog locks:', err)
    return {}
  }
}
