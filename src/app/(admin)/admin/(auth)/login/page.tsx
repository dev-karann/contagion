'use client'

import React, { useActionState, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ShieldAlert,
  Lock,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { type AdminAuthResult } from '@/lib/adminAuth'
import { adminLoginAction } from '../../_actions/adminAuthActions'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSuccessRedirecting, setIsSuccessRedirecting] = useState(false)

  // React 19 useActionState
  const [state, formAction, isPending] = useActionState(
    async (prevState: AdminAuthResult | null, formData: FormData) => {
      const result = await adminLoginAction(prevState, formData)
      if (result.success) {
        setIsSuccessRedirecting(true)
        window.location.href = '/admin'
      }
      return result
    },
    null
  )

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[var(--bg,#f4f4f4)] relative overflow-hidden select-none">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(#132855_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.04] pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[var(--yellow,#fffc6a)]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-[#132855]/10 rounded-full blur-3xl pointer-events-none" />

      {/* Login Card */}
      <div className="relative w-full max-w-md bg-white border border-[var(--line-2,#e3e6ed)] rounded-2xl shadow-xl overflow-hidden p-8 sm:p-10 transition-all">
        {/* Brand Accent Top Stripe */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[var(--ink,#132855)] via-[var(--yellow,#fffc6a)] to-[var(--ink,#132855)]" />

        {/* Brand Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--canvas-subtle,#f1f3f8)] border border-[var(--line,#dde1ea)] shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[var(--yellow,#fffc6a)] border border-[var(--ink,#132855)]/30 animate-pulse" />
            <span className="font-mono text-2xs tracking-widest uppercase font-semibold text-[var(--ink,#132855)]">
              ADMIN ACCESS PORTAL
            </span>
          </div>

          {/* Official Dark Wordmark Logo */}
          <div className="flex justify-center my-3">
            <Image
              src="/studio-incubator-logo-dark.svg"
              alt="Studio Incubator"
              width={220}
              height={52}
              className="h-10 w-auto object-contain"
              priority
            />
          </div>

          <h1 className="font-sans font-bold text-xl text-[var(--ink,#132855)] tracking-tight">
            Staff & Faculty Console
          </h1>
          <p className="text-xs text-[var(--fg-2,#4d5670)] max-w-xs mx-auto leading-relaxed">
            Sign in with internal staff credentials to manage Admissions CRM, Cohorts, and Shivajinagar Campus operations.
          </p>
        </div>

        {/* Error Alert */}
        {state?.error && !state?.success && (
          <div className="mb-6 p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-900 flex items-start gap-2.5 text-xs animate-in fade-in duration-200">
            <ShieldAlert className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <span className="leading-snug">{state.error}</span>
          </div>
        )}

        {/* Success Redirect State */}
        {isSuccessRedirecting && (
          <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5 text-xs animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">Credentials authenticated! Loading admin dashboard...</span>
          </div>
        )}

        {/* Login Form */}
        <form id="admin-login-form" action={formAction} className="space-y-5">
          {/* Email Field */}
          <div className="space-y-1.5 text-left">
            <label
              htmlFor="admin-email"
              className="block font-mono text-2xs uppercase tracking-wider text-[var(--fg-3,#5a6178)] font-medium"
            >
              Staff Email
            </label>
            <div className="relative">
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@studioincubator.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--line,#dde1ea)] bg-white text-[var(--ink,#132855)] text-sm transition-all placeholder:text-[var(--dim,#7f8699)] placeholder:opacity-80 focus:border-[var(--yellow,#fffc6a)] focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5 text-left">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-password"
                className="block font-mono text-2xs uppercase tracking-wider text-[var(--fg-3,#5a6178)] font-medium"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="font-mono text-2xs text-[var(--blue-link,#226cc5)] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--line,#dde1ea)] bg-white text-[var(--ink,#132855)] text-sm transition-all placeholder:text-[var(--dim,#7f8699)] placeholder:opacity-80 focus:border-[var(--yellow,#fffc6a)] focus:outline-none focus:ring-0"
              />
            </div>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={isPending || isSuccessRedirecting}
            className="w-full py-3 px-5 rounded-xl bg-[var(--yellow,#fffc6a)] hover:bg-[#fff745] active:bg-[#fae830] text-[var(--ink,#132855)] font-bold text-sm tracking-wide shadow-sm border border-[var(--ink,#132855)]/20 transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
          >
            {isPending || isSuccessRedirecting ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-[var(--ink,#132855)] border-t-transparent rounded-full animate-spin" />
                <span>Validating Session...</span>
              </span>
            ) : (
              <>
                <span>Access Admin Shell</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Security Notice */}
        <div className="mt-8 pt-6 border-t border-[var(--line-2,#e3e6ed)] flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--dim,#7f8699)]">
            <Lock className="w-3 h-3 text-[var(--dim,#7f8699)]" />
            <span>256-bit Encrypted Session • 7-Day Cookie</span>
          </div>
          <Link
            href="/"
            className="text-xs font-mono text-[var(--fg-3,#5a6178)] hover:text-[var(--ink,#132855)] transition-colors underline underline-offset-4"
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  )
}
