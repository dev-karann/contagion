'use client'

import React, { useState, useEffect, useRef, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'
import VideoRecorder, { VideoRecordedData } from './VideoRecorder'
import { AssessmentReviewStep } from './AssessmentReviewStep'
import { AssessmentSidebar } from './layout/AssessmentSidebar'
import { AssessmentHeader } from './layout/AssessmentHeader'
import { OpenStepsView } from './steps/OpenStepsView'
import { ScoredQuestionView } from './steps/ScoredQuestionView'
import type { AssessmentStudent, VideoSettingsConfig, AssessmentPhaseId } from './types'
import {
  submitAssessmentAction,
  saveAssessmentProgressAction,
  type AssessmentProgressState,
} from '../_actions/assessmentActions'
import {
  BANK,
  byKey,
  OPEN_STEPS,
  calculateRoute,
  pickQuestions,
  type Question,
} from './adaptiveRouting'

export interface AssessmentEngineProps {
  student: AssessmentStudent
  initialProgress?: AssessmentProgressState | null
  requestedStep?: number
  videoSettings?: VideoSettingsConfig
}

export function AssessmentEngine({
  student,
  initialProgress,
  requestedStep,
  videoSettings,
}: AssessmentEngineProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  // State initialized from PostgreSQL server record if present
  const [step, setStep] = useState<number>(() => {
    if (requestedStep !== undefined && !isNaN(requestedStep)) {
      return requestedStep === 15 ? 14 : requestedStep === 16 ? 15 : requestedStep
    }
    const hasVideo = Boolean(
      initialProgress?.videoData?.url ||
      student.speakingTaskUrl ||
      student.speakingTaskStatus === 'submitted'
    )
    const serverStep =
      initialProgress?.step !== undefined && initialProgress.step !== null
        ? Number(initialProgress.step)
        : 0
    if (hasVideo && serverStep < 14) return 14
    return serverStep
  })

  const [answers, setAnswers] = useState<Record<string, any>>(() => initialProgress?.answers || {})
  const [route, setRoute] = useState<{ track: string; level: string; senior: boolean } | null>(
    () => initialProgress?.route || null
  )
  const [picked, setPicked] = useState<string[] | null>(() => initialProgress?.picked || null)
  const [startedAt, setStartedAt] = useState<number>(() =>
    initialProgress?.startedAt ? Number(initialProgress.startedAt) : Date.now()
  )
  const [videoData, setVideoData] = useState<VideoRecordedData | null>(() => {
    const existingUrl = initialProgress?.videoData?.url || student.speakingTaskUrl
    if (existingUrl) {
      const isMobile = Boolean(
        initialProgress?.videoData?.isMobile ||
        student.speakingTaskNotes?.toLowerCase().includes('mobile') ||
        student.speakingTaskStatus === 'submitted'
      )
      return {
        url: existingUrl,
        secs: initialProgress?.videoData?.secs || 60,
        type: 'video/mp4',
        isMobile,
      }
    }
    return null
  })
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [missingFields, setMissingFields] = useState<string[]>([])
  const [videoFallbackActive, setVideoFallbackActive] = useState(false)
  const [clockSeconds, setClockSeconds] = useState<number>(() =>
    initialProgress?.elapsedSeconds != null ? Number(initialProgress.elapsedSeconds) : 0
  )
  const clockSecondsRef = useRef<number>(clockSeconds)
  useEffect(() => {
    clockSecondsRef.current = clockSeconds
  }, [clockSeconds])

  const downloadVideoBlob = () => {
    if (!videoData) return
    try {
      const a = document.createElement('a')
      a.href = videoData.url
      const ext = videoData.type?.includes('mp4') ? 'mp4' : 'webm'
      const cleanName = (student.name || 'Candidate').replace(/[^a-zA-Z0-9_-]/g, '_')
      a.download = `Studio_Incubator_Video_${cleanName}_${Date.now()}.${ext}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } catch (e) {
      console.error('Download error:', e)
      if (videoData.url) window.open(videoData.url, '_blank')
    }
  }

  const STORAGE_KEY = `si_assess_${student.id}`

  // Load saved draft from localStorage on mount and reconcile with server progress
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        const hasVideo = Boolean(
          initialProgress?.videoData?.url ||
          student.speakingTaskUrl ||
          student.speakingTaskStatus === 'submitted' ||
          parsed.videoData?.url
        )
        if (
          requestedStep === undefined &&
          (!initialProgress || Object.keys(initialProgress.answers || {}).length === 0) &&
          parsed.answers
        ) {
          if (Object.keys(parsed.answers).length > 0) setAnswers(parsed.answers)
          if (parsed.step !== undefined && parsed.step !== null) {
            const parsedStep = Number(parsed.step)
            setStep(hasVideo && parsedStep < 14 ? 14 : parsedStep)
          }
          if (parsed.route) setRoute(parsed.route)
          if (parsed.picked) setPicked(parsed.picked)
          if (parsed.startedAt) setStartedAt(Number(parsed.startedAt))
        } else if (requestedStep === undefined && hasVideo && step < 14) {
          setStep(14)
        }
        if (parsed.elapsedSeconds !== undefined && parsed.elapsedSeconds !== null) {
          const localSec = Number(parsed.elapsedSeconds)
          setClockSeconds((prev) => {
            const best = Math.max(prev, localSec)
            clockSecondsRef.current = best
            return best
          })
        }
      }
    } catch (e) {
      console.warn('Could not read saved assessment draft:', e)
    }
  }, [STORAGE_KEY, initialProgress, student.speakingTaskUrl, student.speakingTaskStatus, step, requestedStep])

  // Helper to persist state to server and sync local storage
  const syncProgressToServer = async (override?: Partial<AssessmentProgressState>) => {
    setSaveStatus('saving')
    try {
      const currentStep = override?.step !== undefined ? override.step : step
      const currentAnswers = override?.answers !== undefined ? override.answers : answers
      const currentRoute = override?.route !== undefined ? override.route : route
      const currentPicked = override?.picked !== undefined ? override.picked : picked
      const currentStartedAt = override?.startedAt !== undefined ? override.startedAt : startedAt
      const currentElapsed =
        override?.elapsedSeconds !== undefined ? override.elapsedSeconds : clockSecondsRef.current
      const currentVideo =
        override?.videoData !== undefined
          ? override.videoData
          : videoData
          ? { secs: videoData.secs, url: videoData.url }
          : null

      const payload: AssessmentProgressState = {
        step: currentStep,
        answers: currentAnswers,
        route: currentRoute,
        picked: currentPicked,
        startedAt: currentStartedAt,
        elapsedSeconds: currentElapsed,
        sessionsCount: (initialProgress?.sessionsCount || 1) + 1,
        lastResumedAt: new Date().toISOString(),
        videoData: currentVideo,
      }

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      } catch {}

      const res = await saveAssessmentProgressAction(payload)
      if (res.success) {
        setSaveStatus('saved')
      } else {
        setSaveStatus('error')
      }
    } catch (err) {
      console.error('Failed to sync assessment progress to server:', err)
      setSaveStatus('error')
    }
  }

  // Debounced auto-save on typing or answer edits (1.2s delay)
  useEffect(() => {
    if (Object.keys(answers).length === 0) return
    const timer = setTimeout(() => {
      syncProgressToServer()
    }, 1200)
    return () => clearTimeout(timer)
  }, [answers, videoData])

  // Reconstruct picked questions and route if user resumed on step >= 3 but picked is missing
  useEffect(() => {
    if (step >= OPEN_STEPS.length && (!picked || picked.length === 0)) {
      const rt = route || calculateRoute(answers)
      const drawn = pickQuestions(rt)
      if (!route) setRoute(rt)
      setPicked(drawn)
      syncProgressToServer({ route: rt, picked: drawn })
    }
  }, [step, picked, route, answers])

  const totalSteps = OPEN_STEPS.length + (picked ? picked.length : 12) + 1

  // Determine current screen
  function getCurrentScreen() {
    if (step < OPEN_STEPS.length) {
      return { kind: 'open' as const, def: OPEN_STEPS[step] }
    }
    const k = step - OPEN_STEPS.length
    if (picked && k < picked.length) {
      return { kind: 'scored' as const, q: byKey[picked[k]], n: k + 1, of: picked.length }
    }
    return { kind: 'review' as const }
  }

  const currentScreen = getCurrentScreen()
  const isVideoStep = currentScreen.kind === 'scored' && currentScreen.q.typ === 'Video'
  const isVideoUploaded = Boolean(
    videoData?.url ||
    (isVideoStep && answers[currentScreen.q.key] && !String(answers[currentScreen.q.key]).startsWith('pending'))
  )
  const isNextDisabled = isVideoStep && !isVideoUploaded

  // Active clock timer
  useEffect(() => {
    if (currentScreen.kind === 'review') return

    let timer: NodeJS.Timeout | null = null

    const startTimer = () => {
      if (timer) return
      timer = setInterval(() => {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
          return
        }
        setClockSeconds((prev) => {
          const next = prev + 1
          clockSecondsRef.current = next
          return next
        })
      }, 1000)
    }

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        stopTimer()
        try {
          const draft = localStorage.getItem(STORAGE_KEY)
          if (draft) {
            const parsed = JSON.parse(draft)
            parsed.elapsedSeconds = clockSecondsRef.current
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
          }
        } catch {}
      } else if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        startTimer()
      }
    }

    startTimer()
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange)
    }

    return () => {
      stopTimer()
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange)
      }
    }
  }, [currentScreen.kind, STORAGE_KEY])

  // Periodic cloud sync every 30 seconds of active focus time
  useEffect(() => {
    if (currentScreen.kind === 'review') return

    const periodicSync = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        try {
          const draft = localStorage.getItem(STORAGE_KEY)
          if (draft) {
            const parsed = JSON.parse(draft)
            parsed.elapsedSeconds = clockSecondsRef.current
            localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed))
          }
        } catch {}
        if (Object.keys(answers).length > 0) {
          syncProgressToServer({ elapsedSeconds: clockSecondsRef.current })
        }
      }
    }, 30000)

    return () => clearInterval(periodicSync)
  }, [currentScreen.kind, answers, STORAGE_KEY])

  const handleInputChange = (key: string, val: any) => {
    setErrorMsg(null)
    if (missingFields.includes(key)) {
      setMissingFields((prev) => prev.filter((k) => k !== key))
    }
    setAnswers((prev) => ({ ...prev, [key]: val }))
  }

  const handleNext = () => {
    setErrorMsg(null)

    // Validation
    if (currentScreen.kind === 'open') {
      const missing = currentScreen.def.keys.filter((k) => {
        const q = byKey[k]
        if (q?.optional) return false
        const v = answers[k]
        return Array.isArray(v) ? v.length === 0 : !v || !String(v).trim()
      })

      if (missing.length > 0) {
        setMissingFields(missing)
        const firstMissingKey = missing[0]
        setErrorMsg(
          missing.length === 1
            ? 'Please answer this question to continue.'
            : `Please answer all ${missing.length} required questions on this page.`
        )

        setTimeout(() => {
          const target = document.getElementById(`q-field-${firstMissingKey}`)
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' })
            const interactive = target.querySelector('input, select, textarea, button') as HTMLElement | null
            interactive?.focus?.({ preventScroll: true })
          }
        }, 50)
        return
      }
      setMissingFields([])

      // If completing step 3, lock and compute route
      let nextRoute = route
      let nextPicked = picked
      if (step === OPEN_STEPS.length - 1 && (!picked || picked.length === 0)) {
        nextRoute = calculateRoute(answers)
        nextPicked = pickQuestions(nextRoute)
        setRoute(nextRoute)
        setPicked(nextPicked)
      }

      const nextStep = step + 1
      setStep(nextStep)
      syncProgressToServer({
        step: nextStep,
        route: nextRoute,
        picked: nextPicked,
        answers,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    } else if (currentScreen.kind === 'scored') {
      const q = currentScreen.q
      const val = answers[q.key]
      const hasAns =
        q.typ === 'Video'
          ? isVideoUploaded
          : Array.isArray(val)
          ? val.length > 0
          : Boolean(val && String(val).trim())

      if (!hasAns && !q.optional) {
        setMissingFields([q.key])
        setErrorMsg(
          q.typ === 'Video'
            ? 'Please record and submit your video response before continuing.'
            : 'Please complete this question before continuing.'
        )
        setTimeout(() => {
          const target = document.getElementById(`q-field-${q.key}`)
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' })
          }
        }, 50)
        return
      }

      if (q.sec === 'AI Task' && String(val || '').length < 80) {
        setMissingFields([q.key])
        setErrorMsg('Please paste all three parts: your prompt, the AI output, and what you changed.')
        return
      }

      setMissingFields([])
      const nextStep = step + 1
      setStep(nextStep)
      syncProgressToServer({
        step: nextStep,
        answers,
      })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleBack = () => {
    setErrorMsg(null)
    setMissingFields([])
    if (step > 0) {
      const prevStep = step - 1
      setStep(prevStep)
      syncProgressToServer({ step: prevStep })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = async (sendVideoViaEmail = false) => {
    setErrorMsg(null)

    const allKeys = [...OPEN_STEPS.flatMap((s) => s.keys), ...(picked || [])]
    const missing = allKeys.filter((k) => {
      const q = byKey[k]
      if (q?.optional) return false
      const v = answers[k]
      if (q?.typ === 'Video') return !sendVideoViaEmail && !videoData && !v
      return Array.isArray(v) ? v.length === 0 : !v || !String(v).trim()
    })

    if (missing.length > 0) {
      setErrorMsg(`${missing.length} question(s) are not answered yet. Please review them before submitting.`)
      return
    }

    startTransition(async () => {
      try {
        const minutes = Math.max(1, Math.round((clockSecondsRef.current || clockSeconds) / 60))

        const answersList = allKeys.map((k) => ({
          id: byKey[k]?.id,
          key: k,
          section: byKey[k]?.sec,
          answer: answers[k] ?? null,
        }))

        let uploadedVideoUrl: string | undefined = videoData?.url?.startsWith('http')
          ? videoData.url
          : undefined

        if (videoData?.blob && !sendVideoViaEmail) {
          try {
            const videoForm = new FormData()
            videoForm.append('video', videoData.blob, 'applicant_video.webm')
            const uploadRes = await fetch('/api/assessment/upload-video', {
              method: 'POST',
              body: videoForm,
            })
            const uploadJson = await uploadRes.json()
            if (uploadJson.success && uploadJson.publicUrl) {
              uploadedVideoUrl = uploadJson.publicUrl
            } else {
              console.warn('[AssessmentEngine] Pre-upload video non-fatal notice:', uploadJson)
            }
          } catch (uploadErr) {
            console.warn('[AssessmentEngine] Pre-upload video warning:', uploadErr)
          }
        }

        const payload = {
          attemptId: `si-pro-${student.id}-${Date.now().toString(36)}`,
          startedAt: new Date(startedAt).toISOString(),
          submittedAt: new Date().toISOString(),
          minutes,
          route: route || { track: 'early', level: 'core', senior: false },
          answers: answersList,
          sendVideoViaEmail,
          video: videoData
            ? {
                seconds: videoData.secs,
                url: uploadedVideoUrl || (sendVideoViaEmail ? undefined : videoData.url),
              }
            : undefined,
        }

        const formData = new FormData()
        formData.append('payload', JSON.stringify(payload))
        if (videoData?.blob && !uploadedVideoUrl && !sendVideoViaEmail) {
          formData.append('video', videoData.blob, 'answer_video.webm')
        }

        if (typeof window !== 'undefined') {
          const win = window as any
          win.dataLayer = win.dataLayer || []
          win.dataLayer.push({
            event: 'form_submission',
            form_id: 'assessment-form',
            form_name: 'adaptive_assessment_submit',
            attempt_id: payload.attemptId,
          })
        }

        const res = await submitAssessmentAction(formData)

        if (res.success) {
          localStorage.removeItem(STORAGE_KEY)
          router.push(res.redirectUrl || '/account/status/submitted')
        } else {
          if ((res as any).videoUploadFailed) {
            setVideoFallbackActive(true)
          }
          setErrorMsg(res.error || 'Failed to submit assessment. Please try again.')
        }
      } catch (err: unknown) {
        setVideoFallbackActive(true)
        setErrorMsg(err instanceof Error ? err.message : 'Submission failed. Please check connection.')
      }
    })
  }

  const currentPhaseId: AssessmentPhaseId =
    step < 3 ? 'background' : step < 11 ? 'scenarios' : step < 15 ? 'tasks' : 'review'

  const currentPhaseTitle =
    step < 3
      ? 'Phase 1: Background & Fit'
      : step < 11
      ? 'Phase 2: Judgement Scenarios'
      : step < 15
      ? 'Phase 3: Practical Tasks & Video'
      : 'Phase 4: Check & Submit'

  return (
    <div className="w-full py-4 sm:py-6">
      {/* Mobile / Tablet Compact Progress Header */}
      <div className="lg:hidden">
        <AssessmentHeader
          currentStep={step}
          totalSteps={totalSteps}
          clockSeconds={clockSeconds}
          saveStatus={saveStatus}
          currentPhaseTitle={currentPhaseTitle}
        />
      </div>

      {/* Responsive 2-Column Command Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr] gap-8 xl:gap-10 items-start">
        {/* Left Sticky Sidebar (Desktop) */}
        <div className="hidden lg:block">
          <AssessmentSidebar
            currentStep={step}
            totalSteps={totalSteps}
            clockSeconds={clockSeconds}
            saveStatus={saveStatus}
            candidateName={student.name}
            currentPhase={currentPhaseId}
          />
        </div>

        {/* Right Active Stage Card */}
        <div className="min-w-0 w-full rounded-[28px] border border-[var(--line-2)] bg-white p-5 sm:p-8 md:p-10 shadow-sm flex flex-col justify-between min-h-[580px]">
          {/* Active Screen Content */}
          <div className="w-full">
            {/* Step Kind 1: Open Steps 1-3 */}
            {currentScreen.kind === 'open' && (
              <OpenStepsView
                step={step}
                def={currentScreen.def}
                answers={answers}
                missingFields={missingFields}
                onInputChange={handleInputChange}
              />
            )}

            {/* Step Kind 2: Scored Questions (Scenarios, Spot Problem, AI Task, Short Answer) */}
            {currentScreen.kind === 'scored' && currentScreen.q.typ !== 'Video' && (
              <ScoredQuestionView
                q={currentScreen.q}
                n={currentScreen.n}
                of={currentScreen.of}
                answers={answers}
                missingFields={missingFields}
                onInputChange={handleInputChange}
              />
            )}

            {/* Video Step */}
            {currentScreen.kind === 'scored' && currentScreen.q.typ === 'Video' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight mb-2">
                    Video Interview
                  </h2>
                  <p className="text-sm text-fg-2 leading-relaxed">
                    Record a 2 to 2.5-minute response directly from your camera, or scan the QR code to use your phone.
                  </p>
                </div>

                <VideoRecorder
                  questionText={currentScreen.q.text}
                  questionKey={currentScreen.q.key}
                  onVideoReady={(data) => {
                    setVideoData(data)
                    const recordedVal = `recorded:${data.secs}s`
                    handleInputChange(currentScreen.q.key, recordedVal)
                    syncProgressToServer({
                      answers: { ...answers, [currentScreen.q.key]: recordedVal },
                      videoData: { secs: data.secs, url: data.url },
                    })
                  }}
                  initialVideo={videoData}
                  videoSettings={videoSettings}
                />
              </div>
            )}

            {/* Step Kind 3: Review & Submit */}
            {currentScreen.kind === 'review' && (
              <AssessmentReviewStep
                picked={picked}
                byKey={byKey}
                answers={answers}
                videoData={videoData}
                onJumpToQuestion={(idx) => {
                  const target = OPEN_STEPS.length + idx
                  setStep(target)
                  syncProgressToServer({ step: target })
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
              />
            )}

            {/* Error Message Alert */}
            {errorMsg && (
              <p className="mt-5 p-3.5 rounded-xl bg-red-50 text-red-700 text-xs sm:text-sm font-medium border border-red-200">
                {errorMsg}
              </p>
            )}

            {/* Video Upload Fallback & Emergency Download / Email Option */}
            {videoFallbackActive && (
              <div className="mt-5 p-5 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-950 flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="text-xl">⚠️</span>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Video Storage Upload Issue &mdash; Your Recording is Safe
                    </h4>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      Our cloud and local storage servers were unable to receive the video file due to network or firewall restrictions. Don&apos;t worry &mdash; your video recording is kept safe right in your browser!
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-amber-200/80">
                  {videoData && (
                    <button
                      type="button"
                      onClick={downloadVideoBlob}
                      className="px-3 py-1.5 rounded-lg bg-amber-900 text-white font-bold text-xs hover:bg-amber-800 flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <span>📥 Download Video Recording (.webm)</span>
                    </button>
                  )}
                  <a
                    href={`mailto:admissions@studioincubator.com?subject=Studio%20Incubator%20Assessment%20Video%20-%20${encodeURIComponent(student.name || 'Candidate')}&body=Hi%20Admissions%20Team,%0D%0A%0D%0APlease%20find%20attached%20my%20assessment%20video%20response.%0D%0AEmail:%20${encodeURIComponent(student.email || '')}%0D%0AStudent%20ID:%20${student.id}%0D%0A`}
                    className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 font-semibold text-xs hover:bg-amber-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>✉️ Email to admissions@studioincubator.com</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleSubmit(true)}
                    disabled={isPending}
                    className="px-3 py-1.5 rounded-lg bg-yellow text-ink font-bold text-xs hover:bg-[#fff952] border border-amber-400 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{isPending ? 'Submitting...' : 'Submit Answers & Send Video via Email'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Action Buttons Bar */}
          <div className="mt-10 flex items-center justify-between gap-4 flex-wrap pt-5 border-t border-[var(--line-2)]">
            {step > 0 && currentScreen.kind !== 'review' ? (
              <Button variant="ghost" onClick={handleBack} disabled={isPending}>
                Back
              </Button>
            ) : (
              <span />
            )}

            {currentScreen.kind === 'review' ? (
              <Button
                variant="primary"
                onClick={() => handleSubmit(false)}
                disabled={isPending}
                className="!min-h-[50px] !px-8 text-base font-semibold"
              >
                {isPending ? 'Submitting Assessment...' : 'Submit my assessment'}
              </Button>
            ) : (
              <div className="flex items-center gap-3">
                {isVideoStep && !isVideoUploaded && (
                  <span className="inline-flex items-center gap-1.5 text-2xs text-amber-900 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200 font-mono shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    Record &amp; submit video above to continue
                  </span>
                )}
                <Button
                  variant="primary"
                  onClick={handleNext}
                  disabled={isNextDisabled}
                  className="!min-h-[48px] !px-6 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {step === OPEN_STEPS.length - 1 ? 'Continue to your questions' : 'Next'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
export default AssessmentEngine
