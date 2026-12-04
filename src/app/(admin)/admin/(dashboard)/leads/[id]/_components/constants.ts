import React from 'react'
import {
  Type,
  Mail,
  Phone,
  Hash,
  AlignLeft,
  ListFilter,
  Search,
  CircleDot,
  CheckSquare,
  Calendar,
  Globe,
  UploadCloud,
  EyeOff,
  Heading,
  FileText,
  Code,
  ShieldCheck,
  Minus,
} from 'lucide-react'
import { FormFieldType, FormFieldWidth } from './types'

export const STUDIO_TAGS = [
  { tag: '{{studio_phone}}', label: 'Desk Phone', hint: '+91 70305 08811' },
  { tag: '{{studio_whatsapp}}', label: 'WhatsApp', hint: '+91 70305 08822' },
  { tag: '{{studio_email}}', label: 'Support Email', hint: 'hello@studioincubator.com' },
  { tag: '{{studio_name}}', label: 'Institute Name', hint: 'Studio Incubator' },
  { tag: '{{studio_address}}', label: 'Campus Venue', hint: 'Shivajinagar, Pune' },
  { tag: '{{maps_url}}', label: 'Google Maps Link', hint: 'Google Maps' },
  { tag: '{{studio_hours}}', label: 'Studio Hours', hint: 'Mon–Fri 9am–4pm' },
  { tag: '{{landmark_notice}}', label: 'Landmark', hint: 'Opposite MJM Hospital' },
  { tag: '{{privacy_link}}', label: 'Privacy Policy Link', hint: 'Privacy Policy' },
  { tag: '{{terms_link}}', label: 'Terms & Conditions Link', hint: 'Terms and Conditions' },
]

export const SUPPORTED_INPUT_TYPES: Array<{
  value: FormFieldType
  label: string
  shortLabel: string
  category: string
  icon: React.ComponentType<{ className?: string }>
  description: string
}> = [
  {
    value: 'text',
    label: 'Single-line Text',
    shortLabel: 'Text',
    category: 'Standard',
    icon: Type,
    description: 'Names, titles, single lines',
  },
  {
    value: 'email',
    label: 'Email Address',
    shortLabel: 'Email',
    category: 'Standard',
    icon: Mail,
    description: 'Work or personal email address',
  },
  {
    value: 'tel',
    label: 'Phone / WhatsApp',
    shortLabel: 'Phone',
    category: 'Standard',
    icon: Phone,
    description: 'Contact number with prefix',
  },
  {
    value: 'number',
    label: 'Numeric Value',
    shortLabel: 'Number',
    category: 'Standard',
    icon: Hash,
    description: 'Numeric quantities or amounts',
  },
  {
    value: 'textarea',
    label: 'Multi-line Textarea',
    shortLabel: 'Textarea',
    category: 'Standard',
    icon: AlignLeft,
    description: 'Long messages, notes, descriptions',
  },
  {
    value: 'select',
    label: 'Dropdown Select',
    shortLabel: 'Dropdown',
    category: 'Choices',
    icon: ListFilter,
    description: 'Single selection from a menu list',
  },
  {
    value: 'combobox',
    label: 'Searchable Combobox',
    shortLabel: 'Combobox',
    category: 'Choices',
    icon: Search,
    description: 'Filterable search dropdown with live query',
  },
  {
    value: 'radio',
    label: 'Radio Button Group',
    shortLabel: 'Radio',
    category: 'Choices',
    icon: CircleDot,
    description: 'Mutually exclusive option choices',
  },
  {
    value: 'checkbox',
    label: 'Checkbox / Consent',
    shortLabel: 'Checkbox',
    category: 'Choices',
    icon: CheckSquare,
    description: 'Agreements, terms, boolean flags',
  },
  {
    value: 'date',
    label: 'Date Picker',
    shortLabel: 'Date',
    category: 'Advanced',
    icon: Calendar,
    description: 'Calendar date picker',
  },
  {
    value: 'date_chips',
    label: 'Date Chips (Session Cards)',
    shortLabel: 'Date Chips',
    category: 'Advanced',
    icon: Calendar,
    description: 'Interactive cards for picking dates or Saturday sessions',
  },
  {
    value: 'url',
    label: 'Website / URL Link',
    shortLabel: 'Website',
    category: 'Advanced',
    icon: Globe,
    description: 'Web link or portfolio URL',
  },
  {
    value: 'file',
    label: 'Document / File Upload',
    shortLabel: 'File Upload',
    category: 'Advanced',
    icon: UploadCloud,
    description: 'PDF, portfolio, or resume document',
  },
  {
    value: 'hidden',
    label: 'Hidden Form Field',
    shortLabel: 'Hidden Field',
    category: 'System & Tracking',
    icon: EyeOff,
    description: 'Passes UTM parameters, referral tags, or campaign IDs silently in payload',
  },
  {
    value: 'heading',
    label: 'Section Heading',
    shortLabel: 'Heading',
    category: 'Layout & Content',
    icon: Heading,
    description: 'Section title and subtitle block',
  },
  {
    value: 'paragraph',
    label: 'Subtext / HTML Block',
    shortLabel: 'Subtext',
    category: 'Layout & Content',
    icon: FileText,
    description: 'Rich instructional text or HTML note',
  },
  {
    value: 'html',
    label: 'Custom HTML / Embed',
    shortLabel: 'Custom HTML',
    category: 'Layout & Content',
    icon: Code,
    description: 'Raw HTML markup, custom embeds, or widgets',
  },
  {
    value: 'callout',
    label: 'Callout Notice Card',
    shortLabel: 'Callout',
    category: 'Layout & Content',
    icon: ShieldCheck,
    description: 'Verification or advisory alert card',
  },
  {
    value: 'divider',
    label: 'Section Divider',
    shortLabel: 'Divider',
    category: 'Layout & Content',
    icon: Minus,
    description: 'Horizontal separator line',
  },
]

