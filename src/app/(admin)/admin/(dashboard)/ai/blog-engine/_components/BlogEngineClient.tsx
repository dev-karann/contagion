'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { BookOpen, Sparkles, FolderTree, User, Bot, ArrowLeft } from 'lucide-react'
import { type BlogEngineClientProps } from './types'
import { EditorialPromptTab } from './tabs/EditorialPromptTab'
import { ComponentWhitelistTab } from './tabs/ComponentWhitelistTab'
import { AuthorPersonasTab } from './tabs/AuthorPersonasTab'
import { MasterPromptModal } from './modals/MasterPromptModal'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'

type ActiveEngineTab = 'prompt' | 'components' | 'author'

export function BlogEngineClient({
  settings,
  categories,
  contentBlocks,
  authors = [],
  editorialVariables = [],
}: BlogEngineClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveEngineTab>('prompt')
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false)

  return (
    <div className="w-full space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shadow-sm">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-ink">Blog Agent Engine & Guidelines</h1>
              <span className="px-2 py-0.5 rounded-full text-2xs font-mono font-bold bg-amber-100 text-amber-800">
                Editorial AI
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Brand voice guidelines, component whitelists, author personas, and kickoff prompts for AI article architects.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/ai/gateway"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            AI Gateway & Killswitches
          </Link>
          <button
            type="button"
            onClick={() => setIsPromptModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-ink bg-yellow hover:bg-[#fff945] rounded-xl shadow-sm transition-all"
          >
            <Sparkles className="w-4 h-4" />
            1-Click Kickoff Prompt
          </button>
        </div>
      </div>

      {/* Standard Top Tab Navigation */}
      <AdminTabs
        tabs={[
          {
            id: 'prompt',
            label: 'System Editorial Prompt',
            icon: <Sparkles className="w-3.5 h-3.5" />,
          },
          {
            id: 'components',
            label: 'Category Whitelist & Components',
            icon: <FolderTree className="w-3.5 h-3.5" />,
          },
          {
            id: 'author',
            label: 'Author Persona & Attribution',
            icon: <User className="w-3.5 h-3.5" />,
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Contents */}
      {activeTab === 'prompt' && (
        <EditorialPromptTab
          initialPrompt={settings.systemEditorialPrompt}
          onOpenMasterPromptModal={() => setIsPromptModalOpen(true)}
        />
      )}

      {activeTab === 'components' && (
        <ComponentWhitelistTab
          categories={categories}
          contentBlocks={contentBlocks}
          initialAllowedCategories={settings.allowedCategorySlugs || []}
        />
      )}

      {activeTab === 'author' && (
        <AuthorPersonasTab
          initialAuthorName={settings.defaultAuthorName}
          initialAuthorRole={settings.defaultAuthorRole}
        />
      )}

      {/* Ready-to-Copy Master Kickoff Modal */}
      <MasterPromptModal
        isOpen={isPromptModalOpen}
        onClose={() => setIsPromptModalOpen(false)}
        customPrompt={settings.systemEditorialPrompt}
        categories={categories}
        allowedCategorySlugs={settings.allowedCategorySlugs || []}
        contentBlocks={contentBlocks}
        authors={authors}
        editorialVariables={editorialVariables}
        defaultAuthorName={settings.defaultAuthorName}
        defaultAuthorRole={settings.defaultAuthorRole}
      />
    </div>
  )
}
