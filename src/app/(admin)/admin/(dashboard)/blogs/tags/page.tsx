import React from 'react'
import { getBlogTagsAction } from '@/app/(admin)/_actions/blogTagActions'
import TagManagerClient from './_components/TagManagerClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Blog Tags & Topics | Studio Incubator Admin',
  description: 'Create, rename, merge, and organize editorial topic tags across all articles.',
}

export default async function BlogTagsAdminPage() {
  const tagsRes = await getBlogTagsAction()
  const tags = tagsRes.success && tagsRes.data ? tagsRes.data : []

  return (
    <div className="space-y-6">
      <TagManagerClient initialTags={tags} />
    </div>
  )
}
