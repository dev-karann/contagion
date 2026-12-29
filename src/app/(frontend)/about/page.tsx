import React from 'react'
import Image from 'next/image'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import PassItOnSection from '@/components/shared/PassItOnSection'
import DeliverablesStackSection, { DeliverableItem } from '@/components/shared/DeliverablesStackSection'
import AboutBeliefsSection from './_components/AboutBeliefsSection'
import ConnectedCapabilitySection from './_components/ConnectedCapabilitySection'
import AboutPrinciplesSection from './_components/AboutPrinciplesSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const DELIVERABLE_ICON = (
  <Image
    src="/icons/Vector.svg"
    alt=""
    width={25}
    height={25}
    className="w-[25px] h-[25px] object-contain"
  />
)

const DELIVERABLES: DeliverableItem[] = [
  { id: 'philosophy', text: 'Brand philosophy and point of view', icon: DELIVERABLE_ICON },
  { id: 'team', text: 'Team and collaborator biographies (pending confirmation)', icon: DELIVERABLE_ICON },
  { id: 'identity', text: 'Original identity and history', icon: DELIVERABLE_ICON },
  { id: 'parent', text: 'Parent relationship disclosure', icon: DELIVERABLE_ICON },
  { id: 'values', text: 'Values and working principles', icon: DELIVERABLE_ICON },
  { id: 'credentials', text: 'Real verified credentials', icon: DELIVERABLE_ICON },
]

export default async function AboutPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/About.webp')}
        mobileImageSrc={cdnAsset('/images/About-resp.webp')}
        imageAlt="About Contagion"
        eyebrow="WHO WE ARE"
        subtitle="Virality is not born."
        title={
          <>
            IT IS
            <br />
            <span className="text-gold">MADE.</span>
          </>
        }
        ctaLabel="Meet Us Through a Brief"
        ctaHref="#contact"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <AboutBeliefsSection />

      <PassItOnSection
        intro="An original CONTAGION expression from the early identity. It captures our belief that the most effective ideas are not pushed endlessly; they become meaningful enough for people to share."
        showBottomCta={false}
      />

      <DeliverablesStackSection
        title={
          <>
            What
            <br />
            we deliver
          </>
        }
        items={DELIVERABLES}
      />

      <ConnectedCapabilitySection />

      <AboutPrinciplesSection />

      <FaqSection
        items={[
          {
            id: 'about-faq-1',
            question: 'Where is CONTAGION based?',
            answer:
              'CONTAGION operates internationally and is part of Qquench Media Pvt. Ltd., based in Pune, India.',
          },
          {
            id: 'about-faq-2',
            question: 'Are CONTAGION and Qquench the same brand?',
            answer:
              "No. CONTAGION is a distinct creative venture under Qquench Media Pvt. Ltd. It draws on the parent team's experience, but it has its own identity, focus and work.",
          },
        ]}
      />
    </>
  )
}
