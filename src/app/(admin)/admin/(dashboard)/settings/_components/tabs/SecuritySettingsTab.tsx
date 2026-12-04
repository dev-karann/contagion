'use client'

import React from 'react'
import Link from 'next/link'
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
} from 'lucide-react'
import { CampusSettingsFormData } from '../types'

export interface SecuritySettingsTabProps {
  formData: CampusSettingsFormData
  setFormData: React.Dispatch<React.SetStateAction<CampusSettingsFormData>>
  isEditMode: boolean
}

export const SecuritySettingsTab: React.FC<SecuritySettingsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
          <ShieldCheck className="w-4 h-4 text-[var(--ink)]" />
          <h2 className="text-sm font-bold text-[var(--ink)]">Authentication & Verification Policies</h2>
        </div>

        <div className="space-y-4">
          <label className="flex items-start gap-3 p-4 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)] cursor-pointer">
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={formData.mandatoryVerification}
              onChange={(e) => setFormData({ ...formData, mandatoryVerification: e.target.checked })}
              className="mt-1 rounded border-[var(--line-2)] text-[var(--ink)] focus:ring-0"
            />
            <div>
              <span className="text-xs font-bold text-[var(--ink)]">
                Mandatory Phone / Email Verification Gating
              </span>
              <p className="text-2xs text-[var(--fg-3)] mt-0.5 leading-relaxed">
                When enabled, applicant accounts remain in pending state until verifying their phone via WhatsApp or email OTP.
              </p>
            </div>
          </label>

          <div className="flex items-start gap-3 p-4 rounded-xl border border-[var(--line-2)] bg-emerald-50/50">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold text-emerald-900">
                Bcrypt Password Hashing (Salt Rounds: 12)
              </span>
              <p className="text-2xs text-emerald-800 mt-0.5 leading-relaxed">
                All candidate and administrative credentials are cryptographically hashed using standard Bcrypt with work factor 12.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl border border-[var(--line-2)] bg-blue-50/50">
            <Lock className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <span className="text-xs font-bold text-blue-900">
                Secure HttpOnly JWT Session Tokens
              </span>
              <p className="text-2xs text-blue-800 mt-0.5 leading-relaxed">
                Admin session cookies use HttpOnly, SameSite=Lax, and Secure flags to protect against XSS and token exfiltration.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink)] hover:underline"
          >
            <span>Manage Administrative Users & Roles</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
