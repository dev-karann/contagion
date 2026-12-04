'use client'

import React, { useEffect, useState, useRef } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'

interface AudioVuMeterProps {
  stream: MediaStream | null
  isActive: boolean
}

export default function AudioVuMeter({ stream, isActive }: AudioVuMeterProps) {
  const [audioLevel, setAudioLevel] = useState<number>(0)
  const [hasMicTrack, setHasMicTrack] = useState<boolean>(false)
  const animFrameRef = useRef<number | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    if (!stream || !isActive) {
      setAudioLevel(0)
      setHasMicTrack(false)
      return
    }

    const audioTracks = stream.getAudioTracks()
    if (audioTracks.length === 0 || !audioTracks[0].enabled) {
      setHasMicTrack(false)
      setAudioLevel(0)
      return
    }

    setHasMicTrack(true)

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const audioCtx = new AudioCtx()
      audioContextRef.current = audioCtx

      const analyser = audioCtx.createAnalyser()
      analyser.fftSize = 64
      analyser.smoothingTimeConstant = 0.65

      const source = audioCtx.createMediaStreamSource(stream)
      source.connect(analyser)

      const dataArray = new Uint8Array(analyser.frequencyBinCount)

      const updateVolume = () => {
        analyser.getByteFrequencyData(dataArray)
        let sum = 0
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i]
        }
        const avg = sum / dataArray.length
        // Scale 0-255 to 0-100 with sensitivity
        const scaled = Math.min(100, Math.round((avg / 128) * 100))
        setAudioLevel(scaled)

        animFrameRef.current = requestAnimationFrame(updateVolume)
      }

      updateVolume()
    } catch (err) {
      console.warn('AudioContext VU meter initialization error:', err)
      setHasMicTrack(false)
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {})
      }
    }
  }, [stream, isActive])

  if (!isActive) return null

  // Determine diagnostic label
  let statusText = 'Listening for audio...'
  let statusColor = 'text-fg-3'
  if (!hasMicTrack) {
    statusText = 'No microphone track active'
    statusColor = 'text-amber-600'
  } else if (audioLevel > 60) {
    statusText = 'Strong audio level'
    statusColor = 'text-emerald-700'
  } else if (audioLevel > 12) {
    statusText = 'Microphone working smoothly'
    statusColor = 'text-emerald-700'
  } else {
    statusText = 'Microphone active (speak to test level)'
    statusColor = 'text-fg-3'
  }

  // 12 visual LED blocks for retro-modern VU effect
  const totalBlocks = 16
  const activeBlocks = Math.round((audioLevel / 100) * totalBlocks)

  return (
    <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-canvas-subtle border border-[var(--line-2)] text-xs">
      <div className="flex items-center gap-1.5 shrink-0">
        {hasMicTrack ? (
          <Volume2 className={`w-4 h-4 ${audioLevel > 10 ? 'text-emerald-600' : 'text-fg-3'}`} />
        ) : (
          <MicOff className="w-4 h-4 text-amber-500" />
        )}
        <span className="font-mono text-2xs font-semibold text-ink">MIC VU:</span>
      </div>

      {/* LED segments */}
      <div className="flex items-center gap-0.5 flex-1 max-w-[200px] h-3 bg-slate-200/80 p-0.5 rounded">
        {Array.from({ length: totalBlocks }).map((_, idx) => {
          const isLit = idx < activeBlocks
          // Color gradations: 0-10 green, 11-13 yellow, 14-15 red
          let blockColor = 'bg-slate-300'
          if (isLit) {
            if (idx >= 14) blockColor = 'bg-red-500 shadow-2xs'
            else if (idx >= 11) blockColor = 'bg-amber-400'
            else blockColor = 'bg-emerald-500'
          }

          return (
            <div
              key={idx}
              className={`flex-1 h-full rounded-2xs transition-colors duration-75 ${blockColor}`}
            />
          )
        })}
      </div>

      <span className={`text-3xs font-medium font-mono truncate ${statusColor}`}>
        {statusText}
      </span>
    </div>
  )
}
