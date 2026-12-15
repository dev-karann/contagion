'use client'

import React, { useState } from 'react'
import PrimaryButton from '@/components/ui/PrimaryButton'
import DownIndicator from '@/components/ui/DownIndicator'

const COUNTRY_OPTIONS = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Singapore',
  'Canada',
  'Australia',
  'Other',
]

export const SendBriefFormSection: React.FC = () => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [website, setWebsite] = useState('')
  const [country, setCountry] = useState('')
  const [objective, setObjective] = useState('')
  const [capabilities, setCapabilities] = useState('')
  const [budget, setBudget] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [brief, setBrief] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.reportValidity()
      return
    }

    setSubmitting(true)
    setStatus(null)

    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim()
      const res = await fetch('/api/forms/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formSlug: 'project_brief',
          name: fullName,
          email: email.trim(),
          data: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            company: company.trim(),
            website: website.trim(),
            country,
            objective: objective.trim(),
            capabilities: capabilities.trim(),
            budget: budget.trim(),
            timeframe: timeframe.trim(),
            brief: brief.trim(),
          },
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to submit')
      }

      if (typeof window !== 'undefined') {
        const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
        win.dataLayer = win.dataLayer || []
        win.dataLayer.push({
          event: 'form_submission',
          form_id: 'contagion-brief-form',
          form_name: 'Send Your Brief',
        })
      }

      setStatus({
        type: 'success',
        text: 'Thank you. We have received your brief and will respond within 24–48 hours.',
      })
      setFirstName('')
      setLastName('')
      setEmail('')
      setCompany('')
      setWebsite('')
      setCountry('')
      setObjective('')
      setCapabilities('')
      setBudget('')
      setTimeframe('')
      setBrief('')
    } catch {
      setStatus({
        type: 'error',
        text: 'Something went wrong while sending your brief. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="brief"
      data-nav-theme="light"
      className="w-full bg-white text-black pt-[60px] pb-[60px]"
      aria-label="Send your brief"
    >
      <div className="wrap space-y-12 md:space-y-16">
        <h2 className="d1 text-black text-center">Send your brief</h2>

        <form
          id="contagion-brief-form"
          data-gtm-form="contagion-brief-form"
          onSubmit={handleSubmit}
          className="space-y-10"
        >
          {/* Row 1: Full Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
            <div>
              <label htmlFor="brief-first-name" className="block text-[16px] font-normal text-black mb-2">
                Full Name*
              </label>
              <input
                id="brief-first-name"
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <input
                id="brief-last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                aria-label="Last name"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 2: Business Email + Company */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="brief-email" className="block text-[16px] font-normal text-black mb-2">
                Business Email*
              </label>
              <input
                id="brief-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="brief-company" className="block text-[16px] font-normal text-black mb-2">
                Company*
              </label>
              <input
                id="brief-company"
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 3: Website + Country */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="brief-website" className="block text-[16px] font-normal text-black mb-2">
                Website*
              </label>
              <input
                id="brief-website"
                type="text"
                required
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div className="relative">
              <label htmlFor="brief-country" className="block text-[16px] font-normal text-black mb-2">
                Country*
              </label>
              <div className="relative">
                <select
                  id="brief-country"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={`w-full appearance-none bg-transparent border-0 border-b border-black/20 py-3 pr-9 text-[16px] focus:border-[var(--primary)] focus:outline-none transition-colors cursor-pointer ${
                    country ? 'text-black' : 'text-[var(--dim)]'
                  }`}
                >
                  <option value="" disabled>
                    Type here
                  </option>
                  {COUNTRY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt} className="text-black">
                      {opt}
                    </option>
                  ))}
                </select>
                <span
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-black flex items-center justify-center text-black"
                  aria-hidden="true"
                >
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                    <path
                      d="M1 1L5 5L9 1"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {/* Row 4: Project objective + Capabilities you need */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="brief-objective" className="block text-[16px] font-normal text-black mb-2">
                Project objective*
              </label>
              <input
                id="brief-objective"
                type="text"
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="brief-capabilities" className="block text-[16px] font-normal text-black mb-2">
                Capabilities you need*
              </label>
              <input
                id="brief-capabilities"
                type="text"
                required
                value={capabilities}
                onChange={(e) => setCapabilities(e.target.value)}
                placeholder="What are you trying to solve? Share a bit of context."
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 5: Approximate budget (USD) + Intended timeframe */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="brief-budget" className="block text-[16px] font-normal text-black mb-2">
                Approximate budget (USD)*
              </label>
              <input
                id="brief-budget"
                type="text"
                required
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="brief-timeframe" className="block text-[16px] font-normal text-black mb-2">
                Intended timeframe*
              </label>
              <input
                id="brief-timeframe"
                type="text"
                required
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 6: Your brief */}
          <div>
            <label htmlFor="brief-details" className="block text-[16px] font-normal text-black mb-2">
              Your brief*
            </label>
            <input
              id="brief-details"
              type="text"
              required
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Type here.."
              className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
            />
          </div>

          {status && (
            <p
              className={`text-[16px] ${
                status.type === 'success' ? 'text-emerald-700' : 'text-secondary'
              }`}
              role="status"
            >
              {status.text}
            </p>
          )}

          <div className="pt-2 flex justify-center">
            <PrimaryButton type="submit">
              {submitting ? 'Submitting...' : 'Send Your Brief'}
            </PrimaryButton>
          </div>
        </form>

        <div className="pt-4 flex justify-center">
          <DownIndicator />
        </div>
      </div>
    </section>
  )
}

export default SendBriefFormSection
