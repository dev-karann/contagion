import { NextRequest, NextResponse } from 'next/server'
import { uploadMediaAssetAction } from '@/app/(admin)/_actions/mediaActions'
import { replaceMediaAssetAction } from '@/app/(admin)/_actions/mediaReplacementActions'
import { getAdminSession } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      )
    }

    const formData = await req.formData()
    const isReplace = formData.has('assetId') && Boolean(formData.get('assetId'))
    const result = isReplace
      ? await replaceMediaAssetAction(formData)
      : await uploadMediaAssetAction(formData)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || (isReplace ? 'Replacement failed' : 'Upload failed') },
        { status: 400 }
      )
    }

    return NextResponse.json(result)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Internal Server Error'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}
