import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

const AI_NATIVE_DELIVERABLES = [
  { label: 'AI film and visual production', href: '/ai-native/ai-creative-production-and-films' },
  { label: 'Creative asset adaptation', href: '/ai-native/ai-creative-production-and-films' },
  { label: 'Campaign automation design', href: '/ai-native/intelligent-campaign-systems' },
  { label: 'AI customer and website agents', href: '/ai-native/conversational-ai-and-agents' },
  { label: 'Brand sentiment intelligence', href: '/ai-native/intelligent-campaign-systems' },
  { label: 'Brand content workflow automation', href: '/ai-native/brand-workflow-automation' },
  { label: 'Governed creative playbooks', href: '/ai-native/brand-workflow-automation' },
  {
    label: 'AI-enabled product and website interactions',
    href: '/ai-native/ai-ready-digital-experiences',
  },
]

export const AiNativeDeliverablesSection: React.FC = () => {
  return (
    <section className="w-full bg-white pt-[60px] pb-[80px]" aria-label="What we deliver">
      <div className="wrap flex flex-col items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <h2 className="d1 text-black">
              What we
              <br />
              deliver
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6">
            {AI_NATIVE_DELIVERABLES.map((item) => (
              <div key={item.label}>
                <SecondaryButton href={item.href} className="!text-[18px] !font-medium">
                  {item.label}
                </SecondaryButton>
              </div>
            ))}
          </div>
        </div>

        <DownIndicator className="mt-14 md:mt-16" />
      </div>
    </section>
  )
}

export default AiNativeDeliverablesSection
