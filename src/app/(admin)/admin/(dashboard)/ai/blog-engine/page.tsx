import React from 'react'
import { db } from '@/db'
import { blogCategories, contentBlocks, adminUsers } from '@/db/schema'
import { getAiGatewaySettings } from '@/app/(admin)/_actions/aiSettingsActions'
import { getEditorialBlogVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'
import { BlogEngineClient } from './_components/BlogEngineClient'

export const dynamic = 'force-dynamic'

export default async function BlogEngineAdminPage() {
  const [settingsRes, categories, blocks, authors, editorialVarsRes] = await Promise.all([
    getAiGatewaySettings(),
    db.select().from(blogCategories).orderBy(blogCategories.displayOrder),
    db.select().from(contentBlocks).orderBy(contentBlocks.category, contentBlocks.displayOrder),
    db
      .select({
        id: adminUsers.id,
        name: adminUsers.name,
        jobTitle: adminUsers.jobTitle,
        role: adminUsers.role,
      })
      .from(adminUsers),
    getEditorialBlogVariablesAction(),
  ])

  return (
    <BlogEngineClient
      settings={settingsRes.data}
      categories={categories}
      contentBlocks={blocks}
      authors={authors}
      editorialVariables={editorialVarsRes.variables}
    />
  )
}
