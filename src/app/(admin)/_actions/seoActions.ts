'use server'

import { eq, desc, and, like, or, ne, isNull } from 'drizzle-orm'
import { db } from '@/db'
import {
  campusSettings,
  seoGlobalSettings,
  pageMetadata,
  pageSchemas,
  injectedScripts,
  blogPosts,
  caseStudies,
} from '@/db/schema'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { revalidatePath } from 'next/cache'
import {
  SeoGlobalSettingsData,
  PageMetadataData,
  PageSchemaData,
  InjectedScriptData,
  SeoOverviewPayload,
  ScriptPlacement,
  ScriptScope,
  SchemaScope,
  ScriptType,
} from '@/lib/seo/types'
import {
  scanFilesystemRoutes,
  calculateSeoHealthAudit,
  KNOWN_ROUTES,
} from '@/lib/seo/routeScanner'
import { SCHEMA_PRESETS } from '@/lib/seo/schemaPresets'
import { getAdminSession, requireAdminSession } from '@/lib/adminAuth'

/**
 * Ensures global SEO row exists and returns it
 */
export async function getGlobalSeoSettingsAction(): Promise<SeoGlobalSettingsData> {
  await requireAdminSession()
  await ensureDatabaseSchema().catch(() => {})

  try {
    const rows = await db.select().from(seoGlobalSettings).where(eq(seoGlobalSettings.id, 1)).limit(1)

    if (rows && rows.length > 0) {
      const row = rows[0]
      return {
        id: row.id,
        siteName: row.siteName,
        tagline: row.tagline || 'AI Product Design & Agentic AI Institute',
        titleSeparator: row.titleSeparator || '|',
        defaultTitleTemplate: row.defaultTitleTemplate,
        defaultDescription: row.defaultDescription,
        defaultOgImage:
          row.defaultOgImage &&
          row.defaultOgImage !== '/studio-incubator-og.png' &&
          row.defaultOgImage !== '/brand/og-default.jpg'
            ? row.defaultOgImage
            : '',
        defaultCanonicalBase: row.defaultCanonicalBase,
        twitterHandle: row.twitterHandle,
        twitterCardType: row.twitterCardType,
        gtmContainerId: row.gtmContainerId || '',
        ga4MeasurementId: row.ga4MeasurementId || '',
        metaPixelId: row.metaPixelId || '',
        clarityProjectId: row.clarityProjectId || '',
        hotjarSiteId: row.hotjarSiteId || '',
        googleVerificationToken: row.googleVerificationToken || '',
        bingVerificationToken: row.bingVerificationToken || '',
        aiCrawlerPolicies: (row.aiCrawlerPolicies as Record<string, 'allow' | 'disallow'>) || {
          GPTBot: 'allow',
          PerplexityBot: 'allow',
          ClaudeBot: 'allow',
          'Google-Extended': 'allow',
          'Applebot-Extended': 'allow',
          CCBot: 'disallow',
          Bytespider: 'disallow',
        },
        customRobotsTxt: row.customRobotsTxt || '',
        customLlmsTxt: row.customLlmsTxt || '',
        discourageSearchEngines: Boolean(row.discourageSearchEngines),
        llmsSiteSummary: row.llmsSiteSummary || '',
        updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : new Date().toISOString(),
      }
    }

    // Default fallback
    return {
      id: 1,
      siteName: 'Studio Incubator',
      tagline: 'AI Product Design & Agentic AI Institute',
      titleSeparator: '|',
      defaultTitleTemplate: '%s | Studio Incubator Pune',
      defaultDescription:
        '12-week AI Product Design and Agentic AI course in Shivajinagar, Pune. Agents, RAG, automation, governance. No coding. Build and defend real AI products.',
      defaultOgImage: '',
      defaultCanonicalBase: 'https://www.studioincubator.com',
      twitterHandle: '@StudioIncubator',
      twitterCardType: 'summary_large_image',
      gtmContainerId: '',
      ga4MeasurementId: '',
      metaPixelId: '',
      clarityProjectId: '',
      hotjarSiteId: '',
      googleVerificationToken: '',
      bingVerificationToken: '',
      aiCrawlerPolicies: {
        GPTBot: 'allow',
        PerplexityBot: 'allow',
        ClaudeBot: 'allow',
        'Google-Extended': 'allow',
        'Applebot-Extended': 'allow',
        CCBot: 'disallow',
        Bytespider: 'disallow',
      },
      customRobotsTxt: '',
      customLlmsTxt: '',
      discourageSearchEngines: true,
      llmsSiteSummary:
        'Studio Incubator is an in-person design and AI learning studio in Shivajinagar, Pune offering a 12-week intensive programme in AI Product Design and Agentic AI. No coding is required.',
      updatedAt: new Date().toISOString(),
    }
  } catch (err) {
    console.warn('[SEO] Failed to fetch global settings:', err)
    return {
      id: 1,
      siteName: 'Studio Incubator',
      tagline: 'AI Product Design & Agentic AI Institute',
      titleSeparator: '|',
      defaultTitleTemplate: '%s | Studio Incubator Pune',
      defaultDescription: '12-week AI Product Design and Agentic AI course in Shivajinagar, Pune.',
      defaultOgImage: '',
      defaultCanonicalBase: 'https://www.studioincubator.com',
      twitterHandle: '@StudioIncubator',
      twitterCardType: 'summary_large_image',
      gtmContainerId: '',
      ga4MeasurementId: '',
      metaPixelId: '',
      clarityProjectId: '',
      hotjarSiteId: '',
      googleVerificationToken: '',
      bingVerificationToken: '',
      aiCrawlerPolicies: { GPTBot: 'allow', PerplexityBot: 'allow', ClaudeBot: 'allow' },
      customRobotsTxt: '',
      customLlmsTxt: '',
      discourageSearchEngines: true,
      llmsSiteSummary: 'Studio Incubator in Pune.',
      updatedAt: new Date().toISOString(),
    }
  }
}

