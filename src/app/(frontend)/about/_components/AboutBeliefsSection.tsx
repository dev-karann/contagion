import React from 'react'
import Image from 'next/image'
import PrimaryButton from '@/components/ui/PrimaryButton'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

const BELIEF_CARDS = [
  {
    id: 'connect-tribes',
    title: 'Connect to your tribes',
    description:
      'The idea of a tribe is not an age group or a stereotype. It is a community formed around values, interests, language, relationships and shared meaning. We help businesses understand those connections and create work that belongs in them.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'people-build-business',
    title: 'The people build your business',
    description:
      'A founder has a vision. A team brings it to life. Customers choose whether it deserves a place in their world. Our job is to uncover that shared space and express it with originality and care.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'creative-craft',
    title: 'Creative craft with mature experience',
    description:
      'CONTAGION is a distinct creative venture under Qquench Media Pvt. Ltd. The parent team brings more than two decades of cross-disciplinary design and digital-delivery experience. That experience supports our ambition but does not mean CONTAGION itself has existed for 25 years.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'relationship-technology',
    title: 'A different relationship with technology',
    description:
      'We are enthusiastic about intelligent tools because they allow more exploration, adaptation and scale. But tools are not strategy, and speed is not a substitute for judgment. Human curiosity and creative accountability remain at the center.',
    image: '/images/homepage-cards-stack-4.webp',
  },
]

export const AboutBeliefsSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[100px] pb-[60px]" aria-label="About Contagion">
      <div className="wrap flex flex-col items-center">
        {/* Top Intro */}
        <p className="txt !text-[18px] text-center max-w-3xl mb-8">
          CONTAGION began in 2022 with a belief that the right creative idea can travel because it
          means something to people. We are a research-led creative company grounded in human
          understanding, expressive design and the conviction that a brand should connect with its
          people before asking them to become its audience.
        </p>

        <div className="mb-14 md:mb-20">
          <PrimaryButton href="#contact">Lets connect</PrimaryButton>
        </div>

        {/* 2x2 Cards Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14">
          {BELIEF_CARDS.map((card) => (
            <article key={card.id} className="group flex flex-col">
              <div className="relative w-full aspect-square overflow-hidden bg-surface mb-5">
                <Image
                  src={cdnAsset(card.image)}
                  alt={card.title}
                  fill
                  sizes="(max-width: 767px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <h2 className="text-[28px] font-normal text-black leading-snug mb-2">
                {card.title}
              </h2>

              <p className="text-[16px] text-black/80 leading-relaxed">
                {card.description}
              </p>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}

export default AboutBeliefsSection
