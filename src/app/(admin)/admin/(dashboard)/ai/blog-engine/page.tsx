import React from 'react'
import { db } from '@/db'
import { blogCategories, contentBlocks } from '@/db/schema'
import { getAiGatewaySettings } from '@/app/(admin)/_actions/aiSettingsActions'
import { BlogEngineClient } from './_components/BlogEngineClient'

export const dynamic = 'force-dynamic'

export default async function BlogEngineAdminPage() {
  const [settingsRes, categories, blocks] = await Promise.all([
    getAiGatewaySettings(),
    db.select().from(blogCategories).orderBy(blogCategories.displayOrder),
    db.select().from(contentBlocks).orderBy(contentBlocks.category, contentBlocks.displayOrder),
  ])

  return (
    <BlogEngineClient
      settings={settingsRes.data}
      categories={categories}
      contentBlocks={blocks}
    />
  )
}
