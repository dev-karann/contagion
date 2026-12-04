import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getAdminSession } from '@/lib/adminAuth'
import {
  getBlogPostByUuidAction,
  getBlogCategoriesAction,
  getBlogPostsAction,
} from '@/app/(admin)/_actions/blogActions'
import { getPublicAdmissionDetailsAction } from '@/app/(admin)/_actions/settingsActions'
import { getContentBlocksAction } from '@/app/(admin)/_actions/blogComponentActions'
import { formatActiveCohortToWidget, resolveSidebarCohort } from '@/lib/blog/cohortResolver'
import { extractTocFromMarkdown } from '@/lib/blog/tocExtractor'
import {
  BlogSidebarLayout,
  BlogLeftSidebar,
  BlogRightSidebar,
  ArticleHero,
  ArticleFaqSection,
  AuthorBioCard,
  MobileTocAccordion,
} from '@/components/blog'
import { BlogContentRenderer, BlogProseBlock } from '@/lib/blog/shortcodeParser'
import { interpolateBlogVariables } from '@/lib/blog/blogVariables'
import { getBlogLiveVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'
import AnswerCard from '@/components/ui/AnswerCard'
import AccountCtaBanner from '@/components/shared/AccountCtaBanner'
import { Eye, ShieldAlert, ArrowLeft } from 'lucide-react'
import { hasValidInShort } from '@/lib/blog/blogExcerpt'

interface PageProps {
  params: Promise<{ uuid: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { uuid } = await params
  const res = await getBlogPostByUuidAction(uuid)

  if (!res.success || !res.data) {
    return {
      title: 'Preview Not Found | Studio Incubator',
      robots: { index: false, follow: false },
    }
  }

  const post = res.data
  return {
    title: `[Preview] ${post.title} | Studio Incubator`,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false },
    },
  }
}

