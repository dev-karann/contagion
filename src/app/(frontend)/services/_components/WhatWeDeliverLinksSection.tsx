import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'

const DELIVERABLE_LINKS = [
  { label: 'Brand research and strategy', href: '/services/brand-strategy' },
  { label: 'Naming and verbal identity', href: '/services/naming-verbal-identity' },
  { label: 'Identity and logo systems', href: '/services/brand-identity' },
  { label: 'Logos and wordmarks', href: '/services/logos-wordmarks' },
  { label: 'Brand playbooks and guidelines', href: '/services/brand-playbooks' },
  { label: 'Packaging and range architecture', href: '/services/packaging' },
  { label: 'Campaigns and content', href: '/services/campaigns' },
  { label: 'Film and motion', href: '/services/films-motion' },
  { label: 'Digital experiences and commerce', href: '/services/web-digital' },
  { label: 'AI-native creative production', href: '/ai-native/ai-creative-production-and-films' },
  { label: 'AI agents and automation', href: '/ai-native/conversational-ai-and-agents' },
  { label: 'Brand intelligence and growth', href: '/services/sentiment-intelligence' },
  { label: 'Growth and activation', href: '/services/growth-activation' },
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
