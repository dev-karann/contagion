import React from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import { cdnAsset } from '@/lib/cdn'
import SecondaryButton from '@/components/ui/SecondaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

export interface StackingCardDetail {
  label: string
  text: string
}

export interface StackingCardItem {
  id: string
  step?: string
  heading?: string
  peopleDesc?: string
  aiDesc?: string
  eyebrow?: string
  title?: string
  description?: string
  details?: StackingCardDetail[]
  /** @deprecated Prefer `details` for custom label/text pairs */
  peopleLead?: string
  /** @deprecated Prefer `details` for custom label/text pairs */
  aiHelps?: string
  cta?: {
    label: string
    href: string
  }
  image: string
  imageAlt?: string
}

export const DEFAULT_STACKING_CARDS: StackingCardItem[] = [
  {
    id: 'spread',
    eyebrow: 'SPREAD',
    title: 'Across touchpoints: test the response, evolve what works.',
    details: [
      { label: 'PEOPLE LEAD', text: 'Approval, quality and brand checks' },
      { label: 'AI HELPS', text: 'Adapting formats, sizes and languages at volume' },
    ],
    image: '/images/homepage-cards-stack-4.webp',
    imageAlt: 'Spread phase visual',
  },
  {
    id: 'make',
    eyebrow: 'MAKE',
    title: 'Assets, experiences and campaigns, made and refined.',
    details: [
      { label: 'PEOPLE LEAD', text: 'Art direction, selection, final craft' },
      { label: 'AI HELPS', text: 'Exploring routes, generating scenes and drafts' },
    ],
    image: '/images/homepage-cards-stack-3.webp',
    imageAlt: 'Make phase visual',
  },
  {
    id: 'think',
    eyebrow: 'THINK',
    title: 'Strategy, concept and the single idea everything grows from.',
    details: [
      { label: 'PEOPLE LEAD', text: 'Strategy, the idea, every decision' },
      { label: 'AI HELPS', text: 'Organizing options and checking for gaps' },
    ],
    image: '/images/homepage-cards-stack-2.webp',
    imageAlt: 'Think phase visual',
  },
  {
    id: 'sense',
    eyebrow: 'SENSE',
    title: 'Research the people, context and opportunity.',
    details: [
      { label: 'PEOPLE LEAD', text: 'Interviews, empathy, judgement on what matters' },
      { label: 'AI HELPS', text: 'Summarizing listening data and research notes' },
    ],
    image: '/images/homepage-cards-stack-1.webp',
    imageAlt: 'Sense phase visual',
  },
]

export interface StackingCardsSectionProps {
  cards?: StackingCardItem[]
  className?: string
  ariaLabel?: string
  showDownIndicator?: boolean
  title?: React.ReactNode
  subtitle?: React.ReactNode
  ctaHeading?: React.ReactNode
  ctaSubtitle?: string
  ctaLabel?: string
  ctaHref?: string
}

const STICKY_TOP_BASE = 96
const STICKY_PEEK_OFFSET = 72

function resolveCardDetails(card: StackingCardItem): StackingCardDetail[] {
  if (card.details && card.details.length > 0) {
    return card.details
  }
  const fallback: StackingCardDetail[] = []
  if (card.peopleLead) fallback.push({ label: 'PEOPLE LEAD', text: card.peopleLead })
  if (card.aiHelps) fallback.push({ label: 'AI HELPS', text: card.aiHelps })
  return fallback
}

