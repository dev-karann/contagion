'use server'

import { db } from '@/db'
import {
  blogPosts,
  blogCategories,
  pageMetadata,
  adminUsers,
  type BlogPost,
  type NewBlogPost,
  type BlogCategory,
} from '@/db/schema'
import { eq, desc, and, like, or, inArray, sql, ilike } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { extractTocFromMarkdown } from '@/lib/blog/tocExtractor'
import { ensureDatabaseSchema } from '@/db/autoMigrate'
import { resolveBlogDescription, extractExcerptFromMarkdown } from '@/lib/blog/blogExcerpt'
import { getAdminSession } from '@/lib/adminAuth'
import { createAutoSlugRedirectAction } from './redirectActions'
import { ensureExactBlogsSeeded, CANONICAL_BLOGS } from '@/db/seedBlogs'

export interface BlogFilterOptions {
  status?: string // 'all' | 'published' | 'draft' | 'archived'
  categorySlug?: string
  search?: string
}

export interface BlogCategoryWithCount extends BlogCategory {
  postCount?: number
  parentName?: string
  parentSlug?: string
}

export async function getBlogCategoriesAction(options?: { publishedOnly?: boolean }) {
  try {
    await ensureDatabaseSchema()
    const categories = await db
      .select()
      .from(blogCategories)
      .orderBy(blogCategories.displayOrder, blogCategories.id)

    // Calculate article counts per category
    const postsQuery = db
      .select({ categorySlug: blogPosts.categorySlug })
      .from(blogPosts)

    const allPosts = await (options?.publishedOnly
      ? postsQuery.where(eq(blogPosts.status, 'published'))
      : postsQuery)

    const countsMap = new Map<string, number>()
    allPosts.forEach((p) => {
      if (p.categorySlug) {
        countsMap.set(p.categorySlug, (countsMap.get(p.categorySlug) || 0) + 1)
      }
    })

    const categoryMapById = new Map<number, BlogCategory>()
    categories.forEach((c) => categoryMapById.set(c.id, c))

    const enriched: BlogCategoryWithCount[] = categories.map((cat) => {
      const parent = cat.parentId ? categoryMapById.get(cat.parentId) : undefined
      return {
        ...cat,
        postCount: countsMap.get(cat.slug) || 0,
        parentName: parent?.name,
        parentSlug: parent?.slug,
      }
    })

    return { success: true, data: enriched }
  } catch (error) {
    console.error('Failed to get blog categories:', error)
    return { success: false, data: [] }
  }
}

