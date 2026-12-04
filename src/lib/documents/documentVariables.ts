export interface DocumentRefDescriptor {
  slug: string
  fileUrl?: string | null
  fileName?: string | null
  variableKey?: string | null
  isEnabled?: boolean | null
}

export interface ResolvedDocumentLinkInfo {
  url: string
  token: string
  expiryHours: number
}

const SITE_URL_TOKEN_PREFIXES = new Set([
  'site',
  'portal',
  'login',
  'assessment',
  'booking',
  'privacy',
  'terms',
  'student_work',
])

const EXPLICIT_DOC_VAR_REGEX =
  /\{\{([a-zA-Z0-9_-]+?)[_-](?:view[_-]url|trigger[_-]url|dispatch[_-]url|url|expiry)\}\}/gi

const GENERIC_DOC_TOKEN_REGEX =
  /\{\{(?:view[_-]url|viewUrl|trigger[_-]dispatch[_-]url|triggerDispatchUrl)\}\}/

export function normalizeDocumentSlugKey(slug: string): string {
  return slug.toLowerCase().trim().replace(/-/g, '_')
}

/**
 * Extracts only the document slugs explicitly referenced by placeholders, sample URLs, or file URLs
 * present in `text`. Never mints tokens unconditionally for templates without document variables.
 */
export function extractReferencedDocumentSlugs(
  text: string,
  allDocs: DocumentRefDescriptor[],
  source: string = ''
): string[] {
  if (!text) return []

  const matchedSlugs = new Set<string>()
  EXPLICIT_DOC_VAR_REGEX.lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = EXPLICIT_DOC_VAR_REGEX.exec(text)) !== null) {
    if (GENERIC_DOC_TOKEN_REGEX.test(match[0])) {
      continue
    }
    const rawSlug = match[1].toLowerCase()
    const normalized = rawSlug.replace(/-/g, '_')
    if (
      SITE_URL_TOKEN_PREFIXES.has(rawSlug) ||
      SITE_URL_TOKEN_PREFIXES.has(normalized) ||
      rawSlug === 'trigger_dispatch'
    ) {
      continue
    }
    matchedSlugs.add(rawSlug)
  }

  for (const doc of allDocs) {
    if (doc.isEnabled === false) continue

    if (doc.variableKey) {
      const escapedKey = doc.variableKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      if (new RegExp(`\\{\\{${escapedKey}\\}\\}`, 'i').test(text)) {
        matchedSlugs.add(doc.slug)
      }
    }
    if (doc.fileUrl && text.includes(doc.fileUrl)) {
      matchedSlugs.add(doc.slug)
    }
    if (doc.fileName && text.includes(`/downloads/${doc.fileName}`)) {
      matchedSlugs.add(doc.slug)
    }
    if (text.includes('/d/sample-token') || text.includes(`/d/sample-${doc.slug}-preview`)) {
      matchedSlugs.add(doc.slug)
    }
  }

  // Only resolve generic {{view_url}} / {{trigger_dispatch_url}} via source hint if the text actually uses them
  if (GENERIC_DOC_TOKEN_REGEX.test(text)) {
    const normalizedSource = source.toLowerCase()
    if (
      normalizedSource.includes('programme_guide') ||
      normalizedSource.includes('programme-guide')
    ) {
      matchedSlugs.add('programme_guide')
    } else {
      for (const doc of allDocs) {
        if (doc.isEnabled !== false && normalizedSource.includes(doc.slug.toLowerCase())) {
          matchedSlugs.add(doc.slug)
        }
      }
    }
  }

  return Array.from(matchedSlugs)
}

/**
 * Replaces document variable placeholders, sample preview tokens, and direct file paths in `text`
 * using the issued `linkResult`.
 */
