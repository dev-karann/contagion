import React from 'react'
import type { CaseStudySectionInstance } from '@/db/schema'
import type { CaseStudyWithCategories } from '@/lib/case-studies/queries'
import { cdnAsset } from '@/lib/cdn'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import PrinciplesStackSection, { type PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import StackingCardsSection from '@/components/shared/StackingCardsSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import LogoCarousel from '@/components/shared/LogoCarousel'
import FaqSection from '@/components/shared/FaqSection'
import { BlockRenderer } from '@/components/blocks/BlockRenderer'
import { compileTailwindUtilitiesForHtml } from '@/lib/case-studies/compileCustomHtmlCss'
import { sanitizeCustomHtml } from '@/lib/security/sanitizeCustomHtml'
import ProjectMetaStripSection from './items/ProjectMetaStripSection'
import NarrativeProseSection from './items/NarrativeProseSection'
import FullMediaSection from './items/FullMediaSection'
import MediaGallerySection from './items/MediaGallerySection'
import MetricsGridSection from './items/MetricsGridSection'
import QuoteCalloutSection from './items/QuoteCalloutSection'

interface CaseStudySectionsRendererProps {
  caseStudy: CaseStudyWithCategories
  sections: CaseStudySectionInstance[]
  fallbackLogos?: Array<{ id?: string; name?: string; src: string }>
  previewShowHidden?: boolean
}

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback
}

