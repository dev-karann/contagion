'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import PrimaryButton from '@/components/ui/PrimaryButton'

const GOAL_OPTIONS = [
  'Brand Strategy & Research',
  'Identity & Design Systems',
  'Campaigns, Film & Motion',
  'AI-Native Creativity & Workflows',
  'Digital Experiences & Commerce',
  'Other',
]

export const FooterContactForm: React.FC = () => {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [goal, setGoal] = useState('')
  const [message, setMessage] = useState('')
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
          formSlug: 'contact',
          name: fullName,
          email: email.trim(),
          phone: phone.trim(),
          data: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            goal,
            message: message.trim(),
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
          form_id: 'contagion-contact-form',
          form_name: 'Contagion Contact Form',
        })
      }

      setStatus({
        type: 'success',
        text: 'Thank you. We have received your request and will respond within 24–48 hours.',
      })
      setFirstName('')
      setLastName('')
      setEmail('')
      setPhone('')
      setGoal('')
      setMessage('')
    } catch {
      setStatus({
        type: 'error',
        text: 'Something went wrong while sending your request. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      data-nav-theme="light"
      className="w-full bg-white text-black py-16 md:py-24"
      aria-label="Contact"
    >
      <div className="wrap space-y-12 md:space-y-16">
        {/* Top Row: Heading + Direct Contact Info */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5">
            <p className="spread flex items-center gap-3 text-black">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-black shrink-0" aria-hidden="true" />
              <span>GET IN TOUCH</span>
            </p>

            <h2 className="d1 text-black">Contact</h2>

            <p className="txt !text-[18px] !leading-[26px] max-w-md">
              Tell us what you are trying to solve, we will help you shape the right approach.
            </p>
          </div>

          <div className="lg:col-span-6 lg:pt-12 lg:flex lg:justify-end">
            <div className="space-y-3 text-[16px] font-light leading-[22px] text-black text-left max-w-sm">
              <div className="space-y-1">
                <a href="mailto:jgite@qquench.com" className="block hover:text-primary transition-colors">
                  jgite@qquench.com
                </a>
                <a href="mailto:jbhavsar@qquench.com" className="block hover:text-primary transition-colors">
                  jbhavsar@qquench.com
                </a>
                <a href="tel:+919607653033" className="block hover:text-primary transition-colors">
                  +91 96076 53033
                </a>
              </div>
              <p className="pt-2 text-muted">
                A people-first brand design and video studio, Pune, India. Founded 2022. A studio of Qquench Media Pvt. Ltd.
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          id="contagion-contact-form"
          data-gtm-form="contagion-contact-form"
          onSubmit={handleSubmit}
          className="space-y-10"
        >
          {/* Row 1: Full Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
            <div>
              <label htmlFor="contact-first-name" className="block text-[16px] font-normal text-black mb-2">
                Full Name*
              </label>
              <input
                id="contact-first-name"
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
                id="contact-last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                aria-label="Last name"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 2: Business Email + Phone / WhatsApp */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label htmlFor="contact-email" className="block text-[16px] font-normal text-black mb-2">
                Business Email*
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label htmlFor="contact-phone" className="block text-[16px] font-normal text-black mb-2">
                Phone / WhatsApp*
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Type here"
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Row 3: Goal Dropdown + Requirement */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="relative">
              <label htmlFor="contact-goal" className="block text-[16px] font-normal text-black mb-2">
                What are you looking to achieve? *
              </label>
              <div className="relative">
                <select
                  id="contact-goal"
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className={`w-full appearance-none bg-transparent border-0 border-b border-black/20 py-3 pr-9 text-[16px] focus:border-[var(--primary)] focus:outline-none transition-colors cursor-pointer ${
                    goal ? 'text-black' : 'text-[var(--dim)]'
                  }`}
                >
                  <option value="" disabled>
                    Select option from dropdown
                  </option>
                  {GOAL_OPTIONS.map((opt) => (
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

            <div>
              <label htmlFor="contact-message" className="block text-[16px] font-normal text-black mb-2">
                Tell us about your requirement
              </label>
              <input
                id="contact-message"
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What are you trying to solve? Share a bit of context."
                className="w-full bg-transparent border-0 border-b border-black/20 py-3 text-[16px] text-black placeholder:text-[var(--dim)] focus:border-[var(--primary)] focus:outline-none transition-colors"
              />
            </div>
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

          {/* Submit + Bottom Notes */}
          <div className="pt-2 flex flex-col items-start gap-8">
            <PrimaryButton type="submit" showLeftChevrons={false}>
              {submitting ? 'Submitting...' : 'Submit'}
            </PrimaryButton>

            <div className="space-y-3 text-[16px] font-light leading-[22px] text-charcoal max-w-md">
              <p>
                We review every request carefully and respond within 24–48 hours if there is a fit.
              </p>
              <p>Enterprise-grade security and responsible data practices.</p>
              <Link
                href="/privacy"
                className="inline-block text-blue-link underline underline-offset-4 hover:opacity-80 transition-opacity"
              >
                Learn how we protect client information
              </Link>
            </div>
          </div>
        </form>
      </div>
    </section>
  )
}

export default FooterContactForm
