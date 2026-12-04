import test from 'node:test'
import assert from 'node:assert/strict'
import {
  extractReferencedDocumentSlugs,
  normalizeDocumentSlugKey,
  resolveDocumentVariablesWithProvider,
  type DocumentRefDescriptor,
  type ResolvedDocumentLinkInfo,
} from '../src/lib/documents/documentVariables'

const SAMPLE_DOCS: DocumentRefDescriptor[] = [
  {
    slug: 'programme_guide',
    fileUrl: 'https://cdn.example.com/programme-guide.pdf',
    fileName: 'Studio-Incubator-Guide.pdf',
    variableKey: 'brochure_link',
    isEnabled: true,
  },
  {
    slug: 'syllabus_pack',
    fileUrl: 'https://cdn.example.com/syllabus.pdf',
    fileName: 'Syllabus-2027.pdf',
    variableKey: null,
    isEnabled: true,
  },
]

const resolveDoc = async (slug: string): Promise<DocumentRefDescriptor | null> => {
  const norm = normalizeDocumentSlugKey(slug)
  return SAMPLE_DOCS.find((d) => normalizeDocumentSlugKey(d.slug) === norm) || null
}

test('extractReferencedDocumentSlugs ignores plain WhatsApp messages even when source is form_programme_guide', () => {
  const plainWa =
    'Hi Pritam! Thank you for contacting Studio Incubator. We have received your inquiry for *programme guide*.'
  const slugs = extractReferencedDocumentSlugs(plainWa, SAMPLE_DOCS, 'form_programme_guide')
  assert.deepEqual(slugs, [])
})

test('extractReferencedDocumentSlugs ignores general site URL tokens', () => {
  const text = 'Visit {{portal_url}}, {{booking_url}}, {{site_url}}, and {{login_url}}.'
  const slugs = extractReferencedDocumentSlugs(text, SAMPLE_DOCS, 'form_programme_guide')
  assert.deepEqual(slugs, [])
})

test('resolveDocumentVariablesWithProvider reuses pre-generated programme_guide link across email and WhatsApp', async () => {
  const linkCache = new Map<string, ResolvedDocumentLinkInfo>()
  let mintedCount = 0

  // Step 0 pre-generates programme_guide token once (same as formNotificationDispatcher Step 0)
  const preGenerated: ResolvedDocumentLinkInfo = {
    url: 'https://www.studioincubator.com/d/si_doc_initial123',
    token: 'si_doc_initial123',
    expiryHours: 168,
  }
  linkCache.set('programme_guide', preGenerated)

  const getOrCreateLink = async (docSlug: string): Promise<ResolvedDocumentLinkInfo> => {
    mintedCount++
    const tok = `si_doc_${docSlug}_${mintedCount}`
    return {
      url: `https://www.studioincubator.com/d/${tok}`,
      token: tok,
      expiryHours: 168,
    }
  }

  // WhatsApp with plain text should not mint a 2nd token
  const plainWaOut = await resolveDocumentVariablesWithProvider({
    text: 'Hi Pritam, thank you for requesting the programme guide!',
    allDocs: SAMPLE_DOCS,
    source: 'form_programme_guide',
    linkCache,
    resolveDoc,
    getOrCreateLink,
  })
  assert.equal(mintedCount, 0)
  assert.equal(plainWaOut, 'Hi Pritam, thank you for requesting the programme guide!')

  // WhatsApp referencing {{programme_guide_url}} or {{view_url}} reuses preGenerated token
  const templatedWaOut = await resolveDocumentVariablesWithProvider({
    text: 'Read now: {{programme_guide_url}} or {{view_url}} (valid {{programme_guide_expiry}})',
    allDocs: SAMPLE_DOCS,
    source: 'form_programme_guide',
    linkCache,
    resolveDoc,
    getOrCreateLink,
  })
  assert.equal(mintedCount, 0)
  assert.match(templatedWaOut, /si_doc_initial123/)
  assert.match(templatedWaOut, /168 hours/)
})

test('resolveDocumentVariablesWithProvider mints only once across Email + WhatsApp for the same form or trigger', async () => {
  const sharedCache = new Map<string, ResolvedDocumentLinkInfo>()
  let mintedCount = 0

  const getOrCreateLink = async (docSlug: string): Promise<ResolvedDocumentLinkInfo> => {
    mintedCount++
    const tok = `si_doc_${docSlug}_${mintedCount}`
    return {
      url: `https://www.studioincubator.com/d/${tok}`,
      token: tok,
      expiryHours: 48,
    }
  }

  // Channel 1: Email references {{programme_guide_url}}
  const emailOut = await resolveDocumentVariablesWithProvider({
    text: '<a href="{{programme_guide_url}}">Download Guide</a>',
    allDocs: SAMPLE_DOCS,
    source: 'journey_welcome',
    linkCache: sharedCache,
    resolveDoc,
    getOrCreateLink,
  })

  // Channel 2: WhatsApp references hyphenated variant {{programme-guide-url}}, {{programme_guide_view_url}}, and {{syllabus_pack_url}}
  const waOut = await resolveDocumentVariablesWithProvider({
    text: 'Guide: {{programme-guide-url}} | View: {{programme_guide_view_url}} | Syllabus: {{syllabus_pack_url}}',
    allDocs: SAMPLE_DOCS,
    source: 'journey_welcome',
    linkCache: sharedCache,
    resolveDoc,
    getOrCreateLink,
  })

  // Strictly 1 mint for programme_guide (reused across Email & WhatsApp) + 1 mint for syllabus_pack
  assert.equal(mintedCount, 2)
  assert.equal(emailOut, '<a href="https://www.studioincubator.com/d/si_doc_programme_guide_1">Download Guide</a>')
  assert.equal(
    waOut,
    'Guide: https://www.studioincubator.com/d/si_doc_programme_guide_1 | View: https://www.studioincubator.com/d/si_doc_programme_guide_1 | Syllabus: https://www.studioincubator.com/d/si_doc_syllabus_pack_2'
  )
})