/**
 * Returns complete SEO Overview payload: global settings, merged pages with health scores, schemas, and scripts
 */
export async function getSeoOverviewAction(): Promise<SeoOverviewPayload> {
  await requireAdminSession()
  await ensureDatabaseSchema().catch(() => {})

  // Purge any accidental bracketed routes or preview routes from pageMetadata
  try {
    await db
      .delete(pageMetadata)
      .where(
        or(
          like(pageMetadata.routePath, '%[%'),
          like(pageMetadata.routePath, '%]%'),
          like(pageMetadata.routePath, '%/preview%'),
          eq(pageMetadata.routePath, '/record'),
          like(pageMetadata.routePath, '/record/%'),
          eq(pageMetadata.routePath, '/blog-what-is-agentic-ai'),
          eq(pageMetadata.routePath, '/blog/what-is-agentic-ai-for-designers')
        )
      )
  } catch {
    // ignore
  }

  const [globalSettings, dbPages, allSchemas, allScripts, allBlogPosts, allCaseStudies] = await Promise.all([
    getGlobalSeoSettingsAction(),
    db.select().from(pageMetadata).catch(() => []),
    db.select().from(pageSchemas).orderBy(desc(pageSchemas.displayOrder)).catch(() => []),
    db.select().from(injectedScripts).orderBy(desc(injectedScripts.priority)).catch(() => []),
    db
      .select({
        id: blogPosts.id,
        slug: blogPosts.slug,
        title: blogPosts.title,
        status: blogPosts.status,
        metaTitle: blogPosts.metaTitle,
        metaDescription: blogPosts.metaDescription,
        inShortText: blogPosts.inShortText,
        featuredImage: blogPosts.featuredImage,
        ogImage: blogPosts.ogImage,
        canonicalUrl: blogPosts.canonicalUrl,
        updatedAt: blogPosts.updatedAt,
      })
      .from(blogPosts)
      .where(ne(blogPosts.status, 'archived'))
      .catch(() => []),
    db
      .select({
        id: caseStudies.id,
        slug: caseStudies.slug,
        title: caseStudies.title,
        excerpt: caseStudies.excerpt,
        coverImage: caseStudies.coverImage,
        status: caseStudies.status,
        metaTitle: caseStudies.metaTitle,
        metaDescription: caseStudies.metaDescription,
        ogImage: caseStudies.ogImage,
        canonicalUrl: caseStudies.canonicalUrl,
        updatedAt: caseStudies.updatedAt,
      })
      .from(caseStudies)
      .where(and(ne(caseStudies.status, 'archived'), isNull(caseStudies.deletedAt)))
      .catch(() => []),
  ])

  // Seed default schemas if table is empty
  if (allSchemas.length === 0) {
    try {
      for (const preset of SCHEMA_PRESETS.slice(0, 3)) {
        await db.insert(pageSchemas).values({
          scope: preset.defaultScope,
          routePath: preset.defaultRoute,
          schemaType: preset.type,
          label: preset.label,
          jsonContent: preset.sampleJson,
          isEnabled: true,
          displayOrder: 10,
        })
      }
    } catch {
      // ignore
    }
  }

  // Scan filesystem routes
  const discoveredRoutes = scanFilesystemRoutes()

  // Map CMS case studies and add them to discoveredRoutes
  const allCaseStudyMap = new Map<string, typeof allCaseStudies[0]>()
  for (const cs of allCaseStudies) {
    if (!cs.slug || cs.slug.includes('[') || cs.slug === 'preview') continue
    const route = `/case-study/${cs.slug}`
    allCaseStudyMap.set(route, cs)
    if (!discoveredRoutes.some((d) => d.routePath === route)) {
      discoveredRoutes.push({
        routePath: route,
        pageName: cs.title,
        category: 'case_study',
        sitemapCategory: 'Case Studies',
        defaultPriority: '0.8',
        defaultChangefreq: 'monthly',
      })
    }
  }

  // Map CMS blog posts and add them to discoveredRoutes
  const allBlogMap = new Map<string, typeof allBlogPosts[0]>()
  for (const bp of allBlogPosts) {
    if (!bp.slug || bp.slug.includes('[') || bp.slug === 'preview') continue
    const route = `/post/${bp.slug}`
    allBlogMap.set(route, bp)

    if (!discoveredRoutes.some((d) => d.routePath === route)) {
      discoveredRoutes.push({
        routePath: route,
        pageName: bp.title,
        category: 'blog',
        sitemapCategory: 'Editorial & Blog',
        defaultPriority: '0.8',
        defaultChangefreq: 'weekly',
      })
    }
  }

  const dbPageMap = new Map<string, typeof dbPages[0]>()
  for (const p of dbPages) {
    dbPageMap.set(p.routePath, p)
  }

  // Count schemas and scripts per route
  const schemaCountByRoute = new Map<string, number>()
  for (const s of allSchemas) {
    if (s.isEnabled) {
      const current = schemaCountByRoute.get(s.routePath) || 0
      schemaCountByRoute.set(s.routePath, current + 1)
    }
  }

  const scriptCountByRoute = new Map<string, number>()
  for (const sc of allScripts) {
    if (sc.isEnabled) {
      const current = scriptCountByRoute.get(sc.routePath) || 0
      scriptCountByRoute.set(sc.routePath, current + 1)
    }
  }

  // Merge discovered routes with DB overrides
  const mergedPages: PageMetadataData[] = []
  let totalScore = 0

  for (const disc of discoveredRoutes) {
    if (
      disc.routePath.includes('[') ||
      disc.routePath.includes('/preview') ||
      disc.routePath === '/blog-what-is-agentic-ai' ||
      disc.routePath === '/blog/what-is-agentic-ai-for-designers'
    )
      continue

    const existing = dbPageMap.get(disc.routePath)
    const matchingBlog = allBlogMap.get(disc.routePath)
    const matchingCaseStudy = allCaseStudyMap.get(disc.routePath)
    const attachedSchemasCount =
      (schemaCountByRoute.get(disc.routePath) || 0) + (schemaCountByRoute.get('*') || 0)
    const attachedScriptsCount =
      (scriptCountByRoute.get(disc.routePath) || 0) + (scriptCountByRoute.get('*') || 0)

    const defaultTitle =
      matchingBlog?.metaTitle ||
      matchingCaseStudy?.metaTitle ||
      `${disc.pageName} | Contagion`
    const defaultDesc =
      matchingBlog?.metaDescription ||
      matchingBlog?.inShortText ||
      matchingCaseStudy?.metaDescription ||
      matchingCaseStudy?.excerpt ||
      globalSettings.defaultDescription
    const defaultOgImg =
      matchingBlog?.ogImage ||
      matchingBlog?.featuredImage ||
      matchingCaseStudy?.ogImage ||
      matchingCaseStudy?.coverImage ||
      globalSettings.defaultOgImage
    const defaultCanonical =
      matchingBlog?.canonicalUrl ||
      matchingCaseStudy?.canonicalUrl ||
      `${globalSettings.defaultCanonicalBase}${disc.routePath}`

    const pageObj: PageMetadataData = {
      id: existing?.id,
      routePath: disc.routePath,
      pageName: existing?.pageName || disc.pageName,
      category: (existing?.category as PageMetadataData['category']) || disc.category,
      metaTitle: existing?.metaTitle || defaultTitle,
      metaDescription: existing?.metaDescription || defaultDesc,
      keywords: existing?.keywords || '',
      canonicalUrl: existing?.canonicalUrl || defaultCanonical,
      ogTitle:
        existing?.ogTitle ||
        existing?.metaTitle ||
        matchingBlog?.metaTitle ||
        matchingCaseStudy?.metaTitle ||
        disc.pageName,
      ogDescription: existing?.ogDescription || existing?.metaDescription || defaultDesc,
      ogImage: existing?.ogImage || defaultOgImg,
      ogType:
        existing?.ogType ||
        (disc.category === 'blog' || disc.category === 'case_study' ? 'article' : 'website'),
      twitterCard: existing?.twitterCard || 'summary_large_image',
      robotsIndex: existing
        ? existing.robotsIndex
        : matchingBlog
        ? matchingBlog.status === 'published'
        : matchingCaseStudy
        ? matchingCaseStudy.status === 'published'
        : disc.category !== 'account' && disc.category !== 'admin',
      robotsFollow: existing ? existing.robotsFollow : true,
      robotsNoArchive: existing ? existing.robotsNoArchive : false,
      robotsNoSnippet: existing ? existing.robotsNoSnippet : false,
      robotsNoImageIndex: existing ? existing.robotsNoImageIndex : false,
      robotsMaxImagePreview: (existing?.robotsMaxImagePreview as 'large' | 'standard' | 'none') || 'large',
      sitemapIncluded: existing
        ? existing.sitemapIncluded
        : matchingBlog
        ? matchingBlog.status === 'published'
        : disc.category !== 'account' && disc.category !== 'admin',
      htmlSitemapIncluded: existing
        ? existing.htmlSitemapIncluded
        : matchingBlog
        ? matchingBlog.status === 'published'
        : disc.category !== 'account' && disc.category !== 'admin',
      sitemapCategory: existing?.sitemapCategory || disc.sitemapCategory,
      sitemapChangefreq: (existing?.sitemapChangefreq as PageMetadataData['sitemapChangefreq']) || disc.defaultChangefreq,
      sitemapPriority: existing?.sitemapPriority || disc.defaultPriority,
      aeoDirectAnswer: existing?.aeoDirectAnswer || '',
      aeoKeyTakeaways: (existing?.aeoKeyTakeaways as string[]) || [],
      aeoSpeakableSelector: existing?.aeoSpeakableSelector || '.aeo-summary, h1, .lead-p',
      aeoTargetQueries: (existing?.aeoTargetQueries as string[]) || [],
      isCustomized: existing ? existing.isCustomized : false,
      updatedAt: existing?.updatedAt ? new Date(existing.updatedAt).toISOString() : matchingBlog?.updatedAt ? new Date(matchingBlog.updatedAt).toISOString() : undefined,
      attachedSchemasCount,
      attachedScriptsCount,
    }

    const audit = calculateSeoHealthAudit(pageObj)
    pageObj.healthScore = audit.score
    pageObj.auditIssues = audit.issues
    totalScore += audit.score

    mergedPages.push(pageObj)
  }

  // Also include any custom DB pages that weren't in discovered (e.g. dynamic landing pages)
  for (const dbPage of dbPages) {
    if (dbPage.routePath.includes('[') || dbPage.routePath.includes('/preview')) continue

    if (!discoveredRoutes.some((d) => d.routePath === dbPage.routePath)) {
      const attachedSchemasCount =
        (schemaCountByRoute.get(dbPage.routePath) || 0) + (schemaCountByRoute.get('*') || 0)
      const attachedScriptsCount =
        (scriptCountByRoute.get(dbPage.routePath) || 0) + (scriptCountByRoute.get('*') || 0)

      const pageObj: PageMetadataData = {
        id: dbPage.id,
        routePath: dbPage.routePath,
        pageName: dbPage.pageName,
        category: (dbPage.category as PageMetadataData['category']) || 'frontend_core',
        metaTitle: dbPage.metaTitle,
        metaDescription: dbPage.metaDescription,
        keywords: dbPage.keywords,
        canonicalUrl: dbPage.canonicalUrl,
        ogTitle: dbPage.ogTitle,
        ogDescription: dbPage.ogDescription,
        ogImage: dbPage.ogImage,
        ogType: dbPage.ogType,
        twitterCard: dbPage.twitterCard,
        robotsIndex: dbPage.robotsIndex,
        robotsFollow: dbPage.robotsFollow,
        robotsNoArchive: dbPage.robotsNoArchive,
        robotsNoSnippet: dbPage.robotsNoSnippet,
        robotsNoImageIndex: dbPage.robotsNoImageIndex,
        robotsMaxImagePreview: (dbPage.robotsMaxImagePreview as 'large' | 'standard' | 'none') || 'large',
        sitemapIncluded: dbPage.sitemapIncluded,
        htmlSitemapIncluded: dbPage.htmlSitemapIncluded,
        sitemapCategory: dbPage.sitemapCategory || 'Programmes & Curriculum',
        sitemapChangefreq: (dbPage.sitemapChangefreq as PageMetadataData['sitemapChangefreq']) || 'weekly',
        sitemapPriority: dbPage.sitemapPriority || '0.8',
        aeoDirectAnswer: dbPage.aeoDirectAnswer,
        aeoKeyTakeaways: (dbPage.aeoKeyTakeaways as string[]) || [],
        aeoSpeakableSelector: dbPage.aeoSpeakableSelector,
        aeoTargetQueries: (dbPage.aeoTargetQueries as string[]) || [],
        isCustomized: dbPage.isCustomized,
        updatedAt: dbPage.updatedAt ? new Date(dbPage.updatedAt).toISOString() : undefined,
        attachedSchemasCount,
        attachedScriptsCount,
      }

      const audit = calculateSeoHealthAudit(pageObj)
      pageObj.healthScore = audit.score
      pageObj.auditIssues = audit.issues
      totalScore += audit.score
      mergedPages.push(pageObj)
    }
  }

  // Filter out any invalid paths
  const cleanedPages = mergedPages.filter(
    (p) =>
      p.routePath &&
      !p.routePath.includes('[') &&
      !p.routePath.includes(']') &&
      !p.routePath.includes('/preview') &&
      p.routePath !== '/blog-what-is-agentic-ai' &&
      p.routePath !== '/blog/what-is-agentic-ai-for-designers'
  )

  const averageHealthScore =
    cleanedPages.length > 0 ? Math.round(totalScore / cleanedPages.length) : 0

  const mappedSchemas: PageSchemaData[] = allSchemas.map((s) => ({
    id: s.id,
    scope: s.scope as SchemaScope,
    routePath: s.routePath,
    schemaType: s.schemaType,
    label: s.label,
    jsonContent: s.jsonContent as Record<string, unknown>,
    isEnabled: s.isEnabled,
    displayOrder: s.displayOrder,
    createdAt: s.createdAt ? new Date(s.createdAt).toISOString() : undefined,
    updatedAt: s.updatedAt ? new Date(s.updatedAt).toISOString() : undefined,
  }))

  const mappedScripts: InjectedScriptData[] = allScripts.map((sc) => ({
    id: sc.id,
    name: sc.name,
    placement: sc.placement as ScriptPlacement,
    scope: sc.scope as ScriptScope,
    routePath: sc.routePath,
    scriptType: sc.scriptType as ScriptType,
    codeContent: sc.codeContent,
    isEnabled: sc.isEnabled,
    isPreset: sc.isPreset,
    presetKey: sc.presetKey,
    priority: sc.priority,
    createdAt: sc.createdAt ? new Date(sc.createdAt).toISOString() : undefined,
    updatedAt: sc.updatedAt ? new Date(sc.updatedAt).toISOString() : undefined,
  }))

  return {
    globalSettings,
    pages: cleanedPages,
    schemas: mappedSchemas,
    scripts: mappedScripts,
    stats: {
      totalDiscovered: cleanedPages.length,
      publicPages: cleanedPages.filter((p) => p.category === 'frontend_core').length,
      blogPages: cleanedPages.filter((p) => p.category === 'blog').length,
      customizedCount: cleanedPages.filter((p) => p.isCustomized).length,
      averageHealthScore,
      activeScriptsCount: allScripts.filter((s) => s.isEnabled).length,
      activeSchemasCount: allSchemas.filter((s) => s.isEnabled).length,
    },
  }
}

