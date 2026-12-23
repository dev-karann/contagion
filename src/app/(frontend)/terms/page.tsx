import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import TermsContent from './_components/TermsContent'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Terms and Conditions | Contagion',
  description:
    'Terms and Conditions governing your access to and use of the Contagion website.',
}

export default function TermsPage() {
  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Terms and Conditions"
        eyebrow="LEGAL"
        subtitle="Website terms of use"
        title="TERMS & CONDITIONS."
        className="lg:!h-[640px] lg:!min-h-[640px]"
      />

      <TermsContent />
    </>
  )
}