export const StackingCardsSection: React.FC<StackingCardsSectionProps> = ({
  cards = DEFAULT_STACKING_CARDS,
  className = '',
  ariaLabel = 'Stacked feature cards',
  showDownIndicator = false,
  title,
  subtitle,
  ctaHeading,
  ctaSubtitle,
  ctaLabel,
  ctaHref = '#contact',
}) => {
  if (!cards.length) return null

  return (
    <section
      className={`w-full bg-white pt-[100px] pb-[60px] ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <div className="wrap">
        {(showDownIndicator || title || subtitle) && (
          <div className="text-center flex flex-col items-center mb-14 md:mb-20">
            {showDownIndicator && (
              <div className="mb-12 md:mb-16">
                <DownIndicator />
              </div>
            )}
            {title && (
              <h2 className="d1 text-black mb-5">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="txt max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
        )}
        <div className="relative flex flex-col gap-6 min-[600px]:gap-12 md:gap-16 pb-10">
          {cards.map((card, index) => {
            const topOffset = STICKY_TOP_BASE + index * STICKY_PEEK_OFFSET
            const details = resolveCardDetails(card)

            return (
              <div
                key={card.id}
                className="min-[600px]:sticky"
                style={{
                  top: `${topOffset}px`,
                  zIndex: index + 1,
                }}
              >
                <article className="relative grid grid-cols-1 md:grid-cols-2 bg-white rounded-[4px] overflow-hidden shadow-[10px_11px_37px_-9px_rgba(0,0,0,0.1)]">
                  {/* Left: 1:1 Square Visual */}
                  <div className="relative h-[340px] w-full overflow-hidden bg-surface">
                    <img
                      src={cdnAsset(card.image)}
                      alt={card.imageAlt}
                      className="h-full w-full object-cover object-center"
                      loading="lazy"
                    />
                  </div>

                  {/* Right: Content */}
                  <div className="relative flex flex-col justify-center px-8 py-10 md:px-14 lg:px-16 pr-14 md:pr-20 bg-white">
                    {card.eyebrow && (
                      <p className="spread flex items-center gap-3 text-black mb-4">
                        <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
                        <span>{card.eyebrow}</span>
                      </p>
                    )}

                    <h3 className="text-[28px] sm:text-[32px] lg:text-[36px] font-medium leading-[1.15] tracking-[-0.02em] text-black mb-6 max-w-md">
                      {card.title}
                    </h3>

                    {card.description && (
                      <p className="txt max-w-md mb-6">
                        {card.description}
                      </p>
                    )}

                    {details.length > 0 && (
                      <div className="space-y-4 max-w-md">
                        {details.map((detail, detailIdx) => (
                          <React.Fragment key={`${card.id}-detail-${detailIdx}`}>
                            {detailIdx > 0 && <div className="border-t border-black/10" />}
                            <div>
                              <p className="text-[16px] font-semibold uppercase tracking-[0.06em] text-black mb-1">
                                {detail.label}
                              </p>
                              <p className="text-[16px] font-light leading-[21px] text-muted">
                                {detail.text}
                              </p>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    {card.cta && (
                      <div className="mt-7">
                        <SecondaryButton href={card.cta.href}>
                          {card.cta.label}
                        </SecondaryButton>
                      </div>
                    )}

                    {/* Right-edge vertical progress dashes */}
                    <div
                      className="absolute right-5 md:right-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2"
                      aria-hidden="true"
                    >
                      {cards.map((dotCard, dotIdx) => {
                        const isActive = dotIdx === index
                        return (
                          <span
                            key={dotCard.id}
                            className={`block rounded-full transition-all ${
                              isActive
                                ? 'w-[2.5px] h-7 bg-primary'
                                : 'w-[2px] h-3.5 bg-black/15'
                            }`}
                          />
                        )
                      })}
                    </div>
                  </div>
                </article>
              </div>
            )
          })}
        </div>

        {(ctaHeading || ctaLabel) && (
          <div className="mt-16 md:mt-24 flex flex-col items-center text-center space-y-5">
            {ctaHeading && <h2 className="d1 text-black">{ctaHeading}</h2>}
            {ctaSubtitle && <p className="txt max-w-2xl">{ctaSubtitle}</p>}
            {ctaLabel && (
              <div className="pt-3">
                <PrimaryButton href={ctaHref}>{ctaLabel}</PrimaryButton>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default StackingCardsSection
