'use client'

import React from 'react'
import type { CaseStudySectionInstance } from '@/db/schema'
import type { CaseStudyWithCategories } from '@/lib/case-studies/queries'
import { cdnAsset } from '@/lib/cdn'
import { getSectionBlueprint } from './catalog'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import PrinciplesStackSection, { type PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import StackingCardsSection from '@/components/shared/StackingCardsSection'
import InvestigateSection from '@/components/shared/InvestigateSection'
import LogoCarousel from '@/components/shared/LogoCarousel'
import FaqSection from '@/components/shared/FaqSection'
import CustomHtmlSection from './items/CustomHtmlSection'
import ProjectMetaStripSection from './items/ProjectMetaStripSection'
import NarrativeProseSection from './items/NarrativeProseSection'
import FullMediaSection from './items/FullMediaSection'
import MediaGallerySection from './items/MediaGallerySection'
import MetricsGridSection from './items/MetricsGridSection'
import QuoteCalloutSection from './items/QuoteCalloutSection'

interface CaseStudySectionsPreviewProps {
  caseStudy: CaseStudyWithCategories
  sections: CaseStudySectionInstance[]
  selectedSectionId: string | null
  onSelectSection: (id: string) => void
  onInsertAt?: (index: number) => void
  showHidden?: boolean
  contentBlocks?: Array<{ slug: string; name: string; componentType: string }>
}

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback
}

