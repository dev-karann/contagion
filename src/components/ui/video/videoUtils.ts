/**
 * Video source detection and embed URL parsing utilities
 * Supports: YouTube, Vimeo, Loom, and direct hosted video streams (.mp4, .webm, etc.)
 */

export type VideoSourceType = 'youtube' | 'vimeo' | 'loom' | 'direct' | 'unknown'

export interface ParsedVideo {
  type: VideoSourceType
  originalUrl: string
  embedUrl: string
  videoId?: string
  isDirectVideo: boolean
}

export interface VideoCaptionTrack {
  src: string
  label?: string
  srcLang?: string
  default?: boolean
}

export const EMPTY_CAPTIONS: VideoCaptionTrack[] = []

export function parseVideoUrl(url?: string | null): ParsedVideo {
  if (!url || !url.trim()) {
    return {
      type: 'unknown',
      originalUrl: '',
      embedUrl: '',
      isDirectVideo: false,
    }
  }

  const cleanUrl = url.trim()

  // 1. YouTube
  // Handles: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  const ytMatch = cleanUrl.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i
  )
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1]
    return {
      type: 'youtube',
      originalUrl: cleanUrl,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
      videoId: id,
      isDirectVideo: false,
    }
  }

  // 2. Vimeo
  // Handles: vimeo.com/123456789, player.vimeo.com/video/123456789
  const vimeoMatch = cleanUrl.match(
    /(?:vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)|player\.vimeo\.com\/video\/(\d+))/i
  )
  const vimeoId = vimeoMatch ? vimeoMatch[1] || vimeoMatch[2] : null
  if (vimeoId) {
    return {
      type: 'vimeo',
      originalUrl: cleanUrl,
      embedUrl: `https://player.vimeo.com/video/${vimeoId}?autoplay=1&dnt=1&title=0&byline=0&portrait=0`,
      videoId: vimeoId,
      isDirectVideo: false,
    }
  }

  // 3. Loom
  // Handles: loom.com/share/ID, loom.com/embed/ID
  const loomMatch = cleanUrl.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/i)
  if (loomMatch && loomMatch[1]) {
    const id = loomMatch[1]
    return {
      type: 'loom',
      originalUrl: cleanUrl,
      embedUrl: `https://www.loom.com/embed/${id}?autoplay=1&hide_owner=true&hide_share=true`,
      videoId: id,
      isDirectVideo: false,
    }
  }

  // 4. Direct video file (.mp4, .webm, /videos/..., etc.)
  // If local /videos/ asset, route through our anti-download streaming endpoint
  const streamUrl =
    cleanUrl.startsWith('/videos/') || cleanUrl.startsWith('videos/')
      ? `/api/video/stream?src=${encodeURIComponent(cleanUrl.startsWith('/') ? cleanUrl : '/' + cleanUrl)}`
      : cleanUrl

  return {
    type: 'direct',
    originalUrl: streamUrl,
    embedUrl: streamUrl,
    isDirectVideo: true,
  }
}

/**
 * Resolves a default poster thumbnail URL from a video URL if not explicitly provided.
 * - YouTube: https://img.youtube.com/vi/<id>/maxresdefault.jpg
 * - Direct local video (/videos/*.mp4): /videos/*.webp
 */
export function getDefaultVideoPoster(videoUrl?: string | null): string | undefined {
  if (!videoUrl || !videoUrl.trim()) return undefined
  const clean = videoUrl.trim()

  // 1. YouTube thumbnail
  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/|youtube\.com\/shorts\/)([^"&?\/\s]{11})/i
  )
  if (ytMatch && ytMatch[1]) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`
  }

  // 2. Direct local or hosted video file ending in video extension
  if (clean.match(/\.(mp4|webm|mov|mkv|m4v)$/i)) {
    return clean.replace(/\.(mp4|webm|mov|mkv|m4v)$/i, '.webp')
  }

  return undefined
}

/**
 * Format seconds to MM:SS or HH:MM:SS
 */
export function formatVideoTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return '0:00'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)

  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }
  return `${m}:${s.toString().padStart(2, '0')}`
}

export const MEDIA_PLAY_EVENT = 'si:media-play'

/**
 * Broadcast that a media player with `playerId` has started playing.
 * Automatically pauses any other HTML5 `<video>` or `<audio>` elements
 * on the page, and sends pause commands to any other iframes.
 */
export function broadcastMediaPlay(playerId: string) {
  if (typeof window === 'undefined') return

  // 1. Dispatch custom event for React components to synchronize state
  window.dispatchEvent(
    new CustomEvent(MEDIA_PLAY_EVENT, {
      detail: { playerId },
    })
  )

  // 2. Direct DOM sweep: pause any other HTMLMediaElement (<video> or <audio>)
  try {
    const allMedia = document.querySelectorAll<HTMLMediaElement>('video, audio')
    allMedia.forEach((media) => {
      if (!media.paused && media.dataset.siPlayerId !== playerId) {
        media.pause()
      }
    })
  } catch {
    // ignore query errors
  }

  // 3. Pause any external YouTube/Vimeo iframes with data-si-player-id
  try {
    const allIframes = document.querySelectorAll<HTMLIFrameElement>('iframe[data-si-player-id]')
    allIframes.forEach((iframe) => {
      if (iframe.dataset.siPlayerId !== playerId) {
        // YouTube iframe API command
        iframe.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }),
          '*'
        )
        // Vimeo iframe API command
        iframe.contentWindow?.postMessage(
          JSON.stringify({ method: 'pause' }),
          '*'
        )
      }
    })
  } catch {
    // ignore cross-origin postMessage errors
  }
}
