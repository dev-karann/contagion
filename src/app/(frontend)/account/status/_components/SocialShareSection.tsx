'use client'

import React, { useState } from 'react'
import Label from '@/components/ui/Label'
import { Check, ExternalLink } from 'lucide-react'
import {
  recordSocialShareAction,
  SocialPlatform,
} from '@/app/(frontend)/_actions/studentAuth'

interface SocialShareSectionProps {
  initialShares?: {
    linkedin?: boolean
    whatsapp?: boolean
    twitter?: boolean
    facebook?: boolean
    instagram?: boolean
  }
}

const PLATFORMS: Array<{
  id: SocialPlatform
  label: string
  url: string
}> = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwww.studioincubator.com%2Fai-product-design-agentic-ai',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    url: `https://api.whatsapp.com/send?text=${encodeURIComponent("I've been selected for the Professional Certificate Programme in AI Product Design & Agentic AI at Studio Incubator, Pune! Check it out: https://www.studioincubator.com/ai-product-design-agentic-ai")}`,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: 'https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fwww.studioincubator.com%2Fai-product-design-agentic-ai',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/studio_incubator/',
  },
]

export default function SocialShareSection({ initialShares }: SocialShareSectionProps) {
  const [shares, setShares] = useState<Record<SocialPlatform, boolean>>({
    linkedin: initialShares?.linkedin ?? false,
    whatsapp: Boolean(initialShares?.whatsapp || initialShares?.twitter),
    facebook: initialShares?.facebook ?? false,
    instagram: initialShares?.instagram ?? false,
  })
  const [pendingPlatform, setPendingPlatform] = useState<SocialPlatform | null>(null)

  const sharedCount = [shares.linkedin, shares.whatsapp, shares.facebook, shares.instagram].filter(Boolean).length
  const earnedAmount = Math.min(2000, sharedCount * 500)

  const handleShareClick = async (platform: SocialPlatform, shareUrl: string) => {
    // 1. Open the share link in a new window/tab
    if (typeof window !== 'undefined') {
      window.open(shareUrl, '_blank', 'noopener,noreferrer')
    }

    // 2. If already credited, skip backend write
    if (shares[platform]) return

    setPendingPlatform(platform)
    try {
      const res = await recordSocialShareAction(platform)
      if (res.success && res.socialShares) {
        setShares({
          linkedin: Boolean(res.socialShares.linkedin),
          whatsapp: Boolean(res.socialShares.whatsapp || res.socialShares.twitter),
          facebook: Boolean(res.socialShares.facebook),
          instagram: Boolean(res.socialShares.instagram),
        })
      }
    } catch (err) {
      console.error('Failed to record social share:', err)
    } finally {
      setPendingPlatform(null)
    }
  }

  return (
    <div id="social-share" className="card flex flex-col gap-3.5 p-7 !border-yellow/70 !bg-yellow/25 scroll-mt-24 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <Label variant="ink">Share and earn up to ₹2,000</Label>
        <span className="text-2xs font-semibold px-2 py-0.5 rounded-full bg-white text-[var(--ink)] border border-[var(--ink)]/15 shadow-2xs font-mono">
          {sharedCount === 4
            ? '✓ Full ₹2,000 Earned'
            : `₹${earnedAmount.toLocaleString('en-IN')} of ₹2,000 earned`}
        </span>
      </div>

      <p className="text-[14.5px] text-fg-2 leading-relaxed">
        Earn <strong className="text-[var(--ink)] font-semibold">₹500 for each platform</strong> you share your selection on. Credits are immediately deducted from your tuition fee.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {PLATFORMS.map((p) => {
          const isShared = shares[p.id]
          const isBusy = pendingPlatform === p.id

          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleShareClick(p.id, p.url)}
              disabled={isBusy}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                isShared
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-700'
                  : 'bg-white hover:bg-slate-50 text-[var(--ink)] border border-[var(--line-2)] hover:border-[var(--ink)]/40'
              }`}
            >
              {isShared ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                  <span>{p.label} (+₹500)</span>
                </>
              ) : (
                <>
                  <span>{p.label}</span>
                  <ExternalLink className="w-3 h-3 text-[var(--dim)]" />
                </>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
