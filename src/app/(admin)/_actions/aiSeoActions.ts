'use server'

import { db } from '@/db'
import {
  pageMetadata,
  pageSchemas,
  seoGlobalSettings,
  blogPosts,
  aiGatewaySettings,
} from '@/db/schema'
import { eq, desc, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/adminAuth'
import { getSiteBaseUrl } from '@/lib/seo/siteUrl'
import type {
  AiSeoOverviewPayload,
  AeoPageAudit,
  SchemaSyncItem,
  InternalLinkOpportunity,
  MetaAuditItem,
} from '../admin/(dashboard)/ai/seo/_components/types'

/**
 * Returns comprehensive AI SEO overview covering AEO scores, Schema sync, Internal links, and Meta health.
 */
export async function getAiSeoSuiteOverviewAction(): Promise<{
  success: boolean
  data?: AiSeoOverviewPayload
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin login required.' }
    }

    // 1. Fetch AI Gateway settings (killswitch)
    const [gateway] = await db.select().from(aiGatewaySettings).limit(1)
    const autonomousSeoEnabled = gateway?.allowAutonomousSeo ?? false

    // 2. Fetch Global SEO settings
    const [globalSeo] = await db.select().from(seoGlobalSettings).limit(1)
    const siteUrl = getSiteBaseUrl(globalSeo?.defaultCanonicalBase)
    const aiBotPolicies = (globalSeo?.aiCrawlerPolicies as Record<string, 'allow' | 'disallow'>) || {
      GPTBot: 'allow',
      PerplexityBot: 'allow',
      ClaudeBot: 'allow',
      'Google-Extended': 'allow',
      'Applebot-Extended': 'allow',
    }

    // 3. Fetch Core Pages & Blogs
    const pages = await db.select().from(pageMetadata).orderBy(pageMetadata.routePath)
    const posts = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(desc(blogPosts.publishedAt))

    // 4. Fetch Schemas
    const schemas = await db.select().from(pageSchemas).orderBy(desc(pageSchemas.updatedAt))

    const schemasByRoute = new Map<string, typeof schemas>()
    schemas.forEach((s) => {
      const list = schemasByRoute.get(s.routePath) || []
      list.push(s)
      schemasByRoute.set(s.routePath, list)
    })

    // --- A. Compute AEO Audit ---
    const aeoPages: AeoPageAudit[] = []

    // Audit Blogs
    for (const p of posts) {
      const content = p.contentMarkdown || ''
      const hasDirectAnswer = Boolean(p.inShortText && p.inShortText.trim().length > 20)
      const hasKeyTakeaways = content.includes('[[block:takeaways') || content.includes('Key takeaways')
      const faqList = (p.faqs as Array<{ question: string; answer: string }>) || []
      const faqCount = faqList.length
      const hasComparisonTable = content.includes('| Aspect |') || content.includes('| :--- |')
      const hasAnswerableHeading = /##\s+(What|How|Why|Which|When|Where)\b/i.test(content)
      const hasProgrammeCta = content.includes('/ai-programme') || content.includes('See how the studio works')
      const wordCount = content.split(/\s+/).filter(Boolean).length

      let score = 0
      if (hasDirectAnswer) score += 25
      if (hasKeyTakeaways) score += 15
      if (faqCount >= 4) score += 20
      else if (faqCount >= 1) score += 10
      if (hasComparisonTable) score += 15
      if (hasAnswerableHeading) score += 15
      if (hasProgrammeCta) score += 10

      const keyQueries = [
        `what is ${p.slug.replace(/-/g, ' ')}`,
        `${p.title} pune studio incubator`,
        `ai design ${p.categorySlug}`,
      ]

      aeoPages.push({
        routePath: `/blog/${p.slug}`,
        pageName: p.title,
        category: 'Blog Article',
        score,
        hasDirectAnswer,
        hasKeyTakeaways,
        faqCount,
        hasComparisonTable,
        hasAnswerableHeading,
        hasProgrammeCta,
        wordCount,
        keyQueries,
      })
    }

    // Audit Core Landing Pages
    for (const page of pages.filter((p) => p.category === 'frontend_core')) {
      const hasDirectAnswer = Boolean(page.aeoDirectAnswer && page.aeoDirectAnswer.length > 20)
      const takeaways = (page.aeoKeyTakeaways as string[]) || []
      const hasKeyTakeaways = takeaways.length > 0
      const targetQueries = (page.aeoTargetQueries as string[]) || []
      const faqCount = targetQueries.length
      const routeSchemas = schemasByRoute.get(page.routePath) || []
      const hasSchema = routeSchemas.length > 0

      let score = 30 // Base score for core pages
      if (hasDirectAnswer) score += 25
      if (hasKeyTakeaways) score += 20
      if (hasSchema) score += 15
      if (page.metaTitle && page.metaDescription) score += 10

      aeoPages.push({
        routePath: page.routePath,
        pageName: page.pageName,
        category: 'Core Page',
        score: Math.min(100, score),
        hasDirectAnswer,
        hasKeyTakeaways,
        faqCount,
        hasComparisonTable: true,
        hasAnswerableHeading: true,
        hasProgrammeCta: true,
        wordCount: 800,
        keyQueries: targetQueries.length > 0 ? targetQueries : [`studio incubator ${page.pageName.toLowerCase()}`],
      })
    }

    const totalAudited = aeoPages.length
    const averageScore = totalAudited > 0 ? Math.round(aeoPages.reduce((acc, p) => acc + p.score, 0) / totalAudited) : 0
    const directAnswerCount = aeoPages.filter((p) => p.hasDirectAnswer).length
    const directAnswerCoveragePct = totalAudited > 0 ? Math.round((directAnswerCount / totalAudited) * 100) : 0
    const faqCoverageCount = aeoPages.filter((p) => p.faqCount >= 3).length
    const faqCoveragePct = totalAudited > 0 ? Math.round((faqCoverageCount / totalAudited) * 100) : 0

    // --- B. Compute Schema Sync ---
    const schemaItems: SchemaSyncItem[] = []

    // 1. Core pages
    const coreRoutes = [
      { route: '/', name: 'Home', recommended: ['Organization', 'WebSite', 'LocalBusiness'] },
      { route: '/ai-programme', name: 'AI Programme', recommended: ['Course', 'EducationalOrganization', 'FAQPage'] },
      { route: '/fees', name: 'Fees & Scholarships', recommended: ['WebPage', 'FAQPage'] },
      { route: '/faqs', name: 'Frequently Asked Questions', recommended: ['FAQPage'] },
      { route: '/book-a-session', name: 'Book Saturday Session', recommended: ['Event', 'LocalBusiness'] },
    ]

    for (const cr of coreRoutes) {
      const active = schemasByRoute.get(cr.route) || []
      const existingTypes = active.map((s) => s.schemaType)
      const allFound = cr.recommended.every((r) => existingTypes.includes(r))
      const someFound = cr.recommended.some((r) => existingTypes.includes(r))

      schemaItems.push({
        routePath: cr.route,
        title: cr.name,
        category: 'Core Page',
        existingSchemas: existingTypes,
        recommendedSchemas: cr.recommended,
        status: allFound ? 'synced' : someFound ? 'partial' : 'missing',
        schemaCount: active.length,
        latestSchemaId: active[0]?.id,
      })
    }

    // 2. Blog posts
    for (const post of posts) {
      const route = `/blog/${post.slug}`
      const active = schemasByRoute.get(route) || []
      const existingTypes = active.map((s) => s.schemaType)
      const recommended = ['Article', 'FAQPage']
      const allFound = recommended.every((r) => existingTypes.includes(r))
      const someFound = recommended.some((r) => existingTypes.includes(r))

      schemaItems.push({
        routePath: route,
        title: post.title,
        category: 'Blog Article',
        existingSchemas: existingTypes,
        recommendedSchemas: recommended,
        status: allFound ? 'synced' : someFound ? 'partial' : 'missing',
        schemaCount: active.length,
        latestSchemaId: active[0]?.id,
      })
    }

    // --- C. Compute Internal Link Opportunities ---
    const linkOpportunities: InternalLinkOpportunity[] = []

    for (const post of posts) {
      const content = post.contentMarkdown || ''

      // 1. Programme CTA Opportunity
      const hasProgrammeLink = content.includes('/ai-programme')
      if (!hasProgrammeLink) {
        linkOpportunities.push({
          id: `cta-prog-${post.slug}`,
          sourceSlug: post.slug,
          sourceTitle: post.title,
          targetTitle: 'AI Product Design & Agentic AI Programme',
          targetUrl: '/ai-programme',
          recommendedAnchorText: 'our 12-week studio programme in Pune',
          reason: 'Post lacks high-converting commercial link to the flagship Pune cohort.',
          opportunityType: 'programme_cta',
          alreadyLinked: false,
        })
      }

      // 2. Saturday Session Opportunity
      const hasSessionLink = content.includes('/book-a-session')
      if (!hasSessionLink && (content.includes('Pune') || content.includes('practise'))) {
        linkOpportunities.push({
          id: `cta-sess-${post.slug}`,
          sourceSlug: post.slug,
          sourceTitle: post.title,
          targetTitle: 'Free Saturday Walk-in Session',
          targetUrl: '/book-a-session',
          recommendedAnchorText: 'come and try it at a free Saturday session',
          reason: 'Local Pune readers benefit from an invitation to test AI agents in person.',
          opportunityType: 'session_booking',
          alreadyLinked: false,
        })
      }

      // 3. Cross-Article Link Opportunities
      for (const target of posts) {
        if (target.slug === post.slug) continue
        const targetSlugLinked = content.includes(`/blog/${target.slug}`)
        if (!targetSlugLinked) {
          // Check semantic relevance keywords
          let shouldRecommend = false
          let anchor = target.title

          if (post.slug === 'what-is-agentic-ai' && target.slug === 'rag-explained-without-code') {
            shouldRecommend = true
            anchor = 'RAG explained without code'
          } else if (post.slug === 'rag-explained-without-code' && target.slug === 'how-to-evaluate-an-ai-feature') {
            shouldRecommend = true
            anchor = 'how to evaluate an AI feature before users do'
          } else if (post.slug === 'how-to-evaluate-an-ai-feature' && target.slug === 'what-is-agentic-ai') {
            shouldRecommend = true
            anchor = 'what agentic AI actually means for designers'
          } else if (post.slug === 'ai-product-design-vs-ux-design' && target.slug === 'what-is-agentic-ai') {
            shouldRecommend = true
            anchor = 'plain guide to agentic AI'
          }

          if (shouldRecommend) {
            linkOpportunities.push({
              id: `cross-${post.slug}-${target.slug}`,
              sourceSlug: post.slug,
              sourceTitle: post.title,
              targetTitle: target.title,
              targetUrl: `/blog/${target.slug}`,
              recommendedAnchorText: anchor,
              reason: 'High topical relevance: readers benefit from contextual prerequisite reading.',
              opportunityType: 'cross_article',
              alreadyLinked: false,
            })
          }
        }
      }
    }

    // --- D. Compute Meta Audit ---
    const metaAudit: MetaAuditItem[] = []

    // Audit blogs
    for (const post of posts) {
      const title = post.title || ''
      const descText = post.inShortText || ''
      const titleLen = title.length
      const descLen = descText.length

      let metaTitleStatus: MetaAuditItem['metaTitleStatus'] = 'optimal'
      if (titleLen === 0) metaTitleStatus = 'missing'
      else if (titleLen < 30) metaTitleStatus = 'too_short'
      else if (titleLen > 65) metaTitleStatus = 'too_long'

      let metaDescStatus: MetaAuditItem['metaDescStatus'] = 'optimal'
      if (descLen === 0) metaDescStatus = 'missing'
      else if (descLen < 110) metaDescStatus = 'too_short'
      else if (descLen > 165) metaDescStatus = 'too_long'

      metaAudit.push({
        routePath: `/blog/${post.slug}`,
        title: post.title,
        category: 'Blog Article',
        metaTitle: title,
        metaTitleLength: titleLen,
        metaTitleStatus,
        metaDescription: descText,
        metaDescriptionLength: descLen,
        metaDescStatus,
        ogImage: post.featuredImage,
        suggestedTitle:
          titleLen < 30 || titleLen > 65
            ? `${title.substring(0, 48)} | Studio Incubator Pune`
            : undefined,
        suggestedDescription:
          descLen < 110 || descLen > 165
            ? `${descText.slice(0, 145)}... Learn AI design in Pune.`
            : undefined,
      })
    }

    // Audit Core Pages
    for (const page of pages.filter((p) => p.category === 'frontend_core')) {
      const title = page.metaTitle || ''
      const descText = page.metaDescription || ''
      const titleLen = title.length
      const descLen = descText.length

      let metaTitleStatus: MetaAuditItem['metaTitleStatus'] = 'optimal'
      if (titleLen === 0) metaTitleStatus = 'missing'
      else if (titleLen < 30) metaTitleStatus = 'too_short'
      else if (titleLen > 65) metaTitleStatus = 'too_long'

      let metaDescStatus: MetaAuditItem['metaDescStatus'] = 'optimal'
      if (descLen === 0) metaDescStatus = 'missing'
      else if (descLen < 110) metaDescStatus = 'too_short'
      else if (descLen > 165) metaDescStatus = 'too_long'

      metaAudit.push({
        routePath: page.routePath,
        title: page.pageName,
        category: 'Core Page',
        metaTitle: title,
        metaTitleLength: titleLen,
        metaTitleStatus,
        metaDescription: descText,
        metaDescriptionLength: descLen,
        metaDescStatus,
        ogImage: page.ogImage,
      })
    }

    const payload: AiSeoOverviewPayload = {
      siteUrl,
      autonomousSeoEnabled,
      aeo: {
        averageScore,
        totalAudited,
        directAnswerCoveragePct,
        faqCoveragePct,
        llmsTxtSynced: Boolean(globalSeo?.customLlmsTxt && globalSeo.customLlmsTxt.length > 100),
        aiBotPolicies,
        pages: aeoPages,
      },
      schemas: schemaItems,
      internalLinks: linkOpportunities,
      metaAudit,
      stats: {
        totalArticles: posts.length,
        totalCorePages: coreRoutes.length,
        activeSchemasCount: schemas.filter((s) => s.isEnabled).length,
        linkOpportunitiesCount: linkOpportunities.length,
        metaFixesNeededCount: metaAudit.filter(
          (m) => m.metaTitleStatus !== 'optimal' || m.metaDescStatus !== 'optimal'
        ).length,
      },
    }

    return { success: true, data: payload }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('getAiSeoSuiteOverviewAction error:', err)
    return { success: false, error: msg }
  }
}

