import { NextRequest, NextResponse } from 'next/server'
import { uploadMediaAssetAction } from '@/app/(admin)/_actions/mediaActions'
import { replaceMediaAssetAction } from '@/app/(admin)/_actions/mediaReplacementActions'
import { getAdminSession } from '@/lib/adminAuth'
import { logger, serializeError } from '@/lib/logger'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const startedAt = Date.now()
  try {
    const session = await getAdminSession()
    if (!session) {
      logger.warn('api.media.upload', 'Unauthorized media upload attempt', {
        path: req.nextUrl.pathname,
      })
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      )
    }

    const formData = await req.formData()
    const isReplace = formData.has('assetId') && Boolean(formData.get('assetId'))
    const file = formData.get('file')
    const fileName = file instanceof File ? file.name : undefined
    const fileSize = file instanceof File ? file.size : undefined

    logger.info('api.media.upload', isReplace ? 'Starting media replacement' : 'Starting media upload', {
      adminId: session.id,
      isReplace,
      fileName,
      fileSize,
    })

    const result = isReplace
      ? await replaceMediaAssetAction(formData)
      : await uploadMediaAssetAction(formData)

    const durationMs = Date.now() - startedAt

    if (!result.success) {
      logger.warn('api.media.upload', isReplace ? 'Media replacement failed' : 'Media upload failed', {
        adminId: session.id,
        isReplace,
        fileName,
        fileSize,
        durationMs,
        error: result.error,
      })
      return NextResponse.json(
        { success: false, error: result.error || (isReplace ? 'Replacement failed' : 'Upload failed') },
        { status: 400 }
      )
    }

    logger.info('api.media.upload', isReplace ? 'Media replacement succeeded' : 'Media upload succeeded', {
      adminId: session.id,
      isReplace,
      assetId: result.asset?.id,
      key: result.asset?.key,
      publicUrl: result.asset?.publicUrl,
      durationMs,
    })

    return NextResponse.json(result)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error'
    logger.error('api.media.upload', 'Unhandled media upload route error', {
      durationMs: Date.now() - startedAt,
      error: serializeError(err),
    })
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
