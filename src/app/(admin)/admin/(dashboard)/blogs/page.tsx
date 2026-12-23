import React from 'react'
import { getBlogPostsAction, getBlogCategoriesAction } from '@/app/(admin)/_actions/blogActions'
import { getAdminUsersAction } from '@/app/(admin)/admin/_actions/userActions'
import { getActiveBlogLocksAction } from '@/app/(admin)/_actions/blogLockActions'
import { getAdminSession } from '@/lib/adminAuth'
import BlogListClient from './_components/BlogListClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Blog & Guides CMS | Studio Incubator',
  description: 'Manage articles, editorial guides, author metadata, and interactive component blocks.',
}

export default async function BlogsAdminPage() {
  const [postsRes, categoriesRes, authorsRes, activeLocks, session] = await Promise.all([
    getBlogPostsAction({ includeTrash: true }),
    getBlogCategoriesAction(),
    getAdminUsersAction(),
    getActiveBlogLocksAction(),
    getAdminSession(),
  ])

  const posts = postsRes.success ? postsRes.data : []
  const categories = categoriesRes.success ? categoriesRes.data : []
  const authors = Array.isArray(authorsRes) ? authorsRes : []

  return (
    <div className="space-y-6">
      <BlogListClient
        initialPosts={posts}
        categories={categories}
        authors={authors}
        initialActiveLocks={activeLocks}
        currentUserId={session?.id}
      />
    </div>
  )
}