/**
 * 1-Click Batch Generator: Generates & activates Article + FAQPage schemas for all published blogs.
 */
export async function batchSyncBlogSchemasAction(): Promise<{
  success: boolean
  createdCount: number
  updatedCount: number
  error?: string
}> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, createdCount: 0, updatedCount: 0, error: 'Unauthorized' }

    const [globalSeo] = await db.select().from(seoGlobalSettings).limit(1)
    const siteUrl = getSiteBaseUrl(globalSeo?.defaultCanonicalBase)

    const posts = await db.select().from(blogPosts).where(eq(blogPosts.status, 'published'))
    let created = 0
    let updated = 0

    for (const post of posts) {
      const route = `/blog/${post.slug}`

      // 1. Article Schema
      const articleJson = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: post.inShortText || post.title,
        image: post.featuredImage
          ? post.featuredImage.startsWith('http')
            ? post.featuredImage
            : `${siteUrl}${post.featuredImage}`
          : `${siteUrl}/images/card-designers-ai-product-design-course-pune.jpg`,
        author: {
          '@type': 'Person',
          name: post.authorName || 'Juily Gite',
          jobTitle: post.authorRole || 'Founder, Studio Incubator',
        },
        publisher: {
          '@type': 'EducationalOrganization',
          name: 'Studio Incubator',
          url: siteUrl,
          logo: `${siteUrl}/studio-incubator-logo-navy.png`,
        },
        datePublished: (post.publishedAt || new Date()).toISOString(),
        dateModified: (post.updatedAt || new Date()).toISOString(),
        mainEntityOfPage: `${siteUrl}${route}`,
      }

      const existingArticle = await db
        .select()
        .from(pageSchemas)
        .where(eq(pageSchemas.routePath, route))

      const articleSchemaRow = existingArticle.find((s) => s.schemaType === 'Article')
      if (articleSchemaRow) {
        await db
          .update(pageSchemas)
          .set({
            jsonContent: articleJson,
            isEnabled: true,
            updatedAt: new Date(),
          })
          .where(eq(pageSchemas.id, articleSchemaRow.id))
        updated++
      } else {
        await db.insert(pageSchemas).values({
          scope: 'page',
          routePath: route,
          schemaType: 'Article',
          label: `${post.title} — Article Schema`,
          jsonContent: articleJson,
          isEnabled: true,
          displayOrder: 1,
        })
        created++
      }

      // 2. FAQPage Schema (if post has FAQs)
      const faqs = (post.faqs as Array<{ question: string; answer: string }>) || []
      if (faqs.length > 0) {
        const faqJson = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }

        const faqSchemaRow = existingArticle.find((s) => s.schemaType === 'FAQPage')
        if (faqSchemaRow) {
          await db
            .update(pageSchemas)
            .set({
              jsonContent: faqJson,
              isEnabled: true,
              updatedAt: new Date(),
            })
            .where(eq(pageSchemas.id, faqSchemaRow.id))
          updated++
        } else {
          await db.insert(pageSchemas).values({
            scope: 'page',
            routePath: route,
            schemaType: 'FAQPage',
            label: `${post.title} — FAQ Schema`,
            jsonContent: faqJson,
            isEnabled: true,
            displayOrder: 2,
          })
          created++
        }
      }
    }

    revalidatePath('/admin/ai/seo')
    revalidatePath('/admin/seo/schemas')
    revalidatePath('/blog')

    return { success: true, createdCount: created, updatedCount: updated }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, createdCount: 0, updatedCount: 0, error: msg }
  }
}

