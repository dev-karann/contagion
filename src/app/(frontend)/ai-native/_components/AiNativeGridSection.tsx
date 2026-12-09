import React from 'react'
import Image from 'next/image'
import DownIndicator from '@/components/ui/DownIndicator'
import { cdnAsset } from '@/lib/cdn'

const AI_NATIVE_CARDS = [
  {
    id: 'ai-native-1',
    title: 'AI Brand & Product Strategy',
    description:
      'Positioning, value propositions, and go-to-market narratives built for AI-first products, platforms, and workflows.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'ai-native-2',
    title: 'Agentic & Conversational UX',
    description:
      'Human-centered interfaces, prompt-to-action flows, and trust-building patterns for copilots, agents, and adaptive software.',
    image: '/images/homepage-cards-stack-2.webp',
  },
  {
    id: 'ai-native-3',
    title: 'Generative Content Systems',
    description:
      'Scalable visual languages, brand guardrails, and multimodal production pipelines that keep quality high at speed.',
    image: '/images/homepage-cards-stack-3.webp',
  },
  {
    id: 'ai-native-4',
    title: 'AEO & AI Search Visibility',
    description:
      'Structured content, entity clarity, and answer-engine optimization so your brand is accurately cited and recommended.',
    image: '/images/homepage-cards-stack-4.webp',
  },
  {
    id: 'ai-native-5',
    title: 'Design Systems for AI',
    description:
      'Modular component libraries, streaming states, confidence cues, and feedback loops engineered for dynamic outputs.',
    image: '/images/homepage-cards-stack-1.webp',
  },
  {
    id: 'ai-native-6',
    title: 'AI Workflow Enablement',
    description:
      'Practical creative and operational workflows that help teams adopt AI tools without losing craft, voice, or rigor.',
    image: '/images/homepage-cards-stack-2.webp',
  },
]

export const AiNativeGridSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[40px] pb-[60px]" aria-label="AI-Native Capabilities">
      <div className="wrap flex flex-col items-center">
        {/* 2x3 Cards Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12 md:gap-x-10 md:gap-y-14">
          {AI_NATIVE_CARDS.map((card) => (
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

        <DownIndicator className="mt-12 md:mt-16" />
      </div>
    </section>
  )
}

export default AiNativeGridSection
