import React from 'react'

export interface DirectionCardItem {
  number: string
  text: string
}

export interface DirectionDeliverablesSectionProps {
  title: React.ReactNode
  points: string[]
  cardsHeading: React.ReactNode
  cards: DirectionCardItem[]
  ariaLabel?: string
}

export const DirectionDeliverablesSection: React.FC<DirectionDeliverablesSectionProps> = ({
  title,
  points,
  cardsHeading,
  cards,
  ariaLabel = 'From direction to usable deliverables',
}) => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label={ariaLabel}
    >
      <div className="wrap">
        {/* Top Split Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-start mb-20 md:mb-28">
          <div>
            <h2 className="d1 text-white">{title}</h2>
          </div>

          <div className="border-l border-[var(--mint-bright)] pl-6 md:pl-8 divide-y divide-[var(--muted-dark)]">
            {points.map((point, idx) => (
              <p
                key={idx}
                className="py-5 first:pt-0 last:pb-0 text-[16px] text-white/85 leading-relaxed"
              >
                {point}
              </p>
            ))}
          </div>
        </div>

        {/* Bottom 3-Card Grid */}
        <h2 className="d1 text-white text-center mb-12 md:mb-14">{cardsHeading}</h2>

        <div className="flex flex-wrap justify-center gap-4 md:gap-5">
          {cards.map((card) => (
            <article
              key={card.number}
              className="w-full min-[650px]:w-[300px] lg:w-auto lg:flex-1 bg-[var(--surface-dark)] p-7 md:p-8 flex flex-col justify-between min-h-[200px]"
            >
              <p className="spread text-white mb-6">{card.number}</p>
              <p className="text-[18px] text-white leading-snug">{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default DirectionDeliverablesSection
