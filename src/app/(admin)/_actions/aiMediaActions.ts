'use server'

import { requireAdminSession } from '@/lib/adminAuth'
import {
  searchMediaForAi as searchMediaForAiInternal,
  uploadMediaFromUrl as uploadMediaFromUrlInternal,
  type AiMediaSearchResult,
  type UploadMediaFromUrlInput,
} from '@/lib/ai-gateway/services/mediaService'

export type { AiMediaSearchResult, UploadMediaFromUrlInput }

export async function searchMediaForAi(
  query?: string,
  folderSlug: string = 'blog-assets'
): Promise<{ success: boolean; data: AiMediaSearchResult[]; error?: string }> {
  await requireAdminSession()
  return searchMediaForAiInternal(query, folderSlug)
}

export async function uploadMediaFromUrl(input: UploadMediaFromUrlInput) {
  await requireAdminSession()
  return uploadMediaFromUrlInternal(input)
}
