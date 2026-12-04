'use client'

import React from 'react'
import Image from 'next/image'
import { ImageIcon } from 'lucide-react'
import { CustomSelect } from '@/components/ui/form/CustomSelect'

export interface ProfileTabProps {
  isEditMode: boolean
  name: string
  setName: (val: string) => void
  email: string
  setEmail: (val: string) => void
  phone: string
  setPhone: (val: string) => void
  linkedin: string
  setLinkedin: (val: string) => void
  background: string
  setBackground: (val: string) => void
  cohort: string
  setCohort: (val: string) => void
  assignedPod: string
  setAssignedPod: (val: string) => void
  avatar: string
  setAvatar: (val: string) => void
  onOpenMediaPicker: () => void
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  isEditMode,
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  linkedin,
  setLinkedin,
  background,
  setBackground,
  cohort,
  setCohort,
  assignedPod,
  setAssignedPod,
  avatar,
  setAvatar,
  onOpenMediaPicker,
}) => {
  return (
    <div className="bg-white rounded-xl border border-[var(--line-2)] p-6 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[var(--ink)] tracking-tight">
            Profile &amp; Contact Information
          </h2>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Update candidate name, contact coordinates, studio pod, and avatar asset.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Full Name <span className="text-amber-500">*</span>
          </label>
          <input
            type="text"
            disabled={!isEditMode}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Email Address <span className="text-amber-500">*</span>
          </label>
          <input
            type="email"
            disabled={!isEditMode}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Mobile Phone (+91)
          </label>
          <input
            type="text"
            disabled={!isEditMode}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98XXXXXXXX"
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            LinkedIn Profile URL
          </label>
          <input
            type="text"
            disabled={!isEditMode}
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="https://www.linkedin.com/in/..."
            className="w-full px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none placeholder:text-[var(--dim)] disabled:bg-slate-50/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Professional Background / Persona
          </label>
          <CustomSelect
            disabled={!isEditMode}
            value={background}
            onChange={(val) => setBackground(val)}
            options={[
              'UX and UI designers',
              'Engineering graduates',
              'Developers and AI/ML',
              'Product managers',
              'Between roles',
              'Qualified freshers',
              'Ready for a change',
              'Business analysts',
              'Graphic and visual designers',
              'QA and test engineers',
              'Founders and business owners',
              'eLearning and instructional designers',
              'Career returners',
              'Marketing and content professionals',
              'Something else',
            ]}
            sizeVariant="sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Cohort
          </label>
          <CustomSelect
            disabled={!isEditMode}
            value={cohort}
            onChange={(val) => setCohort(val)}
            options={[
              { value: 'cohort-1', label: 'Cohort 1: 4 Jan – 2 Apr 2027' },
              { value: 'cohort-2', label: 'Cohort 2: May – Jul 2027' },
              { value: 'cohort-3', label: 'Cohort 3: Aug – Oct 2027' },
            ]}
            sizeVariant="sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Assigned Studio Pod
          </label>
          <CustomSelect
            disabled={!isEditMode}
            value={assignedPod}
            onChange={(val) => setAssignedPod(val)}
            options={[
              { value: 'unassigned', label: 'Unassigned (Pre-allocation)' },
              { value: 'pod-1', label: 'Pod 1 · 4 Designers' },
              { value: 'pod-2', label: 'Pod 2 · 4 Designers' },
              { value: 'pod-3', label: 'Pod 3 · 4 Designers' },
            ]}
            sizeVariant="sm"
          />
        </div>

        {/* Avatar with Media Library Gallery Picker */}
        <div>
          <label className="block text-xs font-medium text-[var(--ink)] mb-1">
            Profile Picture / Avatar
          </label>
          <div className="flex items-center gap-3">
            {avatar ? (
              <div className="relative w-10 h-10 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                <Image src={avatar} alt={name} fill className="object-cover object-center" unoptimized />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-[10px] text-[var(--dim)] shrink-0">
                No Pic
              </div>
            )}
            <button
              type="button"
              onClick={onOpenMediaPicker}
              disabled={!isEditMode}
              className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-medium text-[var(--ink)] shadow-2xs transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[var(--dim)]" />
              <span>{avatar ? 'Change from Gallery' : 'Select from Media Library'}</span>
            </button>
            {avatar && isEditMode && (
              <button
                type="button"
                onClick={() => setAvatar('')}
                className="text-xs text-red-600 hover:underline cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
