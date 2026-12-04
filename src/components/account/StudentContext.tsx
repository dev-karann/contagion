'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export interface StudentData {
  id?: string
  name?: string
  email?: string
  avatar?: string | { url?: string } | null
  phone?: string
  linkedin?: string
  background?: string
  cohort?: string
  assignedPod?: string
  status?: 'draft' | 'submitted' | 'under_review' | 'selected' | 'on_hold' | 'not_selected' | 'enrolled' | 'alumni'
  creditsEarned?: number
  scholarshipBand?: 'none' | 'higher_100' | 'moderate_80' | 'basic_60'
  scholarshipAmount?: number
  finalFee?: number
  paymentOption?: 'unpaid' | 'one_time' | 'instalments_4x'
  depositPaid?: boolean
  seatConfirmed?: boolean
  seatConfirmedAt?: string
  checklistHardware?: boolean
  checklistTools?: boolean
  checklistAttendance?: boolean
  checklistIntegrity?: boolean
  checklistDiscoveryBooked?: boolean
  checklistSubmittedAt?: string
  canAccessSyllabus?: boolean
  canSubmitTasks?: boolean
  canViewPodRoster?: boolean
  customNotice?: string
  isSuspended?: boolean
  feedbackToCandidate?: string
  hasUnreadNotification?: boolean
  unreadNotificationsCount?: number
  latestNotification?: { title: string; message: string } | null
}

interface StudentContextType {
  student: StudentData | null
  isLoading: boolean
  isDemo: boolean
  refreshStudent: () => Promise<void>
}

const StudentContext = createContext<StudentContextType>({
  student: null,
  isLoading: true,
  isDemo: false,
  refreshStudent: async () => {},
})

// Fallback demo student for design preview / offline testing
export const DEMO_STUDENT: StudentData = {
  id: 'demo-student-1',
  name: 'Aditi Kulkarni',
  email: 'aditi.k@example.com',
  phone: '9822012345',
  linkedin: 'https://linkedin.com/in/aditi-kulkarni',
  background: 'ux_ui_designers',
  cohort: 'cohort-1',
  assignedPod: 'pod-1',
  status: 'submitted',
  creditsEarned: 2000,
  scholarshipBand: 'higher_100',
  scholarshipAmount: 30000,
  finalFee: 118000,
  paymentOption: 'unpaid',
  depositPaid: false,
  seatConfirmed: false,
  checklistHardware: true,
  checklistTools: false,
  checklistAttendance: true,
  checklistIntegrity: false,
  checklistDiscoveryBooked: false,
  canAccessSyllabus: false,
  canSubmitTasks: true,
  canViewPodRoster: false,
}

export const StudentProvider: React.FC<{
  initialStudent?: StudentData | null
  children: React.ReactNode
}> = ({ initialStudent, children }) => {
  const router = useRouter()
  const [student, setStudent] = useState<StudentData | null>(initialStudent || null)
  const [isLoading, setIsLoading] = useState(!initialStudent)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    if (initialStudent) {
      setStudent(initialStudent)
      setIsLoading(false)
      return
    }

    // If no initial student passed from server, check if in preview mode or fetch
    async function load() {
      try {
        const res = await fetch('/api/student/me')
        if (res.ok) {
          const data = await res.json()
          if (data?.student) {
            setStudent(data.student)
            setIsLoading(false)
            return
          }
        }
      } catch {
        // Fallback
      }

      // If preview mode or on /account pages in dev, use demo student so dashboard renders
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search)
        const isAccountRoute = window.location.pathname.startsWith('/account')
        if (params.get('demo') || (process.env.NODE_ENV === 'development' && isAccountRoute)) {
          const requestedStatus = params.get('status') as StudentData['status']
          setStudent({
            ...DEMO_STUDENT,
            status: requestedStatus || 'submitted',
          })
          setIsDemo(true)
        }
      }
      setIsLoading(false)
    }

    load()
  }, [initialStudent])

  const refreshStudent = async () => {
    try {
      const res = await fetch('/api/student/me')
      if (res.ok) {
        const data = await res.json()
        if (data?.student) {
          setStudent(data.student)
        }
      }
    } catch {
      router.refresh()
    }
  }

  return (
    <StudentContext.Provider value={{ student, isLoading, isDemo, refreshStudent }}>
      {children}
    </StudentContext.Provider>
  )
}

export const useStudent = () => useContext(StudentContext)