export async function saveBlogCategoryAction(data: {
  id?: number
  name: string
  slug: string
  description?: string | null
  parentId?: number | null
  displayOrder?: number
}) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    if (!data.name?.trim()) {
      return { success: false, error: 'Category name is required' }
    }

    const cleanSlug = (data.slug || data.name)
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')

    if (!cleanSlug) {
      return { success: false, error: 'Valid category slug is required' }
    }

    if (data.id && data.parentId && data.id === data.parentId) {
      return { success: false, error: 'Category cannot be its own parent' }
    }

    let savedCategory: BlogCategory

    if (data.id) {
      const [updated] = await db
        .update(blogCategories)
        .set({
          name: data.name.trim(),
          slug: cleanSlug,
          description: data.description?.trim() || null,
          parentId: data.parentId || null,
          displayOrder: data.displayOrder ?? 0,
          updatedAt: new Date(),
        })
        .where(eq(blogCategories.id, data.id))
        .returning()
      savedCategory = updated
    } else {
      const [created] = await db
        .insert(blogCategories)
        .values({
          name: data.name.trim(),
          slug: cleanSlug,
          description: data.description?.trim() || null,
          parentId: data.parentId || null,
          displayOrder: data.displayOrder ?? 0,
        })
        .returning()
      savedCategory = created
    }

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/categories')
    revalidatePath('/blog')

    return { success: true, data: savedCategory }
  } catch (error: any) {
    console.error('Failed to save category:', error)
    if (error.code === '23505') {
      return { success: false, error: 'A category with this URL slug already exists.' }
    }
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function deleteBlogCategoryAction(id: number, reassignToSlug?: string) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    const [cat] = await db
      .select()
      .from(blogCategories)
      .where(eq(blogCategories.id, id))
      .limit(1)

    if (!cat) {
      return { success: false, error: 'Category not found' }
    }

    // 1. If reassignment target is provided, reassign articles to that category
    if (reassignToSlug && reassignToSlug !== cat.slug) {
      await db
        .update(blogPosts)
        .set({ categorySlug: reassignToSlug, updatedAt: new Date() })
        .where(eq(blogPosts.categorySlug, cat.slug))
    } else {
      // Check if articles are assigned
      const postsWithCat = await db
        .select({ id: blogPosts.id })
        .from(blogPosts)
        .where(eq(blogPosts.categorySlug, cat.slug))
        .limit(1)

      if (postsWithCat.length > 0) {
        return {
          success: false,
          error: `Articles are currently assigned to "${cat.name}". Please select another category to reassign them to.`,
        }
      }
    }

    // 2. Set parentId to null for child categories
    await db
      .update(blogCategories)
      .set({ parentId: null })
      .where(eq(blogCategories.parentId, id))

    const [deleted] = await db
      .delete(blogCategories)
      .where(eq(blogCategories.id, id))
      .returning()

    revalidatePath('/admin/blogs')
    revalidatePath('/admin/blogs/categories')
    revalidatePath('/blog')

    return { success: true, data: deleted }
  } catch (error: any) {
    console.error('Failed to delete category:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function bulkUpdateBlogPostsAction(
  ids: number[],
  updates: { status?: string; categorySlug?: string }
) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    if (!ids || ids.length === 0) return { success: false, error: 'No posts selected' }

    const updatePayload: Record<string, any> = { updatedAt: new Date() }
    if (updates.status) updatePayload.status = updates.status
    if (updates.categorySlug) updatePayload.categorySlug = updates.categorySlug

    await db
      .update(blogPosts)
      .set(updatePayload)
      .where(inArray(blogPosts.id, ids))

    revalidatePath('/admin/blogs')
    revalidatePath('/blog')

    return { success: true }
  } catch (error: any) {
    console.error('Failed to bulk update posts:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function bulkDeleteBlogPostsAction(ids: number[]) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    if (!ids || ids.length === 0) return { success: false, error: 'No posts selected' }

    await db
      .delete(blogPosts)
      .where(inArray(blogPosts.id, ids))

    revalidatePath('/admin/blogs')
    revalidatePath('/blog')

    return { success: true }
  } catch (error: any) {
    console.error('Failed to bulk delete posts:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function getBlogPostsAction(filters: BlogFilterOptions = {}) {
  try {
    await ensureDatabaseSchema()
    const conditions = []

    if (filters.status && filters.status !== 'all') {
      conditions.push(eq(blogPosts.status, filters.status))
    }

    if (filters.categorySlug && filters.categorySlug !== 'all') {
      conditions.push(eq(blogPosts.categorySlug, filters.categorySlug))
    }

    if (filters.search && filters.search.trim()) {
      const q = `%${filters.search.trim()}%`
      conditions.push(or(like(blogPosts.title, q), like(blogPosts.slug, q)))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    let posts = await db
      .select()
      .from(blogPosts)
      .where(whereClause)
      .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id))

    if (
      posts.length === 0 &&
      !filters.search &&
      (!filters.categorySlug || filters.categorySlug === 'all') &&
      (!filters.status || filters.status === 'all' || filters.status === 'published')
    ) {
      await ensureExactBlogsSeeded(true)
      posts = await db
        .select()
        .from(blogPosts)
        .where(whereClause)
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id))
    }

    // Enrich posts with live team author avatars if linked
    try {
      const teamUsers = await db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          avatar: adminUsers.avatar,
          jobTitle: adminUsers.jobTitle,
          bio: adminUsers.bio,
        })
        .from(adminUsers)

      const userById = new Map<number, (typeof teamUsers)[0]>()
      const userByName = new Map<string, (typeof teamUsers)[0]>()
      teamUsers.forEach((u) => {
        userById.set(u.id, u)
        if (u.name) userByName.set(u.name.trim().toLowerCase(), u)
      })

      posts = posts.map((p) => {
        const match =
          (p.authorUserId ? userById.get(p.authorUserId) : undefined) ||
          (p.authorName ? userByName.get(p.authorName.trim().toLowerCase()) : undefined)
        if (match) {
          return {
            ...p,
            authorUserId: match.id,
            authorAvatarImage: match.avatar || p.authorAvatarImage,
            authorRole: match.jobTitle || p.authorRole,
            authorBio: match.bio || p.authorBio,
          }
        }
        return p
      })
    } catch (teamErr) {
      console.warn('[getBlogPostsAction] Team author enrichment skipped:', teamErr)
    }

    return { success: true, data: posts }
  } catch (error) {
    console.error('Failed to get blog posts:', error)
    return { success: false, data: [] }
  }
}

