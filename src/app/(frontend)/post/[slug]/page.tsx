import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getBlogPostBySlugAction,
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
import { BlogContentRenderer } from '@/lib/blog/shortcodeParser'
import { interpolateBlogVariables } from '@/lib/blog/blogVariables'
import { getBlogLiveVariablesAction } from '@/app/(admin)/_actions/blogVariableActions'
import { getBlogDesignSystemAction } from '@/app/(admin)/_actions/blogDesignActions'
import { isBlogScheduled } from '@/app/(admin)/admin/(dashboard)/blogs/_components/types'
import AnswerCard from '@/components/ui/AnswerCard'
import AccountCtaBanner from '@/components/shared/AccountCtaBanner'
import { cdnAsset } from '@/lib/cdn'
import { hasValidInShort, resolveBlogDescription } from '@/lib/blog/blogExcerpt'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const res = await getBlogPostBySlugAction(slug)

  if (!res.success || !res.data) {
    return {
      title: 'Article Not Found | Studio Incubator',
    }
  }

  const post = res.data

  // Hide draft articles from Google & public metadata
  if (post.status !== 'published') {
    return {
      title: 'Article Not Found | Studio Incubator',
      robots: { index: false, follow: false },
    }
  }

  const title = `${post.metaTitle || post.title} | Studio Incubator`
  const description = resolveBlogDescription(post)
  const canonical = `https://www.studioincubator.com/post/${post.slug}`
  const rawOgImage =
    post.featuredImage || '/images/ux-ui-designer-ai-product-design-course-pune.jpg'
  const ogImage = cdnAsset(rawOgImage)

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: post.title,
      description,
      url: canonical,
      siteName: 'Studio Incubator',
      locale: 'en_IN',
      type: 'article',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.featuredImageAlt || post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: '@Studioincubator',
      title: post.title,
      description,
      images: [ogImage],
    },
  }
}

export default async function BlogPostDynamicPage({ params }: PageProps) {
  const { slug } = await params
  const [postRes, categoriesRes, blocksRes, designRes, admissionsRes, allPostsRes] = await Promise.all([
    getBlogPostBySlugAction(slug),
    getBlogCategoriesAction({ publishedOnly: true }),
    getContentBlocksAction(),
    getBlogDesignSystemAction(),
    getPublicAdmissionDetailsAction().catch(() => null),
    getBlogPostsAction({ status: 'published' }).catch(() => ({ success: false, data: [] })),
  ])

  if (!postRes.success || !postRes.data) {
    notFound()
  }

  const post = postRes.data
  const designConfig = designRes.config

  // Hide draft and future-scheduled articles from public view
  const isFutureScheduled = isBlogScheduled(post.status, post.publishedAt)
  if (post.status !== 'published' || isFutureScheduled) {
    // If not published or scheduled for a future date, 404 for public visitors
    notFound()
  }

  const categories = categoriesRes.success ? categoriesRes.data : []
  const syncedBlocksMap: Record<string, any> = {}
  if (blocksRes.success && blocksRes.data) {
    blocksRes.data.forEach((b) => {
      syncedBlocksMap[b.slug] = b
    })
  }
  const categoryObj = categories.find((c) => c.slug === post.categorySlug)
  const categoryDisplayName = categoryObj ? categoryObj.name : post.categorySlug

  // Dynamic Right Sidebar Data: Cohort, Topics, Latest Guides
  const upcomingCohortWidget = formatActiveCohortToWidget(admissionsRes?.activeCohort)
  const resolvedCohort = resolveSidebarCohort(
    upcomingCohortWidget,
    (post as any).sidebarCohortOverride
  )

  // Only categories that have at least 1 published blog associated
  const categoriesWithBlogs = categories.filter(
    (cat) => (cat.postCount ?? 0) > 0 || cat.slug === post.categorySlug
  )

  const sidebarTopics = categoriesWithBlogs.map((cat) => ({
    name: cat.name,
    href: `/blog?topic=${cat.slug}`,
    active: cat.slug === post.categorySlug,
  }))

  const otherPosts = (allPostsRes.data || [])
    .filter((p) => p.slug !== post.slug && p.status === 'published')
    .slice(0, 2)
    .map((p) => ({
      title: p.title,
      href: `/post/${p.slug}`,
      tag: p.categorySlug ? p.categorySlug.replace(/-/g, ' ').toUpperCase() : undefined,
    }))
  const sidebarGuides = otherPosts.length > 0 ? otherPosts : undefined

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

  // Automatically extract Left Sidebar Table of Contents from markdown headings
  const tocItems = extractTocFromMarkdown(post.contentMarkdown || '')

  // If post has FAQs, add FAQ entry to TOC if not already there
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

  // Pre-text / Opening Hook (renders exclusively before In-Short when set)
  const rawMarkdown = post.contentMarkdown || ''
  const explicitPreText = ((post as any).preText ?? '').trim()
  const introProse = explicitPreText

  // Editor content starts always after In-Short component.
  // Avoid duplicating preText if it was previously duplicated in contentMarkdown.
  let mainContent = rawMarkdown
  if (explicitPreText && mainContent.startsWith(explicitPreText)) {
    mainContent = mainContent.substring(explicitPreText.length).trim()
  }

  return (
    <>
      {/* Main Editorial Article with 3-Column Layout */}
      <div className="wrap pt-10">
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
              shareUrl={`https://www.studioincubator.com/post/${post.slug}`}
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
          {/* 1. Refined Article Hero: Category, Title, Author Row, Featured Image */}
          <ArticleHero
            category={categoryDisplayName}
            readTime={post.readingTime || '4 min read'}
            updatedDate={post.updatedDateText || '3 Nov 2026'}
            title={post.title}
            author={{
              name: post.authorName,
              avatarText: post.authorAvatarText || undefined,
              avatarImage: post.authorAvatarImage ? cdnAsset(post.authorAvatarImage) : undefined,
            }}
            featuredImage={
              post.featuredImage && (post.showFeaturedImageOnPage ?? true)
                ? {
                    src: cdnAsset(post.featuredImage),
                    alt: post.featuredImageAlt || post.title,
                  }
                : undefined
            }
          />

          {/* 2. Intro Story Prose (Opening narrative before Mobile TOC & In Short) */}
          {introProse && (post.showPreTextOnPage ?? true) && (
            <div className={`prose-si ${designConfig.bodyColor}`}>
              <BlogContentRenderer
                content={introProse}
                syncedBlocks={syncedBlocksMap}
                designConfig={designConfig}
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
            designConfig={designConfig}
            variables={liveVariables}
          />

          {/* 6. Structured FAQ Section (with Full Global & Article Dynamic Variables Support) */}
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
              <a
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line-2)] bg-white/70 px-4 text-[14px] font-semibold text-ink hover:bg-white"
                href={`https://wa.me/?text=${encodeURIComponent(
                  post.title + ' https://www.studioincubator.com/post/' + post.slug
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
              <a
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--line-2)] bg-white/70 px-4 text-[14px] font-semibold text-ink hover:bg-white"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                  'https://www.studioincubator.com/post/' + post.slug
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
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
      </div>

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
    </>
  )
}
