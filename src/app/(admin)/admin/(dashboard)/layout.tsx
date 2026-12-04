import React from 'react'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import AdminSidebar from '../_components/AdminSidebar'
import AdminHeader from '../_components/AdminHeader'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getAdminSession()

  if (!session) {
    redirect('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[var(--bg,#f4f4f4)]">
      {/* Fixed Sidebar: Pinned 100% full height to the left */}
      <AdminSidebar session={session} />
      {/* Main Content Area: Offset by sidebar width, natural single window scroll */}
      <div className="pl-64 lg:pl-68 flex flex-col min-h-screen">
        <AdminHeader />
        <main className="flex-1 p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
