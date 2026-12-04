'use client'

import React, { useState } from 'react'
import {
  HelpCircle,
  Video,
  Sliders,
  CheckCircle2,
  FileQuestion,
  Sparkles,
} from 'lucide-react'
import Label from '@/components/ui/Label'
import Badge from '@/components/ui/Badge'
import {
  type AssessmentQuestion,
  type VideoTopic,
  type QuizPreset,
  type ActiveTab,
} from './types'
import { type CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import { AdminTabs } from '@/app/(admin)/admin/_components/AdminTabs'
import QuestionBankTab from './tabs/QuestionBankTab'
import VideoTopicsTab from './tabs/VideoTopicsTab'
import ProcessConfigTab from './tabs/ProcessConfigTab'
import SelfCheckRulesTab from './tabs/SelfCheckRulesTab'
import QuestionDrawer from './drawers/QuestionDrawer'
import VideoTopicDrawer from './drawers/VideoTopicDrawer'

interface QuizManagerClientProps {
  initialQuestions: AssessmentQuestion[]
  initialTopics: VideoTopic[]
  initialPreset: QuizPreset | null
  initialCampusSettings: CampusSettingsData | null
}

export default function QuizManagerClient({
  initialQuestions,
  initialTopics,
  initialPreset,
  initialCampusSettings,
}: QuizManagerClientProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('questions')
  const [questions, setQuestions] = useState<AssessmentQuestion[]>(initialQuestions)
  const [topics, setTopics] = useState<VideoTopic[]>(initialTopics)

  // Question Drawer State
  const [isQuestionDrawerOpen, setIsQuestionDrawerOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<AssessmentQuestion | null>(null)
  const [defaultSectionForDrawer, setDefaultSectionForDrawer] = useState<string>('Judgement Scenario')

  // Video Topic Drawer State
  const [isVideoDrawerOpen, setIsVideoDrawerOpen] = useState(false)
  const [editingTopic, setEditingTopic] = useState<VideoTopic | null>(null)

  // Handlers for Question Tab
  const handleOpenAddQuestion = (defaultSection?: string) => {
    setEditingQuestion(null)
    if (defaultSection) {
      setDefaultSectionForDrawer(defaultSection)
    }
    setIsQuestionDrawerOpen(true)
  }

  const handleOpenEditQuestion = (q: AssessmentQuestion) => {
    setEditingQuestion(q)
    setIsQuestionDrawerOpen(true)
  }

  const handleDuplicateQuestion = (q: AssessmentQuestion) => {
    const duplicateCopy: AssessmentQuestion = {
      ...q,
      id: 0,
      key: '',
      text: `${q.text} (Copy)`,
    }
    setEditingQuestion(duplicateCopy)
    setIsQuestionDrawerOpen(true)
  }

  const handleQuestionSaved = (saved: AssessmentQuestion) => {
    setQuestions((prev) => {
      const idx = prev.findIndex((q) => q.id === saved.id)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = saved
        return copy
      }
      return [saved, ...prev]
    })
  }

  const handleQuestionDeleted = (id: number) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id))
  }

  const handleQuestionToggleStatus = (id: number, active: boolean) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, isActive: active } : q))
    )
  }

  // Handlers for Video Topics Tab
  const handleOpenAddTopic = () => {
    setEditingTopic(null)
    setIsVideoDrawerOpen(true)
  }

  const handleOpenEditTopic = (t: VideoTopic) => {
    setEditingTopic(t)
    setIsVideoDrawerOpen(true)
  }

  const handleTopicSaved = (saved: VideoTopic) => {
    setTopics((prev) => {
      const idx = prev.findIndex((t) => t.id === saved.id)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = saved
        return copy
      }
      return [saved, ...prev]
    })
  }

  const handleTopicDeleted = (id: number) => {
    setTopics((prev) => prev.filter((t) => t.id !== id))
  }

  const handleTopicToggleStatus = (id: number, active: boolean) => {
    setTopics((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isActive: active } : t))
    )
  }

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs uppercase tracking-wider text-fg-3">
              Admissions & Evaluation Pipeline
            </span>
            <span className="px-2 py-0.5 rounded-full text-3xs font-mono font-bold bg-yellow text-ink">
              Studio
            </span>
          </div>
          <h1 className="text-2xl font-bold text-ink tracking-tight">
            Quiz & Question Bank Manager
          </h1>
          <p className="text-sm text-fg-2 mt-1">
            Manage assessment scenario questions, correct answer designations, video speaking prompt bank, and process shuffling.
          </p>
        </div>

        {/* Global Summary Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-ink">
            <strong>{questions.filter((q) => q.isActive).length}</strong> Active Questions
          </div>
          <div className="px-3 py-1.5 rounded-xl border border-[var(--line-2)] bg-white text-xs font-mono text-ink">
            <strong>{topics.filter((t) => t.isActive).length}</strong> Speaking Topics
          </div>
        </div>
      </div>

      {/* Standard Tab Navigation Switcher */}
      <AdminTabs
        tabs={[
          {
            id: 'questions',
            label: 'Question Bank',
            icon: <FileQuestion className="w-3.5 h-3.5" />,
            badge: questions.length,
          },
          {
            id: 'topics',
            label: 'Speaking Prompt Bank',
            icon: <Video className="w-3.5 h-3.5" />,
            badge: topics.length,
          },
          {
            id: 'process',
            label: 'Process & Shuffling',
            icon: <Sliders className="w-3.5 h-3.5" />,
          },
          {
            id: 'self_check_rules',
            label: 'Self-Check Feedback',
            icon: <Sparkles className="w-3.5 h-3.5" />,
          },
        ]}
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Contents */}
      {activeTab === 'questions' && (
        <QuestionBankTab
          questions={questions}
          onAddQuestion={handleOpenAddQuestion}
          onEditQuestion={handleOpenEditQuestion}
          onDuplicateQuestion={handleDuplicateQuestion}
          onDeleteQuestion={handleQuestionDeleted}
          onToggleStatus={handleQuestionToggleStatus}
          onQuestionsReload={(reloaded) => setQuestions(reloaded)}
        />
      )}

      {activeTab === 'topics' && (
        <VideoTopicsTab
          topics={topics}
          onAddTopic={handleOpenAddTopic}
          onEditTopic={handleOpenEditTopic}
          onDeleteTopic={handleTopicDeleted}
          onToggleStatus={handleTopicToggleStatus}
        />
      )}

      {activeTab === 'process' && (
        <ProcessConfigTab
          initialPreset={initialPreset}
          initialCampusSettings={initialCampusSettings}
        />
      )}

      {activeTab === 'self_check_rules' && (
        <SelfCheckRulesTab
          initialOutcomes={(initialPreset?.selfCheckOutcomes as any) || null}
        />
      )}

      {/* Slide-over Drawers */}
      <QuestionDrawer
        isOpen={isQuestionDrawerOpen}
        question={editingQuestion}
        defaultSection={defaultSectionForDrawer}
        onClose={() => setIsQuestionDrawerOpen(false)}
        onSaved={handleQuestionSaved}
      />

      <VideoTopicDrawer
        isOpen={isVideoDrawerOpen}
        topic={editingTopic}
        onClose={() => setIsVideoDrawerOpen(false)}
        onSaved={handleTopicSaved}
      />
    </div>
  )
}