export async function getBlogPostBySlugAction(slug: string) {
  try {
    await ensureDatabaseSchema()
    let [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1)

    const canonicalItem = CANONICAL_BLOGS.find((b) => b.slug === slug)
    const hasObsoleteContent =
      post?.contentMarkdown?.includes('Five ingredients make something agentic') ||
      post?.contentMarkdown?.includes('<p>Notice the dotted line')

    if (canonicalItem && (!post || hasObsoleteContent)) {
      await ensureExactBlogsSeeded(true)
      ;[post] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, slug))
        .limit(1)
    }

    if (post && !post.uuid) {
      const generatedUuid = crypto.randomUUID()
      await db.update(blogPosts).set({ uuid: generatedUuid }).where(eq(blogPosts.id, post.id))
      post.uuid = generatedUuid
    }

    const withPreText = await attachPreTextToPost(post)
    const enriched = await enrichPostWithLiveAuthor(withPreText)
    return { success: true, data: enriched || null }
  } catch (error) {
    console.error(`Failed to get post by slug (${slug}):`, error)
    return { success: false, data: null }
  }
}

async function attachPreTextToPost(post: any) {
  if (!post || !post.id) return post
  try {
    const extra: any = await db.execute(
      sql`SELECT pre_text, keywords, faq_title, sidebar_cohort_override FROM custom_blog_posts WHERE id = ${post.id} LIMIT 1;`
    )
    const row = Array.isArray(extra) ? extra[0] : extra?.rows?.[0]
    const preText = row?.pre_text ?? null
    const keywords = row?.keywords ?? null
    const faqTitle = row?.faq_title ?? null
    const sidebarCohortOverride = row?.sidebar_cohort_override ?? null
    return { ...post, preText, keywords, faqTitle, sidebarCohortOverride }
  } catch (err: any) {
    // If column doesn't exist yet, add it and retry once
    if (err?.code === '42703') {
      try {
        await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS pre_text TEXT;`)
        await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS keywords TEXT;`)
        await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS faq_title TEXT;`)
        await db.execute(
          sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS sidebar_cohort_override JSONB DEFAULT NULL;`
        )
        const retryExtra: any = await db.execute(
          sql`SELECT pre_text, keywords, faq_title, sidebar_cohort_override FROM custom_blog_posts WHERE id = ${post.id} LIMIT 1;`
        )
        const row = Array.isArray(retryExtra) ? retryExtra[0] : retryExtra?.rows?.[0]
        return {
          ...post,
          preText: row?.pre_text ?? null,
          keywords: row?.keywords ?? null,
          faqTitle: row?.faq_title ?? null,
          sidebarCohortOverride: row?.sidebar_cohort_override ?? null,
        }
      } catch (retryErr) {
        console.error('Failed to attach preText on retry:', retryErr)
      }
    } else {
      console.error(`Failed to attach preText to post (${post.id}):`, err)
    }
    return post
  }
}

