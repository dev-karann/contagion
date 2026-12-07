import React from 'react'
import { LogoCarousel } from '@/components/shared'
import HeroBanner from '@/components/shared/HeroBanner'
import CenteredIntroSection from '@/components/shared/CenteredIntroSection'
import PrinciplesStackSection, { PrincipleItem } from '@/components/shared/PrinciplesStackSection'
import DeliverablesTagsSection from '@/components/shared/DeliverablesTagsSection'
import GoldFeatureSection from '@/components/shared/GoldFeatureSection'
import OriginalsSection from '../../_components/OriginalsSection'
import { getAllWebsiteSectionsAction } from '@/app/(admin)/_actions/websiteSectionActions'
import { cdnAsset } from '@/lib/cdn'

const FILM_MOTION_PRINCIPLES: PrincipleItem[] = [
  {
    number: '01',
    title: 'Give the film a reason to exist',
    description:
      'We begin with the role of the film: introduce a brand, explain a product, launch a campaign, create consideration or make a compelling emotional connection. Narrative, format and distribution determine the treatment.',
  },
  {
    number: '02',
    title: 'Design a recognizable motion language',
    description:
      'Typography, transitions, composition, sound, pacing and visual style should express the brand consistently. A single film can inform a modular family of short and long edits.',
  },
  {
    number: '03',
    title: 'Choose production techniques deliberately',
    description:
      'Live action, animation, motion graphics, AI-assisted generation or hybrid production can be considered based on creative quality, rights, privacy, feasibility and budget. Human direction and review remain essential.',
  },
]

const FILM_MOTION_DELIVERABLES: string[][] = [
  [
    'Creative concepts and scripts',
    '2D and 3D motion direction',
    'Social and campaign edits',
  ],
  [
    'Localization and format adaptation',
    'Storyboards and visual treatments',
    'Explainer and product films',
  ],
  [
    'AI-assisted and hybrid films',
    'Delivery formats and production specifications',
  ],
]

export default async function FilmAndMotionPage() {
  const sectionsData = await getAllWebsiteSectionsAction().catch(() => null)

  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Film and Motion"
        eyebrow="WHAT WE DO"
        subtitle="Move people,"
        title={
          <>
            NOT JUST
            <br />
            <span className="text-primary">PIXELS.</span>
          </>
        }
      />

      <LogoCarousel items={sectionsData?.hiredBy?.items} />

      <CenteredIntroSection
        text="Film and motion can make a complex idea instantly felt. We blend concept, writing, art direction, animation and production to create distinctive stories in the formats where audiences encounter them."
        ctaLabel="Talk About Film, Motion"
        ctaHref="#contact"
        hideChevronsOnMobile
        className="!pb-[60px]"
        ariaLabel="Film and motion introduction"
      />

      <PrinciplesStackSection
        items={FILM_MOTION_PRINCIPLES}
        showDownIndicator
        className="!pt-[60px] !pb-[60px]"
        ariaLabel="Film and motion principles"
      />

      <DeliverablesTagsSection rows={FILM_MOTION_DELIVERABLES} />

      <GoldFeatureSection
        title={
          <>
            Who this is
            <br />
            built for
          </>
        }
        description="Brands that need an idea to move, explain, entertain or communicate across fast-changing media. The engagement begins with the business decision, not with a predetermined package. A technically impressive video without a convincing idea is expensive decoration. The format must follow the audience, message, duration and placement."
        imageAlt="Who this is built for"
        ariaLabel="Who this is built for"
      />

      <OriginalsSection />
    </>
  )
}
