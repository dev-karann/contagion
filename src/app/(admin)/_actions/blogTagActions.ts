'use server'

import { revalidatePath } from 'next/cache'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { getAdminSession } from '@/lib/adminAuth'
import {
  deleteManagedBlogTag,
  listTagsWithCounts,
  upsertBlogTag,
  type BlogTagWithCount,
} from '@/lib/blog/blogTags'

export type { BlogTagWithCount }

export async function getBlogTagsAction(): Promise<{
  success: boolean
  data: BlogTagWithCount[]
  error?: string
}> {
  try {
    await ensureDatabaseSchema()
    const data = await listTagsWithCounts()
    return { success: true, data }
  } catch (error: any) {
    console.error('Failed to get blog tags:', error)
    return { success: false, data: [], error: error?.message || 'Failed to load tags.' }
  }
}

export async function saveBlogTagAction(data: {
  id?: number
  name: string
  slug?: string
  description?: string | null
  displayOrder?: number
}) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const { saved } = await upsertBlogTag(data)

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/tags')
    revalidatePath('/blog')

    return { success: true, data: saved }
  } catch (error: any) {
    console.error('Failed to save tag:', error)
    if (error?.code === '23505') {
      return { success: false, error: 'A tag with this name or URL slug already exists.' }
    }
    return { success: false, error: error?.message || 'Database error' }
  }
}

export async function deleteBlogTagAction(id: number, reassignToSlug?: string) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const { deleted } = await deleteManagedBlogTag(id, reassignToSlug)

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/tags')
    revalidatePath('/blog')

    return { success: true, data: deleted }
  } catch (error: any) {
    console.error('Failed to delete tag:', error)
    return { success: false, error: error?.message || 'Database error' }
  }
}
