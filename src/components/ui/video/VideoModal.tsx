'use client'

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import VideoPlayer from './VideoPlayer'
import { VideoCaptionTrack, EMPTY_CAPTIONS, getDefaultVideoPoster } from './videoUtils'
import { lockScroll, unlockScroll } from '@/lib/scrollLock'

export interface VideoModalProps {
  isOpen: boolean
  onClose: () => void
  videoUrl: string
  title: string
  description?: React.ReactNode
  tag?: React.ReactNode
  tagVariant?: string
  captions?: VideoCaptionTrack[]
  poster?: string
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  videoUrl,
  title,
  description,
  tag,
  tagVariant = 'yellow',
  captions = EMPTY_CAPTIONS,
  poster,
}) => {
  const [mounted, setMounted] = useState(false)
  const resolvedPoster = poster || getDefaultVideoPoster(videoUrl)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll & listen for Escape key
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    lockScroll()
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      unlockScroll()
    }
  }, [isOpen, onClose])

  if (!mounted || !isOpen || !videoUrl) return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Video: ${title}`}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center p-3 sm:p-6 md:p-8 bg-[#081330]/45 backdrop-blur-xl sm:backdrop-blur-2xl animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Lightbox Modal Window */}
      <div
        className="relative flex flex-col w-full max-w-5xl gap-3 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Video Player Frame with overlapping header & footer */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.85)] bg-black border border-white/15">
          <VideoPlayer
            videoUrl={videoUrl}
            poster={resolvedPoster}
            captions={captions}
            autoPlay
            title={title}
            tag={tag}
            tagVariant={tagVariant}
            onClose={onClose}
            ariaLabel={`Playing: ${title}`}
          />
        </div>

        {/* Optional Description / Subtext below */}
        {description && (
          <div className="px-1 text-xs sm:text-sm text-[#c9d2e3] leading-relaxed drop-shadow-sm">
            {description}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}

export default VideoModal