export async function CaseStudySectionsRenderer({
  caseStudy,
  sections,
  fallbackLogos,
  previewShowHidden = false,
}: CaseStudySectionsRendererProps) {
  const activeSections = (Array.isArray(sections) ? sections : []).filter((s) =>
    previewShowHidden ? true : s.isVisible !== false
  )

  if (activeSections.length === 0) {
    return (
      <section data-nav-theme="light" className="w-full bg-white py-32">
        <div className="wrap max-w-3xl text-center space-y-4">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            Case Study
          </p>
          <h1 className="d1 text-black">{caseStudy.title}</h1>
          {caseStudy.excerpt && <p className="txt">{caseStudy.excerpt}</p>}
        </div>
      </section>
    )
  }

  const renderedSections = await Promise.all(
    activeSections.map(async (section) => {
        const d = section.data || {}
        const isHidden = section.isVisible === false

        const wrapPreview = (node: React.ReactNode) =>
          previewShowHidden && isHidden ? (
            <div key={section.id} className="relative opacity-50 ring-2 ring-dashed ring-[var(--yellow)]">
              <div className="bg-black text-[var(--yellow)] text-[11px] font-mono uppercase px-3 py-1">
                Hidden Section · {section.adminLabel || section.type}
              </div>
              {node}
            </div>
          ) : (
            <React.Fragment key={section.id}>{node}</React.Fragment>
          )

        switch (section.type) {
          case 'hero_banner': {
            const img = str(d.imageSrc, caseStudy.coverImage || '/images/Home_Banner.webp')
            const mobileImg = str(d.mobileImageSrc)
            return wrapPreview(
              <HeroBanner
                imageSrc={cdnAsset(img)}
                mobileImageSrc={mobileImg ? cdnAsset(mobileImg) : undefined}
                imageAlt={str(d.imageAlt, caseStudy.title)}
                eyebrow={str(d.eyebrow) || undefined}
                subtitle={str(d.subtitle) || undefined}
                title={str(d.title, caseStudy.title.toUpperCase())}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
                ctaPosition={d.ctaPosition === 'bottom-right' ? 'bottom-right' : 'below-title'}
              />
            )
          }

          case 'project_meta_strip':
            return wrapPreview(<ProjectMetaStripSection caseStudy={caseStudy} data={d} />)

          case 'centered_intro':
            return wrapPreview(
              <CenteredIntroSection
                heading={str(d.heading) || undefined}
                text={str(d.text)}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
                hideChevronsOnMobile={Boolean(d.hideChevronsOnMobile)}
              />
            )

          case 'narrative_prose':
            return wrapPreview(<NarrativeProseSection data={d} />)

          case 'split_feature':
            return wrapPreview(
              <SplitFeatureCtaSection
                imageSrc={cdnAsset(str(d.imageSrc, '/images/homepage-cards-stack-1.webp'))}
                imageAlt={str(d.imageAlt, caseStudy.title)}
                imagePosition={d.imagePosition === 'right' ? 'right' : 'left'}
                eyebrow={str(d.eyebrow) || undefined}
                title={str(d.title)}
                description={str(d.description)}
                secondaryDescription={str(d.secondaryDescription) || undefined}
                downIndicatorPosition={str(d.ctaTitle) || str(d.ctaLabel) ? 'bottom' : 'none'}
                ctaTitle={str(d.ctaTitle) || undefined}
                ctaSubtitle={str(d.ctaSubtitle) || undefined}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
              />
            )

          case 'full_media':
            return wrapPreview(<FullMediaSection data={d} />)

          case 'media_gallery':
            return wrapPreview(<MediaGallerySection data={d} />)

          case 'metrics_grid':
            return wrapPreview(<MetricsGridSection data={d} />)

          case 'quote_callout':
            return wrapPreview(<QuoteCalloutSection data={d} />)

          case 'faq_section': {
            const rawFaqs = Array.isArray(d.items)
              ? (d.items as Array<{ question?: string; answer?: string }>)
              : []
            const items = rawFaqs
              .filter((f) => f && f.question && f.answer)
              .map((f, idx) => ({
                id: `${section.id}-faq-${idx}`,
                question: f.question!,
                answer: f.answer!,
              }))
            if (items.length === 0) return null
            return wrapPreview(<FaqSection items={items} />)
          }

          case 'deliverables_tags': {
            const rows = Array.isArray(d.rows) ? (d.rows as string[][]) : []
            if (rows.length === 0) return null
            return wrapPreview(<DeliverablesTagsSection title={str(d.title, 'What we delivered')} rows={rows} />)
          }

          case 'principles_stack': {
            const rawItems = Array.isArray(d.items) ? (d.items as PrincipleItem[]) : []
            if (rawItems.length === 0) return null
            return wrapPreview(
              <PrinciplesStackSection
                headerTitle={str(d.headerTitle) || undefined}
                headerDescription={str(d.headerDescription) || undefined}
                showDownIndicator={Boolean(d.showDownIndicator)}
                items={rawItems.map((it, idx) => ({
                  number: it.number || String(idx + 1).padStart(2, '0'),
                  title: it.title || '',
                  description: it.description || '',
                }))}
              />
            )
          }

          case 'stacking_cards': {
            const rawCards = Array.isArray(d.cards) ? (d.cards as Array<Record<string, unknown>>) : []
            if (rawCards.length === 0) return null
            return wrapPreview(
              <StackingCardsSection
                title={str(d.title, 'How it came together')}
                showDownIndicator={Boolean(d.showDownIndicator)}
                cards={rawCards.map((c, idx) => ({
                  id: str(c.id, `${section.id}-card-${idx}`),
                  step: str(c.step),
                  heading: str(c.heading),
                  peopleLead: str(c.peopleLead),
                  peopleDesc: str(c.peopleDesc),
                  aiHelps: str(c.aiHelps),
                  aiDesc: str(c.aiDesc),
                  image: str(c.image, '/images/homepage-cards-stack-1.webp'),
                }))}
                ctaHeading={str(d.ctaHeading) || undefined}
                ctaSubtitle={str(d.ctaSubtitle) || undefined}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
              />
            )
          }

          case 'investigate_band':
            return wrapPreview(
              <InvestigateSection
                eyebrow={str(d.eyebrow, 'THE APPROACH')}
                lead={str(d.lead)}
                body={str(d.body)}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
                showDownIndicator={Boolean(d.showDownIndicator)}
              />
            )

          case 'logo_carousel': {
            const customLogos = Array.isArray(d.items)
              ? (d.items as Array<{ name?: string; src?: string }>).filter((l) => l && l.src)
              : []
            const items =
              customLogos.length > 0
                ? customLogos.map((l, idx) => ({
                    id: `${section.id}-logo-${idx}`,
                    name: l.name || '',
                    src: cdnAsset(l.src!),
                  }))
                : fallbackLogos?.map((l, idx) => ({
                    id: l.id || `${section.id}-fb-${idx}`,
                    name: l.name || '',
                    src: l.src,
                  }))
            return wrapPreview(<LogoCarousel items={items} />)
          }

          case 'reusable_block': {
            const slug = str(d.slug).trim()
            if (!slug) return null
            return wrapPreview(
              <div className="wrap py-10">
                <BlockRenderer slug={slug} />
              </div>
            )
          }

          case 'custom_html': {
            const html = sanitizeCustomHtml(str(d.html).trim())
            if (!html) return null
            const compiledCss =
              str(d.compiledCss).trim() || (await compileTailwindUtilitiesForHtml(html))
            return wrapPreview(
              <div className="w-full" data-cs-custom-html={section.id}>
                {compiledCss && <style dangerouslySetInnerHTML={{ __html: compiledCss }} />}
                <div dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            )
          }

          default:
            return null
        }
      })
  )

  return <>{renderedSections}</>
}
