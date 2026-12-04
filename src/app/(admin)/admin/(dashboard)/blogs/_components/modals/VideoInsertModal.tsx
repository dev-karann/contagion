'use client'

import React, { useState } from 'react'
import { Video, FolderOpen, Subtitles, HelpCircle, X, Film, AlertTriangle, Sparkles } from 'lucide-react'
import { MediaPickerModal } from '@/components/admin/MediaPickerModal'

export interface VideoInsertModalProps {
  isOpen: boolean
  onClose: () => void
  onInsertVideo: (videoSnippet: string) => void
}

export const VideoInsertModal: React.FC<VideoInsertModalProps> = ({
  isOpen,
  onClose,
  onInsertVideo,
}) => {
  const [videoUrl, setVideoUrl] = useState('')
  const [title, setTitle] = useState('')
  const [caption, setCaption] = useState('')
  const [captionsUrl, setCaptionsUrl] = useState('')
  const [mediaPickerMode, setMediaPickerMode] = useState<'video' | 'caption' | null>(null)
  const [showCaptionsHelp, setShowCaptionsHelp] = useState(false)
  const [companionSuggestion, setCompanionSuggestion] = useState<string | null>(null)

  if (!isOpen) return null

  const isImageUrl = (url: string): boolean => {
    if (!url) return false
    return /\.(jpe?g|png|webp|gif|svg|avif|ico)(\?.*)?$/i.test(url)
  }

  const isVideoValid = (url: string): boolean => {
    if (!url.trim()) return false
    if (isImageUrl(url)) return false
    if (url.includes('youtube.com') || url.includes('youtu.be')) return true
    if (url.includes('vimeo.com') || url.includes('loom.com')) return true
    if (/\.(mp4|webm|ogg|mov|mkv|m4v)(\?.*)?$/i.test(url)) return true
    if (url.startsWith('/media/') || url.startsWith('/uploads/') || url.startsWith('http')) {
      return !isImageUrl(url)
    }
    return false
  }

  const detectVideoType = (url: string) => {
    if (!url) return null
    if (isImageUrl(url)) return 'Invalid (Image)'
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube'
    if (url.includes('vimeo.com')) return 'Vimeo'
    if (url.includes('loom.com')) return 'Loom'
    if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.includes('/media/') || url.includes('/uploads/')) {
      return 'Direct File / Library'
    }
    return 'Web Video'
  }

  const hasImageError = Boolean(videoUrl && isImageUrl(videoUrl))
  const detectedType = detectVideoType(videoUrl)

  const handleVideoSelect = (url: string, altText?: string) => {
    if (isImageUrl(url)) return
    setVideoUrl(url)
    if (altText && !caption) {
      setCaption(altText)
    }

    // Auto-compute companion caption suggestion (e.g. video.mp4 -> video.vtt)
    if (/\.(mp4|webm|mov|mkv)$/i.test(url)) {
      const suggestedVtt = url.replace(/\.[a-zA-Z0-9]+$/, '.vtt')
      setCompanionSuggestion(suggestedVtt)
    } else {
      setCompanionSuggestion(null)
    }
  }

  const handleInsert = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isVideoValid(videoUrl)) return

    const parts = [`videoUrl="${videoUrl.trim()}"`]
    if (title.trim()) {
      parts.push(`title="${title.trim().replace(/"/g, '&quot;')}"`)
    }
    if (caption.trim()) {
      parts.push(`caption="${caption.trim().replace(/"/g, '&quot;')}"`)
    }
    if (captionsUrl.trim()) {
      parts.push(`captionsUrl="${captionsUrl.trim()}"`)
    }

    const snippet = `[[block:video ${parts.join(' ')}]][[/block]]`
    onInsertVideo(snippet)
    setVideoUrl('')
    setTitle('')
    setCaption('')
    setCaptionsUrl('')
    setCompanionSuggestion(null)
    onClose()
  }

  return (
    <>
      <div className="fixed inset-0 z-[60] grid place-items-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
        <div className="w-full max-w-xl rounded-2xl border border-[var(--line-2)] bg-white p-6 shadow-2xl space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line-2)]">
            <div className="flex items-center gap-2.5">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200/60">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink">Insert Video Block</h3>
                <p className="text-2xs text-fg-3">Embed YouTube, Vimeo, Loom, or select an MP4 / WebM from Media Library</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-lg text-fg-3 hover:text-ink hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleInsert} className="space-y-4">
            {/* Video URL or Media File */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-blue-500" />
                  Video Source URL or Media File <span className="text-rose-500">*</span>
                </label>
                {detectedType && (
                  <span
                    className={`font-mono text-2xs px-2 py-0.5 rounded-full border ${
                      hasImageError
                        ? 'bg-rose-50 text-rose-700 border-rose-200 font-bold'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {detectedType}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={videoUrl}
                  onChange={(e) => {
                    const val = e.target.value
                    setVideoUrl(val)
                    if (/\.(mp4|webm|mov)$/i.test(val)) {
                      setCompanionSuggestion(val.replace(/\.[a-zA-Z0-9]+$/, '.vtt'))
                    } else {
                      setCompanionSuggestion(null)
                    }
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or /media/.../video.mp4"
                  className={`flex-1 px-3 py-2 text-xs font-mono rounded-xl border text-ink placeholder:text-[var(--dim)] focus:outline-none ${
                    hasImageError
                      ? 'border-rose-400 bg-rose-50/30 focus:border-rose-500'
                      : 'border-[var(--line-2)] focus:border-yellow'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setMediaPickerMode('video')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-ink transition-colors cursor-pointer shrink-0 shadow-3xs"
                  title="Browse only video files from media library"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-500" />
                  <span>Browse Videos</span>
                </button>
              </div>

              {/* Image Error Alert */}
              {hasImageError && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-2xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>
                    <strong>Invalid media format:</strong> The selected URL is an image file. Videos require an MP4, WebM, MOV file, or a YouTube/Vimeo/Loom link.
                  </span>
                </div>
              )}

              <p className="text-2xs text-fg-3">
                Supports YouTube, YouTube Shorts, Vimeo, Loom, or direct video files (.mp4, .webm, .mov) hosted in your media library.
              </p>
            </div>

            {/* Video Title (Optional) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                Video Title <span className="text-fg-3 font-normal">(Optional accessibility title)</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Guided Walkthrough of AI Agent Architecture"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line-2)] text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
              />
            </div>

            {/* Text Caption (Optional) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                Caption <span className="text-fg-3 font-normal">(Shown beneath video in figure caption)</span>
              </label>
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Watch how this multi-agent workflow operates in practice"
                className="w-full px-3 py-2 text-xs rounded-xl border border-[var(--line-2)] text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
              />
            </div>

            {/* Subtitles / Closed Captions URL (Optional) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <Subtitles className="w-3.5 h-3.5 text-fg-2" />
                  Subtitles / Closed Captions URL <span className="text-fg-3 font-normal">(.vtt format, optional)</span>
                </label>
                <button
                  type="button"
                  onClick={() => setShowCaptionsHelp(!showCaptionsHelp)}
                  className="text-2xs text-blue-link flex items-center gap-0.5 hover:underline cursor-pointer"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>How it works</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={captionsUrl}
                  onChange={(e) => setCaptionsUrl(e.target.value)}
                  placeholder="e.g. /media/subtitles/video-sample.vtt or https://.../captions.vtt"
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-xl border border-[var(--line-2)] text-ink placeholder:text-[var(--dim)] focus:border-yellow focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setMediaPickerMode('caption')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-ink transition-colors cursor-pointer shrink-0 shadow-3xs"
                  title="Browse subtitle and caption files (.vtt, .srt) from media library"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Browse Captions</span>
                </button>
              </div>

              {/* Companion Caption Auto-Suggestion */}
              {companionSuggestion && !captionsUrl && (
                <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/80 border border-amber-200/80 text-2xs text-amber-900">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      Matching companion caption: <code className="font-mono bg-white px-1 py-0.5 rounded text-[11px]">{companionSuggestion.split('/').pop()}</code>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCaptionsUrl(companionSuggestion)}
                    className="px-2 py-0.5 rounded bg-amber-200/80 hover:bg-amber-300 font-semibold text-amber-900 transition-colors cursor-pointer text-2xs"
                  >
                    Auto-Fill
                  </button>
                </div>
              )}

              {showCaptionsHelp && (
                <div className="p-3 bg-blue-50/70 border border-blue-200/80 rounded-xl text-2xs text-fg-2 leading-relaxed space-y-1">
                  <p className="font-semibold text-blue-900">How video subtitles work:</p>
                  <p>
                    For direct video files (.mp4/.webm), the browser automatically renders subtitles when provided a standard WebVTT file (<code className="font-mono bg-white px-1 py-0.5 rounded border border-blue-200">.vtt</code>).
                  </p>
                  <p>
                    Caption files usually share the same base name as the video (e.g. <code className="font-mono bg-white px-1 py-0.5 rounded">interview.mp4</code> and <code className="font-mono bg-white px-1 py-0.5 rounded">interview.vtt</code>). Click <strong>Browse Captions</strong> or <strong>Auto-Fill</strong> to link the companion file.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line-2)]">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl border border-[var(--line-2)] text-xs font-semibold text-fg-2 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isVideoValid(videoUrl)}
                className="px-4 py-2 rounded-xl bg-yellow text-ink text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer shadow-3xs disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Insert Video Block
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Media Picker Modal strictly filtered to video or caption */}
      <MediaPickerModal
        isOpen={mediaPickerMode !== null}
        context="blog"
        acceptedTypes={mediaPickerMode === 'caption' ? 'caption' : 'video'}
        title={
          mediaPickerMode === 'caption'
            ? 'Select Caption / Subtitle File (.vtt, .srt)'
            : 'Select Video File (.mp4, .webm, .mov)'
        }
        onClose={() => setMediaPickerMode(null)}
        onSelect={(selected) => {
          if (mediaPickerMode === 'caption') {
            setCaptionsUrl(selected.url)
          } else {
            handleVideoSelect(selected.url, selected.altText)
          }
          setMediaPickerMode(null)
        }}
      />
    </>
  )
}