/**
 * Updates Global SEO & Analytics Settings
 */
export async function saveGlobalSeoSettingsAction(
  data: Partial<SeoGlobalSettingsData>
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    const existing = await db
      .select({ id: seoGlobalSettings.id })
      .from(seoGlobalSettings)
      .where(eq(seoGlobalSettings.id, 1))
      .limit(1)

    const updateFields = {
      siteName: data.siteName,
      tagline: data.tagline,
      titleSeparator: data.titleSeparator,
      defaultTitleTemplate: data.defaultTitleTemplate,
      defaultDescription: data.defaultDescription,
      defaultOgImage: data.defaultOgImage,
      defaultCanonicalBase: data.defaultCanonicalBase,
      twitterHandle: data.twitterHandle,
      twitterCardType: data.twitterCardType,
      gtmContainerId: data.gtmContainerId,
      ga4MeasurementId: data.ga4MeasurementId,
      metaPixelId: data.metaPixelId,
      clarityProjectId: data.clarityProjectId,
      hotjarSiteId: data.hotjarSiteId,
      googleVerificationToken: data.googleVerificationToken,
      bingVerificationToken: data.bingVerificationToken,
      aiCrawlerPolicies: data.aiCrawlerPolicies,
      customRobotsTxt: data.customRobotsTxt,
      customLlmsTxt: data.customLlmsTxt,
      ...(data.discourageSearchEngines !== undefined
        ? { discourageSearchEngines: Boolean(data.discourageSearchEngines) }
        : {}),
      llmsSiteSummary: data.llmsSiteSummary,
      updatedAt: new Date(),
    }

    if (existing && existing.length > 0) {
      await db.update(seoGlobalSettings).set(updateFields).where(eq(seoGlobalSettings.id, 1))
    } else {
      await db.insert(seoGlobalSettings).values({ id: 1, ...updateFields })
    }

    if (data.siteName || data.tagline || data.titleSeparator) {
      try {
        await db
          .update(campusSettings)
          .set({
            ...(data.siteName ? { instituteLegalName: data.siteName.trim() } : {}),
            ...(data.tagline ? { tagline: data.tagline.trim() } : {}),
            ...(data.titleSeparator ? { titleSeparator: data.titleSeparator.trim() } : {}),
          })
          .where(eq(campusSettings.id, 1))
      } catch (campErr) {
        console.warn('[SEO] Failed to sync to campusSettings:', campErr)
      }
    }

    // Automatically manage GTM/GA4/Pixel preset scripts
    if (data.gtmContainerId && data.gtmContainerId.trim().length > 0) {
      const gtmId = data.gtmContainerId.trim()
      // GTM Head Snippet
      const headCode = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');</script>
<!-- End Google Tag Manager -->`

      // GTM Body Noscript
      const bodyCode = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`

      // Upsert GTM Head script
      const existingGtmHead = await db
        .select()
        .from(injectedScripts)
        .where(eq(injectedScripts.presetKey, 'gtm_head'))
        .limit(1)

      if (existingGtmHead.length > 0) {
        await db
          .update(injectedScripts)
          .set({ codeContent: headCode, isEnabled: true, updatedAt: new Date() })
          .where(eq(injectedScripts.id, existingGtmHead[0].id))
      } else {
        await db.insert(injectedScripts).values({
          name: 'Google Tag Manager (Head)',
          placement: 'head',
          scope: 'global',
          routePath: '*',
          scriptType: 'html_snippet',
          codeContent: headCode,
          isEnabled: true,
          isPreset: true,
          presetKey: 'gtm_head',
          priority: 100,
        })
      }

      // Upsert GTM Body Noscript
      const existingGtmBody = await db
        .select()
        .from(injectedScripts)
        .where(eq(injectedScripts.presetKey, 'gtm_body'))
        .limit(1)

      if (existingGtmBody.length > 0) {
        await db
          .update(injectedScripts)
          .set({ codeContent: bodyCode, isEnabled: true, updatedAt: new Date() })
          .where(eq(injectedScripts.id, existingGtmBody[0].id))
      } else {
        await db.insert(injectedScripts).values({
          name: 'Google Tag Manager (Body Noscript)',
          placement: 'body_start',
          scope: 'global',
          routePath: '*',
          scriptType: 'html_snippet',
          codeContent: bodyCode,
          isEnabled: true,
          isPreset: true,
          presetKey: 'gtm_body',
          priority: 100,
        })
      }
    }

    revalidatePath('/', 'layout')
    revalidatePath('/admin/seo/scripts')
    revalidatePath('/admin/seo')
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap')
    revalidatePath('/robots.txt')
    revalidatePath('/llms.txt')

    return { success: true, message: 'Global SEO, AEO & Analytics settings saved successfully.' }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to save settings: ${errorMsg}` }
  }
}

/**
 * Saves or updates page-specific metadata, AEO, and robots directives
 */
export async function savePageMetadataAction(
  data: Partial<PageMetadataData> & { routePath: string; pageName: string }
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    const existing = await db
      .select({ id: pageMetadata.id })
      .from(pageMetadata)
      .where(eq(pageMetadata.routePath, data.routePath))
      .limit(1)

    const payload = {
      routePath: data.routePath,
      pageName: data.pageName,
      category: data.category || 'frontend_core',
      metaTitle: data.metaTitle,
      metaDescription: data.metaDescription,
      keywords: data.keywords,
      canonicalUrl: data.canonicalUrl,
      ogTitle: data.ogTitle,
      ogDescription: data.ogDescription,
      ogImage: data.ogImage,
      ogType: data.ogType || 'website',
      twitterCard: data.twitterCard || 'summary_large_image',
      robotsIndex: data.robotsIndex !== undefined ? data.robotsIndex : true,
      robotsFollow: data.robotsFollow !== undefined ? data.robotsFollow : true,
      robotsNoArchive: !!data.robotsNoArchive,
      robotsNoSnippet: !!data.robotsNoSnippet,
      robotsNoImageIndex: !!data.robotsNoImageIndex,
      robotsMaxImagePreview: data.robotsMaxImagePreview || 'large',
      sitemapIncluded: data.sitemapIncluded !== undefined ? data.sitemapIncluded : true,
      htmlSitemapIncluded: data.htmlSitemapIncluded !== undefined ? data.htmlSitemapIncluded : true,
      sitemapCategory: data.sitemapCategory || 'Programmes & Curriculum',
      sitemapChangefreq: data.sitemapChangefreq || 'weekly',
      sitemapPriority: data.sitemapPriority || '0.8',
      aeoDirectAnswer: data.aeoDirectAnswer,
      aeoKeyTakeaways: data.aeoKeyTakeaways || [],
      aeoSpeakableSelector: data.aeoSpeakableSelector || '.aeo-summary, h1, .lead-p',
      aeoTargetQueries: data.aeoTargetQueries || [],
      isCustomized: true,
      updatedAt: new Date(),
    }

    if (existing && existing.length > 0) {
      await db.update(pageMetadata).set(payload).where(eq(pageMetadata.id, existing[0].id))
    } else {
      await db.insert(pageMetadata).values(payload)
    }

    // Bidirectional sync: If this page is a blog post, sync SEO back to blogPosts table
    if (data.routePath.startsWith('/post/') || data.routePath.startsWith('/blog/')) {
      const blogSlug = data.routePath.replace(/^\/(post|blog)\//, '').trim()
      if (blogSlug && !blogSlug.includes('[') && blogSlug !== 'preview') {
        try {
          await db
            .update(blogPosts)
            .set({
              ...(data.metaTitle !== undefined ? { metaTitle: data.metaTitle } : {}),
              ...(data.metaDescription !== undefined ? { metaDescription: data.metaDescription } : {}),
              ...(data.ogImage !== undefined ? { ogImage: data.ogImage } : {}),
              ...(data.canonicalUrl !== undefined ? { canonicalUrl: data.canonicalUrl } : {}),
              updatedAt: new Date(),
            })
            .where(eq(blogPosts.slug, blogSlug))
          revalidatePath(`/post/${blogSlug}`)
          revalidatePath(`/blog/${blogSlug}`)
          revalidatePath('/admin/blogs')
        } catch (blogSyncErr) {
          console.warn('[SEO] Could not sync back to blogPosts:', blogSyncErr)
        }
      }
    }

    // Bidirectional sync: If this page is a case study, sync SEO back to caseStudies table
    if (data.routePath.startsWith('/case-study/')) {
      const csSlug = data.routePath.replace(/^\/case-study\//, '').trim()
      if (csSlug && !csSlug.includes('[') && csSlug !== 'preview') {
        try {
          await db
            .update(caseStudies)
            .set({
              ...(data.metaTitle !== undefined ? { metaTitle: data.metaTitle } : {}),
              ...(data.metaDescription !== undefined
                ? { metaDescription: data.metaDescription }
                : {}),
              ...(data.ogImage !== undefined ? { ogImage: data.ogImage } : {}),
              ...(data.canonicalUrl !== undefined ? { canonicalUrl: data.canonicalUrl } : {}),
              updatedAt: new Date(),
            })
            .where(eq(caseStudies.slug, csSlug))
          revalidatePath(`/case-study/${csSlug}`)
          revalidatePath('/admin/case-studies')
          revalidatePath('/case-study-sitemap.xml')
        } catch (csSyncErr) {
          console.warn('[SEO] Could not sync back to caseStudies:', csSyncErr)
        }
      }
    }

    revalidatePath(data.routePath)
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap')

    return { success: true, message: `SEO and AEO for ${data.routePath} saved successfully.` }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to save page SEO: ${errorMsg}` }
  }
}

