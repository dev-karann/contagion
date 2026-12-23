import React from 'react'
import type { Metadata } from 'next'
import HeroBanner from '@/components/shared/HeroBanner'
import PrivacyPolicyContent from './_components/PrivacyPolicyContent'
import { cdnAsset } from '@/lib/cdn'

export const metadata: Metadata = {
  title: 'Privacy Policy | Contagion',
  description:
    'Learn how Contagion collects, uses, stores, and protects your personal information.',
}

export default function PrivacyPage() {
  return (
    <>
      <HeroBanner
        imageSrc={cdnAsset('/images/Home_Banner.webp')}
        imageAlt="Privacy Policy"
        eyebrow="LEGAL"
        subtitle="How we handle your data"
        title="PRIVACY POLICY."
        className="lg:!h-[640px] lg:!min-h-[640px]"
      />

      <PrivacyPolicyContent />
    </>
  )
}
