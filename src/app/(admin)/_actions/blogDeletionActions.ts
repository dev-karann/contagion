'use server'

import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { blogPosts } from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import {
  softDeleteBlogPostsByIds,
  restoreBlogPostsByIds,
  permanentlyPurgeBlogPostsByIds,
} from '@/lib/blog/blogDeletion'

export async function softDeleteBlogPostAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const [moved] = await softDeleteBlogPostsByIds([id])
    if (!moved) return { success: false, error: 'Article not found.' }
    return { success: true, data: moved }
  } catch (error: any) {
    console.error('Failed to move article to Trash:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function bulkSoftDeleteBlogPostsAction(ids: number[]) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const moved = await softDeleteBlogPostsByIds(ids)
    return { success: true, data: moved }
  } catch (error: any) {
    console.error('Failed to move articles to Trash:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function restoreBlogPostFromTrashAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const [restored] = await restoreBlogPostsByIds([id])
    if (!restored) return { success: false, error: 'Article not found.' }
    return { success: true, data: restored }
  } catch (error: any) {
    console.error('Failed to restore article from Trash:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function bulkRestoreBlogPostsFromTrashAction(ids: number[]) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const restored = await restoreBlogPostsByIds(ids)
    return { success: true, data: restored }
  } catch (error: any) {
    console.error('Failed to restore articles from Trash:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function permanentlyDeleteBlogPostAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const [purged] = await permanentlyPurgeBlogPostsByIds([id])
    if (!purged) return { success: false, error: 'Article not found.' }
    return { success: true, data: purged }
  } catch (error: any) {
    console.error('Failed to permanently delete article:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function bulkPermanentlyDeleteBlogPostsAction(ids: number[]) {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const purged = await permanentlyPurgeBlogPostsByIds(ids)
    return { success: true, data: purged }
  } catch (error: any) {
    console.error('Failed to permanently delete articles:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function emptyBlogTrashAction() {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized: Admin authentication required.' }
    await ensureDatabaseSchema()

    const trashed = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.status, 'trash'))

    if (trashed.length === 0) return { success: true, count: 0 }

    const purged = await permanentlyPurgeBlogPostsByIds(trashed.map((t) => t.id))
    return { success: true, count: purged.length }
  } catch (error: any) {
    console.error('Failed to empty blog Trash:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}
