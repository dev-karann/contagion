import React from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Case Study Prototype',
  description: 'Starter prototype for hardcoded case study pages.',
}

export default function CaseStudyPrototypePage() {
  return (
    <main className="min-h-screen bg-[var(--bg)] py-16 px-4 sm:px-6 lg:px-8">
      <article className="max-w-4xl mx-auto space-y-8">
        <header className="space-y-4">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            Case Study · Prototype
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold text-[var(--ink)] leading-tight">
            Case Study Prototype
          </h1>
          <p className="text-lg text-[var(--fg-2)] leading-relaxed">
            Duplicate this folder as{' '}
            <code className="font-mono text-sm">
              src/app/(frontend)/case-study/&lt;slug&gt;/page.tsx
            </code>{' '}
            to add a new hardcoded case study. It will be automatically discovered in SEO Pages
            &amp; Audit and <code className="font-mono text-sm">/case-study-sitemap.xml</code>.
          </p>
        </header>
      </article>
    </main>
  )
}
