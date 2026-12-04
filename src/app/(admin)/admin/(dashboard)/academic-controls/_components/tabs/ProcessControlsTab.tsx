'use client'

import React from 'react'
import Link from 'next/link'
import { Video, IndianRupee, ShieldCheck, Info } from 'lucide-react'
import { ProcessControlsFormData } from '../types'

interface ProcessControlsTabProps {
  formData: ProcessControlsFormData
  setFormData: React.Dispatch<React.SetStateAction<ProcessControlsFormData>>
  isEditMode: boolean
}

export const ProcessControlsTab: React.FC<ProcessControlsTabProps> = ({
  formData,
  setFormData,
  isEditMode,
}) => {
  return (
    <div className="space-y-6 font-sans animate-in fade-in duration-150">
      {/* 1. Candidate Video Interview & Retake Limits */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
              <Video className="w-4 h-4 text-amber-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">Candidate Video Interview &amp; Retake Limits</h2>
              <p className="text-[11px] text-[var(--fg-3)]">
                Applicant video session time limits, recommended answer targets, and retake duration rules for adaptive assessments.
              </p>
            </div>
          </div>
          <span className="font-mono text-2xs uppercase tracking-wider bg-[var(--yellow)]/30 text-[var(--ink)] px-2.5 py-1 rounded-full border border-[var(--yellow)] font-semibold">
            Assessment Step 15
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Session Window for Retakes (Minutes)
            </label>
            <input
              type="number"
              min={1}
              max={60}
              disabled={!isEditMode}
              value={formData.assessmentVideoSessionLimitMinutes}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  assessmentVideoSessionLimitMinutes: Number(e.target.value) || 10,
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Default: 10 minutes</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Target Minimum Duration (Seconds)
            </label>
            <input
              type="number"
              min={15}
              max={300}
              disabled={!isEditMode}
              value={formData.assessmentVideoMinDurationSeconds}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  assessmentVideoMinDurationSeconds: Number(e.target.value) || 120,
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">
              Recommended response length (e.g. 120s = 2 min)
            </span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Maximum Recording Per Take (Seconds)
            </label>
            <input
              type="number"
              min={30}
              max={600}
              disabled={!isEditMode}
              value={formData.assessmentVideoMaxDurationSeconds}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  assessmentVideoMaxDurationSeconds: Number(e.target.value) || 150,
                })
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">
              Auto-stop limit per take (e.g. 150s = 2.5 min)
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-2xs text-[var(--fg-2)]">
          <Info className="w-4 h-4 text-[var(--blue-link)] flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            These parameters govern live in-browser webcam recording on desktop, the native camera capture flow on mobile, and the QR mobile hand-off recording page (<code className="font-mono bg-white px-1.5 py-0.5 rounded border border-[var(--line)]">/record/[token]</code>).
          </p>
        </div>
      </div>

      {/* 2. Tuition & Milestone Baseline Defaults */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
              <IndianRupee className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--ink)]">Tuition &amp; Milestone Baseline</h2>
                <span className="text-3xs font-mono uppercase tracking-wider text-[var(--fg-3)] bg-[var(--canvas-subtle)] px-2 py-0.5 rounded-md border border-[var(--line-2)] font-semibold">
                  Institute Defaults
                </span>
              </div>
              <p className="text-[11px] text-[var(--fg-3)] mt-0.5">
                Institute-wide baseline pricing presets used for new cohort templates and public fee ladder calculations.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Standard Tuition Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              disabled={!isEditMode}
              value={formData.standardFee}
              onChange={(e) => setFormData({ ...formData, standardFee: Number(e.target.value) || 150000 })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Nominal full fee (e.g. ₹1,50,000)</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Launch Offer Floor Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              disabled={!isEditMode}
              value={formData.launchOfferFee}
              onChange={(e) => setFormData({ ...formData, launchOfferFee: Number(e.target.value) || 130000 })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-emerald-700 font-medium mt-1 block">Baseline for candidate deductions (Default: ₹1,30,000)</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Seat Reservation Deposit (₹)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              disabled={!isEditMode}
              value={formData.depositAmount}
              onChange={(e) => setFormData({ ...formData, depositAmount: Number(e.target.value) || 10000 })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Admissions lock fee (e.g. ₹10,000)</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              Max Milestone Credits Ceiling (₹)
            </label>
            <input
              type="number"
              min={0}
              step={500}
              disabled={!isEditMode}
              value={formData.maxMilestoneCredits}
              onChange={(e) => setFormData({ ...formData, maxMilestoneCredits: Number(e.target.value) || 10000 })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Deductible credit ceiling (e.g. ₹10,000)</span>
          </div>

          <div>
            <label className="block text-2xs font-mono uppercase tracking-wider text-[var(--fg-3)] mb-1.5 font-semibold">
              UI/UX Foundation Add-on Fee (₹)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              disabled={!isEditMode}
              value={formData.uiuxAddonFee}
              onChange={(e) => setFormData({ ...formData, uiuxAddonFee: Number(e.target.value) || 20000 })}
              className="w-full px-3.5 py-2 rounded-lg border border-[var(--line-2)] bg-white text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--yellow)] disabled:bg-[var(--canvas-subtle)] disabled:text-[var(--fg-2)]"
            />
            <span className="text-[11px] text-[var(--dim)] mt-1 block">Optional module tuition (e.g. ₹20,000)</span>
          </div>
        </div>
      </div>

      {/* 3. Admissions Desk & Gating Policy */}
      <div className="bg-white rounded-2xl border border-[var(--line-2)] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-700">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--ink)]">Admissions Gating &amp; Access Controls</h2>
              <p className="text-[11px] text-[var(--fg-3)]">
                Control gating enforcement between account creation, admissions desk verification, and syllabus cards access.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className={`flex items-start gap-3 p-3.5 rounded-xl border border-[var(--line-2)] bg-[var(--canvas-subtle)]/60 ${
            !isEditMode ? 'cursor-not-allowed opacity-80' : 'cursor-pointer select-none'
          }`}>
            <input
              type="checkbox"
              disabled={!isEditMode}
              checked={formData.mandatoryVerification}
              onChange={(e) => setFormData({ ...formData, mandatoryVerification: e.target.checked })}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[var(--ink)] focus:ring-0 focus:border-[var(--yellow)]"
            />
            <div>
              <span className="text-xs font-bold text-[var(--ink)] block">
                Require Admissions Desk Verification to Unlock Foundational Cards
              </span>
              <p className="text-[11.5px] text-[var(--fg-2)] mt-0.5 leading-relaxed">
                When enabled, newly registered applicants start in Stage 1 (<code className="font-mono bg-white px-1 py-0.2 rounded border border-[var(--line)]">pending_verification</code>) and cannot read foundational cards until an admissions staff member clicks &ldquo;Approve Verification&rdquo; in the candidate dossier.
              </p>
            </div>
          </label>
        </div>
      </div>
    </div>
  )
}
