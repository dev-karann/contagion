import React from 'react'
import HeroBanner from '@/components/shared/HeroBanner'
import { cdnAsset } from '@/lib/cdn'

export default function ApproachPage() {
  return (
    <HeroBanner
      imageSrc={cdnAsset('/images/Home_Banner.webp')}
      imageAlt="Our Approach"
      eyebrow="OUR APPROACH"
      subtitle="We find the wild tribes that"
      title={
        <>
          MAKE IDEAS
          <br />
          CONTAGIOUS.
        </>
      }
      ctaLabel="Work With Us"
      ctaHref="#contact"
      ctaPosition="below-title"
    />
  )
}
