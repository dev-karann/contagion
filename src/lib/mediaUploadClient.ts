import type { MediaAssetItem } from '@/app/(admin)/_actions/mediaActions'

export interface UploadMediaResult {
  success: boolean
  asset?: MediaAssetItem
  error?: string
}

/**
 * Upload a media asset (image, document, video) to Cloudflare R2 / Local disk
 * via the dedicated HTTP API endpoint (/api/media/upload).
 *
 * Using standard HTTP fetch instead of direct Server Action avoids Next.js / React 19
 * multipart boundary errors (Minified React error #441) during binary file uploads.
 */
export async function uploadMediaAssetClient(
  formData: FormData
): Promise<UploadMediaResult> {
  try {
    const res = await fetch('/api/media/upload', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json()
    if (!res.ok) {
      return {
        success: false,
        error: data.error || `Upload failed with HTTP status ${res.status}`,
      }
    }

    return data
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Network failure during upload'
    return {
      success: false,
      error: msg,
    }
  }
}
