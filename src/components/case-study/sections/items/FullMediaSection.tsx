import React from 'react'
import { cdnAsset } from '@/lib/cdn'

interface FullMediaSectionProps {
  data: Record<string, unknown>
}

export const FullMediaSection: React.FC<FullMediaSectionProps> = ({ data }) => {
  const mediaType = data.mediaType === 'video' ? 'video' : 'image'
  const rawImageUrl = typeof data.imageUrl === 'string' ? data.imageUrl.trim() : ''
  const videoUrl = typeof data.videoUrl === 'string' ? data.videoUrl.trim() : ''
  const rawPosterUrl = typeof data.posterUrl === 'string' ? data.posterUrl.trim() : ''
  const alt = typeof data.alt === 'string' ? data.alt : 'Case study media'
  const caption = typeof data.caption === 'string' ? data.caption.trim() : ''
  const fullBleed = Boolean(data.fullBleed)
  const isDark = data.surface === 'dark'

  const imageUrl = rawImageUrl ? cdnAsset(rawImageUrl) : ''
  const posterUrl = rawPosterUrl ? cdnAsset(rawPosterUrl) : undefined

  if (mediaType === 'image' && !imageUrl) return null
  if (mediaType === 'video' && !videoUrl) return null

  const mediaElement =
    mediaType === 'video' ? (
      <video
        src={videoUrl.startsWith('/') ? cdnAsset(videoUrl) : videoUrl}
        poster={posterUrl}
        controls
        playsInline
        className={`w-full max-h-[85vh] object-cover ${fullBleed ? '' : 'rounded-xl'}`}
      />
    ) : (
      <img
        src={imageUrl}
        alt={alt}
        className={`w-full h-auto object-cover ${fullBleed ? '' : 'rounded-xl border border-[var(--line-2)]'}`}
      />
    )

  return (
    <section
      data-nav-theme={isDark ? 'dark' : 'light'}
      className={`w-full ${isDark ? 'bg-black text-white' : 'bg-white text-[var(--ink)]'} ${
        fullBleed ? 'py-0' : 'py-12 md:py-16'
      }`}
    >
      <div className={fullBleed ? 'w-full' : 'wrap'}>
        {mediaElement}
        {caption && (
          <p
            className={`text-xs font-mono mt-3 ${
              fullBleed ? 'wrap py-3' : ''
            } ${isDark ? 'text-white/70' : 'text-[var(--fg-3)]'}`}
          >
            {caption}
          </p>
        )}
      </div>
    </section>
  )
}

export default FullMediaSection