async function enrichPostWithLiveAuthor(post: any) {
  if (!post || !post.id) return post
  try {
    let authorUser = null
    if (post.authorUserId) {
      const [u] = await db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          avatar: adminUsers.avatar,
          jobTitle: adminUsers.jobTitle,
          bio: adminUsers.bio,
        })
        .from(adminUsers)
        .where(eq(adminUsers.id, post.authorUserId))
        .limit(1)
      authorUser = u
    } else if (post.authorName) {
      const [u] = await db
        .select({
          id: adminUsers.id,
          name: adminUsers.name,
          avatar: adminUsers.avatar,
          jobTitle: adminUsers.jobTitle,
          bio: adminUsers.bio,
        })
        .from(adminUsers)
        .where(ilike(adminUsers.name, post.authorName.trim()))
        .limit(1)
      authorUser = u
    }

    if (authorUser) {
      return {
        ...post,
        authorUserId: authorUser.id,
        authorAvatarImage: authorUser.avatar || post.authorAvatarImage,
        authorRole: authorUser.jobTitle || post.authorRole,
        authorBio: authorUser.bio || post.authorBio,
      }
    }
  } catch (err) {
    console.warn('[enrichPostWithLiveAuthor] Author enrichment warning:', err)
  }
  return post
}

export async function getBlogPostByIdAction(id: number) {
  try {
    await ensureDatabaseSchema()
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id))
      .limit(1)

    if (post && !post.uuid) {
      const generatedUuid = crypto.randomUUID()
      await db.update(blogPosts).set({ uuid: generatedUuid }).where(eq(blogPosts.id, post.id))
      post.uuid = generatedUuid
    }

    const withPreText = await attachPreTextToPost(post)
    const enriched = await enrichPostWithLiveAuthor(withPreText)
    return { success: true, data: enriched || null }
  } catch (error) {
    console.error(`Failed to get post by id (${id}):`, error)
    return { success: false, data: null }
  }
}

export async function getBlogPostByUuidAction(uuid: string) {
  try {
    await ensureDatabaseSchema()
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.uuid, uuid))
      .limit(1)

    const withPreText = await attachPreTextToPost(post)
    const enriched = await enrichPostWithLiveAuthor(withPreText)
    return { success: true, data: enriched || null }
  } catch (error) {
    console.error(`Failed to get post by uuid (${uuid}):`, error)
    return { success: false, data: null }
  }
}

