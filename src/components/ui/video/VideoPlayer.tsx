'use client'

import React, { useState, useRef, useEffect, useCallback, useId } from 'react'
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  RotateCcw,
  RotateCw,
  AlertCircle,
  Loader2,
  X,
  Maximize2,
} from 'lucide-react'
import {
  parseVideoUrl,
  formatVideoTime,
  VideoCaptionTrack,
  EMPTY_CAPTIONS,
  broadcastMediaPlay,
  MEDIA_PLAY_EVENT,
  getDefaultVideoPoster,
} from './videoUtils'

interface CueItem {
  startTime: number
  endTime: number
  text: string
}

function parseVttTime(timeStr: string): number {
  const parts = timeStr.trim().split(':')
  if (parts.length === 3) {
    const hours = parseFloat(parts[0]) || 0
    const minutes = parseFloat(parts[1]) || 0
    const seconds = parseFloat(parts[2]) || 0
    return hours * 3600 + minutes * 60 + seconds
  } else if (parts.length === 2) {
    const minutes = parseFloat(parts[0]) || 0
    const seconds = parseFloat(parts[1]) || 0
    return minutes * 60 + seconds
  }
  return 0
}

function parseVtt(vttText: string): CueItem[] {
  const cues: CueItem[] = []
  const lines = vttText.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n')

  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()
    if (line.includes('-->')) {
      const [startStr, endStr] = line.split('-->')
      const cleanStart = startStr.trim()
      const cleanEnd = endStr.trim().split(/\s+/)[0]
      const startTime = parseVttTime(cleanStart)
      const endTime = parseVttTime(cleanEnd)

      i++
      const textLines: string[] = []
      while (i < lines.length && lines[i].trim() !== '') {
        const cleanLine = lines[i].replace(/<[^>]+>/g, '').trim()
        if (cleanLine) {
          textLines.push(cleanLine)
        }
        i++
      }

      if (textLines.length > 0 && endTime > startTime) {
        cues.push({
          startTime,
          endTime,
          text: textLines.join('\n'),
        })
      }
    }
    i++
  }
  return cues
}

export interface VideoPlayerProps {
  /**
   * Video source URL (YouTube, Vimeo, Loom, or direct .mp4/.webm URL)
   */
  videoUrl: string
  /**
   * Optional custom thumbnail / poster image URL
   */
  poster?: string
  /**
   * Optional subtitle/captions tracks for direct videos
   */
  captions?: VideoCaptionTrack[]
  /**
   * Whether to auto-play when rendered
   * @default true
   */
  autoPlay?: boolean
  /**
   * Custom className
   */
  className?: string
  /**
   * Callback fired when video finishes playing
   */
  onEnded?: () => void
  /**
   * Accessible aria-label
   */
  ariaLabel?: string
  /**
   * Optional video title displayed in the overlapping top header
   */
  title?: string
  /**
   * Optional top tag pill (e.g. "Watch first", "Faculty")
   */
  tag?: React.ReactNode
  /**
   * Tag pill styling variant
   */
  tagVariant?: string
  /**
   * Close button handler (e.g. to exit inline play or close modal)
   */
  onClose?: () => void
  /**
   * Expand button handler (e.g. to expand inline play to modal)
   */
  onExpand?: () => void
  /**
   * Whether the player container background should be transparent (to show underlying card ribbons/poster)
   * @default false
   */
  transparentBg?: boolean
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  videoUrl,
  poster,
  captions = EMPTY_CAPTIONS,
  autoPlay = true,
  className = '',
  onEnded,
  ariaLabel = 'Video player',
  title,
  tag,
  tagVariant = 'yellow',
  onClose,
  onExpand,
  transparentBg = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const scrubBarRef = useRef<HTMLDivElement>(null)
  const resolvedPoster = poster || getDefaultVideoPoster(videoUrl)

  const reactId = useId().replace(/:/g, '')
  const playerId = `si-player-${reactId}`

  // Playback states
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [bufferedPercent, setBufferedPercent] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [captionsEnabled, setCaptionsEnabled] = useState(true)

  // Captions state
  const [parsedCues, setParsedCues] = useState<CueItem[]>([])
  const [currentCaption, setCurrentCaption] = useState<string>('')

