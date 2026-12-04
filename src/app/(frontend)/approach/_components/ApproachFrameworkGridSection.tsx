import React from 'react'
import Image from 'next/image'
import { cdnAsset } from '@/lib/cdn'

const FRAMEWORK_CARDS = [
  {
    id: 'sense',
    title: 'SENSE: Listen before claiming to understand',
    description:
      'We begin by examining the brief, audience and context. Interviews, desk research, competitive analysis, customer journeys, brand audits and other methods are chosen when relevant. We record sources, gaps and assumptions rather than presenting hypotheses as established evidence.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'think',
    title: 'THINK: Choose a direction with reasons',
    description:
      'Positioning, audience focus, identity territories and messaging frameworks must reflect actual decisions. We show why a direction fits the brief and where alternative choices may perform differently.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'make',
    title: 'MAKE: Design for real-world applications',
    description:
      'We develop the creative system and representative applications, testing legibility, production needs, responsive behavior, accessibility and consistent recognition. The work is reviewed at agreed milestones.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'spread',
    title: 'SPREAD: Activate and learn',
    description:
      'We prepare rollout assets, handover guidance and practical measurement questions. Activation may include campaigns, content systems, websites, packaging or AI-assisted workflows. Distribution, media placement and performance reporting are only included if specifically scoped.',
    image: '/images/homepage-cards-stack-4.webp',
  },
]

export const ApproachFrameworkGridSection: React.FC = () => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label="Sense, Think, Make, Spread"
    >
      <div className="wrap">
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14">
          {FRAMEWORK_CARDS.map((card) => (
            <article key={card.id} className="group flex flex-col">
              <div className="relative w-full aspect-square overflow-hidden bg-charcoal mb-5">
                <Image
                  src={cdnAsset(card.image)}
                  alt={card.title}
                  fill
                  sizes="(max-width: 767px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <h2 className="text-[28px] font-normal text-white leading-snug mb-2">
                {card.title}
              </h2>

              <p className="text-[16px] text-white/75 leading-relaxed">
                {card.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ApproachFrameworkGridSection
