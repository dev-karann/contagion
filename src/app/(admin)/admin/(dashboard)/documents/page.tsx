import { Metadata } from 'next'
import { getDocumentsOverviewAction } from '@/app/(admin)/_actions/documentActions'
import { getAdminSession } from '@/lib/adminAuth'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { DocumentsManagerClient } from './_components/DocumentsManagerClient'

export const metadata: Metadata = {
  title: 'Downloadable Documents & Expiring Links | Studio Incubator Admin',
  description: 'Manage downloadable candidate PDFs, dynamic URL variables, and time-expiring download links.',
}

export const dynamic = 'force-dynamic'

export default async function DocumentsPage() {
  const [{ documents, stats }, session, settings] = await Promise.all([
    getDocumentsOverviewAction(),
    getAdminSession().catch(() => null),
    getCampusSettingsAction().catch(() => null),
  ])

  const defaultRecipientEmail = session?.email || settings?.supportEmail || 'hello@studioincubator.com'

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <DocumentsManagerClient
        initialDocuments={documents}
        initialStats={stats}
        defaultRecipientEmail={defaultRecipientEmail}
      />
    </div>
  )
}