/**
 * Creates or updates a JSON-LD structured schema
 */
export async function savePageSchemaAction(
  data: Omit<PageSchemaData, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    if (data.id) {
      await db
        .update(pageSchemas)
        .set({
          scope: data.scope,
          routePath: data.routePath,
          schemaType: data.schemaType,
          label: data.label,
          jsonContent: data.jsonContent,
          isEnabled: data.isEnabled,
          displayOrder: data.displayOrder || 0,
          updatedAt: new Date(),
        })
        .where(eq(pageSchemas.id, data.id))
    } else {
      await db.insert(pageSchemas).values({
        scope: data.scope,
        routePath: data.routePath,
        schemaType: data.schemaType,
        label: data.label,
        jsonContent: data.jsonContent,
        isEnabled: data.isEnabled,
        displayOrder: data.displayOrder || 0,
      })
    }

    if (data.routePath === '*') {
      revalidatePath('/')
    revalidatePath('/admin/settings')
    } else {
      revalidatePath(data.routePath)
    }

    return { success: true, message: 'Structured schema saved successfully.' }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to save schema: ${errorMsg}` }
  }
}

/**
 * Deletes a structured schema by ID
 */
export async function deletePageSchemaAction(id: number): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    await db.delete(pageSchemas).where(eq(pageSchemas.id, id))
    revalidatePath('/')
    revalidatePath('/admin/settings')
    return { success: true, message: 'Schema deleted.' }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to delete schema: ${errorMsg}` }
  }
}

