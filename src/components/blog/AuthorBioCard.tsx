import React from 'react'
import Image from 'next/image'

export interface AuthorBioCardProps {
  name: string
  role?: string | null
  bio?: string | null
  avatarText?: string | null
  avatarImage?: string | null
  className?: string
}

export function AuthorBioCard({
  name,
  role,
  bio,
  avatarText,
  avatarImage,
  className = '',
}: AuthorBioCardProps) {
  const initial = avatarText || (name ? name.trim().charAt(0).toUpperCase() : 'J')
  const defaultRole = role || 'Faculty & Design Lead'

  return (
    <div
      className={`p-6 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3.5 ${className}`}
    >
      <div className="flex items-start gap-4">
        {/* Avatar Dot / Photo */}
        <div className="shrink-0">
          {avatarImage ? (
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200 shadow-xs">
              <Image
                src={avatarImage}
                alt={name}
                fill
                sizes="48px"
                className="object-cover object-center"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full bg-yellow border border-yellow/70 text-ink font-bold text-base flex items-center justify-center shadow-xs">
              {initial}
            </div>
          )}
        </div>

        {/* Header Details */}
        <div className="min-w-0 flex-1">
          <span className="text-2xs font-mono uppercase tracking-wider text-slate-400 font-semibold block mb-0.5">
            WRITTEN BY
          </span>
          <h3 className="text-base font-bold text-ink tracking-tight">{name}</h3>
          {defaultRole && (
            <p className="text-xs text-slate-500 font-medium mt-0.5">{defaultRole}</p>
          )}
        </div>
      </div>

      {/* Bio Paragraph */}
      {bio && (
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
          {bio.replace(/\s*\[photo\]\s*$/i, '')}
        </p>
      )}
    </div>
  )
}
