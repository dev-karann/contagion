'use client'

import React, { useState, useRef, useEffect, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Label from '@/components/ui/Label'
import Button from '@/components/ui/Button'


interface RecordVideoPageProps {
  searchParams: Promise<{ sessionToken?: string }>
}

export default function MobileRecordVideoPage({ searchParams }: RecordVideoPageProps) {
  const resolvedParams = use(searchParams)
  const token = resolvedParams.sessionToken
  const router = useRouter()

  useEffect(() => {
    if (token) {
      router.replace(`/record/${token}`)
    }
  }, [token, router])

  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null)
  const [duration, setDuration] = useState<number>(0)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const captureInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null)
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('video/')) {
      setErrorMsg('Please select a valid video file (.mp4, .webm, .mov).')
      return
    }

    const previewUrl = URL.createObjectURL(file)
    const tempVideo = document.createElement('video')
    tempVideo.preload = 'metadata'
    tempVideo.onloadedmetadata = () => {
      const secs = Math.round(tempVideo.duration || 0)
      if (secs > 150) {
        setErrorMsg(`Video is ${secs} seconds. Please record or choose a clip under 2 minutes.`)
        return
      }
      setDuration(secs)
      setVideoFile(file)
      setVideoPreviewUrl(previewUrl)
    }
    tempVideo.src = previewUrl
  }

  const handleUpload = async () => {
    if (!videoFile || !token || isUploading) return
    setIsUploading(true)
    setErrorMsg(null)
    setUploadProgress(20)

    try {
      const formData = new FormData()
      formData.append('token', token)
      formData.append('video', videoFile)
      formData.append('seconds', String(duration || 60))

      setUploadProgress(50)
      const res = await fetch('/api/assessment/mobile-session/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload failed. Please try again.')
      }

      setUploadProgress(100)
      setIsSuccess(true)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed. Please check connection.')
    } finally {
      setIsUploading(false)
    }
  }

  if (!token) {
    return (
      <div className="wrap max-w-md py-16 px-4 text-center">
        <div className="rounded-3xl border border-[var(--line-2)] bg-white p-8 shadow-sm">
          <Label dot dotVariant="ink">Invalid Session</Label>
          <h1 className="text-xl font-bold text-ink mt-3">QR Link Expired or Missing</h1>
          <p className="text-sm text-fg-2 mt-2">
            Please return to your desktop screen and scan the QR code again.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] px-4 py-8 max-w-md mx-auto">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <Label dot dotVariant="yellow">Step 15 · Speaking Task</Label>
        <h1 className="text-2xl font-bold tracking-tight text-ink mt-2">
          Record on your phone
        </h1>
        <p className="text-xs-plus text-fg-2 mt-1">
          Max 2 minutes. Speak naturally — we care about how you think.
        </p>
      </div>

      {isSuccess ? (
        <div className="rounded-3xl border border-green-200 bg-white p-7 text-center shadow-sm">
          <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl font-bold text-ink">Video Sent!</h2>
          <p className="text-sm text-fg-2 mt-2 leading-relaxed">
            Your clip has been synced to your desktop assessment. You can now look at your computer screen and continue!
          </p>
          <div className="mt-6">
            <span className="text-2xs uppercase tracking-widest text-dim font-mono block">
              You can safely close this browser tab
            </span>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--line-2)] bg-white p-6 shadow-sm flex flex-col gap-5">
          {/* Hidden camera input */}
          <input
            ref={captureInputRef}
            type="file"
            accept="video/*"
            capture="user"
            className="hidden"
            onChange={handleFileChange}
          />

          {videoPreviewUrl ? (
            <div className="flex flex-col gap-3">
              <video
                src={videoPreviewUrl}
                controls
                playsInline
                className="w-full rounded-2xl bg-black aspect-video object-cover"
              />
              <div className="flex items-center justify-between text-xs text-fg-2">
                <span>Duration: {duration}s</span>
                <button
                  type="button"
                  onClick={() => {
                    setVideoFile(null)
                    setVideoPreviewUrl(null)
                  }}
                  className="text-ink font-semibold underline underline-offset-2"
                >
                  Record again
                </button>
              </div>

              {errorMsg && (
                <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                  {errorMsg}
                </p>
              )}

              {isUploading && (
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-2">
                  <div
                    className="bg-ink h-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}

              <Button
                variant="primary"
                onClick={handleUpload}
                disabled={isUploading}
                className="w-full justify-center !min-h-[50px] mt-2"
              >
                {isUploading ? 'Sending to Desktop...' : 'Send Video to Desktop'}

              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => captureInputRef.current?.click()}
                className="btn btn-primary w-full justify-center !min-h-[52px] text-base font-semibold"
              >
                📹 Open Camera & Record
              </button>

              {errorMsg && (
                <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200 mt-2">
                  {errorMsg}
                </p>
              )}

              <div className="mt-4 p-4 rounded-2xl bg-canvas-subtle border border-[var(--line-2)] text-xs text-fg-2 leading-relaxed">
                <strong>Tips:</strong>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Hold your phone in portrait or landscape.</li>
                  <li>Keep it to under 2 minutes.</li>
                  <li>Speak clearly about your experience and thoughts.</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
