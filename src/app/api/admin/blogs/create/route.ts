import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { createDraftBlogPostAction } from '@/app/(admin)/_actions/blogActions'

export async function POST(request: Request) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Admin authentication required.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const res = await createDraftBlogPostAction({
      title: body.title,
      slug: body.slug,
      categorySlug: body.categorySlug,
    })

    if (!res.success) {
      return NextResponse.json(
        { success: false, error: res.error || 'Failed to create draft article.' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true, data: res.data })
  } catch (error: any) {
    console.error('[API Blog Create] Failed to create article draft:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
