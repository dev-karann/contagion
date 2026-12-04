'use client'

import { useState } from 'react'
import { FaqItem } from '../_components/types'

export function useBlogFaqs(initialFaqs: FaqItem[] = []) {
  const [faqs, setFaqs] = useState<FaqItem[]>(
    Array.isArray(initialFaqs) ? initialFaqs : []
  )

  const handleAddFaq = () => {
    setFaqs((prev) => [
      ...prev,
      {
        id: `faq-${Date.now()}`,
        question: 'New question?',
        answer: 'Detailed explanation for readers...',
      },
    ])
  }

  const handleUpdateFaq = (index: number, field: 'question' | 'answer', val: string) => {
    setFaqs((prev) => {
      const clone = [...prev]
      clone[index] = { ...clone[index], [field]: val }
      return clone
    })
  }

  const handleDeleteFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, i) => i !== index))
  }

  return {
    faqs,
    setFaqs,
    handleAddFaq,
    handleUpdateFaq,
    handleDeleteFaq,
  }
}
