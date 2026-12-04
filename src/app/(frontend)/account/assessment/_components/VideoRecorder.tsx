'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'
import { generateQrSvg } from '@/lib/utils/qrCode'
import AudioVuMeter from '../studio/_components/AudioVuMeter'
import CountdownOverlay from '../studio/_components/CountdownOverlay'

export interface VideoRecordedData {
  blob?: Blob
  url: string
  secs: number
  type: string
  isMobile?: boolean
}

export interface VideoRecorderProps {
  questionText: string
  questionKey: string
  onVideoReady: (video: VideoRecordedData) => void
  initialVideo?: VideoRecordedData | null
  videoSettings?: {
    sessionLimitMinutes?: number
    minDurationSeconds?: number
    maxDurationSeconds?: number
  }
}

export const VideoRecorder: React.FC<VideoRecorderProps> = ({
  questionText,
  questionKey,
  onVideoReady,
  initialVideo = null,
  videoSettings,
}) => {
  const sessionLimitMinutes = videoSettings?.sessionLimitMinutes ?? 10
  const sessionLimitSeconds = sessionLimitMinutes * 60
  const minTargetSeconds = videoSettings?.minDurationSeconds ?? 120
  const maxTakeSeconds = videoSettings?.maxDurationSeconds ?? 150

  // Device Detection
  const [isMobileDevice, setIsMobileDevice] = useState(false)
  const [deviceChecked, setDeviceChecked] = useState(false)

  // Active view tab (on desktop: 'record' | 'phone'; upload is a fallback drawer)
  const [activeTab, setActiveTab] = useState<'record' | 'phone'>('record')
  const [hasCamera, setHasCamera] = useState<boolean | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isCountingDown, setIsCountingDown] = useState(false)
  const [previewActive, setPreviewActive] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [videoData, setVideoData] = useState<VideoRecordedData | null>(initialVideo)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Session Limit & Retakes State (Configured from Admin)
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null)
  const [sessionRemainingSecs, setSessionRemainingSecs] = useState<number>(() => sessionLimitSeconds)
  const [retakeCount, setRetakeCount] = useState(0)

  // Mobile Hand-off state (for desktop users scanning with phone)
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [qrSvg, setQrSvg] = useState<string>('')
  const [mobileUrl, setMobileUrl] = useState<string>('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [mobileRemoteStatus, setMobileRemoteStatus] = useState<
    'pending' | 'connected' | 'recording' | 'uploading' | 'completed' | 'permission_denied' | 'upload_error' | 'expired'
  >('pending')
  const [mobileRemoteError, setMobileRemoteError] = useState<string | null>(null)

  // Refs
  const liveVideoRef = useRef<HTMLVideoElement>(null)
  const playbackVideoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)
  const mobileCameraInputRef = useRef<HTMLInputElement>(null)

  // Sync initial video
  useEffect(() => {
    if (initialVideo && !videoData) {
      setVideoData(initialVideo)
    }
  }, [initialVideo])

  // Detect mobile device
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isMobile =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
        ('ontouchstart' in window && window.innerWidth <= 768)
      setIsMobileDevice(isMobile)
      setDeviceChecked(true)
    }
  }, [])

  // Check camera/mic hardware on desktop mount
  useEffect(() => {
    if (!deviceChecked || isMobileDevice) return

    async function checkDevices() {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
        setHasCamera(false)
        setActiveTab('phone')
        return
      }
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const hasVid = devices.some((d) => d.kind === 'videoinput')
        const hasMic = devices.some((d) => d.kind === 'audioinput')
        const available = hasVid && hasMic
        setHasCamera(available)
        if (!available) {
          setActiveTab('phone')
        } else {
          setActiveTab('record')
        }
      } catch {
        setHasCamera(false)
        setActiveTab('phone')
      }
    }
    checkDevices()
  }, [deviceChecked, isMobileDevice])

  // 10-Minute Session Countdown Timer
  useEffect(() => {
    if (!sessionStartedAt) return

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartedAt) / 1000)
      const remaining = Math.max(0, sessionLimitSeconds - elapsed)
      setSessionRemainingSecs(remaining)

      if (remaining <= 0) {
        clearInterval(interval)
        if (isRecording) {
          stopRecording()
        }
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [sessionStartedAt, isRecording])

  const startSessionClockIfNeeded = () => {
    if (!sessionStartedAt) {
      setSessionStartedAt(Date.now())
    }
  }

  // Generate or retrieve mobile hand-off session token when switching to 'phone' tab on desktop
  useEffect(() => {
    if (!isMobileDevice && activeTab === 'phone' && !sessionToken && !videoData) {
      fetch('/api/assessment/mobile-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionKey, questionText }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.sessionToken) {
            setSessionToken(data.sessionToken)

            if (data.status) {
              setMobileRemoteStatus(data.status)
            }

            if (data.status === 'completed' && data.videoPublicUrl) {
              const rec: VideoRecordedData = {
                url: data.videoPublicUrl,
                secs: data.videoSeconds || 60,
                type: 'video/mp4',
                isMobile: true,
              }
              setVideoData(rec)
              onVideoReady(rec)
              return
            }

            const origin = typeof window !== 'undefined' ? window.location.origin : ''
            let targetOrigin = origin
            if (data.localIp && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
              targetOrigin = origin.replace('localhost', data.localIp).replace('127.0.0.1', data.localIp)
            }
            const url = `${targetOrigin}/record/${data.sessionToken}`
            setMobileUrl(url)
            setQrSvg(generateQrSvg(url, 180))
          }
        })
        .catch(console.error)
    }
  }, [isMobileDevice, activeTab, sessionToken, videoData, questionKey, onVideoReady])

  // Explicitly reset and generate new QR code if candidate needs to switch phones
  const handleResetMobileSession = async () => {
    setMobileRemoteStatus('pending')
    setMobileRemoteError(null)
    try {
      const res = await fetch('/api/assessment/mobile-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionKey, questionText, forceNew: true }),
      })
      const data = await res.json()
      if (data.success && data.sessionToken) {
        setSessionToken(data.sessionToken)
        const origin = typeof window !== 'undefined' ? window.location.origin : ''
        let targetOrigin = origin
        if (data.localIp && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
          targetOrigin = origin.replace('localhost', data.localIp).replace('127.0.0.1', data.localIp)
        }
        const url = `${targetOrigin}/record/${data.sessionToken}`
        setMobileUrl(url)
        setQrSvg(generateQrSvg(url, 180))
      }
    } catch (err) {
      console.error('Failed to reset mobile session:', err)
    }
  }

  // Poll mobile hand-off session when phone tab is open on desktop
  useEffect(() => {
    if (isMobileDevice || !sessionToken || videoData) return

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/assessment/mobile-session?token=${sessionToken}&_t=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store',
            'Pragma': 'no-cache',
          },
        })
        const data = await res.json()
        if (data.success) {
          if (data.status) {
            setMobileRemoteStatus(data.status)
          }
          if (data.errorMessage) {
            setMobileRemoteError(data.errorMessage)
          } else if (
            data.status === 'connected' ||
            data.status === 'recording' ||
            data.status === 'uploading' ||
            data.status === 'completed'
          ) {
            setMobileRemoteError(null)
          }

          if (data.status === 'completed' && data.videoPublicUrl) {
            const rec: VideoRecordedData = {
              url: data.videoPublicUrl,
              secs: data.videoSeconds || 60,
              type: 'video/mp4',
              isMobile: true,
            }
            setVideoData(rec)
            onVideoReady(rec)
            clearInterval(interval)
          }
        }
      } catch (err) {
        console.error('Polling mobile session error:', err)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [isMobileDevice, sessionToken, videoData, onVideoReady])

  const startCameraPreview = async () => {
    setErrorMsg(null)
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setActiveTab('phone')
      return
    }
    try {
      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: true,
        })
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
      }
      streamRef.current = stream
      setPreviewActive(true)
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream
        liveVideoRef.current.muted = true
        liveVideoRef.current.play().catch(() => {})
      }
    } catch (err) {
      console.warn('Could not start preview:', err)
      setHasCamera(false)
      setActiveTab('phone')
    }
  }

  const handleInitiateRecording = async () => {
    setErrorMsg(null)
    if (!previewActive || !streamRef.current) {
      await startCameraPreview()
    }
    setIsCountingDown(true)
  }

  const handleCountdownComplete = () => {
    setIsCountingDown(false)
    startRecording()
  }

  const handleCountdownCancel = () => {
    setIsCountingDown(false)
  }

  // In-Browser MediaRecorder logic
  const startRecording = async () => {
    setErrorMsg(null)
    startSessionClockIfNeeded()
    chunksRef.current = []

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      if (!isMobileDevice) setActiveTab('phone')
      setErrorMsg('Direct in-browser recording is not supported on this browser. Please scan the QR code with your phone to record.')
      return
    }

    try {
      let stream = streamRef.current
      if (!stream || !stream.active) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: true,
          })
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        }
        streamRef.current = stream
      }

      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream
        liveVideoRef.current.muted = true
        liveVideoRef.current.play().catch(() => {})
      }
      setPreviewActive(true)

      const recorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : 'video/mp4',
      })
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data)
        }
      }

      recorder.onstop = () => {
        if (recordingTimerRef.current) clearInterval(recordingTimerRef.current)
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop())
        }
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' })
        const url = URL.createObjectURL(blob)
        const rec: VideoRecordedData = {
          blob,
          url,
          secs: recordingSeconds,
          type: blob.type,
        }
        setVideoData(rec)
        onVideoReady(rec)
        setIsRecording(false)
        setPreviewActive(false)
        setRetakeCount((c) => c + 1)
      }

      recorder.start(500)
      setIsRecording(true)
      setRecordingSeconds(0)

      const startTime = Date.now()
      recordingTimerRef.current = setInterval(() => {
        const secs = Math.round((Date.now() - startTime) / 1000)
        setRecordingSeconds(secs)
        // Auto-stop when reaching max allowed duration per take
        if (secs >= maxTakeSeconds) {
          stopRecording()
        }
      }, 500)
    } catch (err) {
      console.error('getUserMedia error:', err)
      setErrorMsg('Could not access your camera and microphone. Please allow camera permissions in your browser or scan the QR code to record with your phone.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    setPreviewActive(false)
  }

  // Handle native mobile camera capture or gallery selection
  const handleMobileCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null)
    const file = e.target.files?.[0]
    if (!file) return

    startSessionClockIfNeeded()

    const previewUrl = URL.createObjectURL(file)
    const tempVideo = document.createElement('video')
    tempVideo.preload = 'metadata'
    tempVideo.onloadedmetadata = () => {
      const secs = Math.round(tempVideo.duration || 60)
      const rec: VideoRecordedData = {
        blob: file,
        url: previewUrl,
        secs,
        type: file.type || 'video/mp4',
      }
      setVideoData(rec)
      onVideoReady(rec)
      setRetakeCount((c) => c + 1)
    }
    tempVideo.src = previewUrl
  }

  const copyMobileLink = () => {
    if (mobileUrl && typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(mobileUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  const handleDownloadVideo = () => {
    if (!videoData) return
    try {
      const a = document.createElement('a')
      a.href = videoData.url
      const ext = videoData.type?.includes('mp4') ? 'mp4' : 'webm'
      a.download = `Studio_Incubator_Video_Response_${Date.now()}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (err) {
      console.error('Download error:', err)
      window.open(videoData.url, '_blank')
    }
  }

  const handleRetake = () => {
    if (sessionRemainingSecs <= 0) {
      setErrorMsg('The 10-minute session window has ended. Your current video will be submitted.')
      return
    }
    setVideoData(null)
    setIsRecording(false)
    setRecordingSeconds(0)
  }

  const sessionMinutes = Math.floor(sessionRemainingSecs / 60)
  const sessionSecondsFormatted = ('0' + (sessionRemainingSecs % 60)).slice(-2)

  const isMobileSynced = Boolean(
    videoData?.isMobile ||
    mobileRemoteStatus === 'completed' ||
    (activeTab === 'phone' && Boolean(videoData)) ||
    (hasCamera === false && Boolean(videoData))
  )

  return (
    <div className="flex flex-col gap-5">
      {/* Question Prompt Callout */}
      <div className="p-5 rounded-2xl bg-canvas border border-[var(--line-2)] text-ink text-base font-semibold leading-relaxed">
        {questionText}
      </div>

      {/* 10-Minute Session Status Banner (when started) */}
      {sessionStartedAt && (
        <div className="flex items-center justify-between text-xs px-3.5 py-2 rounded-xl bg-slate-50 border border-[var(--line-2)] flex-wrap gap-2">
          <span className="font-mono text-fg-2">
            ⏱ Session window: <strong>{sessionMinutes}:{sessionSecondsFormatted}</strong> remaining for retakes
          </span>
          {retakeCount > 0 && (
            <span className="font-mono text-2xs text-fg-3 bg-white px-2 py-0.5 rounded border border-[var(--line)]">
              Retake #{retakeCount}
            </span>
          )}
        </div>
      )}

      {/* Desktop Mode Tab Switcher: Only shown on Desktop when no video is captured yet */}
      {!isMobileDevice && !videoData && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-2)] pb-2 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('record')}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                activeTab === 'record'
                  ? 'bg-ink text-white font-semibold shadow-2xs'
                  : 'text-fg-2 hover:bg-slate-100'
              }`}
            >
              📹 Record with Camera
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('phone')}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                activeTab === 'phone'
                  ? 'bg-ink text-white font-semibold shadow-2xs'
                  : 'text-fg-2 hover:bg-slate-100'
              }`}
            >
              📱 Record with Phone (QR Code)
            </button>
          </div>
          {hasCamera === false && (
            <span className="font-mono text-3xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
              No webcam detected on this device · QR mode recommended
            </span>
          )}
        </div>
      )}

      {errorMsg && (
        <p className="text-xs text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
          {errorMsg}
        </p>
      )}

      {/* PREVIEW COMPLETED VIDEO (Works on both mobile & desktop) */}
      {videoData && (
        <div className="rounded-2xl border border-[var(--line-2)] bg-white p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
                ✓ Video ready ({Math.floor(videoData.secs / 60)}:{('0' + (videoData.secs % 60)).slice(-2)})
              </span>
              {videoData.secs < minTargetSeconds ? (
                <span className="font-mono text-3xs px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                  Target: ~{Math.round(minTargetSeconds / 60)} min
                </span>
              ) : (
                <span className="font-mono text-3xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Good duration
                </span>
              )}
            </div>

            {isMobileSynced ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Recorded &amp; Synced via Mobile Device
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--line-2)] bg-canvas-subtle hover:bg-slate-200 text-ink text-xs font-semibold transition-colors cursor-pointer"
                  title="Download a backup copy to your device"
                >
                  <span>📥</span>
                  <span>Download Video</span>
                </button>
                {sessionRemainingSecs > 0 ? (
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-[var(--line)] bg-white hover:bg-slate-50 text-xs font-semibold text-ink transition-colors cursor-pointer"
                  >
                    <span>↺</span>
                    <span>Retake video</span>
                  </button>
                ) : (
                  <span className="text-2xs text-fg-3 font-mono">Session ended</span>
                )}
              </div>
            )}
          </div>

          <div className="flex justify-center bg-black rounded-xl overflow-hidden max-h-[380px]">
            <video
              ref={playbackVideoRef}
              src={videoData.url}
              controls
              playsInline
              className={`max-h-[380px] rounded-xl bg-black ${
                isMobileSynced ? 'w-auto aspect-[3/4] object-contain' : 'w-full object-contain aspect-video'
              }`}
            />
          </div>

          <div className="flex items-center justify-between text-2xs text-fg-3 bg-canvas-subtle p-2.5 rounded-lg border border-[var(--line-2)] flex-wrap gap-2">
            {isMobileSynced ? (
              <span>💡 <strong>Tip:</strong> Your video response was recorded and synchronized via mobile. Click <strong>Next &rarr;</strong> below to proceed to the review screen.</span>
            ) : (
              <>
                <span>💡 <strong>Tip:</strong> If happy with this take, proceed to the next step. You can also retake anytime while the session clock is active.</span>
                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  className="text-blue-link hover:underline font-mono font-medium"
                >
                  Save backup &darr;
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* MOBILE INTERFACE: Clean, single primary camera record button */}
      {isMobileDevice && !videoData && (
        <div className="flex flex-col gap-4">
          <input
            ref={mobileCameraInputRef}
            type="file"
            accept="video/*"
            capture="user"
            onChange={handleMobileCameraCapture}
            className="hidden"
            aria-hidden="true"
          />

          <div className="rounded-2xl border border-[var(--line-2)] bg-white p-6 text-center flex flex-col items-center justify-center gap-4 shadow-sm">
            <div className="w-14 h-14 rounded-full bg-yellow/30 text-ink flex items-center justify-center text-2xl font-bold">
              📹
            </div>
            <div>
              <h3 className="text-base font-bold text-ink">Record Your Video Response</h3>
              <p className="text-xs text-fg-2 mt-1 leading-relaxed max-w-sm">
                Speak naturally for about {Math.round(minTargetSeconds / 60)} minutes. You can take multiple retakes within the {sessionLimitMinutes}-minute window.
              </p>
            </div>

            <Button
              variant="primary"
              onClick={() => mobileCameraInputRef.current?.click()}
              className="w-full sm:w-auto !min-h-[50px] !px-8 text-base font-semibold"
            >
              Open Camera &amp; Record
            </Button>
          </div>
        </div>
      )}

      {/* DESKTOP MODE 1: In-Browser Webcam Recording */}
      {!isMobileDevice && !videoData && activeTab === 'record' && (
        <div className="flex flex-col gap-4">
          <div className="relative rounded-2xl bg-black overflow-hidden aspect-video flex items-center justify-center">
            {isCountingDown && (
              <CountdownOverlay
                onComplete={handleCountdownComplete}
                onCancel={handleCountdownCancel}
              />
            )}
            <video
              ref={liveVideoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${previewActive || isRecording ? 'block' : 'hidden'}`}
            />
            {!previewActive && !isRecording && (
              <div className="text-center p-6 text-white/80">
                <p className="text-sm font-semibold mb-1">In-Browser Recording Studio</p>
                <p className="text-xs text-white/60 max-w-sm mx-auto mb-4">
                  Aim for ~{Math.round(minTargetSeconds / 60)} minutes (max {Math.floor(maxTakeSeconds / 60)}:{('0' + (maxTakeSeconds % 60)).slice(-2)} per take). Speak naturally.
                </p>
                <button
                  type="button"
                  onClick={startCameraPreview}
                  className="px-4 py-2 rounded-xl bg-yellow text-ink font-bold text-xs hover:bg-yellow/90 transition-all cursor-pointer shadow-sm"
                >
                  Enable Webcam Preview
                </button>
              </div>
            )}
            {isRecording && (
              <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-red-600 text-white font-mono text-xs font-semibold animate-pulse z-20">
                REC {Math.floor(recordingSeconds / 60)}:{('0' + (recordingSeconds % 60)).slice(-2)} / {Math.floor(maxTakeSeconds / 60)}:{('0' + (maxTakeSeconds % 60)).slice(-2)}
              </div>
            )}
          </div>

          {/* Live Audio VU Level Diagnostics */}
          {previewActive && streamRef.current && (
            <div className="p-3 bg-canvas-subtle border border-[var(--line-2)] rounded-xl">
              <AudioVuMeter stream={streamRef.current} isActive={true} />
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            {!isRecording ? (
              <Button
                variant="primary"
                onClick={handleInitiateRecording}
                disabled={isCountingDown}
                className="!min-h-[46px] !px-6"
              >
                {previewActive ? 'Start recording (3-2-1)' : 'Start recording'}
              </Button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="btn !bg-red-600 !text-white !min-h-[46px] px-6 font-semibold cursor-pointer"
              >
                Stop recording
              </button>
            )}
            <span className="text-xs text-fg-3">
              Aim for ~{Math.round(minTargetSeconds / 60)} min. Multiple retakes allowed during the {sessionLimitMinutes}-minute session.
            </span>
          </div>
        </div>
      )}

      {/* DESKTOP MODE 2: Phone Hand-Off via QR Code */}
      {!isMobileDevice && !videoData && activeTab === 'phone' && (
        <>
          {(mobileRemoteStatus === 'connected' ||
            mobileRemoteStatus === 'recording' ||
            mobileRemoteStatus === 'uploading' ||
            mobileRemoteStatus === 'completed') ? (
            <div className="rounded-2xl border border-[var(--line-2)] bg-white p-6 sm:p-8 flex flex-col items-center text-center shadow-xs">
              {/* Connected State */}
              {mobileRemoteStatus === 'connected' && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-2xl shadow-xs">
                    📱
                  </div>
                  <Label dot dotVariant="blue">Phone Connected</Label>
                  <h3 className="text-lg font-bold text-ink">Candidate Reviewing Prompt on Mobile</h3>
                  <p className="text-xs text-fg-2 max-w-md leading-relaxed">
                    Your mobile phone is connected and the question prompt is active on your screen.
                    As soon as you tap <strong>Start In-Browser Recording</strong> on your phone, live recording will begin.
                  </p>
                </div>
              )}

              {/* Recording State */}
              {mobileRemoteStatus === 'recording' && (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-16 h-16 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center shadow-xs">
                    <span className="w-4 h-4 rounded-full bg-red-600 animate-ping absolute" />
                    <span className="w-3.5 h-3.5 rounded-full bg-red-600 relative" />
                  </div>
                  <Label dot dotVariant="ink">Recording in Progress</Label>
                  <h3 className="text-lg font-bold text-ink">🔴 Live Recording Active on Phone</h3>
                  <p className="text-xs text-red-700 bg-red-50/80 px-4 py-2.5 rounded-xl border border-red-200 max-w-md leading-relaxed font-medium">
                    Live front-camera video response is currently recording on your mobile device.
                    Please speak clearly and keep this desktop window open.
                  </p>
                </div>
              )}

              {/* Uploading State */}
              {mobileRemoteStatus === 'uploading' && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shadow-xs">
                    <span className="w-6 h-6 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <Label dot dotVariant="yellow">Uploading Video</Label>
                  <h3 className="text-lg font-bold text-ink">⏳ Transmitting Video Response...</h3>
                  <p className="text-xs text-fg-2 max-w-md leading-relaxed">
                    Recording completed on mobile. The video file is being transmitted and attached to your application.
                    This screen will automatically advance once received.
                  </p>
                </div>
              )}

              {/* Completed State */}
              {mobileRemoteStatus === 'completed' && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center text-xl text-green-700 shadow-xs">
                    ✓
                  </div>
                  <Label dot dotVariant="green">Synced</Label>
                  <h3 className="text-lg font-bold text-ink">✓ Video Response Received</h3>
                  <p className="text-xs text-emerald-800 max-w-md leading-relaxed">
                    Mobile take uploaded and verified. Syncing video into your assessment session...
                  </p>
                </div>
              )}

              {/* Option to cancel / re-scan */}
              <div className="mt-6 pt-4 border-t border-[var(--line-2)] w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                <div className="text-2xs text-fg-3">
                  <span className="font-semibold text-ink">Closed the tab on your phone or decided to record later?</span>
                  <span className="block text-[11px] text-dim mt-0.5">
                    Click to restore the QR code anytime without losing your assessment progress.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleResetMobileSession}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--line-2)] bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-ink transition-colors cursor-pointer shadow-3xs flex items-center gap-1.5 shrink-0"
                >
                  <span>↺</span>
                  <span>Re-open QR Code</span>
                </button>
              </div>
            </div>
          ) : (
            /* Normal QR Code View (Waiting for Scan or Error Retry) */
            <div className="rounded-2xl border border-[var(--line-2)] bg-canvas-subtle p-6 flex flex-col md:flex-row gap-6 items-center">
              {qrSvg ? (
                <div
                  className="p-3 bg-white rounded-2xl shadow-sm border border-[var(--line-2)] flex-none"
                  dangerouslySetInnerHTML={{ __html: qrSvg }}
                />
              ) : (
                <div className="w-[160px] h-[160px] bg-white rounded-2xl flex items-center justify-center text-xs text-dim">
                  Generating QR...
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Label dot dotVariant="blue">Instant Mobile Sync</Label>
                <h3 className="text-base font-bold text-ink">Scan with your phone camera</h3>
                <p className="text-xs text-fg-2 leading-relaxed">
                  Open the camera on your phone to record natively without logging in. As soon as you finish, this desktop screen will automatically sync and advance.
                </p>

                <div className="flex flex-col gap-2.5 mt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="ghost"
                      onClick={copyMobileLink}
                      className="!text-xs !py-1.5 !px-3"
                    >
                      {copiedLink ? '✓ Link Copied!' : 'Copy Mobile Link'}
                    </Button>

                    <span className="inline-flex items-center gap-1.5 text-2xs text-fg-3 font-mono bg-white px-3 py-1.5 rounded-full border border-[var(--line)] shadow-2xs">
                      <span className="h-2 w-2 rounded-full bg-slate-400 animate-pulse" />
                      Waiting for phone scan...
                    </span>

                    {mobileRemoteStatus === 'permission_denied' && (
                      <span className="inline-flex items-center gap-1.5 text-2xs text-amber-900 font-mono bg-amber-50 px-3 py-1.5 rounded-full border border-amber-300 font-semibold shadow-2xs">
                        <span>⚠️</span>
                        Camera permission blocked on mobile
                      </span>
                    )}
                    {mobileRemoteStatus === 'upload_error' && (
                      <span className="inline-flex items-center gap-1.5 text-2xs text-red-700 font-mono bg-red-50 px-3 py-1.5 rounded-full border border-red-300 font-semibold shadow-2xs">
                        <span>⚠️</span>
                        Upload issue on mobile · Retrying
                      </span>
                    )}
                  </div>

                  {mobileRemoteStatus === 'permission_denied' && (
                    <p className="text-2xs text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 leading-relaxed font-sans">
                      {mobileRemoteError || 'Camera permission was denied on the mobile browser. Please tap the lock/settings icon in the mobile browser address bar to allow camera access and reload.'}
                    </p>
                  )}
                  {mobileRemoteStatus === 'upload_error' && (
                    <p className="text-2xs text-red-700 bg-red-50 p-2.5 rounded-xl border border-red-200 leading-relaxed font-sans">
                      {mobileRemoteError || 'An upload connection issue occurred on mobile. The candidate has been prompted to retry.'}
                    </p>
                  )}
                </div>

                {mobileUrl && (
                  <p className="mt-2 text-2xs text-fg-3 font-mono break-all bg-white/70 p-2 rounded-lg border border-[var(--line-2)]">
                    📱 {mobileUrl}
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <p className="p-4 rounded-xl bg-[#fbf7d9] text-[#3d3a00] text-xs leading-relaxed">
        <strong>Tip:</strong> Speak naturally. We evaluate your reasoning, curiosity, and thought process — not studio lighting or editing.
      </p>
    </div>
  )
}

export default VideoRecorder
