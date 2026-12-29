import { GlobalVariableItem } from '@/app/(admin)/_actions/variableActions'
import { ComboboxOption } from '@/components/ui/form/Combobox'

export type VariableCategory =
  | 'all'
  | 'urls'
  | 'studio'
  | 'social'
  | 'brand'
  | 'alumni'
  | 'custom'

export interface CategoryTabItem {
  id: VariableCategory
  label: string
  description: string
  count?: number
}

export const CATEGORY_TABS: CategoryTabItem[] = [
  { id: 'all', label: 'All Fixed Variables', description: 'Complete registry of all fixed values and tokens' },
  { id: 'urls', label: 'Programme & Site URLs', description: 'Curriculum syllabus, booking, portfolio, and legal URLs' },
  { id: 'studio', label: 'Studio Campus & Contact', description: 'Address, phone, WhatsApp desk, hours, and location' },
  { id: 'social', label: 'Social Media Profiles', description: 'Official LinkedIn, Instagram, Facebook, and YouTube links' },
  { id: 'brand', label: 'Brand & Orientation Assets', description: 'Orientation video, logo, and studio schedule' },
  { id: 'alumni', label: 'Alumni Open Studio', description: 'Next open studio date, time, location, and WhatsApp message for alumni' },
  { id: 'custom', label: 'Custom Variables', description: 'User-created tokens for email journeys and web pages' },
]

export const PRESET_SITE_URL_OPTIONS: ComboboxOption[] = [
  // Primary Public Canonical URLs
  { label: 'AI Programme Curriculum (https://contagion.co.in/ai-programme)', value: 'https://contagion.co.in/ai-programme', badge: 'Canonical' },
  { label: 'AI Programme Curriculum (/ai-programme)', value: '/ai-programme', badge: 'Route' },
  { label: 'Saturday Session Booking (https://contagion.co.in/book-a-session)', value: 'https://contagion.co.in/book-a-session', badge: 'Canonical' },
  { label: 'Tuition Fees & Pricing (https://contagion.co.in/fees)', value: 'https://contagion.co.in/fees', badge: 'Canonical' },
  { label: 'Admissions Application (https://contagion.co.in/apply)', value: 'https://contagion.co.in/apply', badge: 'Canonical' },
  { label: 'Student Portfolio Showcase (https://contagion.co.in/student-work)', value: 'https://contagion.co.in/student-work', badge: 'Canonical' },
  { label: 'Frequently Asked Questions (https://contagion.co.in/faqs)', value: 'https://contagion.co.in/faqs', badge: 'Canonical' },
  { label: 'Home Page Root (https://contagion.co.in)', value: 'https://contagion.co.in', badge: 'Root' },
  { label: 'Student Stories (https://contagion.co.in/student-stories)', value: 'https://contagion.co.in/student-stories', badge: 'Canonical' },
  { label: 'Alumni Directory (https://contagion.co.in/alumni)', value: 'https://contagion.co.in/alumni', badge: 'Canonical' },
  { label: 'Careers & Hiring (https://contagion.co.in/careers)', value: 'https://contagion.co.in/careers', badge: 'Canonical' },
  { label: 'For Employers (https://contagion.co.in/for-employers)', value: 'https://contagion.co.in/for-employers', badge: 'Canonical' },
  { label: 'Contact Campus Desk (https://contagion.co.in/contact)', value: 'https://contagion.co.in/contact', badge: 'Canonical' },
  { label: 'Editorial Blog (https://contagion.co.in/blog)', value: 'https://contagion.co.in/blog', badge: 'Canonical' },
  { label: 'Self Check Tool (https://contagion.co.in/self-check)', value: 'https://contagion.co.in/self-check', badge: 'Canonical' },

  // Candidate Auth & Portal Routes
  { label: 'Candidate Dashboard (https://contagion.co.in/account)', value: 'https://contagion.co.in/account', badge: 'Portal' },
  { label: 'Candidate Login (https://contagion.co.in/log-in)', value: 'https://contagion.co.in/log-in', badge: 'Auth' },
  { label: 'Create Account (https://contagion.co.in/create-account)', value: 'https://contagion.co.in/create-account', badge: 'Auth' },
  { label: 'Adaptive Assessment (https://contagion.co.in/account/assessment)', value: 'https://contagion.co.in/account/assessment', badge: 'Portal' },

  // Legal & Policy Routes
  { label: 'Privacy Policy (https://contagion.co.in/privacy)', value: 'https://contagion.co.in/privacy', badge: 'Policy' },
  { label: 'Terms & Conditions (https://contagion.co.in/terms)', value: 'https://contagion.co.in/terms', badge: 'Policy' },
  { label: 'Payment Policy (https://contagion.co.in/payment-policy)', value: 'https://contagion.co.in/payment-policy', badge: 'Policy' },
  { label: 'Refund Policy (https://contagion.co.in/refund-policy)', value: 'https://contagion.co.in/refund-policy', badge: 'Policy' },

  // External / System Absolute URLs
  { label: 'WhatsApp Admissions Chat (https://wa.me/917030508822)', value: 'https://wa.me/917030508822', badge: 'WhatsApp' },
  { label: 'Google Maps Directions (Pune Campus)', value: 'https://www.google.com/maps/search/?api=1&query=Studio+Incubator+Ghole+Road+Shivajinagar+Pune', badge: 'Maps' },
  { label: 'LinkedIn Page (https://in.linkedin.com/company/studio-incubator)', value: 'https://in.linkedin.com/company/studio-incubator', badge: 'Social' },
  { label: 'Instagram Profile (https://www.instagram.com/studio_incubator/)', value: 'https://www.instagram.com/studio_incubator/', badge: 'Social' },
  { label: 'Facebook Page (https://www.facebook.com/PuneStudioIncubator/)', value: 'https://www.facebook.com/PuneStudioIncubator/', badge: 'Social' },
  { label: 'YouTube Channel (https://youtube.com/@studioincubator)', value: 'https://youtube.com/@studioincubator', badge: 'Social' },
]

export interface VariablesManagerClientProps {
  initialVariables: GlobalVariableItem[]
}
