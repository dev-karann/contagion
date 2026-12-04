import React from 'react'

export interface DownIndicatorProps {
  className?: string
}

export const DownIndicator: React.FC<DownIndicatorProps> = ({ className = '' }) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center w-[70px] h-[70px] rounded-full p-[1.5px] bg-brand-gradient ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center text-black">
          <svg
            width="16"
            height="18"
            viewBox="0 0 14 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7 1.5V14.5M7 14.5L1.5 9M7 14.5L12.5 9"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default DownIndicator
