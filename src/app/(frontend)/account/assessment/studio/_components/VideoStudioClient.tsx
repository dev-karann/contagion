'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Camera,
  Video,
  Clock,
  Sparkles,
  RefreshCw,
  QrCode,
  Download,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Smartphone,
  ShieldCheck,
} from 'lucide-react'
import Button from '@/components/ui/Button'
import Label from '@/components/ui/Label'
import Badge from '@/components/ui/Badge'
import AudioVuMeter from './AudioVuMeter'
import CountdownOverlay from './CountdownOverlay'
import { generateQrSvg } from '@/lib/utils/qrCode'
import { saveAssessmentProgressAction } from '@/app/(frontend)/account/assessment/_actions/assessmentActions'
import type { VideoTopic } from '@/db/schema'

export interface VideoStudioClientProps {
  student: {
    id: number
    name: string
    email: string
    track?: string | null
    assessmentProgress?: any
  }
  initialTopic: VideoTopic | null
  videoSettings: {
    sessionLimitMinutes: number
    minDurationSeconds: number
    maxDurationSeconds: number
  }
}

export default function VideoStudioClient({
  student,
  initialTopic,
  videoSettings,
}: VideoStudioClientProps) {
  const router = useRouter()

  const sessionLimitMinutes = videoSettings.sessionLimitMinutes || 10
  const sessionLimitSeconds = sessionLimitMinutes * 60
  const minTargetSeconds = initialTopic?.minDurationSeconds || videoSettings.minDurationSeconds || 120
  const maxTakeSeconds = initialTopic?.maxDurationSeconds || videoSettings.maxDurationSeconds || 150

  // Session clock
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(Date.now())
  const [remainingSessionSecs, setRemainingSessionSecs] = useState<number>(sessionLimitSeconds)

  // Camera & MediaRecorder State
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [isCountingDown, setIsCountingDown] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [retakeCount, setRetakeCount] = useState(0)

  // Recorded Take State
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const [recordedDuration, setRecordedDuration] = useState<number>(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Mobile Hand-Off QR State
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  const [qrSvg, setQrSvg] = useState<string>('')
  const [mobileUrl, setMobileUrl] = useState<string>('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [mobileStatus, setMobileStatus] = useState<string>('idle')

  // Refs
  const liveVideoRef = useRef<HTMLVideoElement>(null)
  const previewVideoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize existing video from student assessment draft if available
  useEffect(() => {
    const existingVideo = student.assessmentProgress?.videoData
    if (existingVideo?.url && !recordedUrl) {
      setRecordedUrl(existingVideo.url)
      setRecordedDuration(existingVideo.secs || 60)
    }
  }, [student.assessmentProgress, recordedUrl])

  // Session Window Countdown Clock
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartedAt) / 1000)
      const remaining = Math.max(0, sessionLimitSeconds - elapsed)
      setRemainingSessionSecs(remaining)

      if (remaining <= 0 && isRecording) {
        stopRecording()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [sessionStartedAt, isRecording, sessionLimitSeconds])

  // Request & Mount Camera Stream for Inline In-Browser Preview
  const startCameraStream = useCallback(async () => {
    setErrorMsg(null)
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setHasCameraPermission(false)
        setErrorMsg('In-browser camera access is not supported on this browser. Please scan QR with your mobile device.')
        return
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      })

      setStream(mediaStream)
      setHasCameraPermission(true)

      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = mediaStream
        liveVideoRef.current.muted = true
        liveVideoRef.current.play().catch(() => {})
      }
    } catch (err: unknown) {
      console.warn('Camera stream error:', err)
      setHasCameraPermission(false)
      setErrorMsg('Could not access your camera or microphone. Please allow permissions or scan the mobile QR code below.')
    }
  }, [])

  // Auto-start camera preview on mount if not in review state
  useEffect(() => {
    if (!recordedUrl) {
      startCameraStream()
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop())
      }
    }
  }, [recordedUrl, startCameraStream])

  // Generate mobile hand-off QR session
  useEffect(() => {
    if (sessionToken) return

    fetch('/api/assessment/mobile-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionKey: initialTopic?.topicKey || 'v_video' }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.sessionToken) {
          setSessionToken(data.sessionToken)
          const origin = typeof window !== 'undefined' ? window.location.origin : ''
          let targetOrigin = origin
          if (data.localIp && (origin.includes('localhost') || origin.includes('127.0.0.1'))) {
            targetOrigin = origin.replace('localhost', data.localIp).replace('127.0.0.1', data.localIp)
          }
          const url = `${targetOrigin}/record/${data.sessionToken}`
          setMobileUrl(url)
          setQrSvg(generateQrSvg(url, 160))
        }
      })
      .catch(console.error)
  }, [sessionToken, initialTopic])

  // Real-time Reactive Polling for Mobile QR Hand-off
  useEffect(() => {
    if (!sessionToken || recordedUrl) return

    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch(`/api/assessment/mobile-session?token=${sessionToken}`)
        const data = await res.json()
        if (data.success) {
          if (data.status && data.status !== 'pending') {
            setMobileStatus(data.status)
          }
          // When phone finishes upload, update desktop instantly without refresh!
          if (data.status === 'completed' && data.videoPublicUrl) {
            setRecordedUrl(data.videoPublicUrl)
            setRecordedDuration(data.videoSeconds || 60)
            setUploadSuccess(true)
            clearInterval(pollInterval)

            // Auto-sync to student assessment progress
            await saveAssessmentProgressAction({
              step: 15,
              answers: { [initialTopic?.topicKey || 'v_video']: `recorded:${data.videoSeconds || 60}s` },
              route: null,
              picked: null,
              startedAt: Date.now() - 15 * 60 * 1000,
              videoData: { url: data.videoPublicUrl, secs: data.videoSeconds || 60 },
            })
          }
        }
      } catch (err) {
        console.warn('Polling mobile session error:', err)
      }
    }, 2000)

    return () => clearInterval(pollInterval)
  }, [sessionToken, recordedUrl, initialTopic])

  // Trigger 3-2-1 Countdown
  const handleInitiateRecording = () => {
    setErrorMsg(null)
    if (!stream) {
      startCameraStream()
      return
    }
    setIsCountingDown(true)
  }

  // Actual recording start after 3-2-1 countdown finishes
  const handleStartRecording = () => {
    setIsCountingDown(false)
    chunksRef.current = []

    if (!stream) {
      setErrorMsg('Camera stream not ready.')
      return
    }

    try {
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
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'video/webm' })
        const url = URL.createObjectURL(blob)
        setRecordedBlob(blob)
        setRecordedUrl(url)
        setRecordedDuration(recordingSeconds)
        setIsRecording(false)
        setRetakeCount((prev) => prev + 1)
      }

      recorder.start(500)
      setIsRecording(true)
      setRecordingSeconds(0)

      const start = Date.now()
      recordingTimerRef.current = setInterval(() => {
        const secs = Math.round((Date.now() - start) / 1000)
        setRecordingSeconds(secs)
        if (secs >= maxTakeSeconds) {
          stopRecording()
        }
      }, 500)
    } catch (err) {
      console.error('Recording initialization error:', err)
      setErrorMsg('Failed to initialize video recording on this browser.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
  }

  const handleRetake = () => {
    if (remainingSessionSecs <= 0) {
      alert('The session window has expired. Please submit your current take.')
      return
    }
    setRecordedBlob(null)
    setRecordedUrl(null)
    setRecordedDuration(0)
    setIsRecording(false)
    setRecordingSeconds(0)
    startCameraStream()
  }

  const handleDownloadBackup = () => {
    if (!recordedUrl) return
    const a = document.createElement('a')
    a.href = recordedUrl
    a.download = `Studio_Incubator_Take_${Date.now()}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  const handleConfirmAndSave = async () => {
    if (!recordedUrl || isUploading) return
    setIsUploading(true)
    setErrorMsg(null)

    try {
      let finalPublicUrl = recordedUrl

      // If recorded locally in-browser as Blob, upload to multipart endpoint
      if (recordedBlob) {
        const formData = new FormData()
        formData.append('video', recordedBlob, 'applicant_video.webm')

        const res = await fetch('/api/assessment/upload-video', {
          method: 'POST',
          body: formData,
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to upload video to storage.')
        }
        finalPublicUrl = data.publicUrl
      }

      // Sync progress to PostgreSQL
      const currentProgress = student.assessmentProgress || {}
      await saveAssessmentProgressAction({
        step: 15,
        answers: {
          ...currentProgress.answers,
          [initialTopic?.topicKey || 'v_video']: `recorded:${recordedDuration}s`,
        },
        route: currentProgress.route || null,
        picked: currentProgress.picked || null,
        startedAt: currentProgress.startedAt || Date.now() - 15 * 60 * 1000,
        videoData: { url: finalPublicUrl, secs: recordedDuration },
      })

      setUploadSuccess(true)
      // Redirect back to assessment review step
      setTimeout(() => {
        router.push('/account/assessment')
      }, 1200)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error uploading video.')
    } finally {
      setIsUploading(false)
    }
  }

  const sessionMinutes = Math.floor(remainingSessionSecs / 60)
  const sessionSecondsFormatted = ('0' + (remainingSessionSecs % 60)).slice(-2)

  const copyMobileLink = () => {
    if (mobileUrl && typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(mobileUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* 1. Distraction-Free Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[var(--line-2)] px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/account/assessment"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--line-2)] hover:bg-slate-100 text-xs font-semibold text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Assessment</span>
            </Link>
            <div className="h-4 w-px bg-[var(--line-2)]" />
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow" />
              <span className="text-xs font-bold text-ink tracking-tight">
                Dedicated Video Recording Studio
              </span>
              <span className="hidden sm:inline font-mono text-3xs px-2 py-0.5 rounded bg-canvas-subtle border border-[var(--line)] text-fg-3">
                Focus Mode
              </span>
            </div>
          </div>

          {/* Session Timer & Candidate Info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-xl bg-canvas border border-[var(--line-2)]">
              <Clock className="w-3.5 h-3.5 text-fg-3" />
              <span className="text-fg-2">Window:</span>
              <strong className="text-ink font-bold">
                {sessionMinutes}:{sessionSecondsFormatted}
              </strong>
            </div>

            <div className="hidden md:flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-ink text-yellow flex items-center justify-center text-3xs font-bold">
                {student.name.slice(0, 2).toUpperCase()}
              </div>
              <span className="text-xs font-semibold text-ink">{student.name}</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Main Studio Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col gap-6">
        {errorMsg && (
          <div className="p-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Speaking Prompt & Talking Points (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Prompt Card */}
            <div className="rounded-3xl border border-[var(--line-2)] bg-white p-6 shadow-sm flex flex-col gap-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-2xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-fg-2 border border-[var(--line)]">
                  {initialTopic?.category || 'Speaking Task'}
                </span>
                <span className="font-mono text-3xs font-bold uppercase px-2 py-0.5 rounded bg-yellow/40 text-ink">
                  Target: ~2 minutes
                </span>
              </div>

              <h2 className="text-lg md:text-xl font-bold text-ink leading-snug">
                {initialTopic?.promptText ||
                  'Introduce yourself and what drew you to AI product design. Walk us through a digital tool you found either exceptionally well designed or deeply frustrating, and what you would redesign.'}
              </h2>

              {/* Talking Points */}
              {initialTopic?.hints && initialTopic.hints.length > 0 && (
                <div className="rounded-2xl border border-[var(--line-2)] bg-canvas-subtle p-4 flex flex-col gap-2">
                  <span className="text-3xs uppercase font-mono tracking-wider text-fg-3 font-bold">
                    Suggested Structure & Talking Points:
                  </span>
                  <ul className="flex flex-col gap-1.5">
                    {initialTopic.hints.map((hint, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-fg-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-ink/70 shrink-0 mt-1.5" />
                        <span>{hint}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Evaluation Criteria / Scholarship Note */}
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-canvas border border-[var(--line-2)] text-2xs text-fg-3 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Admissions Evaluation:</strong> There is no single scripted answer. We evaluate clarity of thought, real-world user empathy, and passion for AI. Video completion awards <strong>+₹4,000 Milestone Credits</strong> and unlocks merit scholarship review.
                </span>
              </div>
            </div>

            {/* Mobile QR Hand-off Card */}
            {!recordedUrl && (
              <div className="rounded-3xl border border-[var(--line-2)] bg-white p-5 shadow-2xs flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-ink" />
                    <h3 className="text-xs font-bold text-ink">Prefer Recording on Your Phone?</h3>
                  </div>
                  {mobileStatus !== 'idle' && mobileStatus !== 'pending' && (
                    <span className="text-3xs font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                      Phone Connected
                    </span>
                  )}
                </div>

                <p className="text-2xs text-fg-2 leading-relaxed">
                  Scan this QR code with your phone camera. Video upload syncs to this window automatically in real-time.
                </p>

                <div className="flex items-center gap-4 pt-1">
                  {qrSvg ? (
                    <div
                      className="p-2 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs shrink-0"
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-2xl bg-canvas-subtle border border-dashed border-[var(--line-2)] flex items-center justify-center text-xs text-fg-3">
                      Loading QR...
                    </div>
                  )}

                  <div className="flex flex-col gap-2 text-2xs">
                    <span className="text-fg-3 font-mono">1. Scan with phone camera</span>
                    <span className="text-fg-3 font-mono">2. Record & upload clip</span>
                    <span className="text-fg-3 font-mono">3. Desktop updates automatically</span>
                    <button
                      type="button"
                      onClick={copyMobileLink}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-2xs font-semibold rounded-lg bg-canvas-subtle border border-[var(--line)] text-ink hover:bg-slate-200 transition-colors cursor-pointer w-fit"
                    >
                      {copiedLink ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedLink ? 'Copied URL!' : 'Copy Direct Link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel: Inline Viewport Video Card & Controls (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="relative rounded-3xl border border-[var(--line-2)] bg-black shadow-lg overflow-hidden flex flex-col items-center justify-center min-h-[380px]">
              {/* 3-2-1 Countdown Overlay */}
              {isCountingDown && (
                <CountdownOverlay
                  onComplete={handleStartRecording}
                  onCancel={() => setIsCountingDown(false)}
                />
              )}

              {/* Live Inline Camera Feed (IDLE or RECORDING) */}
              {!recordedUrl && (
                <video
                  ref={liveVideoRef}
                  playsInline
                  autoPlay
                  muted
                  className="w-full aspect-video object-cover bg-black"
                />
              )}

              {/* Review Player (COMPLETED TAKE) */}
              {recordedUrl && (
                <video
                  ref={previewVideoRef}
                  src={recordedUrl}
                  playsInline
                  controls
                  className="w-full aspect-video object-contain bg-black"
                />
              )}

              {/* Live Recording HUD Badge */}
              {isRecording && (
                <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600 text-white font-mono text-xs font-bold shadow-md animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-white" />
                  <span>REC {Math.floor(recordingSeconds / 60)}:{('0' + (recordingSeconds % 60)).slice(-2)}</span>
                </div>
              )}

              {/* Live Target Status Pill */}
              {isRecording && (
                <div className="absolute top-4 right-4 z-20">
                  {recordingSeconds < minTargetSeconds ? (
                    <span className="font-mono text-2xs px-3 py-1 rounded-full bg-black/60 backdrop-blur-xs text-yellow border border-yellow/40">
                      Goal: {minTargetSeconds}s min
                    </span>
                  ) : (
                    <span className="font-mono text-2xs px-3 py-1 rounded-full bg-emerald-600 text-white shadow-md">
                      ✓ Target Duration Met
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Diagnostic VU Audio Meter (Active during live camera feed) */}
            {!recordedUrl && (
              <AudioVuMeter stream={stream} isActive={Boolean(stream)} />
            )}

            {/* Controls Bar */}
            <div className="rounded-2xl border border-[var(--line-2)] bg-white p-4 shadow-sm flex items-center justify-between flex-wrap gap-3">
              {/* State 1: Live Idle Feed (Ready to Record) */}
              {!recordedUrl && !isRecording && (
                <div className="flex items-center justify-between w-full flex-wrap gap-3">
                  <div className="text-xs text-fg-3">
                    {retakeCount > 0 ? `Take #${retakeCount + 1}` : 'Camera & Mic Ready'}
                  </div>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={handleInitiateRecording}
                    disabled={isCountingDown}
                    className="!py-2.5 !px-5"
                  >
                    <Video className="w-4 h-4 mr-1.5 inline" />
                    <span>Start Recording (3s Countdown)</span>
                  </Button>
                </div>
              )}

              {/* State 2: Active Recording */}
              {isRecording && (
                <div className="flex items-center justify-between w-full flex-wrap gap-3">
                  <span className="text-xs text-fg-2 font-mono">
                    Recording in progress... (Auto-stops at {maxTakeSeconds}s)
                  </span>
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 transition-colors cursor-pointer shadow-md"
                  >
                    ⏹ Stop Take & Review
                  </button>
                </div>
              )}

              {/* State 3: Review Completed Take */}
              {recordedUrl && (
                <div className="flex items-center justify-between w-full flex-wrap gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Take Ready ({Math.floor(recordedDuration / 60)}:
                      {('0' + (recordedDuration % 60)).slice(-2)})
                    </span>
                    <button
                      type="button"
                      onClick={handleDownloadBackup}
                      className="p-1.5 text-fg-3 hover:text-ink rounded-lg transition-colors cursor-pointer"
                      title="Download backup copy"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleRetake}
                      disabled={isUploading}
                      className="px-3 py-2 text-xs font-semibold rounded-xl border border-[var(--line)] bg-white text-ink hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5 mr-1 inline" />
                      Retake Take
                    </button>

                    <Button
                      type="button"
                      variant="primary"
                      onClick={handleConfirmAndSave}
                      disabled={isUploading || uploadSuccess}
                      className="!py-2 !px-4"
                    >
                      {uploadSuccess
                        ? 'Saved! Redirecting...'
                        : isUploading
                        ? 'Uploading...'
                        : 'Confirm & Save Take'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
