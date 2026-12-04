'use client'

import React from 'react'

export interface AdminTabItem<T extends string = string> {
  id: T
  label: string
  icon?: React.ReactNode
  badge?: React.ReactNode | number | string
  disabled?: boolean
}

export interface AdminTabsProps<T extends string = string> {
  tabs: AdminTabItem<T>[]
  activeTab: T
  onChange: (id: T) => void
  className?: string
  containerClassName?: string
  fullWidth?: boolean
}

export function AdminTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className = '',
  containerClassName = '',
  fullWidth = false,
}: AdminTabsProps<T>) {
  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--canvas-subtle)] border border-[var(--line-2)] max-w-full overflow-x-auto no-scrollbar ${
        fullWidth ? 'w-full grid' : 'w-fit'
      } ${containerClassName}`}
      style={fullWidth ? { gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` } : undefined}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={`flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg text-xs transition-all cursor-pointer whitespace-nowrap select-none ${
              isActive
                ? 'bg-white text-[var(--ink)] shadow-2xs border border-[var(--line-2)]/60 font-bold'
                : 'text-[var(--fg-3)] hover:text-[var(--ink)] hover:bg-black/5 font-semibold'
            } ${tab.disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
          >
            {tab.icon && (
              <span className={`shrink-0 ${isActive ? 'text-[var(--ink)]' : 'text-[var(--dim)]'}`}>
                {tab.icon}
              </span>
            )}
            <span className="truncate">{tab.label}</span>
            {tab.badge !== undefined && tab.badge !== null && (
              <span
                className={`font-mono text-2xs px-1.5 py-0.5 rounded-full transition-colors shrink-0 ${
                  isActive
                    ? 'bg-[var(--canvas-subtle)] text-[var(--ink)] font-bold'
                    : 'bg-black/5 text-[var(--fg-3)]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default AdminTabs
