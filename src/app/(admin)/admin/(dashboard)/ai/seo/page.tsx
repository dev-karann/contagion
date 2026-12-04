import React from 'react'
import { getAiSeoSuiteOverviewAction } from '@/app/(admin)/_actions/aiSeoActions'
import { AiSeoClient } from './_components/AiSeoClient'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'AI SEO Suite & Schema Studio | Admin',
  description:
    'Answer Engine Optimization, autonomous JSON-LD schema generation, and semantic internal linking.',
}

export default async function AiSeoPage() {
  const res = await getAiSeoSuiteOverviewAction()

  if (!res.success || !res.data) {
    return (
      <div className="w-full">
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-red-900">
          <h2 className="text-base font-bold">Failed to load AI SEO Suite</h2>
          <p className="text-xs mt-1 text-red-700">{res.error || 'Unknown error occurred.'}</p>
        </div>
      </div>
    )
  }

  return <AiSeoClient initialPayload={res.data} />
}
