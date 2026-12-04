'use client'

import React from 'react'
import {
  Building2,
  HardDrive,
  Sparkles,
  Radio,
  Mail,
  MessageSquare,
  ShieldCheck,
  CreditCard,
  Edit3,
  X,
  Save,
} from 'lucide-react'
import { SettingsTab } from './types'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'

interface CampusSettingsHeaderProps {
  activeTab: SettingsTab
  onTabChange: (tab: SettingsTab) => void
  isEditMode: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: () => void
  isPending: boolean
}

export const CampusSettingsHeader: React.FC<CampusSettingsHeaderProps> = ({
  activeTab,
  onTabChange,
  isEditMode,
  onEdit,
  onCancel,
  onSave,
  isPending,
}) => {
  const tabs: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'storage', label: 'Storage Engine', icon: HardDrive },
    { id: 'chat', label: 'Chat (SIA Assistant)', icon: Sparkles },
    { id: 'webhooks', label: 'Webhooks', icon: Radio },
    { id: 'smtp', label: 'SMTP / Email', icon: Mail },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
    { id: 'payment', label: 'Payment & UPI', icon: CreditCard },
    { id: 'security', label: 'Security & Access', icon: ShieldCheck },
  ]

  return (
    <div className="space-y-4">
      {/* Page Title & Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[var(--line-2)]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--ink)] tracking-tight">
              Settings
            </h1>
            <span className="font-mono text-2xs px-2.5 py-0.5 rounded-full bg-[var(--canvas-subtle)] text-[var(--dim)] border border-[var(--line-2)]">
              Console Hub
            </span>
          </div>
          <p className="text-xs text-[var(--fg-2)] mt-0.5">
            Configure institute identity, storage engine, SIA AI chat, outbound webhooks, SMTP, and admissions policies.
          </p>
        </div>

        {/* Edit / View Mode Controls */}
        <div className="flex items-center gap-2">
          {!isEditMode ? (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Settings</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[var(--fg-2)] hover:text-[var(--ink)] bg-white border border-[var(--line-2)] hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={isPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--ink)] bg-[var(--yellow)] hover:bg-[#fff952] transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isPending ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Standard Top Tab Navigation */}
      <AdminTabs
        tabs={tabs.map((tab) => {
          const Icon = tab.icon
          return {
            id: tab.id,
            label: tab.label,
            icon: <Icon className="w-3.5 h-3.5" />,
          }
        })}
        activeTab={activeTab}
        onChange={onTabChange}
      />
    </div>
  )
}