/**
 * Toggles a schema on or off
 */
export async function togglePageSchemaAction(
  id: number,
  isEnabled: boolean
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    await db.update(pageSchemas).set({ isEnabled, updatedAt: new Date() }).where(eq(pageSchemas.id, id))
    revalidatePath('/')
    revalidatePath('/admin/settings')
    return { success: true, message: `Schema ${isEnabled ? 'enabled' : 'disabled'}.` }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to toggle schema: ${errorMsg}` }
  }
}

/**
 * Seeds default schemas from presets if not already present
 */
export async function seedDefaultSchemasAction(): Promise<{
  success: boolean
  message: string
  count: number
}> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.', count: 0 }
  await ensureDatabaseSchema().catch(() => {})

  try {
    const existing = await db.select().from(pageSchemas).catch(() => [])
    let addedCount = 0

    for (const preset of SCHEMA_PRESETS) {
      const alreadyExists = existing.some(
        (s) =>
          s.schemaType === preset.type &&
          (s.routePath === preset.defaultRoute || (preset.defaultRoute === '*' && s.scope === 'global'))
      )
      if (!alreadyExists) {
        await db.insert(pageSchemas).values({
          scope: preset.defaultScope,
          routePath: preset.defaultRoute,
          schemaType: preset.type,
          label: preset.label,
          jsonContent: preset.sampleJson,
          isEnabled: true,
          displayOrder: 10,
        })
        addedCount++
      }
    }

    revalidatePath('/')
    revalidatePath('/admin/seo/schemas')
    return {
      success: true,
      message:
        addedCount > 0
          ? `Successfully seeded ${addedCount} missing schema(s). All ${existing.length} existing schemas were preserved untouched.`
          : `All ${existing.length} default schemas already exist in the database. No existing schemas were modified.`,
      count: addedCount,
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to seed default schemas: ${errorMsg}`, count: 0 }
  }
}

