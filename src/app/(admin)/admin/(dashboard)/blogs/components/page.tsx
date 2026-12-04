import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import { getContentBlocksWithUsageAction } from '@/app/(admin)/_actions/blogComponentActions'
import { getBlogLiveVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'
import ComponentManagerClient from './_components/ComponentManagerClient'

export const metadata: Metadata = {
  title: 'Blog Components & Reusable Blocks | Studio Incubator Admin',
}

export const dynamic = 'force-dynamic'

export default async function BlogComponentsPage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login?next=/admin/blogs/components')
  }

  const [res, liveVariables] = await Promise.all([
    getContentBlocksWithUsageAction(),
    getBlogLiveVariablesAction().catch(() => ({})),
  ])
  const blocks = res.success ? res.data : []

  return <ComponentManagerClient initialBlocks={blocks} variables={liveVariables} />
}
