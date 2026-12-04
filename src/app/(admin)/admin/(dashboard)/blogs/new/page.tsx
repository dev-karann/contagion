import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export default async function NewBlogArticlePage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login?next=/admin/blogs')
  }

  // Redirect to blogs dashboard with create=true to open the modal without inserting phantom drafts on GET
  redirect('/admin/blogs?create=true')
}