  // Volume slider interaction states (strict collapse with 0px and opacity-0 when inactive)
  const [isVolumeHovered, setIsVolumeHovered] = useState(false)
  const [isVolumeFocused, setIsVolumeFocused] = useState(false)
  const [isVolumeDragging, setIsVolumeDragging] = useState(false)
  const showVolumeSlider = isVolumeHovered || isVolumeFocused || isVolumeDragging

  // Load and parse VTT caption file when available
  useEffect(() => {
    if (!captions || captions.length === 0) {
      setParsedCues((prev) => (prev.length === 0 ? prev : []))
      setCurrentCaption((prev) => (prev === '' ? prev : ''))
      return
    }

    const activeTrack = captions.find((c) => c.default) || captions[0]
    if (!activeTrack?.src) {
      setParsedCues((prev) => (prev.length === 0 ? prev : []))
      setCurrentCaption((prev) => (prev === '' ? prev : ''))
      return
    }

    let isMounted = true
    fetch(activeTrack.src)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.text()
      })
      .then((text) => {
        if (isMounted) {
          const cues = parseVtt(text)
          setParsedCues(cues)
        }
      })
      .catch((err) => {
        console.warn('Could not load captions VTT:', err)
        if (isMounted) setParsedCues((prev) => (prev.length === 0 ? prev : []))
      })