export default async function BlogDraftPreviewPage({ params }: PageProps) {
  const { uuid } = await params
  const [postRes, categoriesRes, session, blocksRes, admissionsRes, allPostsRes] = await Promise.all([
    getBlogPostByUuidAction(uuid),
    getBlogCategoriesAction({ publishedOnly: true }),
    getAdminSession().catch(() => null),
    getContentBlocksAction(),
    getPublicAdmissionDetailsAction().catch(() => null),
    getBlogPostsAction({ status: 'published' }).catch(() => ({ success: false, data: [] })),
  ])

  if (!postRes.success || !postRes.data) {
    notFound()
  }

  const post = postRes.data
  const categories = categoriesRes.success ? categoriesRes.data : []
  const categoryObj = categories.find((c) => c.slug === post.categorySlug)
  const categoryDisplayName = categoryObj ? categoryObj.name : post.categorySlug

  // Dynamic Right Sidebar Data: Cohort, Topics, Latest Guides
  const upcomingCohortWidget = formatActiveCohortToWidget(admissionsRes?.activeCohort)
  const resolvedCohort = resolveSidebarCohort(
    upcomingCohortWidget,
    (post as any).sidebarCohortOverride
  )

  // Only categories that have at least 1 blog associated
  const categoriesWithBlogs = categories.filter(
    (cat) => (cat.postCount ?? 0) > 0 || cat.slug === post.categorySlug
  )

  const sidebarTopics = categoriesWithBlogs.map((cat) => ({
    name: cat.name,
    href: `/blog?topic=${cat.slug}`,
    active: cat.slug === post.categorySlug,
  }))

  const otherPosts = (allPostsRes.data || [])
    .filter((p) => p.uuid !== post.uuid && p.status === 'published')
    .slice(0, 2)
    .map((p) => ({
      title: p.title,
      href: `/post/${p.slug}`,
      tag: p.categorySlug ? p.categorySlug.replace(/-/g, ' ').toUpperCase() : undefined,
    }))
  const sidebarGuides = otherPosts.length > 0 ? otherPosts : undefined

  const syncedBlocksMap: Record<string, any> = {}
  if (blocksRes.success && blocksRes.data) {
    blocksRes.data.forEach((b) => {
      syncedBlocksMap[b.slug] = b
    })
  }

  // Dynamic Post & Global Live Variables (from DB settings & active cohort)
  const postVariables: Record<string, string> = {
    article_title: post.title,
    title: post.title,
    article_slug: post.slug,
    slug: post.slug,
    article_category: categoryDisplayName,
    category: categoryDisplayName,
    author_name: post.authorName,
    reading_time: post.readingTime || '4 min read',
    publish_date: post.updatedDateText || '',
  }
  const liveVariables = await getBlogLiveVariablesAction(postVariables)

  // Auto-extract TOC from markdown headings
  const tocItems = extractTocFromMarkdown(post.contentMarkdown || '')

  if (Array.isArray(post.faqs) && post.faqs.length > 0) {
    if (!tocItems.some((t) => t.id === 'faqs')) {
      const rawFaqTitle = (post as any).faqTitle || `Questions about ${categoryDisplayName.toLowerCase()}`
      tocItems.push({
        id: 'faqs',
        title: interpolateBlogVariables(rawFaqTitle, liveVariables),
        level: 2,
      })
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-yellow selection:text-ink">
      {/* Top Floating Preview Notice Bar */}
      <div className="sticky top-0 z-40 bg-midnight text-white px-4 py-2.5 shadow-md flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 bg-yellow text-ink font-bold px-2 py-0.5 rounded-full text-[11px] uppercase tracking-wider">
            <Eye className="w-3.5 h-3.5" />
            Secret Preview Mode
          </span>
          <span className="hidden sm:inline text-white/80">
            Status: <span className="capitalize font-semibold text-white">{post.status}</span> · Unguessable URL (Excluded from search engines)
          </span>
        </div>
        {session && (
          <div className="flex items-center gap-2">
            <Link
              href={`/admin/blogs/${post.uuid || post.id}`}
              className="inline-flex items-center gap-1 bg-white/10 hover:bg-white/20 text-white px-2.5 py-1 rounded-lg font-medium transition-colors"
            >
              <span>Edit Article</span>
            </Link>
          </div>
        )}
      </div>

      <article className="wrap pt-10 pb-[clamp(64px,8vw,104px)]">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="crumbs mb-8">
          <Link href="/">Home</Link>
          <span className="flex gap-2">
            <span aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
          </span>
          <span className="flex gap-2">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-ink truncate max-w-md">
              {post.title}
            </span>
          </span>
        </nav>

        {/* 3-Column Layout with Auto-Sticky Left Sidebar TOC & Right Sidebar */}
        <BlogSidebarLayout
          leftSidebar={
            <BlogLeftSidebar
              tocItems={tocItems}
              shareTitle={`${post.title} | Studio Incubator`}
              shareUrl={`https://www.studioincubator.com/blog/preview/${post.uuid}`}
            />
          }
          rightSidebar={
            <BlogRightSidebar
              guides={sidebarGuides}
              topics={sidebarTopics}
              inThisGuide={Array.isArray(post.tags) ? post.tags : []}
              cohort={resolvedCohort}
            />
          }
        >
          {/* 1. Article Hero (Header + Featured Image) */}
          <ArticleHero
            category={categoryDisplayName}
            readTime={post.readingTime || '4 min read'}
            updatedDate={post.updatedDateText || '3 Nov 2026'}
            title={post.title}
            author={{
              name: post.authorName,
              avatarText: post.authorAvatarText || undefined,
              avatarImage: post.authorAvatarImage || undefined,
            }}
            featuredImage={
              post.featuredImage && (post.showFeaturedImageOnPage ?? true)
                ? {
                    src: post.featuredImage,
                    alt: post.featuredImageAlt || post.title,
                  }
                : undefined
            }
          />

          {/* Pre-text / Opening Hook (renders exclusively before In-Short when set) */}
          {(() => {
            const rawMarkdown = post.contentMarkdown || ''
            const explicitPreText = ((post as any).preText ?? '').trim()
            const introProse = explicitPreText

            let mainContent = rawMarkdown
            if (explicitPreText && mainContent.startsWith(explicitPreText)) {
              mainContent = mainContent.substring(explicitPreText.length).trim()
            }

            return (
              <>
                {/* 2. Intro Story Prose (Opening narrative before Mobile TOC & In Short) */}
                {introProse && (post.showPreTextOnPage ?? true) && (
                  <div className="prose-si text-[16px] sm:text-[17.5px] leading-[1.68] text-fg-2">
                    <BlogContentRenderer
                      content={introProse}
                      syncedBlocks={syncedBlocksMap}
                      variables={liveVariables}
                    />
                  </div>
                )}

                {/* 3. Mobile Table of Contents Accordion (visible only on mobile lg:hidden) */}
                <MobileTocAccordion items={tocItems} />

                {/* 4. In Short AnswerCard (renders only when a genuine editorial summary exists) */}
                {hasValidInShort(post) && (post.showInShortOnPage ?? true) && (
                  <AnswerCard
                    label={interpolateBlogVariables(
                      post.inShortLabel || 'In short · ' + post.title,
                      liveVariables
                    )}
                  >
                    {interpolateBlogVariables(post.inShortText, liveVariables)}
                  </AnswerCard>
                )}

                {/* 5. Dynamic Middle Markdown & Shortcode Content */}
                <BlogContentRenderer
                  content={mainContent}
                  syncedBlocks={syncedBlocksMap}
                  variables={liveVariables}
                />
              </>
            )
          })()}

          {/* 6. Editorial FAQs (with Full Global & Article Dynamic Variables Support) */}
          {Array.isArray(post.faqs) && post.faqs.length > 0 && (
            <div id="faqs" className="scroll-mt-28">
              <ArticleFaqSection
                title={interpolateBlogVariables(
                  (post as any).faqTitle || `Questions about ${categoryDisplayName.toLowerCase()}`,
                  liveVariables
                )}
                items={post.faqs.map((faq: any, idx: number) => ({
                  id: faq.id || idx,
                  question: interpolateBlogVariables(faq.question || '', liveVariables),
                  answer: interpolateBlogVariables(faq.answer || '', liveVariables),
                }))}
              />
            </div>
          )}

          {/* 7. Author Bio Box ("WRITTEN BY") */}
          <div className="my-8">
            <AuthorBioCard
              name={post.authorName}
              role={post.authorRole}
              bio={post.authorBio}
              avatarText={post.authorAvatarText}
              avatarImage={post.authorAvatarImage}
            />
          </div>

          {/* 8. Mobile Share Actions (visible only on mobile lg:hidden) */}
          <div className="lg:hidden">
            <div className="flex flex-wrap items-center gap-2" aria-label="Share this guide">
              <span className="text-xs font-semibold text-fg-3">Share:</span>
              <span className="text-xs text-dim">WhatsApp, LinkedIn</span>
            </div>
          </div>

          {/* 9. Mobile Related Guides & Topics Sidebar (visible only on mobile lg:hidden) */}
          <div className="lg:hidden">
            <BlogRightSidebar
              className="w-full"
              guides={sidebarGuides}
              topics={sidebarTopics}
              inThisGuide={Array.isArray(post.tags) ? post.tags : []}
              cohort={resolvedCohort}
            />
          </div>
        </BlogSidebarLayout>
      </article>

      {/* Cohort 1 Application Banner */}
      <AccountCtaBanner
        activeCohort={admissionsRes?.activeCohort}
        title={
          <>
            Ready to build your first agent?{' '}
            <span className="grad">
              Start free, get ₹
              {(
                admissionsRes?.activeCohort?.signupCredit ?? 2000
              ).toLocaleString('en-IN')}
              .
            </span>
          </>
        }
        showImage={false}
      />
    </div>
  )
}
