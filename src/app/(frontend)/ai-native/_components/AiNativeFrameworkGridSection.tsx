import React from 'react'
import Image from 'next/image'
import { cdnAsset } from '@/lib/cdn'

const AI_NATIVE_FRAMEWORK_CARDS = [
  {
    id: 'ai-framework-1',
    title: 'AI-assisted creative production',
    description:
      'Explore creative territories, generate or adapt approved imagery, produce motion and short-form film assets, and accelerate iteration without surrendering originality, consent, or production standards.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'ai-framework-2',
    title: 'Intelligent campaign production',
    description:
      'Develop a master creative idea, then use controlled systems for size, placement, product, language and audience variations with templates, content rules, and asset traceability.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'ai-framework-3',
    title: 'Conversational customer experiences',
    description:
      'Design helpful website and product agents that guide discovery, answer bounded questions, qualify inquiries and escalate when needed—knowing their limits and supporting human teams.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'ai-framework-4',
    title: 'Brand intelligence',
    description:
      'Organize authorized reviews, audience feedback and market signals into recurring themes, useful questions and creative recommendations, distinguishing observation, inference and validation.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'ai-framework-5',
    title: 'Living brand systems and automation',
    description:
      'Connect brand guidance, approved assets and content operations to reduce repetitive production and support consistent work across teams, tailored to your technology and governance.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'ai-framework-6',
    title: 'Responsible by design',
    description:
      'Every AI-enabled project considers rights, confidentiality, consent, data access, security, evaluation and human approval—ensuring human-led creative direction remains central.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

export const AiNativeFrameworkGridSection: React.FC = () => {
  return (
    <section
      data-nav-theme="dark"
      className="w-full bg-black text-white pt-[100px] pb-[100px]"
      aria-label="AI-Native Capabilities Grid"
    >
      <div className="wrap">
        <h2 className="d1 text-white text-center mx-auto mb-12 md:mb-16 max-w-4xl">
          Six ways intelligent technology can serve the brand
        </h2>

        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14">
          {AI_NATIVE_FRAMEWORK_CARDS.map((card) => (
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

export default AiNativeFrameworkGridSection
