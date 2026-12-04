'use client'

import React, { useId, useState } from 'react'
import VideoPlayer from './video/VideoPlayer'
import VideoModal from './video/VideoModal'
import { VideoCaptionTrack, EMPTY_CAPTIONS, getDefaultVideoPoster } from './video/videoUtils'
import { cdnAsset } from '@/lib/cdn'

export type VideoTagVariant = 'yellow' | 'soft-yellow' | 'light-yellow' | 'neutral'
export type VideoPlayMode = 'inline' | 'popup' | 'lightbox'
export type VideoInlineBackground = 'card' | 'black'
export type VideoThumbFit = 'fill' | 'fit' | 'cover' | 'contain'

export interface VideoCardProps {
  /**
   * Video source URL (YouTube, Vimeo, Loom, or direct .mp4/.webm URL)
   */
  videoUrl?: string
  /**
   * Custom thumbnail / poster image URL. If omitted, displays animated SVG ribbon waves.
   */
  poster?: string
  /**
   * Custom cover: image URL string or custom ReactNode element.
   * If omitted, falls back to `poster` or animated SVG ribbon waves.
   */
  cover?: string | React.ReactNode
  /**
   * Shorthand alias for poster / cover image URL.
   */
  coverImage?: string
  /**
   * Poster image sizing behavior:
   * - 'fill' (default): scales image to fill the entire card (object-cover), centered.
   * - 'fit': scales image to fit within the card without cropping (object-contain), centered.
   * @default 'fill'
   */
  thumbFit?: VideoThumbFit
  /**
   * Shorthand alias for thumbFit
   */
  posterFit?: VideoThumbFit
  /**
   * Border style control:
   * - false | 'none': completely removes border.
   * - string: custom Tailwind border class (e.g. '!border-white/10').
   * - true (default): contextual subtle border.
   * @default true
   */
  border?: boolean | string
  /**
   * Whether to display bottom title/description caption overlay.
   * @default true
   */
  showCaption?: boolean
  /**
   * Optional control to toggle caption on poster images.
   * @default true
   */
  showCaptionOnPoster?: boolean
  /**
   * Playback mode: 'inline' (replaces card in place) or 'popup' / 'lightbox' (modal overlay).
   * @default 'inline'
   */
  playMode?: VideoPlayMode
  /**
   * Background style during inline playback:
   * - 'black' (default): Shows a solid `#000000` background.
   * - 'card': Shows the card's animated ribbon waves or custom poster background.
   * @default 'black'
   */
  inlineBackground?: VideoInlineBackground
  /**
   * Shorthand alias for inlineBackground
   */
  inlineBg?: VideoInlineBackground
  /**
   * Optional subtitle/captions tracks for direct videos
   */
  captions?: VideoCaptionTrack[]
  /**
   * Top-left pill tag label (e.g. "Watch first", "Faculty")
   */
  tag?: React.ReactNode
  /**
   * Optional styling variant for the top-left tag pill
   */
  tagVariant?: VideoTagVariant
  /**
   * Optional custom className for the top tag pill
   */
  tagClassName?: string
  /**
   * Optional custom inline styles for the top tag pill
   */
  tagStyle?: React.CSSProperties
  /**
   * Video title
   */
  title: string
  /**
   * Explanatory text below the title
   */
  description?: React.ReactNode
  /**
   * Optional status bracket text (e.g. "[film to come]")
   */
  status?: string
  /**
   * Duration indicator (e.g. "[1:30]", "[2:00]")
   */
  duration?: string
  /**
   * Play button click handler
   */
  onPlay?: () => void
  /**
   * Accessible aria-label for the figure
   */
  ariaLabel?: string
  /**
   * Custom className
   */
  className?: string
}