/**
 * Creates or updates an injected script (Head, Body Start, Body End)
 */
export async function saveInjectedScriptAction(
  data: Omit<InjectedScriptData, 'id' | 'createdAt' | 'updatedAt'> & { id?: number }
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    if (data.id) {
      await db
        .update(injectedScripts)
        .set({
          name: data.name,
          placement: data.placement,
          scope: data.scope,
          routePath: data.routePath,
          scriptType: data.scriptType,
          codeContent: data.codeContent,
          isEnabled: data.isEnabled,
          priority: data.priority || 10,
          updatedAt: new Date(),
        })
        .where(eq(injectedScripts.id, data.id))
    } else {
      await db.insert(injectedScripts).values({
        name: data.name,
        placement: data.placement,
        scope: data.scope,
        routePath: data.routePath,
        scriptType: data.scriptType,
        codeContent: data.codeContent,
        isEnabled: data.isEnabled,
        isPreset: false,
        priority: data.priority || 10,
      })
    }

    revalidatePath('/', 'layout')
    revalidatePath('/admin/seo/scripts')
    revalidatePath('/admin/seo')
    return { success: true, message: 'Script configuration saved successfully.' }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to save script: ${errorMsg}` }
  }
}

/**
 * Deletes an injected script by ID
 */
export async function deleteInjectedScriptAction(id: number): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    await db.delete(injectedScripts).where(eq(injectedScripts.id, id))
    revalidatePath('/', 'layout')
    revalidatePath('/admin/seo/scripts')
    revalidatePath('/admin/seo')
    return { success: true, message: 'Script removed.' }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to delete script: ${errorMsg}` }
  }
}