export const WIDTH_OPTIONS: Array<{
  value: FormFieldWidth
  label: string
  badge: string
}> = [
  { value: '100', label: 'Full Width (100%)', badge: '100%' },
  { value: '50', label: 'Half Width (50%)', badge: '1/2' },
  { value: '33', label: 'One-Third (33%)', badge: '1/3' },
  { value: '66', label: 'Two-Thirds (66%)', badge: '2/3' },
]

export const FIELD_PRESETS: Array<{
  label: string
  name: string
  type: FormFieldType
  width: FormFieldWidth
  required: boolean
  defaultValue?: string
}> = [
  { label: 'Full Name', name: 'name', type: 'text', width: '50', required: true },
  { label: 'Work Email', name: 'email', type: 'email', width: '50', required: true },
  { label: 'Phone Number', name: 'phone', type: 'tel', width: '50', required: false },
  { label: 'Inquiry Topic', name: 'subject', type: 'combobox', width: '50', required: true },
  { label: 'Company / Org', name: 'company', type: 'text', width: '50', required: false },
  { label: 'Message / Notes', name: 'message', type: 'textarea', width: '100', required: true },
  { label: 'Preferred Date', name: 'preferred_date', type: 'date', width: '50', required: false },
  { label: 'Portfolio Link', name: 'portfolio_url', type: 'url', width: '66', required: false },
  { label: 'Resume / Document', name: 'resume_file', type: 'file', width: '50', required: false },
  { label: 'Tracking Source (UTM)', name: 'utm_source', type: 'hidden', width: '100', required: false, defaultValue: 'website' },
  { label: 'Campaign Code (UTM)', name: 'utm_campaign', type: 'hidden', width: '100', required: false, defaultValue: 'direct' },
  { label: 'Consent to Terms', name: 'consent', type: 'checkbox', width: '100', required: true },
  { label: 'Section Heading', name: 'section_heading', type: 'heading', width: '100', required: false },
  { label: 'Subtext / Note', name: 'subtext_note', type: 'paragraph', width: '100', required: false },
  { label: 'Custom HTML Embed', name: 'custom_html', type: 'html', width: '100', required: false },
  { label: 'Verification Notice', name: 'verification_notice', type: 'callout', width: '100', required: false },
  { label: 'Section Divider', name: 'divider', type: 'divider', width: '100', required: false },
]
