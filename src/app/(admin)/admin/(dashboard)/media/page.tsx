import React from 'react'
import { getMediaFolders, getMediaAssets } from '@/app/(admin)/_actions/mediaActions'
import { getCampusSettingsAction } from '@/app/(admin)/_actions/settingsActions'
import { MediaLibraryView } from './_components/MediaLibraryView'

interface AdminMediaPageProps {
  searchParams: Promise<{
    folder?: string
    q?: string
    view?: string
  }>
}

export const metadata = {
  title: 'Media Library | Studio Incubator Admin',
  description: 'Folder-based media asset library connected to Cloudflare R2 object storage.',
}

export default async function AdminMediaPage({ searchParams }: AdminMediaPageProps) {
  const resolvedParams = await searchParams
  const [folders, settings] = await Promise.all([
    getMediaFolders(),
    getCampusSettingsAction(),
  ])

  const activeFolderSlug = resolvedParams.folder || 'all'
  const isAll = activeFolderSlug === 'all'
  const isOthers = activeFolderSlug === 'others' || activeFolderSlug === 'unassigned'
  const activeFolder = folders.find((f) => f.slug === activeFolderSlug) || null

  const initialAssets = await getMediaAssets({
    folderId: isAll ? undefined : (isOthers ? null : activeFolder?.id),
    folderSlug: activeFolderSlug,
    search: resolvedParams.q,
  })

  return (
    <MediaLibraryView
      initialFolders={folders}
      initialAssets={initialAssets}
      initialFolderSlug={activeFolderSlug}
      initialView={(resolvedParams.view as 'grid' | 'list') || 'grid'}
      initialSearch={resolvedParams.q || ''}
      customDomain={settings.r2CustomDomain}
      publicEdgeUrl={settings.publicEdgeUrl}
      storageDriver={settings.storageDriver}
    />
  )
}