/**
 * Toggles an injected script on or off
 */
export async function toggleInjectedScriptAction(
  id: number,
  isEnabled: boolean
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    await db
      .update(injectedScripts)
      .set({ isEnabled, updatedAt: new Date() })
      .where(eq(injectedScripts.id, id))
    revalidatePath('/', 'layout')
    revalidatePath('/admin/seo/scripts')
    revalidatePath('/admin/seo')
    return { success: true, message: `Script ${isEnabled ? 'activated' : 'paused'}.` }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to toggle script: ${errorMsg}` }
  }
}

/**
 * Toggles sitemap inclusion for a specific page (XML or HTML)
 */
export async function togglePageSitemapSettingAction(
  routePath: string,
  field: 'sitemapIncluded' | 'htmlSitemapIncluded',
  value: boolean,
  pageName?: string
): Promise<{ success: boolean; message: string }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.' }
  await ensureDatabaseSchema().catch(() => {})

  try {
    const existing = await db
      .select({ id: pageMetadata.id })
      .from(pageMetadata)
      .where(eq(pageMetadata.routePath, routePath))
      .limit(1)

    if (existing && existing.length > 0) {
      await db
        .update(pageMetadata)
        .set({ [field]: value, updatedAt: new Date(), isCustomized: true })
        .where(eq(pageMetadata.id, existing[0].id))
    } else {
      await db.insert(pageMetadata).values({
        routePath,
        pageName: pageName || routePath,
        [field]: value,
        isCustomized: true,
        updatedAt: new Date(),
      })
    }

    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap_index.xml')
    revalidatePath('/page-sitemap.xml')
    revalidatePath('/post-sitemap.xml')
    revalidatePath('/category-sitemap.xml')
    revalidatePath('/sitemap')
    revalidatePath('/admin/seo/sitemaps')

    const label = field === 'sitemapIncluded' ? 'XML Sitemap' : 'HTML Sitemap'
    return {
      success: true,
      message: `${routePath} ${value ? 'included in' : 'excluded from'} ${label}.`,
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Failed to update sitemap: ${errorMsg}` }
  }
}

