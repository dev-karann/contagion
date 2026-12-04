'use client'

import React, { useState, useTransition } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  User,
  Mail,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Phone,
  Briefcase,
  Calendar,
  Clock,
  Camera,
  Check,
  Shield,
  ArrowRight,
  LogOut,
  Info,
} from 'lucide-react'
import {
  AdminUserData,
  updateCurrentAdminProfileAction,
} from '@/app/(admin)/admin/_actions/userActions'
import { adminLogoutAction } from '@/app/(admin)/admin/_actions/adminAuthActions'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

interface AdminProfileClientProps {
  user: AdminUserData
}

const ROLE_DESCRIPTIONS: Record<string, { label: string; badgeClass: string; description: string }> = {
  superadmin: {
    label: 'Superadmin',
    badgeClass: 'bg-purple-50 text-purple-900 border-purple-200',
    description: 'Unrestricted system control, settings management, and administrative authority.',
  },
  admin: {
    label: 'Admin',
    badgeClass: 'bg-blue-50 text-blue-900 border-blue-200',
    description: 'Admissions management, cohorts, leads, forms, and operational administration.',
  },
  faculty: {
    label: 'Faculty / Evaluator',
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    description: 'Candidate assessment evaluations, task scoring, and Saturday discovery sessions.',
  },
  admissions_officer: {
    label: 'Admissions Officer',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    description: 'Candidate pipeline tracking, document verification, and admissions gate reviews.',
  },
  editor: {
    label: 'Content Editor',
    badgeClass: 'bg-cyan-50 text-cyan-900 border-cyan-200',
    description: 'Media library management, email blast authoring, blog articles, and SEO metadata.',
  },
  viewer: {
    label: 'Viewer',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    description: 'Read-only access to admissions metrics, evaluation logs, and cohort pipelines.',
  },
}

