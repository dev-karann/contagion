import React from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dedicated Video Recording Studio | Studio Incubator',
  description: 'Distraction-free video recording studio for Studio Incubator applicants. Live camera diagnostics, VU audio meter, and QR mobile hand-off.',
}

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-fg antialiased selection:bg-[var(--yellow)] selection:text-[var(--ink)]">
      {children}
    </div>
  )
}
