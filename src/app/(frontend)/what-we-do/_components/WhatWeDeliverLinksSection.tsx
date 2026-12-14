import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'

const DELIVERABLE_LINKS = [
  { label: 'Brand research and strategy', href: '/what-we-do/brand-strategy' },
  { label: 'Naming and verbal identity', href: '/what-we-do/naming-and-verbal-identity' },
  { label: 'Identity and logo systems', href: '/what-we-do/brand-identity' },
  { label: 'Logos and wordmarks', href: '/what-we-do/logos-and-wordmarks' },
  { label: 'Brand playbooks and guidelines', href: '/what-we-do/brand-playbooks' },
  { label: 'Packaging and range architecture', href: '/what-we-do/packaging' },
  { label: 'Campaigns and content', href: '/what-we-do/campaigns' },
  { label: 'Film and motion', href: '/what-we-do/film-and-motion' },
  { label: 'Digital experiences and commerce', href: '/what-we-do/websites-and-digital' },
  { label: 'AI-native creative production', href: '/ai-native/ai-creative-production-and-films' },
  { label: 'AI agents and automation', href: '/ai-native/conversational-ai-and-agents' },
  { label: 'Brand intelligence and growth', href: '/what-we-do/audience-and-brand-intelligence' },
  { label: 'Growth and activation', href: '/what-we-do/growth-and-activation' },
]

export const WhatWeDeliverLinksSection: React.FC = () => {
  return (
    <section
      className="w-full bg-white pt-[60px] pb-[100px]"
      aria-label="What we deliver"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="d1 text-black">
              What we
              <br />
              deliver
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
            {DELIVERABLE_LINKS.map((item) => (
              <div key={item.label}>
                <SecondaryButton
                  href={item.href}
                  className="!text-[18px] !font-medium"
                >
                  {item.label}
                </SecondaryButton>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default WhatWeDeliverLinksSection
