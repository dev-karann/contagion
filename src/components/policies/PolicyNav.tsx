'use client'

import React from 'react'
import Link from 'next/link'
import Chip from '@/components/ui/Chip'

export type PolicyType = 'terms' | 'privacy' | 'payment-policy' | 'refund-policy'

export interface PolicyNavProps {
  current: PolicyType
  className?: string
}

export const POLICIES: { id: PolicyType; label: string; href: string }[] = [
  { id: 'refund-policy', label: 'Cancellation and refund policy', href: '/refund-policy' },
  { id: 'payment-policy', label: 'Fees and payment policy', href: '/payment-policy' },
  { id: 'terms', label: 'Terms and conditions', href: '/terms' },
  { id: 'privacy', label: 'Privacy policy', href: '/privacy' },
]

export const PolicyNav: React.FC<PolicyNavProps> = ({ current, className = '' }) => {
  return (
    <nav className={`mt-8 flex flex-wrap gap-2 ${className}`.trim()} aria-label="Policies">
      {POLICIES.map((p) => {
        const isActive = p.id === current
        return (
          <Link key={p.id} href={p.href} aria-current={isActive ? 'page' : undefined}>
            <Chip variant={isActive ? 'light-yellow' : 'neutral'} className="cursor-pointer">
              {p.label}
            </Chip>
          </Link>
        )
      })}
    </nav>
  )
}

export default PolicyNav