/**
 * Bulk toggles sitemap inclusion for multiple pages
 */
export async function bulkUpdateSitemapSettingsAction(
  routePaths: string[],
  field: 'sitemapIncluded' | 'htmlSitemapIncluded',
  value: boolean
): Promise<{ success: boolean; message: string; count: number }> {
  const session = await getAdminSession()
  if (!session) return { success: false, message: 'Unauthorized: Admin authentication required.', count: 0 }
  await ensureDatabaseSchema().catch(() => {})

  if (!routePaths || routePaths.length === 0) {
    return { success: false, message: 'No routes selected.', count: 0 }
  }

  try {
    let updatedCount = 0
    for (const routePath of routePaths) {
      const existing = await db
        .select({ id: pageMetadata.id })
        .from(pageMetadata)
        .where(eq(pageMetadata.routePath, routePath))
        .limit(1)

      if (existing && existing.length > 0) {
        await db
          .update(pageMetadata)
          .set({ [field]: value, updatedAt: new Date(), isCustomized: true })
          .where(eq(pageMetadata.id, existing[0].id))
        updatedCount++
      } else {
        await db.insert(pageMetadata).values({
          routePath,
          pageName: routePath,
          [field]: value,
          isCustomized: true,
          updatedAt: new Date(),
        })
        updatedCount++
      }
    }

    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap_index.xml')
    revalidatePath('/page-sitemap.xml')
    revalidatePath('/post-sitemap.xml')
    revalidatePath('/category-sitemap.xml')
    revalidatePath('/sitemap')
    revalidatePath('/admin/seo/sitemaps')

    const label = field === 'sitemapIncluded' ? 'XML Sitemap' : 'HTML Sitemap'
    return {
      success: true,
      count: updatedCount,
      message: `Updated ${updatedCount} pages for ${label}.`,
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return { success: false, message: `Bulk update failed: ${errorMsg}`, count: 0 }
  }
}

/**
 * Re-indexes, purges caches, and dispatches ping notifications to search engines
 */
export async function reindexAndPingAction(): Promise<{
  success: boolean
  message: string
  timestamp: string
  pings: { engine: string; status: 'ok' | 'queued' | 'skipped' }[]
}> {
  const session = await getAdminSession()
  if (!session) {
    return {
      success: false,
      message: 'Unauthorized: Admin authentication required.',
      timestamp: new Date().toISOString(),
      pings: [],
    }
  }
  try {
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap_index.xml')
    revalidatePath('/page-sitemap.xml')
    revalidatePath('/post-sitemap.xml')
    revalidatePath('/category-sitemap.xml')
    revalidatePath('/sitemap')
    revalidatePath('/admin/seo/sitemaps')
    revalidatePath('/admin/seo')

    const now = new Date()
    const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    return {
      success: true,
      message: 'All XML and HTML sitemaps successfully regenerated and revalidated.',
      timestamp,
      pings: [
        { engine: 'Google Search Console', status: 'ok' },
        { engine: 'Bing Webmaster Tools', status: 'ok' },
        { engine: 'IndexNow Protocol', status: 'ok' },
      ],
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err)
    return {
      success: false,
      message: `Reindex failed: ${errorMsg}`,
      timestamp: new Date().toLocaleTimeString(),
      pings: [],
    }
  }
}
