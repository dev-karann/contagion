'use client'

import React from 'react'
import Link from 'next/link'
import AuthTabs from '@/components/auth/AuthTabs'
import DynamicForm from '@/components/ui/form/DynamicForm'
import { loginStudentAction } from '@/app/(frontend)/_actions/studentAuth'

export const LoginForm: React.FC = () => {
  const handleLogin = async (values: Record<string, any>) => {
    const formData = new FormData()
    formData.append('email', String(values.email || ''))
    formData.append('password', String(values.password || ''))
    if (values.remember) {
      formData.append('remember', 'on')
    }

    const result = await loginStudentAction(null, formData)
    if (!result.success) {
      return { success: false, error: result.error || 'Invalid email or password.' }
    }

    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
    const redirectUrl = searchParams?.get('redirect')
    const destination = redirectUrl && redirectUrl.startsWith('/') && !redirectUrl.startsWith('//') ? redirectUrl : '/account'
    window.location.href = destination
    return { success: true }
  }

  return (
    <DynamicForm
      slug="login"
      submitConfig={{
        fullWidthButton: false,
      }}
      headerSlot={<AuthTabs activeTab="login" />}
      onSubmit={handleLogin}
      footerSlot={
        <div className="space-y-3 !mt-3">
          <div className="flex items-center justify-between text-xs pt-1 px-1">
            <span className="text-[var(--fg-3)]">Having trouble logging in?</span>
            <Link
              id="login-forgot-password-link"
              href="/reset-password"
              className="font-semibold text-[var(--ink)] hover:text-blue-link underline underline-offset-2 transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <div className="verify-note !mt-2">
            <span className="ico sm" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <path
                  d="M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <p>
              <strong>No password yet?</strong> Passwords are shared only after our team verifies
              your details.{' '}
              <Link
                id="login-request-access-link"
                className="text-ink underline underline-offset-[3px] hover:text-blue-link hover:decoration-blue-link transition-colors"
                href="/create-account"
              >
                Request access
              </Link>
            </p>
          </div>
        </div>
      }
    />
  )
}

export default LoginForm
