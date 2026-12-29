import React from 'react'
import { LogoCarousel, FaqSection } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import SplitFeatureCtaSection from '@/components/shared/SplitFeatureCtaSection'
import ContactIntroSection from './_components/ContactIntroSection'
import SendBriefFormSection from './_components/SendBriefFormSection'
import StartWithProblemSection from './_components/StartWithProblemSection'
import UsefulDetailsSection from './_components/UsefulDetailsSection'

const CONTACT_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Tell us the important parts',
    description:
      'What is the organization and website? Who are you trying to connect with? What must change? Is this a new brand, new product, refresh, campaign, website or AI-enabled experience? What do you already have?',
  },
  {
    number: '02',
    title: 'A useful brief saves time',
    description:
      'Share your intended launch, approximate budget range, decision process, required markets, existing assets and any non-negotiables. A clear starting point lets us propose a realistic approach.',
  },
  {
    number: '03',
    title: 'What happens next',
    description:
      'We review fit, clarify unanswered questions and arrange a discussion where appropriate. A proposal then defines scope, deliverables, timelines, dependencies, fees and commercial terms. Submission does not create a contractual obligation.',
  },
]
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

export default async function ContactPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Contact.webp')}
        mobileImageSrc={cdnAsset('/images/Contact-resp.webp')}
        imageAlt="Contact Contagion"
        eyebrow="LET US TALK"
        subtitle="Got a business challenge"
        title={
          <>
            WORTH
            <br />
            MAKING
            <br />
            CONTAGIOUS?
          </>
        }
        ctaLabel="Send Your Brief"
        ctaHref="#brief"
        ctaPosition="below-title"
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <ContactIntroSection />

      <SendBriefFormSection />

      <PrinciplesStackSection
        items={CONTACT_PRINCIPLES}
        className="!pt-[60px]"
        ariaLabel="How to brief us"
      />

      <StartWithProblemSection />

      <UsefulDetailsSection />

      <SplitFeatureCtaSection
        imageSrc={cdnAsset('/images/homepage-cards-stack-2.webp')}
        imageAlt="Privacy and production note"
        imagePosition="right"
        title={
          <>
            Privacy and
            <br />
            production note
          </>
        }
        description="Before launch, the contact form needs an approved privacy notice, spam protection, consent and data-retention rules, an accessible submission state, and a real email or CRM destination."
        ctaTitle={
          <>
            Make your
            <br />
            business contagious.
          </>
        }
        ctaSubtitle="Start with a short conversation about your brand."
        ctaLabel="Send Your Brief"
        ctaHref="#brief"
        className="!pt-[60px]"
        ariaLabel="Privacy and production note"
      />

      <FaqSection
        items={[
          {
            id: 'start-a-project-faq-1',
            question: 'Do I need a complete brief?',
            answer: 'No. A clear explanation of your challenge is a useful start.',
          },
          {
            id: 'start-a-project-faq-2',
            question: 'Can we discuss a confidential project?',
            answer:
              'Yes. You may leave out confidential information until a suitable agreement is in place, and share the details once it is signed.',
          },
        ]}
      />
    </>
  )
}
