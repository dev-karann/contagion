import React from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import AnswerCard from '@/components/ui/AnswerCard'

export const BlogHero: React.FC = () => {
  return (
    <>
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link href="/">Home</Link>
        <span className="flex gap-2">
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-ink">
            Blog
          </span>
        </span>
      </nav>

      {/* Hero Header */}
      <div className="mt-8 flex max-w-[920px] flex-col gap-7">
        <Label dot>Blog</Label>
        <h1 className="d1">
          Notes from <span className="grey">the studio.</span>
        </h1>

        <AnswerCard label="In short · What do we write about?">
          Practical, plain-language guides to agentic AI, AI product design, evaluation,
          governance, AI tools for UI design and AI careers. Each one links to the deeper
          picture in the{' '}
          <Link
            className="underline underline-offset-[3px]"
            href="/ai-programme"
          >
            AI programme
          </Link>
          .
        </AnswerCard>
      </div>
    </>
  )
}

export default BlogHero
