import React from 'react'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import { getCurrentAdminProfileAction } from '@/app/(admin)/admin/_actions/userActions'
import AdminProfileClient from './_components/AdminProfileClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'My Profile | Studio Incubator Console',
  description: 'Manage administrative profile credentials, avatar, and personal security settings.',
}

export default async function AdminProfilePage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }

  const user = await getCurrentAdminProfileAction()
  if (!user) {
    redirect('/admin/login')
  }

  return <AdminProfileClient user={user} />
}
