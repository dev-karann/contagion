import React from 'react'
import SecondaryButton from '@/components/ui/SecondaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

const SPECIALIST_CAPABILITIES = [
  { label: 'AI Creative Production & Films', href: '/ai-native/ai-creative-production-and-films' },
  { label: 'Brand Workflow Automation', href: '/ai-native/brand-workflow-automation' },
  { label: 'Conversational AI and Agents', href: '/ai-native/conversational-ai-and-agents' },
  { label: 'Intelligent Campaign Systems', href: '/ai-native/intelligent-campaign-systems' },
  { label: 'AI-Ready Digital Experiences', href: '/ai-native/ai-ready-digital-experiences' },
  { label: 'Audience and Brand Intelligence', href: '/ai-native/intelligent-campaign-systems' },
]

export interface AiNativeSpecialistCapabilitiesSectionProps {
  title?: React.ReactNode
  items?: { label: string; href: string }[]
  showDownIndicator?: boolean
  ariaLabel?: string
}

export const AiNativeSpecialistCapabilitiesSection: React.FC<
  AiNativeSpecialistCapabilitiesSectionProps
> = ({
  title = (
    <>
      Explore our AI-
      <br />
      native specialist
      <br />
      capabilities
    </>
  ),
  items = SPECIALIST_CAPABILITIES,
  showDownIndicator = true,
  ariaLabel = 'Explore our AI-native specialist capabilities',
}) => {
  return (
    <section className="w-full bg-white pt-[80px] pb-[80px]" aria-label={ariaLabel}>
      <div className="wrap flex flex-col items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-6">
            <h2 className="d1 text-black">{title}</h2>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-8">
            {items.map((item) => (
              <div key={item.label}>
                <SecondaryButton href={item.href} className="!text-[18px] !font-medium">
                  {item.label}
                </SecondaryButton>
              </div>
            ))}
          </div>
        </div>

        {showDownIndicator && <DownIndicator className="mt-14 md:mt-16" />}
      </div>
    </section>
  )
}

export default AiNativeSpecialistCapabilitiesSection