/**
 * Injects a contextual internal link into a blog post's markdown.
 */
export async function injectInternalLinkAction(input: {
  sourceSlug: string
  anchorText: string
  targetUrl: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, input.sourceSlug)).limit(1)
    if (!post) return { success: false, error: 'Post not found' }

    let markdown = post.contentMarkdown || ''
    const linkMarkdown = `[${input.anchorText}](${input.targetUrl})`

    // If anchor text appears in raw prose without brackets, replace first occurrence
    const anchorRegex = new RegExp(`\\b${input.anchorText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
    if (anchorRegex.test(markdown)) {
      markdown = markdown.replace(anchorRegex, linkMarkdown)
    } else {
      // Append a polite contextual closing sentence before the end
      markdown = `${markdown.trim()}\n\n*Related:* Read more in ${linkMarkdown}.`
    }

    await db
      .update(blogPosts)
      .set({
        contentMarkdown: markdown,
        updatedAt: new Date(),
      })
      .where(eq(blogPosts.id, post.id))

    revalidatePath(`/blog/${post.slug}`)
    revalidatePath('/admin/ai/seo')

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

/**
 * Applies optimized meta title and description to a page or blog.
 */
export async function applyAiMetaAction(input: {
  routePath: string
  metaTitle: string
  metaDescription: string
}): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await getAdminSession()
    if (!session) return { success: false, error: 'Unauthorized' }

    if (input.routePath.startsWith('/blog/')) {
      const slug = input.routePath.replace('/blog/', '')
      await db
        .update(blogPosts)
        .set({
          title: input.metaTitle,
          inShortText: input.metaDescription,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.slug, slug))
    }

    // Also update pageMetadata table
    const existing = await db
      .select()
      .from(pageMetadata)
      .where(eq(pageMetadata.routePath, input.routePath))
      .limit(1)

    if (existing.length > 0) {
      await db
        .update(pageMetadata)
        .set({
          metaTitle: input.metaTitle,
          metaDescription: input.metaDescription,
          isCustomized: true,
          updatedAt: new Date(),
        })
        .where(eq(pageMetadata.id, existing[0].id))
    } else {
      await db.insert(pageMetadata).values({
        routePath: input.routePath,
        pageName: input.metaTitle,
        metaTitle: input.metaTitle,
        metaDescription: input.metaDescription,
        isCustomized: true,
      })
    }

    revalidatePath(input.routePath)
    revalidatePath('/admin/ai/seo')
    revalidatePath('/admin/seo/pages')

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}
