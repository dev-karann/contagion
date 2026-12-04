'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import PixelArrow from '@/components/ui/PixelArrow'
import { sendChatMessageAction } from '@/app/(frontend)/_actions/chatActions'

export interface SiaAssistantProps {
  assistantName?: string
  subtitle?: string
  greeting?: string
  quickPills?: string
  webhookUrl?: string
  enabled?: boolean
  supportEmail?: string
  deskPhone?: string
}

interface ChatMessage {
  id: string
  sender: 'sia' | 'user'
  text: string
  time: string
}

const MAX_CHAT_HISTORY = 30
const STORAGE_KEY = 'sia_chat_messages_v1'

export const SiaAssistant: React.FC<SiaAssistantProps> = ({
  assistantName = 'SIA',
  subtitle = 'AI assistant',
  greeting = "Hi, I'm SIA — Studio Incubator's AI assistant. Ask me anything about the 12-week Agentic AI UX programme, our live Pune studio, tuition fees, or booking a free session!",
  quickPills = 'The programme,Fees,Book a session,Pune Studio',
  webhookUrl = '',
  enabled = true,
  supportEmail = 'hello@studioincubator.com',
  deskPhone = '+91 70305 08811',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputMessage, setInputMessage] = useState('')
  const pathname = usePathname()

  if (pathname.startsWith('/account/assessment/studio') || pathname.startsWith('/record')) {
    return null
  }
  const [isSending, setIsSending] = useState(false)
  const [sessionId, setSessionId] = useState<string>('')
  const [isHydrated, setIsHydrated] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting',
      sender: 'sia',
      text: greeting,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-adjust textarea height to fit content up to 4 lines max (~110px)
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    const maxHeight = 110 // Max 4 lines (approx 22px line-height * 4 + 20px vertical padding + 2px border)
    const scrollHeight = textarea.scrollHeight
    if (scrollHeight > maxHeight) {
      textarea.style.height = `${maxHeight}px`
      textarea.style.overflowY = 'auto'
    } else {
      textarea.style.height = `${Math.max(scrollHeight, 44)}px`
      textarea.style.overflowY = 'hidden'
    }
  }

  // Restore messages from localStorage on mount (max 30 messages)
  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as ChatMessage[]
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Keep at most 30 messages
          setMessages(parsed.slice(-MAX_CHAT_HISTORY))
        }
      }
    } catch (err) {
      console.warn('[SIA Chat] Could not restore messages from localStorage:', err)
    } finally {
      setIsHydrated(true)
    }
  }, [])

  // Persist messages to localStorage whenever updated, keeping maximum 30 messages
  useEffect(() => {
    if (!isHydrated || typeof window === 'undefined') return
    try {
      const trimmed = messages.slice(-MAX_CHAT_HISTORY)
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
    } catch (err) {
      console.warn('[SIA Chat] Could not persist messages to localStorage:', err)
    }
  }, [messages, isHydrated])

  // Clear chat history & reset session
  const handleClearChat = () => {
    const defaultGreeting: ChatMessage = {
      id: `greeting-${Date.now()}`,
      sender: 'sia',
      text: greeting,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages([defaultGreeting])
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([defaultGreeting]))
        const freshSessionId = `sia-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`
        window.sessionStorage.setItem('sia_chat_session_id', freshSessionId)
        setSessionId(freshSessionId)
      } catch (err) {
        console.warn('[SIA Chat] Could not reset storage:', err)
      }
    }
  }

  // Generate or retrieve persistent session ID on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      let storedId = window.sessionStorage.getItem('sia_chat_session_id')
      if (!storedId) {
        storedId = `sia-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`
        window.sessionStorage.setItem('sia_chat_session_id', storedId)
      }
      setSessionId(storedId)
    }
  }, [])

  // Register global window.openSiaChat handler so any button or link can open chat
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const win = window as unknown as { openSiaChat?: () => void; closeSiaChat?: () => void }
      win.openSiaChat = () => setIsOpen(true)
      win.closeSiaChat = () => setIsOpen(false)
    }
  }, [])

  // Scroll to bottom when messages update and auto-focus input on open
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus()
          adjustTextareaHeight()
        }
      }, 100)
    }
  }, [messages, isOpen])

  // Re-adjust textarea height whenever input message changes
  useEffect(() => {
    if (isOpen) {
      adjustTextareaHeight()
    }
  }, [inputMessage, isOpen])

  useEffect(() => {
    // Listen for global data-sia-open triggers throughout the app
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      const trigger = target?.closest('[data-sia-open="true"]')
      if (trigger) {
        e.preventDefault()
        setIsOpen(true)
      }
    }

    document.addEventListener('click', handleGlobalClick)
    return () => document.removeEventListener('click', handleGlobalClick)
  }, [])

  if (!enabled) return null

  const pillList = quickPills
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)

  const handleChipClick = (text: string) => {
    setInputMessage(text)
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus()
        adjustTextareaHeight()
      }
    }, 0)
  }

  const getPillPrompt = (pill: string): string => {
    const lower = pill.toLowerCase().trim()
    if (lower === 'the programme' || lower === 'programme') return 'Tell me about the 12-week Agentic AI UX programme'
    if (lower === 'fees' || lower === 'tuition') return 'How much is the tuition fee and what scholarships are available?'
    if (lower === 'book a session' || lower === 'book session') return 'How can I book a free Saturday studio session in Pune?'
    if (lower === 'pune studio' || lower === 'studio' || lower === 'campus') return 'Where is the Pune studio located and what are the facilities?'
    return pill
  }

  

  const handleSendMessage = async (textToSend: string) => {
    const text = textToSend.trim()
    if (!text || isSending) return

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputMessage('')
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px'
    }
    setIsSending(true)

    // Push GTM dataLayer event
    if (typeof window !== 'undefined') {
      const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
      win.dataLayer = win.dataLayer || []
      win.dataLayer.push({
        event: 'chat_message_sent',
        form_id: 'sia-chat-form',
        service: 'sia-assistant',
        message_length: text.length,
      })
    }

    try {
      // Call server action (prevents browser CORS block and protects n8n webhook secrets)
      const res = await sendChatMessageAction({
        message: text,
        sessionId,
      })

      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'sia',
          text: res.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'sia',
          text: `SIA is currently unavailable or experiencing a connection issue. Please try again in a moment, or reach our admissions team directly at ${supportEmail} or ${deskPhone}.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      {/* Floating Action Button (FAB) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`fab ${isOpen ? 'opacity-0 pointer-events-none scale-95' : 'opacity-100'} transition-all duration-200`}
        aria-label={`Ask ${assistantName}, our AI assistant`}
      >
        <span className="sia-orb" aria-hidden="true" />
        <span className="flex flex-col text-left">
          <small className="font-mono text-[9px] uppercase tracking-[0.14em] text-fg-3">
            ASK {assistantName.toUpperCase()} · AI ASSISTANT
          </small>
          <span className="text-[13.5px] font-medium text-ink">Questions? Chat with {assistantName}</span>
        </span>
        <PixelArrow size={12} className="!w-7 !h-7 !bg-[rgba(19,40,85,0.08)]" />
      </button>

      {/* Floating Chat Panel */}
      {isOpen && (
        <div
          id="sia-panel"
          className="sia-panel font-sans"
          role="dialog"
          aria-label={`Chat with ${assistantName}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4 bg-slate-50">
            <span className="flex items-center gap-3">
              <span className="sia-orb" aria-hidden="true" />
              <span className="flex flex-col">
                <strong className="text-[15px] font-semibold text-ink">{assistantName}</strong>
                <span className="font-mono text-[10.5px] text-fg-3">
                  {(subtitle || 'AI assistant').replace(/\s*·\s*usually replies instantly/gi, '').trim()}
                </span>
              </span>
            </span>
            <div className="flex items-center gap-1">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearChat}
                  title="Clear conversation history (max 30 messages stored locally)"
                  className="grid h-8 w-8 place-items-center rounded-full text-[var(--dim)] hover:text-ink hover:bg-black/5 transition-colors cursor-pointer"
                  aria-label="Clear chat"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-black/5 transition-colors cursor-pointer text-ink"
                aria-label="Close chat"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                  <path
                    d="M3 3l8 8M11 3l-8 8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Conversation Thread */}
          <div className="flex flex-col gap-3 px-5 pt-4 pb-2 max-h-[380px] overflow-y-auto">
            {messages.map((msg) => {
              const isSia = msg.sender === 'sia'
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSia ? 'items-start' : 'items-end'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[13.5px] leading-relaxed shadow-2xs whitespace-pre-wrap ${
                      isSia
                        ? 'rounded-tl-xs bg-canvas text-ink border border-[var(--line-2)]'
                        : 'rounded-tr-xs bg-[var(--yellow)] text-[var(--ink)] font-medium'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="font-mono text-3xs text-[var(--dim)] mt-1 px-1">
                    {msg.time}
                  </span>
                </div>
              )
            })}

            {isSending && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-canvas border border-[var(--line-2)] w-max animate-pulse">
                <span className="w-2 h-2 rounded-full bg-[var(--yellow)]" />
                <span className="font-mono text-2xs text-[var(--fg-3)]">{assistantName} is thinking...</span>
              </div>
            )}

            {/* Quick Prompt Chips */}
            {pillList.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {pillList.map((pill, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChipClick(getPillPrompt(pill))}
                    className="chip !h-7 !text-[10px] uppercase font-mono tracking-wider hover:border-ink hover:text-ink transition-colors cursor-pointer bg-white"
                    title={`Click to fill: "${getPillPrompt(pill)}"`}
                  >
                    {pill}
                  </button>
                ))}
              </div>
            )}
            <div ref={messagesEndRef} className="h-0 w-0 pointer-events-none -mt-3" />
          </div>

          {/* Message Input Form */}
          <form
            id="sia-chat-form"
            name="sia-chat"
            data-gtm-form="sia-chat"
            data-form="sia-chat"
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage(inputMessage)
            }}
            className="flex items-end gap-2 border-t border-[var(--line)] py-2.5 px-3 bg-white"
          >
            <textarea
              ref={textareaRef}
              id="sia-chat-input"
              name="message"
              rows={1}
              aria-label="Type your question"
              placeholder="Type your question…"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage(inputMessage)
                }
              }}
              disabled={isSending}
              className="min-h-[44px] max-h-[110px] flex-1 resize-none rounded-[22px] border border-[var(--line-2)] bg-white px-4 py-2.5 text-[14px] leading-[22px] text-ink outline-none placeholder:text-[var(--dim)] focus:border-[var(--yellow)] focus:ring-0 transition-colors scrollbar-thin"
            />
            <button
              id="sia-chat-submit-btn"
              type="submit"
              disabled={isSending || !inputMessage.trim()}
              aria-label="Send message"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[var(--yellow)] hover:bg-[#fff952] active:scale-95 text-[var(--ink)] flex items-center justify-center p-0 m-0 border-0 shadow-xs shrink-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none transition-all"
            >
              <PixelArrow sizeVariant="sm" variant="dark" size={13} className="m-0" />
            </button>
          </form>
        </div>
      )}
    </>
  )
}

export default SiaAssistant