    return () => {
      isMounted = false
    }
  }, [captions])

  // Global mouse up for volume dragging
  useEffect(() => {
    const onGlobalMouseUp = () => {
      setIsVolumeDragging(false)
    }
    window.addEventListener('mouseup', onGlobalMouseUp)
    return () => window.removeEventListener('mouseup', onGlobalMouseUp)
  }, [])

  // Pause this player whenever another media item begins playing on the page
  useEffect(() => {
    const handleOtherMediaPlay = (e: Event) => {
      const customEvent = e as CustomEvent<{ playerId: string }>
      if (customEvent.detail?.playerId && customEvent.detail.playerId !== playerId) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause()
          setIsPlaying(false)
        }
      }
    }

    window.addEventListener(MEDIA_PLAY_EVENT, handleOtherMediaPlay)
    return () => window.removeEventListener(MEDIA_PLAY_EVENT, handleOtherMediaPlay)
  }, [playerId])

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [showSpeedMenu, setShowSpeedMenu] = useState(false)
  const [centerPulse, setCenterPulse] = useState<'play' | 'pause' | null>(null)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [hoverPosition, setHoverPosition] = useState<number>(0)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const hideControlsTimer = useRef<NodeJS.Timeout | null>(null)
  const toastTimer = useRef<NodeJS.Timeout | null>(null)
  const isDraggingScrubber = useRef(false)

  const parsed = parseVideoUrl(videoUrl)

  // Toast feedback helper
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMessage(null), 2200)
  }, [])

  // 1. Reset hide controls timer on user activity
  const triggerControls = useCallback(() => {
    setShowControls(true)
    if (hideControlsTimer.current) {
      clearTimeout(hideControlsTimer.current)
    }

    if (isPlaying) {
      hideControlsTimer.current = setTimeout(() => {
        if (!isDraggingScrubber.current && !showSpeedMenu) {
          setShowControls(false)
        }
      }, 2500)
    }
  }, [isPlaying, showSpeedMenu])

  useEffect(() => {
    triggerControls()
    return () => {
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
    }
  }, [isPlaying, triggerControls])

  // 2. Play / Pause Toggle with YouTube Pulse Effect
  const togglePlay = useCallback(() => {
    const v = videoRef.current
    if (!v) return

    if (v.paused) {
      v.play().catch(() => {})
      setIsPlaying(true)
      setCenterPulse('play')
      broadcastMediaPlay(playerId)
    } else {
      v.pause()
      setIsPlaying(false)
      setCenterPulse('pause')
    }

    setTimeout(() => setCenterPulse(null), 450)
    triggerControls()
  }, [triggerControls])

  // 3. Skip 10 seconds back/forward
  const skip = useCallback(
    (seconds: number) => {
      const v = videoRef.current
      if (!v) return
      v.currentTime = Math.min(Math.max(v.currentTime + seconds, 0), v.duration || 0)
      showToast(seconds < 0 ? `Rewind ${Math.abs(seconds)}s` : `Forward ${seconds}s`)
      triggerControls()
    },
    [triggerControls, showToast]
  )

  // 4. Volume / Mute
  const handleVolumeChange = (newVolume: number) => {
    const v = videoRef.current
    if (!v) return
    const clamped = Math.max(0, Math.min(1, newVolume))
    v.volume = clamped
    setVolume(clamped)
    if (clamped === 0) {
      v.muted = true
      setIsMuted(true)
    } else if (isMuted) {
      v.muted = false
      setIsMuted(false)
    }
    triggerControls()
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    if (isMuted) {
      v.muted = false
      setIsMuted(false)
      if (volume === 0) {
        v.volume = 0.5
        setVolume(0.5)
      }
      showToast('Sound on')
    } else {
      v.muted = true
      setIsMuted(true)
      showToast('Muted')
    }
    triggerControls()
  }

  // 5. Captions / CC Toggle
  const toggleCaptions = () => {
    const next = !captionsEnabled
    setCaptionsEnabled(next)

    const v = videoRef.current
    if (v && v.textTracks && v.textTracks.length > 0) {
      for (let i = 0; i < v.textTracks.length; i++) {
        v.textTracks[i].mode = 'hidden'
      }
    }

    if (!next) {
      setCurrentCaption('')
      showToast('Subtitles Off')
    } else {
      showToast('Subtitles On (English)')
      if (parsedCues.length > 0 && v) {
        const t = v.currentTime
        const active = parsedCues.find((c) => t >= c.startTime && t <= c.endTime)
        setCurrentCaption(active ? active.text : '')
      }
    }
    triggerControls()
  }

  // 6. Fullscreen Toggle
  const toggleFullscreen = () => {
    const el = containerRef.current
    if (!el) return

    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {})
      setIsFullscreen(true)
    } else {
      document.exitFullscreen().catch(() => {})
      setIsFullscreen(false)
    }
    triggerControls()
  }

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [])

  // 7. Playback Speed Change
  const changeSpeed = (rate: number) => {
    const v = videoRef.current
    if (!v) return
    v.playbackRate = rate
    setPlaybackRate(rate)
    setShowSpeedMenu(false)
    showToast(`Speed: ${rate}x`)
    triggerControls()
  }

  // 8. Scrubber Seek Logic
  const handleScrubMove = (clientX: number) => {
    const bar = scrubBarRef.current
    const v = videoRef.current
    if (!bar || !v || !v.duration) return

    const rect = bar.getBoundingClientRect()
    const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    v.currentTime = pos * v.duration
    setCurrentTime(v.currentTime)

    if (captionsEnabled && parsedCues.length > 0) {
      const active = parsedCues.find((c) => v.currentTime >= c.startTime && v.currentTime <= c.endTime)
      setCurrentCaption(active ? active.text : '')
    }
  }

  const handleScrubStart = (e: React.MouseEvent<HTMLDivElement>) => {
    isDraggingScrubber.current = true
    handleScrubMove(e.clientX)

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (isDraggingScrubber.current) {
        handleScrubMove(moveEvent.clientX)
      }
    }

    const onMouseUp = () => {
      isDraggingScrubber.current = false
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      triggerControls()
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  const handleScrubHover = (e: React.MouseEvent<HTMLDivElement>) => {
    const bar = scrubBarRef.current
    const v = videoRef.current
    if (!bar || !v || !v.duration) return

    const rect = bar.getBoundingClientRect()
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    setHoverPosition(pos * 100)
    setHoverTime(pos * v.duration)
  }

  // 9. Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return

      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault()
        togglePlay()
      } else if (e.key === 'm') {
        e.preventDefault()
        toggleMute()
      } else if (e.key === 'c') {
        e.preventDefault()
        toggleCaptions()
      } else if (e.key === 'f') {
        e.preventDefault()
        toggleFullscreen()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        skip(-10)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        skip(10)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        handleVolumeChange(volume + 0.1)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        handleVolumeChange(volume - 0.1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlay, toggleMute, skip, volume, captionsEnabled])

  // 10. Video Event Handlers
  const handleTimeUpdate = () => {
    const v = videoRef.current
    if (!v) return
    const t = v.currentTime
    setCurrentTime(t)

    if (v.buffered.length > 0 && v.duration > 0) {
      const bufferedEnd = v.buffered.end(v.buffered.length - 1)
      setBufferedPercent((bufferedEnd / v.duration) * 100)
    }

    if (captionsEnabled && parsedCues.length > 0) {
      const active = parsedCues.find((c) => t >= c.startTime && t <= c.endTime)
      setCurrentCaption(active ? active.text : '')
    } else {
      setCurrentCaption('')
    }
  }

  const handleLoadedMetadata = () => {
    const v = videoRef.current
    if (!v) return
    setDuration(v.duration || 0)
    setIsLoading(false)

    // Ensure native textTracks mode is always 'hidden' so browser doesn't draw default bottom cues
    if (v.textTracks && v.textTracks.length > 0) {
      for (let i = 0; i < v.textTracks.length; i++) {
        v.textTracks[i].mode = 'hidden'
      }
    }
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    return false
  }

  if (hasError) {
    return (
      <div className={`relative flex flex-col items-center justify-center bg-[#081330] text-white p-6 rounded-2xl aspect-video w-full ${className}`}>
        <AlertCircle className="w-8 h-8 text-amber-400 mb-2" />
        <p className="text-sm font-semibold">Unable to load video</p>
        <p className="text-xs text-[#9fb0cc] mt-1 text-center max-w-sm">
          Please check your network connection or verify the video source URL.
        </p>
      </div>
    )
  }

  // IFRAME EMBEDS (YouTube, Vimeo, Loom)
  if (!parsed.isDirectVideo) {
    return (
      <div
        className={`relative w-full h-full ${transparentBg ? 'bg-transparent' : 'bg-black'} select-none overflow-hidden ${className}`}
        onContextMenu={handleContextMenu}
      >
        {/* Overlapping Top Header Bar for Iframes */}
        {(title || tag || onClose || onExpand) && (
          <div
            className="absolute inset-x-0 top-0 z-30 pt-3.5 sm:pt-4 pb-14 px-3 sm:px-5 bg-gradient-to-b from-black/90 via-black/45 to-transparent flex items-center justify-between gap-3 pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {tag && (
                <span
                  className={`font-mono text-[10.5px] uppercase font-normal tracking-wider px-2.5 py-0.5 rounded-full text-[var(--ink)] shrink-0 ${
                    tagVariant === 'soft-yellow' || tagVariant === 'light-yellow'
                      ? 'bg-[#FFFED8] border border-[#F0F09F]'
                      : tagVariant === 'neutral'
                      ? 'bg-white/80 border border-white/50'
                      : 'bg-[var(--yellow)]'
                  }`}
                >
                  {tag}
                </span>
              )}
              {title && (
                <h3 className="text-xs sm:text-sm md:text-base font-bold tracking-tight text-white truncate drop-shadow-sm">
                  {title}
                </h3>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onExpand && (
                <button
                  type="button"
                  onClick={onExpand}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/25 text-[#c9d2e3] hover:text-white border border-white/20 transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                  title="Watch in popup modal"
                  aria-label="Expand to popup player"
                >
                  <Maximize2 className="w-4 h-4 text-white" strokeWidth={2} />
                </button>
              )}

              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/25 text-[#c9d2e3] hover:text-white border border-white/20 transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                  title="Close video"
                  aria-label="Close video"
                >
                  <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
                </button>
              )}
            </div>
          </div>
        )}

        <iframe
          src={parsed.embedUrl}
          title={ariaLabel}
          data-si-player-id={playerId}
          className="w-full h-full border-0 block"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          onLoad={() => {
            setIsLoading(false)
            if (autoPlay) {
              broadcastMediaPlay(playerId)
            }
          }}
          onError={() => {
            setIsLoading(false)
            setHasError(true)
          }}
        />
      </div>
    )
  }

  // DIRECT VIDEO PLAYER
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <div
      ref={containerRef}
      className={`group relative w-full h-full ${transparentBg ? 'bg-transparent' : 'bg-black'} select-none overflow-hidden custom-video-player ${className}`}
      onMouseMove={triggerControls}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onContextMenu={handleContextMenu}
    >
      {/* Overlapping Top Header Bar (Directly overlays video, fades with controls) */}
      {(title || tag || onClose || onExpand) && (
        <div
          className={`absolute inset-x-0 top-0 z-30 pt-3.5 sm:pt-4 pb-14 px-3 sm:px-5 bg-gradient-to-b from-black/90 via-black/45 to-transparent transition-opacity duration-300 flex items-center justify-between gap-3 ${
            showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {tag && (
              <span
                className={`font-mono text-[10.5px] uppercase font-normal tracking-wider px-2.5 py-0.5 rounded-full text-[var(--ink)] shrink-0 ${
                  tagVariant === 'soft-yellow' || tagVariant === 'light-yellow'
                    ? 'bg-[#FFFED8] border border-[#F0F09F]'
                    : tagVariant === 'neutral'
                    ? 'bg-white/80 border border-white/50'
                    : 'bg-[var(--yellow)]'
                }`}
              >
                {tag}
              </span>
            )}
            {title && (
              <h3 className="text-xs sm:text-sm md:text-base font-bold tracking-tight text-white truncate drop-shadow-sm">
                {title}
              </h3>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/25 text-[#c9d2e3] hover:text-white border border-white/20 transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                title="Watch in popup modal"
                aria-label="Expand to popup player"
              >
                <Maximize2 className="w-4 h-4 text-white" strokeWidth={2} />
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/25 text-[#c9d2e3] hover:text-white border border-white/20 transition-all cursor-pointer shadow-md hover:scale-105 active:scale-95"
                title="Close video"
                aria-label="Close video"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      )}
      {/* Hide native browser cues to prevent collision with custom seekbar */}
      <style>{`
        .custom-video-player video::cue {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
          font-size: 0 !important;
        }
      `}</style>

      {/* Toast Notification (YouTube style) */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-black/85 backdrop-blur-md text-white text-xs font-mono px-3.5 py-1.5 rounded-full border border-white/20 pointer-events-none shadow-xl transition-all">
          {toastMessage}
        </div>
      )}

      {/* Loading Spinner */}
      {isLoading && (
        <div className="absolute inset-0 grid place-items-center bg-black/60 z-20 pointer-events-none">
          <Loader2 className="w-9 h-9 text-[var(--yellow)] animate-spin" />
        </div>
      )}

      {/* Center Animated Play/Pause Pulse */}
      {centerPulse && (
        <div className="absolute inset-0 grid place-items-center z-20 pointer-events-none animate-ping duration-300">
          <div className="h-16 w-16 rounded-full bg-black/65 backdrop-blur-md grid place-items-center text-[var(--yellow)] border border-white/20">
            {centerPulse === 'play' ? (
              <Play className="w-8 h-8 fill-current translate-x-0.5" />
            ) : (
              <Pause className="w-8 h-8 fill-current" />
            )}
          </div>
        </div>
      )}

      {/* HTML5 Video Element */}
      <video
        ref={videoRef}
        src={parsed.originalUrl}
        poster={resolvedPoster}
        controls={false}
        autoPlay={autoPlay}
        playsInline
        preload="metadata"
        controlsList="nodownload"
        disablePictureInPicture={false}
        onContextMenu={handleContextMenu}
        onDragStart={(e) => e.preventDefault()}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => {
          setIsLoading(false)
          setIsPlaying(true)
          broadcastMediaPlay(playerId)
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false)
          onEnded?.()
        }}
        onError={() => {
          setIsLoading(false)
          setHasError(true)
        }}
        onClick={togglePlay}
        data-si-player-id={playerId}
        className="w-full h-full object-contain cursor-pointer block bg-transparent"
        aria-label={ariaLabel}
      >
        {captions.map((c, idx) => (
          <track
            key={idx}
            kind="subtitles"
            src={c.src}
            srcLang={c.srcLang || 'en'}
            label={c.label || 'English'}
            default={captionsEnabled && (c.default ?? idx === 0)}
          />
        ))}
      </video>

      {/* Floating Subtitles / Captions Box (Strictly above seekbar & controls) */}
      {captionsEnabled && currentCaption && (
        <div
          className={`absolute inset-x-4 sm:inset-x-8 flex justify-center pointer-events-none z-30 transition-all duration-200 ${
            showControls || !isPlaying ? 'bottom-20 sm:bottom-24' : 'bottom-6 sm:bottom-8'
          }`}
        >
          <div className="bg-black/85 backdrop-blur-md text-white text-xs sm:text-sm md:text-base font-medium px-4 py-1.5 rounded-lg text-center max-w-2xl shadow-2xl border border-white/15 leading-snug drop-shadow-md select-none whitespace-pre-line">
            {currentCaption}
          </div>
        </div>
      )}

      {/* YouTube-Style Custom Controls Overlay */}
      <div
        className={`absolute inset-x-0 bottom-0 z-30 pt-16 pb-2 px-3 sm:px-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent transition-opacity duration-300 ${
          showControls || !isPlaying ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Scrubber / Progress Bar (Full Width) */}
        <div
          ref={scrubBarRef}
          onMouseDown={handleScrubStart}
          onMouseMove={handleScrubHover}
          onMouseLeave={() => setHoverTime(null)}
          className="relative h-6 flex items-center cursor-pointer group/scrub mb-1"
        >
          {/* Time Tooltip on Hover */}
          {hoverTime !== null && (
            <div
              className="absolute -top-7 -translate-x-1/2 bg-black/90 text-white text-[11px] font-mono px-2 py-0.5 rounded shadow border border-white/20 pointer-events-none"
              style={{ left: `${hoverPosition}%` }}
            >
              {formatVideoTime(hoverTime)}
            </div>
          )}

          {/* Scrubber Track */}
          <div className="relative w-full h-1 group-hover/scrub:h-1.5 bg-white/25 rounded-full overflow-hidden transition-all">
            {/* Buffered Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-white/40 transition-all duration-200"
              style={{ width: `${bufferedPercent}%` }}
            />
            {/* Progress Fill (Electric Yellow) */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-[var(--yellow)] transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Scrubber Handle / Playhead Dot */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[var(--yellow)] shadow-[0_0_8px_rgba(255,252,106,0.8)] scale-0 group-hover/scrub:scale-100 transition-transform"
            style={{ left: `${progressPercent}%` }}
          />
        </div>

        {/* Controls Row */}
        <div className="flex items-center justify-between text-white text-sm">
          {/* Left: Play/Pause, Rewind/Forward, Volume, Timestamp */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Play / Pause */}
            <button
              type="button"
              onClick={togglePlay}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 text-white transition-colors cursor-pointer"
              title={isPlaying ? 'Pause (space/k)' : 'Play (space/k)'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current translate-x-0.5" />
              )}
            </button>

            {/* Skip -10s */}
            <button
              type="button"
              onClick={() => skip(-10)}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 text-white/90 hover:text-white transition-colors cursor-pointer relative"
              title="Rewind 10 seconds (←)"
            >
              <div className="relative grid place-items-center">
                <RotateCcw className="w-[18px] h-[18px]" />
                <span className="absolute text-[8px] font-mono font-bold leading-none select-none tracking-tighter">
                  10
                </span>
              </div>
            </button>

            {/* Skip +10s */}
            <button
              type="button"
              onClick={() => skip(10)}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 text-white/90 hover:text-white transition-colors cursor-pointer relative"
              title="Fast forward 10 seconds (→)"
            >
              <div className="relative grid place-items-center">
                <RotateCw className="w-[18px] h-[18px]" />
                <span className="absolute text-[8px] font-mono font-bold leading-none select-none tracking-tighter">
                  10
                </span>
              </div>
            </button>

            {/* Volume + Clean Expanding Slider Container */}
            <div
              className="flex items-center shrink-0"
              onMouseEnter={() => setIsVolumeHovered(true)}
              onMouseLeave={() => setIsVolumeHovered(false)}
            >
              <button
                type="button"
                onClick={toggleMute}
                className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 text-white transition-colors cursor-pointer shrink-0"
                title={isMuted || volume === 0 ? 'Unmute (m)' : 'Mute (m)'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-rose-400" />
                ) : volume < 0.5 ? (
                  <Volume1 className="w-5 h-5" />
                ) : (
                  <Volume2 className="w-5 h-5" />
                )}
              </button>

              {/* Slider Wrapper with strict 0px / opacity-0 when inactive to eliminate thumb bleed */}
              <div
                className={`overflow-hidden transition-all duration-200 flex items-center shrink-0 min-w-0 ${
                  showVolumeSlider
                    ? 'w-20 sm:w-24 opacity-100 ml-1.5 pr-1 pointer-events-auto'
                    : 'w-0 max-w-0 opacity-0 ml-0 p-0 pointer-events-none'
                }`}
                style={{
                  width: showVolumeSlider ? 84 : 0,
                  maxWidth: showVolumeSlider ? 84 : 0,
                }}
              >
                <div className="relative w-full h-5 flex items-center cursor-pointer group/vols px-2">
                  {/* Track Background */}
                  <div className="relative w-full h-1 bg-white/30 rounded-full overflow-hidden">
                    {/* Active Pastel Yellow Fill (strictly 0% when muted, pastel so thumb never merges) */}
                    <div
                      className="absolute left-0 top-0 bottom-0 bg-[#fffc6a]/55 rounded-full transition-all duration-75"
                      style={{ width: isMuted ? '0%' : `${volume * 100}%` }}
                    />
                  </div>

                  {/* Circular Slider Thumb with crisp ring & glow - fully unclipped */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full bg-[var(--yellow)] border border-black/35 shadow-[0_0_6px_rgba(255,252,106,0.9)] transition-all duration-75 pointer-events-none"
                    style={{
                      left: `calc(8px + ${(isMuted ? 0 : volume)} * (100% - 16px))`,
                    }}
                  />

                  {/* Invisible Native Input for native interaction & accessibility */}
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.02"
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    onFocus={() => setIsVolumeFocused(true)}
                    onBlur={() => setIsVolumeFocused(false)}
                    onMouseDown={() => setIsVolumeDragging(true)}
                    onMouseUp={() => setIsVolumeDragging(false)}
                    onTouchStart={() => setIsVolumeDragging(true)}
                    onTouchEnd={() => setIsVolumeDragging(false)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 m-0 p-0"
                    title={isMuted ? 'Volume: Muted' : `Volume: ${Math.round(volume * 100)}%`}
                    tabIndex={showVolumeSlider ? 0 : -1}
                  />
                </div>
              </div>
            </div>

            {/* Timestamp (DM Mono) */}
            <div className="font-mono text-[11px] sm:text-[12px] text-white/90 tracking-wider pl-0.5">
              <span>{formatVideoTime(currentTime)}</span>
              <span className="text-white/50 mx-1.5">/</span>
              <span className="text-white/70">{formatVideoTime(duration)}</span>
            </div>
          </div>

          {/* Right: CC, Speed, Fullscreen */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* YouTube-Style Dedicated [CC] Button (Only shown when captions are available) */}
            {captions && captions.length > 0 && (
              <button
                type="button"
                onClick={toggleCaptions}
                className={`h-7 px-2 font-mono text-[11px] font-bold tracking-wider rounded flex items-center justify-center transition-all cursor-pointer ${
                  captionsEnabled
                    ? 'bg-white/20 text-[var(--yellow)] border-b-2 border-[var(--yellow)] shadow-sm'
                    : 'bg-transparent text-white/60 hover:text-white hover:bg-white/10'
                }`}
                title={captionsEnabled ? 'Subtitles / CC (c) - On' : 'Subtitles / CC (c) - Off'}
              >
                CC
              </button>
            )}

            {/* Playback Speed Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="flex items-center gap-0.5 px-2 h-8 rounded-lg hover:bg-white/15 text-white/90 hover:text-white font-mono text-[11px] font-bold transition-colors cursor-pointer"
                title="Playback speed"
              >
                <span>{playbackRate}x</span>
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-10 right-0 bg-[#081330]/95 backdrop-blur-md border border-white/15 rounded-xl py-1 shadow-2xl min-w-[110px] z-50">
                  <div className="px-3 py-1 text-[10px] uppercase font-mono tracking-wider text-[#9fb0cc] border-b border-white/10">
                    Speed
                  </div>
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => changeSpeed(rate)}
                      className={`w-full px-3 py-1.5 text-left text-xs font-mono flex items-center justify-between hover:bg-white/10 transition-colors cursor-pointer ${
                        playbackRate === rate ? 'text-[var(--yellow)] font-bold' : 'text-white/90'
                      }`}
                    >
                      <span>{rate}x</span>
                      {playbackRate === rate && <span className="text-[10px]">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/15 text-white transition-colors cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen (f)' : 'Fullscreen (f)'}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4" />
              ) : (
                <Maximize className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VideoPlayer
