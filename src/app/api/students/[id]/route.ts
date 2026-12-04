import { NextRequest } from 'next/server'
import { GET as getStudents } from '@/app/api/students/route'

export const dynamic = 'force-dynamic'

/**
 * Convenience single-student lookup: GET /api/students/42 or GET /api/students/<uuid>
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const url = new URL(req.url)
  url.searchParams.set(/^\d+$/.test(id) ? 'id' : 'uuid', id)
  return getStudents(new NextRequest(url, { headers: req.headers }))
}
