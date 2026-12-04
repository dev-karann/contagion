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
  { label: 'AI Programme Curriculum (https://www.studioincubator.com/ai-programme)', value: 'https://www.studioincubator.com/ai-programme', badge: 'Canonical' },
  { label: 'AI Programme Curriculum (/ai-programme)', value: '/ai-programme', badge: 'Route' },
  { label: 'Saturday Session Booking (https://www.studioincubator.com/book-a-session)', value: 'https://www.studioincubator.com/book-a-session', badge: 'Canonical' },
  { label: 'Tuition Fees & Pricing (https://www.studioincubator.com/fees)', value: 'https://www.studioincubator.com/fees', badge: 'Canonical' },
  { label: 'Admissions Application (https://www.studioincubator.com/apply)', value: 'https://www.studioincubator.com/apply', badge: 'Canonical' },
  { label: 'Student Portfolio Showcase (https://www.studioincubator.com/student-work)', value: 'https://www.studioincubator.com/student-work', badge: 'Canonical' },
  { label: 'Frequently Asked Questions (https://www.studioincubator.com/faqs)', value: 'https://www.studioincubator.com/faqs', badge: 'Canonical' },
  { label: 'Home Page Root (https://www.studioincubator.com)', value: 'https://www.studioincubator.com', badge: 'Root' },
  { label: 'Student Stories (https://www.studioincubator.com/student-stories)', value: 'https://www.studioincubator.com/student-stories', badge: 'Canonical' },
  { label: 'Alumni Directory (https://www.studioincubator.com/alumni)', value: 'https://www.studioincubator.com/alumni', badge: 'Canonical' },
  { label: 'Careers & Hiring (https://www.studioincubator.com/careers)', value: 'https://www.studioincubator.com/careers', badge: 'Canonical' },
  { label: 'For Employers (https://www.studioincubator.com/for-employers)', value: 'https://www.studioincubator.com/for-employers', badge: 'Canonical' },
  { label: 'Contact Campus Desk (https://www.studioincubator.com/contact)', value: 'https://www.studioincubator.com/contact', badge: 'Canonical' },
  { label: 'Editorial Blog (https://www.studioincubator.com/blog)', value: 'https://www.studioincubator.com/blog', badge: 'Canonical' },
  { label: 'Self Check Tool (https://www.studioincubator.com/self-check)', value: 'https://www.studioincubator.com/self-check', badge: 'Canonical' },

  // Candidate Auth & Portal Routes
  { label: 'Candidate Dashboard (https://www.studioincubator.com/account)', value: 'https://www.studioincubator.com/account', badge: 'Portal' },
  { label: 'Candidate Login (https://www.studioincubator.com/log-in)', value: 'https://www.studioincubator.com/log-in', badge: 'Auth' },
  { label: 'Create Account (https://www.studioincubator.com/create-account)', value: 'https://www.studioincubator.com/create-account', badge: 'Auth' },
  { label: 'Adaptive Assessment (https://www.studioincubator.com/account/assessment)', value: 'https://www.studioincubator.com/account/assessment', badge: 'Portal' },

  // Legal & Policy Routes
  { label: 'Privacy Policy (https://www.studioincubator.com/privacy)', value: 'https://www.studioincubator.com/privacy', badge: 'Policy' },
  { label: 'Terms & Conditions (https://www.studioincubator.com/terms)', value: 'https://www.studioincubator.com/terms', badge: 'Policy' },
  { label: 'Payment Policy (https://www.studioincubator.com/payment-policy)', value: 'https://www.studioincubator.com/payment-policy', badge: 'Policy' },
  { label: 'Refund Policy (https://www.studioincubator.com/refund-policy)', value: 'https://www.studioincubator.com/refund-policy', badge: 'Policy' },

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
