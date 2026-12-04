import React from 'react'
import { getBlogCategoriesAction } from '@/app/(admin)/_actions/blogActions'
import CategoryManagerClient from './_components/CategoryManagerClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Blog Categories & Hierarchy | Studio Incubator Admin',
  description: 'Manage article categories, hierarchical parent topics, slugs, descriptions, and sort orders.',
}

export default async function BlogCategoriesAdminPage() {
  const categoriesRes = await getBlogCategoriesAction()
  const categories = categoriesRes.success && categoriesRes.data ? categoriesRes.data : []

  return (
    <div className="space-y-6">
      <CategoryManagerClient initialCategories={categories} />
    </div>
  )
}
