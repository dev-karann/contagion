'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import FooterTestimonials from './footer/FooterTestimonials'
import FooterContactForm from './footer/FooterContactForm'
import { cdnAsset } from '@/lib/cdn'

export interface FooterProps {
  settings?: {
    instituteLegalName?: string
    campusLocation?: string
    deskPhone?: string
    whatsappPhone?: string
    supportEmail?: string
    googleMapsUrl?: string
    privacyUrl?: string
    termsUrl?: string
    linkedinUrl?: string
    instagramUrl?: string
    facebookUrl?: string
    youtubeUrl?: string
    twitterUrl?: string
  } | null
  cookieConsentEnabled?: boolean
}

const FOOTER_COLUMNS = [
  {
    title: 'What We Do',
    links: [
      { label: 'Brand Strategy', href: '/what-we-do/brand-strategy' },
      { label: 'Brand Identity', href: '/what-we-do/brand-identity' },
      { label: 'Packaging', href: '/what-we-do/packaging' },
      { label: 'Campaigns', href: '/what-we-do/campaigns' },
      { label: 'Film and Motion', href: '/what-we-do/film-and-motion' },
      { label: 'Websites', href: '/what-we-do/websites-and-digital' },
    ],
  },
  {
    title: 'AI-Native',
    links: [
      { label: 'AI Creative Production', href: '/ai-native' },
      { label: 'Campaign Systems', href: '/ai-native' },
      { label: 'Workflow Automation', href: '/ai-native' },
      { label: 'AI Agents', href: '/ai-native' },
    ],
  },
  {
    title: 'Solutions',
    links: [
      { label: 'Launch a Brand', href: '/solutions' },
      { label: 'Reinvent a Brand', href: '/solutions' },
      { label: 'Launch a Product', href: '/solutions' },
      { label: 'Grow My Brand', href: '/solutions' },
    ],
  },
  {
    title: 'Studio',
    links: [
      { label: 'Work', href: '/work' },
      { label: 'About', href: '/about' },
      { label: 'Approach', href: '/approach' },
      { label: 'Thinking', href: '/thinking' },
      { label: 'Start a Project', href: '/start-a-project' },
    ],
  },
]

export const Footer: React.FC<FooterProps> = ({ settings, cookieConsentEnabled }) => {
  const pathname = usePathname()
  if (pathname.startsWith('/account/assessment/studio')) {
    return null
  }

  const privacyUrl = settings?.privacyUrl || '/privacy'
  const termsUrl = settings?.termsUrl || '/terms'
  const linkedinUrl = settings?.linkedinUrl || 'https://in.linkedin.com'
  const instagramUrl = settings?.instagramUrl || 'https://www.instagram.com'
  const facebookUrl = settings?.facebookUrl || 'https://www.facebook.com'

  return (
    <>
      <FooterTestimonials />
      <FooterContactForm />

      {/* Section 3: Wave Background + Black Footer Card */}
      <footer
        data-nav-theme="light"
        className="relative w-full bg-white pt-24 md:pt-44 overflow-x-clip pointer-events-none"
      >
        <img
          src={cdnAsset('/images/Footer bg.webp')}
          alt=""
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 w-full h-auto pointer-events-none select-none"
          loading="lazy"
        />

        <div className="relative z-10 wrap pointer-events-auto">
          <div className="bg-black text-white px-7 sm:px-12 md:px-16 pt-12 md:pt-16 pb-8">
            {/* Top Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12">
              {/* Brand Info */}
              <div className="lg:col-span-4 space-y-5">
                <Link href="/" aria-label="Contagion Home" className="inline-block">
                  <Image
                    src="/Contagion Logo White.svg"
                    alt="Contagion"
                    width={260}
                    height={38}
                    className="w-[260px] h-auto"
                  />
                </Link>
                <p className="text-[16px] font-light leading-[22px] text-white max-w-xs">
                  A people-first brand design and video studio, Pune, India. Founded 2022. A studio of Qquench Media Pvt. Ltd.
                </p>
              </div>

              {/* 4 Navigation Columns */}
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
                {FOOTER_COLUMNS.map((col) => (
                  <div key={col.title}>
                    <h3 className="text-[14px] font-semibold text-white mb-4">
                      {col.title}
                    </h3>
                    <ul className="flex flex-col gap-1">
                      {col.links.map((link) => (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className="text-[12px] font-light text-white/85 hover:text-primary transition-colors"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-white/15 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <Link href="/" aria-label="Contagion Home" className="shrink-0">
                <Image
                  src="/Contagion Logo White.svg"
                  alt="Contagion"
                  width={110}
                  height={16}
                  className="h-[16px] w-auto"
                />
              </Link>

              <p className="text-[10px] text-[var(--footer-muted)] text-center leading-relaxed">
                All Rights Reserved by © 2015–{new Date().getFullYear()} Qquench Media | Design and developed by Qquench |{' '}
                <Link href={termsUrl} className="hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>{' '}
                |{' '}
                <Link href={privacyUrl} className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
                {cookieConsentEnabled && (
                  <>
                    {' '}
                    |{' '}
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          window.dispatchEvent(new CustomEvent('si:open-cookie-settings'))
                        }
                      }}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      Cookie Settings
                    </button>
                  </>
                )}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-7 h-7 rounded-full bg-primary text-black flex items-center justify-center text-[11px] font-bold hover:opacity-85 transition-opacity"
                >
                  in
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center hover:opacity-85 transition-opacity"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center text-[12px] font-bold hover:opacity-85 transition-opacity"
                >
                  f
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

export default Footer
