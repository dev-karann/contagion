'use client'

import { useEffect, Suspense } from 'react'
import { usePathname } from 'next/navigation'
import { captureAndPersistAttribution } from '@/lib/analytics/attribution'

function AttributionTrackerContent() {
  const pathname = usePathname()

  useEffect(() => {
    captureAndPersistAttribution()
  }, [pathname])

  return null
}

export function AttributionTracker() {
  return (
    <Suspense fallback={null}>
      <AttributionTrackerContent />
    </Suspense>
  )
}

export default AttributionTracker
