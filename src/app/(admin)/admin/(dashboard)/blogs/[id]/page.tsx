import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import {
  getBlogPostByIdAction,
  getBlogPostByUuidAction,
  getBlogPostBySlugAction,
  getBlogCategoriesAction,
} from '@/app/(admin)/_actions/blogActions'
import { getContentBlocksAction } from '@/app/(admin)/_actions/blogComponentActions'
import { getAdminUsersAction } from '@/app/(admin)/admin/_actions/userActions'
import { getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import { checkOrAcquireBlogLockAction } from '@/app/(admin)/_actions/blogLockActions'
import BlogEditorClient from '../_components/BlogEditorClient'
import { BlogLockInterceptScreen } from '../_components/BlogLockInterceptScreen'
import { ArrowLeft, AlertCircle } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface EditBlogPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: EditBlogPageProps): Promise<Metadata> {
  const { id } = await params
  let postTitle = 'Edit Article'

  if (/^\d+$/.test(id)) {
    const res = await getBlogPostByIdAction(parseInt(id, 10))
    if (res.success && res.data) {
      postTitle = `Edit: ${res.data.title}`
    }
  } else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    const res = await getBlogPostByUuidAction(id)
    if (res.success && res.data) {
      postTitle = `Edit: ${res.data.title}`
    }
  } else {
    const res = await getBlogPostBySlugAction(id)
    if (res.success && res.data) {
      postTitle = `Edit: ${res.data.title}`
    }
  }

  return {
    title: `${postTitle} | Blog CMS | Studio Incubator Admin`,
  }
}

export default async function EditBlogArticlePage({ params }: EditBlogPageProps) {
  const { id } = await params

  // 1. Enforce admin authentication
  const session = await getAdminSession()
  if (!session) {
    redirect(`/admin/login?next=/admin/blogs/${id}`)
  }

  // 2. Fetch post by numeric ID, UUID, or URL slug
  let post = null
  if (/^\d+$/.test(id)) {
    const res = await getBlogPostByIdAction(parseInt(id, 10))
    if (res.success && res.data) {
      // If accessed via numeric ID and uuid exists, redirect to UUID URL for security & consistency
      if (res.data.uuid) {
        redirect(`/admin/blogs/${res.data.uuid}`)
      }
      post = res.data
    }
  } else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    const res = await getBlogPostByUuidAction(id)
    if (res.success && res.data) post = res.data
  } else {
    const res = await getBlogPostBySlugAction(id)
    if (res.success && res.data) {
      if (res.data.uuid) {
        redirect(`/admin/blogs/${res.data.uuid}`)
      }
      post = res.data
    }
  }

  // 3. Fetch categories, content blocks, authors, and admissions cohort in parallel
  const [catRes, compRes, authorsRes, admissionsRes] = await Promise.all([
    getBlogCategoriesAction(),
    getContentBlocksAction(),
    getAdminUsersAction(),
    getPublicAdmissionDetailsAction().catch(() => null),
  ])
  const categories = catRes.success ? catRes.data : []
  const contentBlocks = compRes.success ? compRes.data : []
  const authors = Array.isArray(authorsRes) ? authorsRes : []
  const activeCohort = admissionsRes?.activeCohort

  // If article not found
  if (!post) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 text-center">
        <div className="p-8 rounded-2xl border border-[var(--line-2)] bg-white shadow-2xs flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 grid place-items-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-ink">Article Not Found</h2>
          <p className="text-xs text-fg-3 max-w-md">
            The article with ID or slug <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-ink">{id}</code> could not be found in the database.
          </p>
          <div className="flex items-center gap-3 mt-2">
            <Link
              href="/admin/blogs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--line-2)] bg-white text-xs font-semibold text-ink hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Articles</span>
            </Link>
            <Link
              href="/admin/blogs/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-yellow border border-yellow text-xs font-bold text-ink hover:opacity-90 transition-opacity"
            >
              <span>Write New Article</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 4. Concurrency Guard: Catch direct URL access before opening editor
  const lockResult = await checkOrAcquireBlogLockAction(post.id, { acquireIfAvailable: true })
  if (lockResult.isLocked && !lockResult.isCurrentEditor && lockResult.lockedBy) {
    return (
      <BlogLockInterceptScreen
        postIdentifier={post.id}
        postTitle={post.title}
        lockedBy={lockResult.lockedBy}
      />
    )
  }

  return (
    <div className="w-full">
      <BlogEditorClient
        initialPost={post}
        categories={categories}
        contentBlocks={contentBlocks}
        authors={authors}
        currentUserId={session.id}
        activeCohort={activeCohort}
      />
    </div>
  )
}
