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
          Practical, plain-language perspectives on brand strategy, design systems,
          packaging, campaigns, and AI-native creative production. Explore how we work in{' '}
          <Link
            className="underline underline-offset-[3px]"
            href="/services"
          >
            What We Do
          </Link>
          .
        </AnswerCard>
      </div>
    </>
  )
}

export default BlogHero