export function AdminProfileClient({ user }: AdminProfileClientProps) {
  const [currentUser, setCurrentUser] = useState<AdminUserData>(user)
  const [isPending, startTransition] = useTransition()
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  // Profile Form State
  const [name, setName] = useState(user.name)
  const [jobTitle, setJobTitle] = useState(user.jobTitle || '')
  const [phone, setPhone] = useState(user.phone || '')
  const [bio, setBio] = useState(user.bio || '')
  const [avatar, setAvatar] = useState(user.avatar || '')

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [bypassCurrentPassword, setBypassCurrentPassword] = useState(false)
  const isSuperadmin = currentUser.role === 'superadmin'
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  // Media Picker Modal State
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false)

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    setTimeout(() => setToast(null), 4000)
  }

  const roleMeta = ROLE_DESCRIPTIONS[currentUser.role] || {
    label: currentUser.role,
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
    description: 'Authorized administrative staff member.',
  }

  // Handle Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()

    startTransition(async () => {
      const res = await updateCurrentAdminProfileAction({
        name,
        jobTitle,
        phone,
        bio,
        avatar,
      })

      if (res.success) {
        setCurrentUser({
          ...currentUser,
          name,
          jobTitle: jobTitle || null,
          phone: phone || null,
          bio: bio || null,
          avatar: avatar || null,
          updatedAt: new Date(),
        })
        notify('success', res.message || 'Profile saved.')
      } else {
        notify('error', res.error || 'Failed to update profile.')
      }
    })
  }

  // Handle Change Password
  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault()

    if (!bypassCurrentPassword && !currentPassword) {
      notify('error', 'Please enter your current password, or use Superadmin override.')
      return
    }

    if (newPassword.length < 6) {
      notify('error', 'New password must be at least 6 characters long.')
      return
    }

    if (newPassword !== confirmPassword) {
      notify('error', 'New passwords do not match.')
      return
    }

    startTransition(async () => {
      const res = await updateCurrentAdminProfileAction({
        name,
        currentPassword: bypassCurrentPassword ? undefined : currentPassword,
        newPassword,
        bypassCurrentPassword,
      })

      if (res.success) {
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setBypassCurrentPassword(false)
        notify('success', 'Your password has been changed successfully.')
      } else {
        notify('error', res.error || 'Failed to change password.')
      }
    })
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border shadow-xl transition-all ${
            toast.type === 'success'
              ? 'bg-[#132855] text-[#fffc6a] border-[#fffc6a]/40'
              : 'bg-red-950 text-red-200 border-red-800'
          }`}
        >
          <span className="font-bold text-sm">{toast.type === 'success' ? '✓' : '⚠️'}</span>
          <span className="text-xs font-medium">{toast.message}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">
              My Profile
            </h1>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-[var(--fg-2)] font-mono font-medium">
              Staff ID #{currentUser.id}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--fg-2)] max-w-xl">
            Manage your personal administrative identity, profile avatar, and security credentials.
          </p>
        </div>

        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--line-2)] bg-white hover:bg-slate-50 text-[var(--ink)] font-semibold text-xs tracking-tight transition-colors shadow-2xs shrink-0"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--dim)]" />
          <span>View Team & Admins</span>
        </Link>
      </div>

      {/* Profile Overview Hero Card */}
      <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            {/* Avatar with Quick Change Overlay */}
            <div className="relative group">
              <div className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[var(--ink)] text-[var(--yellow)] font-bold text-2xl flex items-center justify-center shrink-0 border-2 border-slate-200 shadow-sm">
                {avatar ? (
                  <Image src={avatar} alt={name} fill sizes="80px" className="object-cover object-center" />
                ) : (
                  <span>{name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(true)}
                className="absolute inset-0 rounded-2xl bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 cursor-pointer"
                title="Change Avatar"
              >
                <Camera className="w-5 h-5" />
                <span className="text-[10px] font-semibold">Change</span>
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--ink)]">{name}</h2>
                <span
                  className={`text-2xs capitalize font-mono font-semibold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${roleMeta.badgeClass}`}
                >
                  <Shield className="w-3 h-3" />
                  <span>{roleMeta.label}</span>
                </span>
              </div>
              <p className="text-xs text-[var(--dim)] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{currentUser.email}</span>
              </p>
              <p className="text-xs text-[var(--fg-2)] font-medium">
                {jobTitle || 'Faculty & Administrative Staff'}
              </p>
            </div>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[var(--line-2)]">
            <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs min-w-[130px]">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                Account Status
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 text-xs mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_#10b981]" />
                <span>Active & Verified</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-[var(--line-2)] text-xs min-w-[140px]">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--dim)] block">
                Member Since
              </span>
              <span className="font-semibold text-[var(--ink)] block mt-1">
                {new Date(currentUser.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Personal Information Form */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[var(--ink)]" />
                <h3 className="text-sm font-bold text-[var(--ink)]">Personal Information</h3>
              </div>
              <span className="text-2xs font-mono text-[var(--dim)]">Updated in Real Time</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Full Display Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Krishna Paralkar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Official Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--dim)] bg-slate-50 cursor-not-allowed"
                />
                <span className="text-[10px] text-[var(--dim)] block">
                  Managed by institute security. Contact Superadmin to alter.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Job Title / Department
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Design Faculty Lead"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Direct Contact Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Author Biography for Articles */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Author Biography & Editorial Credentials
                </label>
                <span className="text-[10px] text-[var(--dim)]">Displayed in "Written By" cards on blog articles</span>
              </div>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none transition-colors leading-relaxed"
              />
            </div>

            {/* Avatar Selection Row */}
            <div className="p-4 rounded-xl bg-slate-50/70 border border-[var(--line-2)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-[var(--ink)] text-[var(--yellow)] font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200">
                  {avatar ? (
                    <Image src={avatar} alt="Avatar" fill sizes="40px" className="object-cover object-center" />
                  ) : (
                    <span>{name.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <span className="text-xs font-semibold text-[var(--ink)] block">
                    Profile Picture / Media Library
                  </span>
                  <span className="text-[11px] text-[var(--dim)] block truncate max-w-xs">
                    {avatar || 'Using default initials'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(true)}
                  className="px-3 py-1.5 rounded-lg border border-[var(--line-2)] bg-white hover:bg-slate-50 text-xs font-semibold text-[var(--ink)] shadow-2xs cursor-pointer"
                >
                  Choose Media
                </button>
                {avatar && (
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="text-xs text-red-600 hover:underline px-1 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPending || !name}
                className="px-5 py-2.5 rounded-xl bg-[var(--yellow)] hover:bg-[#fff952] text-[var(--ink)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
              >
                {isPending ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>

          {/* Change Password Card */}
          <form
            onSubmit={handleChangePassword}
            className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[var(--line-2)]">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-[var(--ink)]">Change Password</h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isSuperadmin ? (
                  <button
                    type="button"
                    onClick={() => setBypassCurrentPassword(!bypassCurrentPassword)}
                    className={`text-2xs font-mono font-semibold px-2.5 py-1 rounded-lg transition-colors cursor-pointer border ${
                      bypassCurrentPassword
                        ? 'bg-[var(--yellow)] text-[var(--ink)] border-[var(--ink)]/30 font-bold'
                        : 'bg-slate-100 text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-slate-200 border-slate-200'
                    }`}
                  >
                    {bypassCurrentPassword ? '✓ Direct Superadmin Override Active' : '⚡ Forgot Current Password? (Superadmin Override)'}
                  </button>
                ) : (
                  <span className="text-2xs font-mono text-[var(--dim)]">Requires Current Password</span>
                )}
              </div>
            </div>

            {/* Explanatory Help Card for Forgotten Passwords */}
            <div className="p-3.5 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] text-2xs text-[var(--fg-2)] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[var(--blue-link)] shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-semibold text-[var(--ink)]">Forgot your current password? </span>
                Any authorized administrator can reset staff credentials directly from{' '}
                <Link href="/admin/users" className="text-[var(--blue-link)] underline font-medium hover:text-[var(--ink)]">
                  Team & Admins
                </Link>{' '}
                (click the &ldquo;Password&rdquo; key icon on the user row) without needing the old password. When logged out, staff can use the{' '}
                <Link href="/forgot-password" className="text-[var(--blue-link)] underline font-medium hover:text-[var(--ink)]">
                  Forgot Password portal
                </Link>{' '}
                to receive a secure 1-hour reset token via email.
              </div>
            </div>

            {!bypassCurrentPassword ? (
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Current Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-2.5 text-[var(--dim)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-950 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-purple-700 shrink-0" />
                  <span className="font-semibold">Superadmin Privilege Active:</span>
                  <span className="text-purple-800">Current password verification bypassed.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBypassCurrentPassword(false)}
                  className="text-2xs text-purple-700 underline font-medium hover:text-purple-900 cursor-pointer"
                >
                  Require old password
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showNew ? 'text' : 'password'}
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-2.5 text-[var(--dim)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--ink)]">
                  Confirm New Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-type new password..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--line-2)] text-xs text-[var(--ink)] focus:border-[var(--yellow)] focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-2.5 text-[var(--dim)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isPending || (!bypassCurrentPassword && !currentPassword) || !newPassword || newPassword !== confirmPassword || newPassword.length < 6}
                className="px-5 py-2.5 rounded-xl bg-[var(--ink)] hover:bg-[#0c1b3b] text-[var(--yellow)] font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
              >
                {isPending ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Role Permissions & Session Info */}
        <div className="space-y-6">
          {/* Role & Permissions Card */}
          <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
              <ShieldCheck className="w-4 h-4 text-[var(--ink)]" />
              <h3 className="text-sm font-bold text-[var(--ink)]">Role & Permissions</h3>
            </div>

            <div className="space-y-2">
              <span
                className={`text-2xs capitalize font-mono font-semibold px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 ${roleMeta.badgeClass}`}
              >
                <Shield className="w-3 h-3" />
                <span>{roleMeta.label}</span>
              </span>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed">
                {roleMeta.description}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-[var(--line-2)] space-y-2 text-2xs text-[var(--fg-3)]">
              <span className="font-semibold text-[var(--ink)] block">Authorized Modules:</span>
              <ul className="space-y-1">
                <li className="flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>Applicants & Evaluation Room</span>
                </li>
                <li className="flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>Cohorts & Admissions Baseline</span>
                </li>
                <li className="flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>Media Library & Brand Assets</span>
                </li>
                <li className="flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>Website Form Leads & Submissions</span>
                </li>
                <li className="flex items-center gap-1.5 text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  <span>SEO Suite & AEO Knowledge Schema</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Active Session & Sign Out */}
          <div className="p-6 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-[var(--line-2)]">
              <Clock className="w-4 h-4 text-[var(--ink)]" />
              <h3 className="text-sm font-bold text-[var(--ink)]">Active Session</h3>
            </div>

            <div className="space-y-2 text-xs text-[var(--fg-2)]">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[var(--dim)]">Authentication Driver</span>
                <span className="font-mono font-semibold text-[var(--ink)]">JWT / HS256</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[var(--dim)]">Cookie Expiry</span>
                <span className="font-mono font-semibold text-[var(--ink)]">7 Days</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[var(--dim)]">Status</span>
                <span className="text-emerald-700 font-semibold">Active & Encrypted</span>
              </div>
            </div>

            <form action={adminLogoutAction} className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out of Console</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(asset) => {
          setAvatar(asset.url)
          setIsMediaPickerOpen(false)
        }}
        context="faculty"
        initialFolderSlug="faculty"
        acceptedTypes="image"
        title="Select Staff Profile Picture"
      />
    </div>
  )
}

export default AdminProfileClient