export function applyDocumentLinkToText(
  text: string,
  doc: DocumentRefDescriptor,
  linkResult: ResolvedDocumentLinkInfo
): string {
  let result = text
  const baseUrl = linkResult.url.replace(/\/d\/[^/]+$/, '')
  const triggerDispatchUrl = `${baseUrl}/api/documents/trigger-dispatch?token=${linkResult.token}&channel=email`
  const hyphenSlug = doc.slug.replace(/_/g, '-')

  result = result.replace(new RegExp(`\\{\\{${doc.slug}[_-]url\\}\\}`, 'gi'), linkResult.url)
  result = result.replace(new RegExp(`\\{\\{${hyphenSlug}[_-]url\\}\\}`, 'gi'), linkResult.url)

  result = result.replace(new RegExp(`\\{\\{${doc.slug}[_-]view[_-]url\\}\\}`, 'gi'), linkResult.url)
  result = result.replace(new RegExp(`\\{\\{${hyphenSlug}[_-]view[_-]url\\}\\}`, 'gi'), linkResult.url)
  result = result.replace(/\{\{view[_-]url\}\}/gi, linkResult.url)
  result = result.replace(/\{\{viewUrl\}\}/gi, linkResult.url)

  result = result.replace(new RegExp(`\\{\\{${doc.slug}[_-]trigger[_-]url\\}\\}`, 'gi'), triggerDispatchUrl)
  result = result.replace(new RegExp(`\\{\\{${hyphenSlug}[_-]trigger[_-]url\\}\\}`, 'gi'), triggerDispatchUrl)
  result = result.replace(new RegExp(`\\{\\{${doc.slug}[_-]dispatch[_-]url\\}\\}`, 'gi'), triggerDispatchUrl)
  result = result.replace(/\{\{trigger[_-]dispatch[_-]url\}\}/gi, triggerDispatchUrl)
  result = result.replace(/\{\{triggerDispatchUrl\}\}/gi, triggerDispatchUrl)

  if (doc.variableKey) {
    result = result.replace(new RegExp(`\\{\\{${doc.variableKey}\\}\\}`, 'gi'), linkResult.url)
  }

  if (doc.fileUrl) {
    result = result.split(doc.fileUrl).join(linkResult.url)
  }
  if (doc.fileName) {
    result = result.split(`/downloads/${doc.fileName}`).join(linkResult.url)
    result = result
      .split(`https://www.studioincubator.com/downloads/${doc.fileName}`)
      .join(linkResult.url)
  }

  result = result.replace(/https?:\/\/[^\s"']+\/d\/sample-[a-zA-Z0-9_-]+/gi, linkResult.url)
  result = result.replace(/\/d\/sample-[a-zA-Z0-9_-]+/gi, linkResult.url)
  result = result.replace(/https?:\/\/[^\s"']+\/d\/sample-token/gi, linkResult.url)
  result = result.replace(/\/d\/sample-token/gi, linkResult.url)

  result = result.replace(
    new RegExp(`\\{\\{${doc.slug}[_-]expiry\\}\\}`, 'gi'),
    `${linkResult.expiryHours} hours`
  )
  result = result.replace(
    new RegExp(`\\{\\{${hyphenSlug}[_-]expiry\\}\\}`, 'gi'),
    `${linkResult.expiryHours} hours`
  )

  return result
}

/**
 * Resolves document placeholders in `text` while reusing cached tokens across multi-channel dispatches.
 */
export async function resolveDocumentVariablesWithProvider<T extends ResolvedDocumentLinkInfo>({
  text,
  allDocs,
  source = 'automation',
  linkCache,
  resolveDoc,
  getOrCreateLink,
}: {
  text: string
  allDocs: DocumentRefDescriptor[]
  source?: string
  linkCache?: Map<string, T>
  resolveDoc: (slug: string) => Promise<DocumentRefDescriptor | null>
  getOrCreateLink: (docSlug: string) => Promise<T | null>
}): Promise<string> {
  const referencedSlugs = extractReferencedDocumentSlugs(text, allDocs, source)
  if (referencedSlugs.length === 0) return text

  let result = text
  for (const slug of referencedSlugs) {
    const doc = await resolveDoc(slug)
    if (!doc || doc.isEnabled === false) continue

    const cacheKey = normalizeDocumentSlugKey(doc.slug)
    const rawCacheKey = normalizeDocumentSlugKey(slug)

    let linkResult = linkCache?.get(cacheKey) || linkCache?.get(rawCacheKey) || null
    if (!linkResult) {
      linkResult = await getOrCreateLink(doc.slug)
      if (linkResult && linkCache) {
        linkCache.set(cacheKey, linkResult)
        linkCache.set(rawCacheKey, linkResult)
      }
    }

    if (linkResult && linkResult.url) {
      result = applyDocumentLinkToText(result, doc, linkResult)
    }
  }

  return result
}