export const CaseStudySectionsPreview: React.FC<CaseStudySectionsPreviewProps> = ({
  caseStudy,
  sections,
  selectedSectionId,
  onSelectSection,
  onInsertAt,
  showHidden = false,
  contentBlocks = [],
}) => {
  const activeSections = (Array.isArray(sections) ? sections : []).filter((s) =>
    showHidden ? true : s.isVisible !== false
  )

  if (activeSections.length === 0) {
    return (
      <section className="w-full bg-white py-28">
        <div className="wrap max-w-2xl text-center space-y-3">
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
            Case Study Preview
          </p>
          <h1 className="d1 text-black">{caseStudy.title}</h1>
          <p className="txt text-sm">Add or unhide sections on the left to see them rendered here.</p>
        </div>
      </section>
    )
  }

  return (
    <div className="w-full">
      {activeSections.map((section, idx) => {
        const d = section.data || {}
        const isHidden = section.isVisible === false
        const isSelected = section.id === selectedSectionId
        const bp = getSectionBlueprint(section.type)
        const label = section.adminLabel || bp?.name || section.type

        let content: React.ReactNode = null

        switch (section.type) {
          case 'hero_banner': {
            const img = str(d.imageSrc, caseStudy.coverImage || '/images/Home_Banner.webp')
            const mobileImg = str(d.mobileImageSrc)
            content = (
              <HeroBanner
                imageSrc={cdnAsset(img)}
                mobileImageSrc={mobileImg ? cdnAsset(mobileImg) : undefined}
                imageAlt={str(d.imageAlt, caseStudy.title)}
                eyebrow={str(d.eyebrow) || undefined}
                subtitle={str(d.subtitle) || undefined}
                title={str(d.title, caseStudy.title.toUpperCase())}
                ctaLabel={str(d.ctaLabel) || undefined}
                ctaHref={str(d.ctaHref) || undefined}
                ctaPosition={d.ctaPosition === 'bottom-right' ? 'bottom-right' : 'below-title'}
              />
            )
            break
          }

          case 'project_meta_strip':
            content = <ProjectMetaStripSection caseStudy={caseStudy} data={d} />
            break

          case 'centered_intro':
            content = (
              <CenteredIntroSection
                heading={str(d.heading) || undefined}
                text={str(d.text)}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
                hideChevronsOnMobile={Boolean(d.hideChevronsOnMobile)}
              />
            )
            break

          case 'narrative_prose':
            content = <NarrativeProseSection data={d} />
            break

          case 'split_feature':
            content = (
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
                ctaLabel={str(d.ctaLabel) || undefined}
                ctaHref={str(d.ctaHref) || undefined}
              />
            )
            break

          case 'full_media':
            content = <FullMediaSection data={d} />
            break

          case 'media_gallery':
            content = <MediaGallerySection data={d} />
            break

          case 'metrics_grid':
            content = <MetricsGridSection data={d} />
            break

          case 'quote_callout':
            content = <QuoteCalloutSection data={d} />
            break

          case 'faq_section': {
            const rawFaqs = Array.isArray(d.items)
              ? (d.items as Array<{ question?: string; answer?: string }>)
              : []
            const items = rawFaqs
              .filter((f) => f && f.question && f.answer)
              .map((f, fIdx) => ({
                id: `${section.id}-faq-${fIdx}`,
                question: f.question!,
                answer: f.answer!,
              }))
            if (items.length > 0) {
              content = <FaqSection items={items} />
            }
            break
          }

          case 'deliverables_tags': {
            const rows = Array.isArray(d.rows) ? (d.rows as string[][]) : []
            if (rows.length > 0) {
              content = (
                <DeliverablesTagsSection title={str(d.title, 'What we delivered')} rows={rows} />
              )
            }
            break
          }

          case 'principles_stack': {
            const rawItems = Array.isArray(d.items) ? (d.items as PrincipleItem[]) : []
            if (rawItems.length > 0) {
              content = (
                <PrinciplesStackSection
                  headerTitle={str(d.headerTitle) || undefined}
                  headerDescription={str(d.headerDescription) || undefined}
                  showDownIndicator={Boolean(d.showDownIndicator)}
                  items={rawItems.map((it, pIdx) => ({
                    number: it.number || String(pIdx + 1).padStart(2, '0'),
                    title: it.title || '',
                    description: it.description || '',
                  }))}
                />
              )
            }
            break
          }

          case 'stacking_cards': {
            const rawCards = Array.isArray(d.cards) ? (d.cards as Array<Record<string, unknown>>) : []
            if (rawCards.length > 0) {
              content = (
                <StackingCardsSection
                  title={str(d.title, 'How it came together')}
                  showDownIndicator={Boolean(d.showDownIndicator)}
                  cards={rawCards.map((c, cIdx) => ({
                    id: str(c.id, `${section.id}-card-${cIdx}`),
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
                  ctaLabel={str(d.ctaLabel) || undefined}
                  ctaHref={str(d.ctaHref) || undefined}
                />
              )
            }
            break
          }

          case 'investigate_band':
            content = (
              <InvestigateSection
                eyebrow={str(d.eyebrow, 'THE APPROACH')}
                lead={str(d.lead)}
                body={str(d.body)}
                ctaLabel={str(d.ctaLabel)}
                ctaHref={str(d.ctaHref, '#contact')}
                showDownIndicator={Boolean(d.showDownIndicator)}
              />
            )
            break

          case 'logo_carousel': {
            const customLogos = Array.isArray(d.items)
              ? (d.items as Array<{ name?: string; src?: string }>).filter((l) => l && l.src)
              : []
            content = (
              <LogoCarousel
                items={
                  customLogos.length > 0
                    ? customLogos.map((l, lIdx) => ({
                        id: `${section.id}-logo-${lIdx}`,
                        name: l.name || '',
                        src: cdnAsset(l.src!),
                      }))
                    : undefined
                }
              />
            )
            break
          }

          case 'reusable_block': {
            const slug = str(d.slug).trim()
            const matched = contentBlocks.find((b) => b.slug === slug)
            content = (
              <div className="wrap py-10">
                <div className="rounded-xl border border-dashed border-[var(--line-2)] bg-slate-50 p-6 text-center">
                  <p className="text-xs font-mono uppercase tracking-wider text-[var(--fg-3)]">
                    Reusable Editorial Block
                  </p>
                  <p className="text-sm font-semibold text-[var(--ink)] mt-1">
                    {matched ? `${matched.name} (${matched.componentType})` : slug || 'No block selected'}
                  </p>
                </div>
              </div>
            )
            break
          }

          case 'custom_html': {
            const html = str(d.html).trim()
            if (html) {
              content = <CustomHtmlSection html={html} interactive={false} />
            }
            break
          }
        }

        if (!content) return null

        const fullIndex = sections.findIndex((s) => s.id === section.id)
        const insertTarget = fullIndex >= 0 ? fullIndex + 1 : idx + 1

        return (
          <React.Fragment key={section.id}>
            <div
              id={`cs-preview-sec-${section.id}`}
              onClickCapture={(e) => {
                if ((e.target as HTMLElement)?.closest('a')) {
                  e.preventDefault()
                }
                onSelectSection(section.id)
              }}
              className={`relative group cursor-pointer transition-all scroll-mt-4 ${
                isSelected
                  ? 'ring-2 ring-[var(--yellow)] ring-inset'
                  : 'hover:ring-2 hover:ring-[var(--ink)]/30 hover:ring-inset'
              } ${isHidden ? 'opacity-50' : ''}`}
            >
              <div
                className={`absolute top-2 left-2 z-30 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold uppercase tracking-wider transition-opacity pointer-events-none ${
                  isSelected
                    ? 'bg-[var(--ink)] text-[var(--yellow)] opacity-100'
                    : 'bg-black/75 text-white opacity-0 group-hover:opacity-100'
                }`}
              >
                #{idx + 1} · {label} {isHidden ? '(Hidden)' : ''}
              </div>
              {content}
            </div>

            {onInsertAt && (
              <div className="relative h-0 z-30 flex items-center justify-center">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onInsertAt(insertTarget)
                  }}
                  className="group/ins -translate-y-1/2 inline-flex items-center justify-center h-6 min-w-6 px-1.5 rounded-full bg-white border border-[var(--line-2)] text-[var(--ink)] hover:bg-[var(--ink)] hover:border-[var(--ink)] hover:text-[var(--yellow)] shadow-sm transition-all cursor-pointer"
                  title="Add section here"
                >
                  <span className="text-xs font-bold leading-none">+</span>
                  <span className="max-w-0 overflow-hidden group-hover/ins:max-w-[110px] group-hover/ins:ml-1 text-[10px] font-mono font-semibold whitespace-nowrap transition-all duration-200">
                    Add Section
                  </span>
                </button>
              </div>
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