export const VideoCard: React.FC<VideoCardProps> = ({
  videoUrl,
  poster,
  cover,
  coverImage,
  thumbFit,
  posterFit,
  border = true,
  showCaption = true,
  showCaptionOnPoster = true,
  playMode = 'inline',
  inlineBackground = 'black',
  inlineBg,
  captions = EMPTY_CAPTIONS,
  tag,
  tagVariant = 'yellow',
  tagClassName = '',
  tagStyle,
  title,
  description,
  status = '',
  duration,
  onPlay,
  ariaLabel,
  className = '',
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isInlinePlaying, setIsInlinePlaying] = useState(false)

  const isPopupMode = playMode === 'popup' || playMode === 'lightbox'
  const resolvedInlineBg: VideoInlineBackground = inlineBg || inlineBackground
  const isCardBg = resolvedInlineBg === 'card'

  const explicitPoster = coverImage || (typeof cover === 'string' ? cover : poster)
  const autoPoster = !explicitPoster && videoUrl ? getDefaultVideoPoster(videoUrl) : undefined
  const candidatePoster = explicitPoster || autoPoster
  const rawResolvedPoster = candidatePoster ? cdnAsset(candidatePoster) : undefined
  const [failedPoster, setFailedPoster] = useState<string | null>(null)
  const resolvedPoster =
    rawResolvedPoster && rawResolvedPoster !== failedPoster ? rawResolvedPoster : undefined
  const resolvedVideoUrl = cdnAsset(videoUrl)
  const isCustomCoverNode = cover && typeof cover !== 'string' && React.isValidElement(cover)

  const fitMode: VideoThumbFit = thumbFit || posterFit || 'fill'
  const isContain = fitMode === 'fit' || fitMode === 'contain'

  const resolvedBorderClass =
    border === false || border === 'none'
      ? '!border-0 !border-transparent'
      : typeof border === 'string'
      ? border
      : resolvedPoster
      ? 'border border-black/[0.06] dark:border-white/[0.08]'
      : 'border border-[var(--glass-line)]'

  const baseId = useId().replace(/:/g, '')
  const grad1Id = `rb1-${baseId}`
  const grad2Id = `rb2-${baseId}`

  const resolvedAriaLabel =
    ariaLabel || `Video: ${title}${status ? ` (${status.replace(/[[\]]/g, '')})` : ''}`

  const handlePlayClick = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    if (onPlay) {
      onPlay()
    }

    if (videoUrl) {
      if (isPopupMode) {
        setIsModalOpen(true)
      } else {
        setIsInlinePlaying(true)
      }
    }
  }

  // Helper to render custom cover node, poster image, or animated SVG ribbon waves
  const renderCardBackground = () => {
    if (isCustomCoverNode) {
      return (
        <div className="vid-bg absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none select-none">
          {cover}
        </div>
      )
    }

    if (resolvedPoster) {
      return (
        <div className="vid-bg absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none select-none bg-slate-900/5">
          {/* Subtle blurred backdrop in fit mode to prevent empty letterboxing */}
          {isContain && (
            <img
              src={resolvedPoster}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-center blur-2xl opacity-40 scale-110 pointer-events-none select-none"
            />
          )}
          {/* Main Thumbnail Image: centered, fill (cover) or fit (contain) */}
          <img
            src={resolvedPoster}
            alt={title}
            onError={() => setFailedPoster(resolvedPoster)}
            className={`relative w-full h-full ${
              isContain ? 'object-contain' : 'object-cover'
            } object-center pointer-events-none select-none`}
          />
        </div>
      )
    }

    return (
      <div className="vid-bg absolute inset-0 w-full h-full z-0 overflow-hidden pointer-events-none select-none">
        <svg
          className="ribbons w-full h-full"
          viewBox="0 0 1200 520"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
        <defs>
          <linearGradient id={grad1Id} x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".5" stopColor="#c9d9ff" />
            <stop offset="1" stopColor="#ffd6ec" />
          </linearGradient>
          <linearGradient id={grad2Id} x1="0" x2="1">
            <stop offset="0" stopColor="#e6f7f4" />
            <stop offset=".6" stopColor="#ffe3c4" />
            <stop offset="1" stopColor="#d9d0f0" />
          </linearGradient>
        </defs>
        <rect width="1200" height="520" fill="#eef1f8" />
        <path
          d="M-50 380 C 200 250, 380 470, 620 330 S 980 210, 1260 300 L1260 560 L-50 560Z"
          fill={`url(#${grad1Id})`}
          opacity=".9"
        />
        <path
          d="M-50 420 C 240 330, 420 520, 700 400 S 1020 300, 1260 380 L1260 560 L-50 560Z"
          fill={`url(#${grad2Id})`}
          opacity=".85"
        />
        <path
          d="M-50 470 C 260 420, 480 540, 760 470 S 1060 420, 1260 450 L1260 560 L-50 560Z"
          fill="#ffffff"
          opacity=".8"
        />
      </svg>
    </div>
  )
}

  // INLINE PLAYING STATE
  if (isInlinePlaying && videoUrl) {
    return (
      <>
        <figure
          className={`vid ${resolvedPoster ? 'has-poster' : ''} relative overflow-hidden rounded-[28px] ${
            isCardBg
              ? resolvedBorderClass
              : 'border border-black/80 !bg-black !bg-none'
          } !block !p-0 ${className}`.trim()}
          style={
            isCardBg
              ? undefined
              : {
                  background: '#000000',
                  backgroundColor: '#000000',
                  backgroundImage: 'none',
                }
          }
          aria-label={resolvedAriaLabel}
        >
          {/* Underlying Card Background (Ribbons or Poster) when matching card background */}
          {isCardBg && renderCardBackground()}

          {/* Absolute Inset Container: Video fills card, header & footer overlap directly on video */}
          <div className="absolute inset-0 w-full h-full overflow-hidden z-10">
            <VideoPlayer
              videoUrl={resolvedVideoUrl || videoUrl}
              poster={resolvedPoster}
              captions={captions}
              autoPlay
              title={title}
              tag={tag}
              tagVariant={tagVariant}
              transparentBg={isCardBg}
              onClose={() => setIsInlinePlaying(false)}
              onExpand={() => {
                setIsInlinePlaying(false)
                setIsModalOpen(true)
              }}
              className={isCardBg ? '!bg-transparent w-full h-full' : '!bg-black w-full h-full'}
              onEnded={() => setIsInlinePlaying(false)}
              ariaLabel={`Playing: ${title}`}
            />
          </div>
        </figure>

        {/* Modal Popup ready if user expands to popup */}
        <VideoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          videoUrl={resolvedVideoUrl || videoUrl}
          title={title}
          description={description}
          tag={tag}
          tagVariant={tagVariant}
          captions={captions}
          poster={resolvedPoster}
        />
      </>
    )
  }

  // COVER CARD STATE (WITH LIGHTBOX MODAL READY)
  return (
    <>
      <figure
        className={`vid ${resolvedPoster ? 'has-poster' : ''} relative overflow-hidden rounded-[28px] ${resolvedBorderClass} ${
          videoUrl ? 'cursor-pointer group' : ''
        } ${className}`.trim()}
        aria-label={resolvedAriaLabel}
        onClick={videoUrl ? handlePlayClick : undefined}
      >
        {/* Background: Custom Poster Image OR Animated Ribbon Wave Gradients */}
        {renderCardBackground()}

        {/* Top Tag */}
        {tag && (
          <span
            className={`tag !font-normal ${
              tagVariant === 'soft-yellow' || tagVariant === 'light-yellow'
                ? 'light-yellow soft-yellow !bg-[#FFFED8] !border-[#F0F09F]'
                : tagVariant === 'neutral'
                ? '!bg-white/80 !text-ink !border-white/50'
                : ''
            } ${tagClassName}`.trim()}
            style={tagStyle}
          >
            {tag}
          </span>
        )}

        {/* Frosted Play Button */}
        <button
          type="button"
          onClick={handlePlayClick}
          className="play"
          aria-label={`Play video: ${title}`}
          title={videoUrl ? `Play video: ${title}` : `${title} (coming soon)`}
        >
          <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true">
            <path d="M2 2l18 10L2 22z" fill="var(--ink)" />
          </svg>
        </button>

        {/* Bottom Caption Overlay */}
        {showCaption && (
          <figcaption className="meta">
            {(!resolvedPoster || showCaptionOnPoster) && (
              <div>
                <h3
                  className={`text-[clamp(18px,2vw,26px)] tracking-[-0.035em] font-medium leading-tight ${
                    resolvedPoster ? 'text-white' : 'text-ink'
                  }`}
                >
                  {title}
                </h3>
                {(description || status) && (
                  <p
                    className={`mt-1 text-[13.5px] leading-snug ${
                      resolvedPoster ? 'text-white/85' : 'text-fg-2'
                    }`}
                  >
                    {description}{' '}
                    {status && (
                      <span className={resolvedPoster ? 'text-white/65' : 'text-fg-3'}>{status}</span>
                    )}
                  </p>
                )}
              </div>
            )}
            {resolvedPoster && !showCaptionOnPoster && <div className="flex-1" />}
            {duration && <span className="dur shrink-0">{duration}</span>}
          </figcaption>
        )}
      </figure>

      {/* Lightbox / Popup Modal (Portal to body) */}
      {videoUrl && (
        <VideoModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          videoUrl={resolvedVideoUrl || videoUrl}
          title={title}
          description={description}
          tag={tag}
          tagVariant={tagVariant}
          captions={captions}
          poster={resolvedPoster}
        />
      )}
    </>
  )
}

export { VideoPlayer, VideoModal }
export default VideoCard