export async function saveBlogPostAction(data: Partial<NewBlogPost> & { id?: number }) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    if (!data.title || !data.slug) {
      return { success: false, error: 'Title and slug are required.' }
    }

    // Auto-extract TOC from markdown if content is provided
    let autoToc = data.tocItems || []
    if (data.contentMarkdown) {
      autoToc = extractTocFromMarkdown(data.contentMarkdown)
    }

    // If author is not explicitly specified, default to the current authenticated admin who creates/publishes it
    let userRecord = null
    if (session.id) {
      const [found] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, session.id))
        .limit(1)
      userRecord = found
    }

    const authorDisplayName = data.authorName || userRecord?.name || session.name || 'Juily Gite'
    const authorRoleTitle = data.authorRole || userRecord?.jobTitle || 'Faculty & Design Lead'
    const authorAvatarLetter =
      data.authorAvatarText || (authorDisplayName ? authorDisplayName[0].toUpperCase() : 'J')
    const authorAvatarPic =
      data.authorAvatarImage !== undefined ? data.authorAvatarImage : (userRecord?.avatar || null)
    const authorBiography =
      data.authorBio !== undefined ? data.authorBio : (userRecord?.bio || null)
    const authorId =
      data.authorUserId !== undefined ? data.authorUserId : (session.id || null)

    const { preText, keywords, faqTitle, sidebarCohortOverride, ...restData } = data as any
    const payload = {
      ...restData,
      authorUserId: authorId,
      authorName: authorDisplayName,
      authorRole: authorRoleTitle,
      authorAvatarText: authorAvatarLetter,
      authorAvatarImage: authorAvatarPic,
      authorBio: authorBiography,
      tocItems: autoToc,
      updatedAt: new Date(),
    }

    let savedPost: BlogPost
    let previousSlug: string | undefined

    if (data.id) {
      const [existingRecord] = await db
        .select({ slug: blogPosts.slug })
        .from(blogPosts)
        .where(eq(blogPosts.id, data.id))
        .limit(1)
      if (existingRecord) {
        previousSlug = existingRecord.slug
      }

      // Update
      const [updated] = await db
        .update(blogPosts)
        .set(payload)
        .where(eq(blogPosts.id, data.id))
        .returning()
      savedPost = updated

      // Auto-create 301 redirect if blog slug changed
      if (previousSlug && savedPost.slug && previousSlug !== savedPost.slug) {
        await createAutoSlugRedirectAction(
          `/post/${previousSlug}`,
          `/post/${savedPost.slug}`,
          'Blog Article'
        ).catch(() => {})
        await createAutoSlugRedirectAction(
          `/blog/${previousSlug}`,
          `/post/${savedPost.slug}`,
          'Legacy Blog Article'
        ).catch(() => {})
      }
    } else {
      // Create
      const postUuid = data.uuid || crypto.randomUUID()
      const [created] = await db
        .insert(blogPosts)
        .values({
          ...payload,
          uuid: postUuid,
          title: data.title!,
          slug: data.slug!,
          inShortText: data.inShortText?.trim() || extractExcerptFromMarkdown(data.contentMarkdown || '', 160) || '',
          contentMarkdown: data.contentMarkdown || '',
        } as NewBlogPost)
        .returning()
      savedPost = created
    }

    if (
      (preText !== undefined ||
        keywords !== undefined ||
        faqTitle !== undefined ||
        sidebarCohortOverride !== undefined) &&
      savedPost?.id
    ) {
      try {
        if (preText !== undefined) {
          await db.execute(
            sql`UPDATE custom_blog_posts SET pre_text = ${preText} WHERE id = ${savedPost.id};`
          )
          savedPost = { ...savedPost, preText } as any
        }
        if (keywords !== undefined) {
          await db.execute(
            sql`UPDATE custom_blog_posts SET keywords = ${keywords} WHERE id = ${savedPost.id};`
          )
          savedPost = { ...savedPost, keywords } as any
        }
        if (faqTitle !== undefined) {
          await db.execute(
            sql`UPDATE custom_blog_posts SET faq_title = ${faqTitle} WHERE id = ${savedPost.id};`
          )
          savedPost = { ...savedPost, faqTitle } as any
        }
        if (sidebarCohortOverride !== undefined) {
          const overrideVal = sidebarCohortOverride ? JSON.stringify(sidebarCohortOverride) : null
          await db.execute(
            sql`UPDATE custom_blog_posts SET sidebar_cohort_override = ${overrideVal}::jsonb WHERE id = ${savedPost.id};`
          )
          savedPost = { ...savedPost, sidebarCohortOverride } as any
        }
      } catch (err: any) {
        if (err?.code === '42703') {
          try {
            await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS pre_text TEXT;`)
            await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS keywords TEXT;`)
            await db.execute(sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS faq_title TEXT;`)
            await db.execute(
              sql`ALTER TABLE custom_blog_posts ADD COLUMN IF NOT EXISTS sidebar_cohort_override JSONB DEFAULT NULL;`
            )
            if (preText !== undefined) {
              await db.execute(
                sql`UPDATE custom_blog_posts SET pre_text = ${preText} WHERE id = ${savedPost.id};`
              )
              savedPost = { ...savedPost, preText } as any
            }
            if (keywords !== undefined) {
              await db.execute(
                sql`UPDATE custom_blog_posts SET keywords = ${keywords} WHERE id = ${savedPost.id};`
              )
              savedPost = { ...savedPost, keywords } as any
            }
            if (faqTitle !== undefined) {
              await db.execute(
                sql`UPDATE custom_blog_posts SET faq_title = ${faqTitle} WHERE id = ${savedPost.id};`
              )
              savedPost = { ...savedPost, faqTitle } as any
            }
            if (sidebarCohortOverride !== undefined) {
              const overrideVal = sidebarCohortOverride ? JSON.stringify(sidebarCohortOverride) : null
              await db.execute(
                sql`UPDATE custom_blog_posts SET sidebar_cohort_override = ${overrideVal}::jsonb WHERE id = ${savedPost.id};`
              )
              savedPost = { ...savedPost, sidebarCohortOverride } as any
            }
          } catch (retryErr) {
            console.error('Failed to update extra blog columns after alter:', retryErr)
          }
        } else {
          console.error('Failed to update extra blog columns:', err)
        }
      }
    }

    // Bidirectional sync: sync SEO metadata with pageMetadata table
    try {
      const blogRoute = `/post/${savedPost.slug}`
      const isPublished = savedPost.status === 'published'

      const existingMeta = await db
        .select({ id: pageMetadata.id })
        .from(pageMetadata)
        .where(
          or(
            eq(pageMetadata.routePath, blogRoute),
            eq(pageMetadata.routePath, `/blog/${savedPost.slug}`)
          )
        )
        .limit(1)

      const pageMetaPayload = {
        routePath: blogRoute,
        pageName: savedPost.title,
        category: 'blog',
        metaTitle: savedPost.metaTitle || `${savedPost.title} | Studio Incubator Pune`,
        metaDescription: savedPost.metaDescription || resolveBlogDescription(savedPost),
        keywords: keywords || (Array.isArray(savedPost.tags) ? savedPost.tags.join(', ') : undefined),
        ogTitle: savedPost.metaTitle || savedPost.title,
        ogDescription: savedPost.metaDescription || resolveBlogDescription(savedPost),
        ogImage: savedPost.ogImage || savedPost.featuredImage || '/studio-incubator-og.png',
        canonicalUrl: savedPost.canonicalUrl || `https://www.studioincubator.com${blogRoute}`,
        robotsIndex: isPublished,
        robotsFollow: isPublished,
        sitemapIncluded: isPublished,
        htmlSitemapIncluded: isPublished,
        sitemapCategory: 'Editorial & Blog',
        sitemapChangefreq: 'monthly',
        sitemapPriority: '0.8',
        updatedAt: new Date(),
      }

      if (existingMeta && existingMeta.length > 0) {
        await db
          .update(pageMetadata)
          .set(pageMetaPayload)
          .where(eq(pageMetadata.id, existingMeta[0].id))
      } else {
        await db.insert(pageMetadata).values(pageMetaPayload)
      }

      // If the slug was changed, purge the old routes from pageMetadata
      if (previousSlug && previousSlug !== savedPost.slug) {
        await db
          .delete(pageMetadata)
          .where(
            or(
              eq(pageMetadata.routePath, `/post/${previousSlug}`),
              eq(pageMetadata.routePath, `/blog/${previousSlug}`)
            )
          )
          .catch(() => {})
      }

      revalidatePath(blogRoute)
      revalidatePath(`/blog/${savedPost.slug}`)
      revalidatePath('/admin/seo/pages')
      revalidatePath('/sitemap.xml')
      revalidatePath('/sitemap')
    } catch (seoSyncErr) {
      console.warn('[Blog] Could not sync to pageMetadata:', seoSyncErr)
    }

    revalidatePath('/blog')
    revalidatePath(`/post/${savedPost.slug}`)
    revalidatePath(`/blog/${savedPost.slug}`)
    revalidatePath('/admin/blogs')

    return { success: true, data: savedPost }
  } catch (error: any) {
    console.error('Failed to save blog post:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export interface CreateDraftBlogInput {
  title?: string
  slug?: string
  categorySlug?: string
}

/**
 * Creates an initial draft blog post with specified title/slug/category or fallback "Untitled Article".
 * Used when initiating a new article so it is instantly persisted with a UUID.
 */
export async function createDraftBlogPostAction(input?: CreateDraftBlogInput) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()

    let userRecord = null
    if (session.id) {
      const [found] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.id, session.id))
        .limit(1)
      userRecord = found
    }

    const postUuid = crypto.randomUUID()
    const cleanTitle = input?.title?.trim() || 'Untitled Article'

    // Auto-generate or sanitize slug
    let rawSlug = input?.slug?.trim() || ''
    if (!rawSlug && cleanTitle !== 'Untitled Article') {
      rawSlug = cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '')
    }
    if (!rawSlug) {
      rawSlug = `untitled-article-${Date.now().toString(36)}`
    } else {
      rawSlug = rawSlug.toLowerCase().replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9-]+/g, '-')
    }

    // Check slug collision and append short hash if needed
    const existing = await db
      .select({ id: blogPosts.id })
      .from(blogPosts)
      .where(eq(blogPosts.slug, rawSlug))
      .limit(1)

    const finalSlug = existing.length > 0 ? `${rawSlug}-${Date.now().toString(36).slice(-4)}` : rawSlug
    const finalCategory = input?.categorySlug || 'agentic-ai'

    const authorDisplayName = userRecord?.name || session.name || 'Juily Gite'
    const authorRoleTitle = userRecord?.jobTitle || 'Faculty & Design Lead'
    const authorAvatarLetter = authorDisplayName ? authorDisplayName[0].toUpperCase() : 'J'

    const [created] = await db
      .insert(blogPosts)
      .values({
        uuid: postUuid,
        title: cleanTitle,
        slug: finalSlug,
        categorySlug: finalCategory,
        status: 'draft',
        publishedAt: new Date(),
        updatedDateText: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        readingTime: '1 min read',
        authorUserId: session.id || null,
        authorName: authorDisplayName,
        authorRole: authorRoleTitle,
        authorBio: userRecord?.bio || null,
        authorAvatarText: authorAvatarLetter,
        authorAvatarImage: userRecord?.avatar || null,
        featuredImage: '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
        featuredImageAlt: `${cleanTitle} cover`,
        inShortLabel: `In short · ${cleanTitle}`,
        inShortText: '',
        contentMarkdown: '## Overview\n\nStart writing your article prose here...\n\n[[block:cohort-1-launch]]\n',
        tags: ['AI agents', 'AI product design', 'For designers'],
        faqs: [],
        viewCount: 0,
        likesCount: 0,
      } as NewBlogPost)
      .returning()

    revalidatePath('/admin/blogs')

    return { success: true, data: created }
  } catch (error: any) {
    console.error('Failed to create draft blog post:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function deleteBlogPostAction(id: number) {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureDatabaseSchema()
    const [deleted] = await db
      .delete(blogPosts)
      .where(eq(blogPosts.id, id))
      .returning()

    // Clean up corresponding pageMetadata
    if (deleted && deleted.slug) {
      await db
        .delete(pageMetadata)
        .where(
          or(
            eq(pageMetadata.routePath, `/post/${deleted.slug}`),
            eq(pageMetadata.routePath, `/blog/${deleted.slug}`)
          )
        )
        .catch(() => {})
    }

    revalidatePath('/blog')
    revalidatePath('/admin/blogs')
    revalidatePath('/admin/seo/pages')
    revalidatePath('/sitemap.xml')
    revalidatePath('/sitemap')

    return { success: true, data: deleted }
  } catch (error: any) {
    console.error('Failed to delete blog post:', error)
    return { success: false, error: error.message || 'Database error' }
  }
}

export async function incrementBlogPostLikesAction(slug: string) {
  try {
    await ensureDatabaseSchema()
    const [post] = await db
      .select({ id: blogPosts.id, likesCount: blogPosts.likesCount })
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug))
      .limit(1)

    if (post) {
      await db
        .update(blogPosts)
        .set({ likesCount: (post.likesCount || 0) + 1 })
        .where(eq(blogPosts.id, post.id))
    }
    return { success: true }
  } catch {
    return { success: false }
  }
}

export async function syncCanonicalBlogsAction() {
  try {
    const session = await getAdminSession()
    if (!session) {
      return { success: false, error: 'Unauthorized: Admin authentication required.' }
    }

    await ensureExactBlogsSeeded(true)

    revalidatePath('/blog')
    revalidatePath('/admin/blogs')

    return { success: true, message: 'All canonical reference blogs synced successfully.' }
  } catch (error: any) {
    console.error('Failed to sync canonical blogs:', error)
    return { success: false, error: error.message || 'Database sync error' }
  }
}
