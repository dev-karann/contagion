'use client'

import React, { useState, useEffect } from 'react'
import Label from '@/components/ui/Label'
import DynamicForm from '@/components/ui/form/DynamicForm'
import { getDocumentStatusAction } from '@/app/(admin)/_actions/documentActions'

export interface ProgrammeGuideModalProps {
  id?: string
}

export const ProgrammeGuideModal: React.FC<ProgrammeGuideModalProps> = ({
  id = 'guide-dialog',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [docStatus, setDocStatus] = useState<{ isEnabled: boolean; title: string } | null>(null)

  // Fetch live document availability when opened
  useEffect(() => {
    if (isOpen) {
      getDocumentStatusAction('programme_guide')
        .then(setDocStatus)
        .catch(() => null)
    }
  }, [isOpen])

  // Listen to global [data-guide-open] clicks
  useEffect(() => {
    const handleTriggerClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-guide-open]')
      if (target) {
        e.preventDefault()
        setIsOpen(true)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false)
      }
    }

    document.addEventListener('click', handleTriggerClick)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('click', handleTriggerClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const handleClose = () => {
    setIsOpen(false)
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(19,40,85,0.35)] backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id={id}
        className="guide-dialog relative w-full max-w-[500px] rounded-[28px] bg-white p-6 sm:p-7 shadow-[0_40px_90px_-20px_rgba(19,40,85,0.45)] text-ink max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 z-20 grid h-10 w-10 flex-none place-items-center rounded-full hover:bg-black/5 transition-colors cursor-pointer select-none text-ink"
          aria-label="Close"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M3 3l8 8M11 3l-8 8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <DynamicForm
          slug="programme_guide"
          noWrapper
          headerSlot={
            <div className="flex flex-col gap-1.5 mb-1 pr-10">
              <Label dot>Programme guide · PDF</Label>
              {docStatus && !docStatus.isEnabled && (
                <div className="rounded-[14px] border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900 flex items-start gap-2 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1 shrink-0" />
                  <span>
                    The AI Programme Guide is currently being updated for Cohort 1. Leave your details below and our team will send it as soon as the updated edition is ready.
                  </span>
                </div>
              )}
            </div>
          }
        />
      </div>
    </div>
  )
}

export default ProgrammeGuideModal
