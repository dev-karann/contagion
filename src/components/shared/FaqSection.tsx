'use client'

import React, { useState } from 'react'

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What types of work does Contagion specialize in?',
    answer:
      'Contagion builds original brand films, interactive digital worlds, and AI-native creative systems designed to travel through culture.',
  },
  {
    id: 'faq-2',
    question: 'How do people and AI work together on a project?',
    answer:
      'People lead taste, narrative judgment, and cultural strategy, while AI accelerates research synthesis, prototyping, and production scale.',
  },
  {
    id: 'faq-3',
    question: 'Can we engage Contagion for a single campaign or sprint?',
    answer:
      'Yes. We partner on focused brand sprints, flagship film productions, and ongoing AI-native creative retainers.',
  },
  {
    id: 'faq-4',
    question: 'How long does a typical engagement take?',
    answer:
      'Most brand and film sprints run 4 to 8 weeks from discovery through launch, depending on scope and deliverables.',
  },
  {
    id: 'faq-5',
    question: 'How do we start a project with your team?',
    answer:
      'Use the Start a project button in the navigation bar to share your goals, timeline, and context—we respond within 1–2 business days.',
  },
]

export interface FaqSectionProps {
  eyebrow?: string
  title?: React.ReactNode
  subtitle?: string
  items?: FaqItem[]
  defaultOpenIndex?: number | null
  className?: string
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  eyebrow = 'FAQ QUESTIONS',
  title = (
    <>
      Questions on
      <br />
      your mind?
    </>
  ),
  subtitle = "Let's clear them up.",
  items = DEFAULT_FAQ_ITEMS,
  defaultOpenIndex = 0,
  className = '',
}) => {
  const initialId =
    defaultOpenIndex !== null && defaultOpenIndex >= 0 && items[defaultOpenIndex]
      ? items[defaultOpenIndex].id
      : null

  const [openId, setOpenId] = useState<string | null>(initialId)

  if (!items.length) return null

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section
      data-nav-theme="dark"
      className={`w-full bg-black text-white pt-[100px] pb-[100px] ${className}`.trim()}
      aria-label="Frequently Asked Questions"
    >
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-28">
            {eyebrow && (
              <p className="spread flex items-center gap-3 text-white">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-white shrink-0" aria-hidden="true" />
                <span>{eyebrow}</span>
              </p>
            )}

            <h2 className="d1 text-white">
              {title}
            </h2>

            {subtitle && (
              <p className="txt !text-[20px] !text-white">
                {subtitle}
              </p>
            )}
          </div>

          {/* Right Column: Accordion Cards */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            {items.map((item) => {
              const isOpen = openId === item.id

              return (
                <div
                  key={item.id}
                  className="border border-[var(--border-dark)] bg-transparent transition-colors duration-300"
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-6 px-7 py-6 text-left cursor-pointer"
                  >
                    <span className="text-[16px] font-normal leading-[22px] text-white">
                      {item.question}
                    </span>

                    <span
                      className={`shrink-0 inline-flex items-center justify-center w-5 h-5 transition-all duration-300 ${
                        isOpen ? 'rotate-45 text-white/60' : 'rotate-0 text-primary'
                      }`}
                      aria-hidden="true"
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M8 2V14M2 8H14"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </button>

                  {/* Smooth height transition via CSS grid-template-rows */}
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-7 pb-6 pt-0 text-[15px] font-light leading-[22px] text-white/70 max-w-2xl">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default FaqSection
