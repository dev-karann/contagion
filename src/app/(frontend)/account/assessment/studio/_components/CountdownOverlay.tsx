'use client'

import React, { useEffect, useState } from 'react'

interface CountdownOverlayProps {
  onComplete: () => void
  onCancel: () => void
}

export default function CountdownOverlay({ onComplete, onCancel }: CountdownOverlayProps) {
  const [count, setCount] = useState<number>(3)

  useEffect(() => {
    if (count <= 0) {
      onComplete()
      return
    }

    const timer = setTimeout(() => {
      setCount((prev) => prev - 1)
    }, 900)

    return () => clearTimeout(timer)
  }, [count, onComplete])

  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/75 backdrop-blur-xs rounded-2xl animate-in fade-in duration-200">
      <div className="flex flex-col items-center gap-3">
        <span className="text-xs uppercase font-mono tracking-widest text-white/70 font-bold">
          GET READY TO SPEAK
        </span>
        <div className="w-24 h-24 rounded-full bg-yellow text-ink flex items-center justify-center font-black text-6xl shadow-xl animate-pulse">
          {count > 0 ? count : 'GO!'}
        </div>
        <p className="text-xs text-white/80 max-w-xs text-center mt-1">
          Breathe naturally. Introduce your points clearly.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 px-3 py-1 text-2xs font-mono text-white/60 hover:text-white underline cursor-pointer"
        >
          Cancel countdown
        </button>
      </div>
    </div>
  )
}
