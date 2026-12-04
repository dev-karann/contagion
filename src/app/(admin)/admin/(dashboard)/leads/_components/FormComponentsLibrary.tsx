'use client'

import React, { useState } from 'react'
import {
  Type,
  Mail,
  Phone,
  Hash,
  AlignLeft,
  ListFilter,
  Search,
  CheckSquare,
  Calendar,
  Globe,
  UploadCloud,
  Heading,
  FileText,
  ShieldCheck,
  Minus,
  Sparkles,
  Copy,
  Check,
  Eye,
  Sliders,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'
import {
  FormField,
  TextInput,
  PhoneInput,
  TextareaInput,
  CustomSelect,
  Combobox,
  CheckboxInput,
  DatePickerInput,
  FileUploadInput,
  SectionHeading,
  ParagraphBlock,
  CalloutCard,
  FormDivider,
  DynamicForm,
} from '@/components/ui/form'
import Button from '@/components/ui/Button'
import PixelArrow from '@/components/ui/PixelArrow'

type ComponentFilter = 'all' | 'inputs' | 'choices' | 'layout' | 'replica'

export const FormComponentsLibrary: React.FC = () => {
  const [filter, setFilter] = useState<ComponentFilter>('replica')
  const [copiedName, setCopiedName] = useState<string | null>(null)

  // Interactive state for testing components
  const [textVal, setTextVal] = useState('Rohan Deshmukh')
  const [emailVal, setEmailVal] = useState('rohan@example.com')
  const [phoneVal, setPhoneVal] = useState('9822054321')
  const [comboboxVal, setComboboxVal] = useState('UX and UI designers')
  const [selectVal, setSelectVal] = useState('Developers and AI/ML')
  const [textareaVal, setTextareaVal] = useState('Exploring generative UI patterns.')
  const [checkboxVal, setCheckboxVal] = useState(true)
  const [urlVal, setUrlVal] = useState('https://www.linkedin.com/in/rohan-deshmukh')
  const [dateVal, setDateVal] = useState('2026-11-15')

  const copyCode = (code: string, name: string) => {
    navigator.clipboard.writeText(code)
    setCopiedName(name)
    setTimeout(() => setCopiedName(null), 2000)
  }

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Filter Navigation */}
      <div className="p-6 rounded-3xl bg-white border border-[var(--line-2)] shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-200">
                <Sparkles className="w-4 h-4" />
              </span>
              <h2 className="text-lg font-bold text-ink">
                Form Component System &amp; Design Primitives
              </h2>
              <span className="text-[10.5px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-ink border border-slate-200">
                15 Components
              </span>
            </div>
            <p className="text-xs text-fg-2 leading-relaxed max-w-3xl">
              Production form primitives engineered to match the live website frontend with 100% pixel fidelity:
              <span className="font-mono font-semibold text-ink"> min-h-[52px]</span> height,
              <span className="font-mono font-semibold text-ink"> rounded-[14px]</span> curvature,
              <span className="font-mono font-semibold text-ink"> text-[15.5px]</span> typography, and single-border
              <span className="font-mono font-semibold text-ink"> var(--yellow)</span> focus states with zero concentric rings.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 flex-wrap p-1 rounded-2xl bg-slate-100 border border-[var(--line-2)] self-start md:self-auto text-xs">
            <button
              type="button"
              onClick={() => setFilter('replica')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                filter === 'replica'
                  ? 'bg-white text-ink shadow-2xs'
                  : 'text-fg-2 hover:text-ink'
              }`}
            >
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              <span>Frontend Replica</span>
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-white text-ink shadow-2xs'
                  : 'text-fg-2 hover:text-ink'
              }`}
            >
              All (15)
            </button>
            <button
              type="button"
              onClick={() => setFilter('inputs')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                filter === 'inputs'
                  ? 'bg-white text-ink shadow-2xs'
                  : 'text-fg-2 hover:text-ink'
              }`}
            >
              Inputs
            </button>
            <button
              type="button"
              onClick={() => setFilter('choices')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                filter === 'choices'
                  ? 'bg-white text-ink shadow-2xs'
                  : 'text-fg-2 hover:text-ink'
              }`}
            >
              Choices
            </button>
            <button
              type="button"
              onClick={() => setFilter('layout')}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                filter === 'layout'
                  ? 'bg-white text-ink shadow-2xs'
                  : 'text-fg-2 hover:text-ink'
              }`}
            >
              Layout &amp; HTML
            </button>
          </div>
        </div>
      </div>

      {/* 2. SHOWCASE A: 1:1 LIVE FRONTEND FORM REPLICA */}
      {(filter === 'replica' || filter === 'all') && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h3 className="text-sm font-bold text-ink uppercase tracking-wider font-mono">
                Live Frontend Replica (Request Access Form)
              </h3>
            </div>
            <span className="text-xs text-fg-3 font-mono">
              Rendered using @/components/ui/form primitives
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* The Actual Rendered Form Container */}
            <div className="lg:col-span-7 bg-white rounded-[28px] border border-[var(--line-2)] p-6 sm:p-8 shadow-card space-y-4">
              <div className="space-y-4">
                {/* 1. Heading Component */}
                <SectionHeading
                  title="Request access"
                  subtitle="Free. It takes about two minutes."
                />

                {/* 2. First name & Last name grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="First name" name="firstName" required={true}>
                    <TextInput
                      name="firstName"
                      value={textVal}
                      onChange={(e) => setTextVal(e.target.value)}
                      placeholder=""
                    />
                  </FormField>

                  <FormField label="Last name" name="lastName" required={true}>
                    <TextInput
                      name="lastName"
                      defaultValue=""
                      placeholder=""
                    />
                  </FormField>
                </div>

                {/* 3. Email address */}
                <FormField label="Email address" name="email" required={true}>
                  <TextInput
                    type="email"
                    name="email"
                    value={emailVal}
                    onChange={(e) => setEmailVal(e.target.value)}
                    placeholder="you@example.com"
                  />
                </FormField>

                {/* 4. Mobile number with +91 badge */}
                <FormField label="Mobile number" name="phone" required={true}>
                  <PhoneInput
                    name="phone"
                    value={phoneVal}
                    onChange={setPhoneVal}
                    placeholder="98XXXXXXXX"
                  />
                </FormField>

                {/* 5. LinkedIn profile link with interactive SIA subtext */}
                <FormField
                  label="LinkedIn profile link"
                  name="linkedin"
                  required={true}
                  hint={
                    <span>
                      We use it only to confirm who you are. No LinkedIn yet?{' '}
                      <button
                        type="button"
                        data-sia-open="true"
                        className="text-ink font-medium underline underline-offset-[3px] hover:text-ink/80 transition-colors cursor-pointer"
                      >
                        Ask SIA
                      </button>{' '}
                      for another way to verify.
                    </span>
                  }
                >
                  <TextInput
                    type="url"
                    name="linkedin"
                    value={urlVal}
                    onChange={(e) => setUrlVal(e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-name"
                  />
                </FormField>

                {/* 6. Where are you coming from? Combobox */}
                <FormField label="Where are you coming from?" name="background" required={true}>
                  <Combobox
                    name="background"
                    options={[
                      'UX and UI designers',
                      'Engineering graduates',
                      'Developers and AI/ML',
                      'Product managers',
                      'Between roles',
                      'Qualified freshers',
                      'Ready for a change',
                      'Business analysts',
                      'Graphic and visual designers',
                      'QA and test engineers',
                      'Founders and business owners',
                    ]}
                    value={comboboxVal}
                    onChange={setComboboxVal}
                    placeholder="Choose one"
                  />
                </FormField>

                {/* 7. Verification Callout Notice (Authentic Frontend Replica from Image 2) */}
                <CalloutCard
                  variant="yellow"
                  icon="shield"
                  iconBg="ink"
                  iconColor="yellow"
                  title="Your details will be verified first."
                  description="To protect our curriculum, our team checks every request, usually within 1 working hour (Mon–Sat, 9 am–6 pm). Once you're verified, we email you a password to log in, and your ₹2,000 credit is added."
                />

                {/* 8. Yellow Primary Action Button with Pixel Arrow */}
                <div className="pt-2">
                  <Button variant="primary" className="w-full sm:w-auto">
                    Request Access
                  </Button>
                </div>
              </div>
            </div>

            {/* Design Spec & Token Explainer */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
                <h4 className="text-xs font-bold text-ink uppercase tracking-wider font-mono flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-blue-600" />
                  <span>Frontend Spec Compliance</span>
                </h4>

                <div className="space-y-2.5 text-xs text-fg-2">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="font-semibold text-ink block">
                      1. Single Yellow Focus Border
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-fg-3">
                      Focus state applies strictly one single border in{' '}
                      <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">
                        var(--yellow)
                      </code>. All Tailwind rings (ring-1, ring-2) are disabled to prevent double concentric halos.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="font-semibold text-ink block">
                      2. Optical Geometry &amp; Padding
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-fg-3">
                      Height is strictly <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">min-h-[52px]</code> with <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">rounded-[14px]</code> and <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">px-4</code> padding.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <span className="font-semibold text-ink block">
                      3. Authentic Microcopy
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-fg-3">
                      Labels use <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">text-[14px] font-medium text-ink</code>. Subtext uses <code className="text-ink font-mono font-bold bg-white px-1 py-0.5 rounded border border-slate-300">text-[12.5px] text-fg-3</code> with underline links.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                    <span className="font-semibold text-amber-900 block">
                      4. In-Between Layout Elements
                    </span>
                    <p className="text-[11.5px] leading-relaxed text-amber-800">
                      Forms now support Section Headings, Subtext/HTML paragraphs, Callout cards, and Dividers inserted between any fields. They automatically bypass form validation and submission payloads.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. SHOWCASE B: ATOMIC INPUTS CATALOG */}
      {(filter === 'all' || filter === 'inputs') && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider font-mono">
              Atomic Input Primitives
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Single-line Text */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Type className="w-3.5 h-3.5 text-blue-600" />
                  <span>Single-line Text Input</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  &lt;TextInput /&gt;
                </span>
              </div>
              <FormField label="Full Candidate Name" name="demo-name">
                <TextInput
                  value={textVal}
                  onChange={(e) => setTextVal(e.target.value)}
                  placeholder="e.g. Maya Deshmukh"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>min-h-[52px] · rounded-[14px]</span>
                <button
                  type="button"
                  onClick={() => copyCode('<TextInput placeholder="Enter name..." />', 'text')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'text' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'text' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 2. Phone Input */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Phone (+91 Prefix Badge)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                  10-Digit
                </span>
              </div>
              <FormField label="Mobile Number" name="demo-phone">
                <PhoneInput
                  value={phoneVal}
                  onChange={setPhoneVal}
                  placeholder="98XXXXXXXX"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Canvas-subtle prefix badge</span>
                <button
                  type="button"
                  onClick={() => copyCode('<PhoneInput countryCode="+91" />', 'phone')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'phone' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'phone' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 3. Email Input */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-purple-600" />
                  <span>Email Address Input</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  type=&quot;email&quot;
                </span>
              </div>
              <FormField label="Email Address" name="demo-email">
                <TextInput
                  type="email"
                  value={emailVal}
                  onChange={(e) => setEmailVal(e.target.value)}
                  placeholder="you@example.com"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Clean format hint placeholder</span>
                <button
                  type="button"
                  onClick={() => copyCode('<TextInput type="email" placeholder="you@example.com" />', 'email')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'email' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'email' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 4. Multi-line Textarea */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <AlignLeft className="w-3.5 h-3.5 text-amber-600" />
                  <span>Multi-line Textarea (Auto-Resize &amp; Char Count)</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  &lt;TextareaInput /&gt;
                </span>
              </div>
              <FormField label="Candidate Statement / Notes" name="demo-textarea">
                <TextareaInput
                  rows={3}
                  maxLength={500}
                  showCharCount={true}
                  value={textareaVal}
                  onChange={(e) => setTextareaVal(e.target.value)}
                  placeholder="Tell us what you would like to know..."
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>min-h-[120px] · character limiter</span>
                <button
                  type="button"
                  onClick={() => copyCode('<TextareaInput rows={3} maxLength={500} showCharCount />', 'textarea')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'textarea' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'textarea' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 5. URL Link Input */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>LinkedIn / Portfolio URL</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  type=&quot;url&quot;
                </span>
              </div>
              <FormField
                label="Portfolio or Profile"
                name="demo-url"
                hint="Clean natural URL input matching frontend"
              >
                <TextInput
                  type="url"
                  value={urlVal}
                  onChange={(e) => setUrlVal(e.target.value)}
                  placeholder="https://www.linkedin.com/in/your-name"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>No separate detached box</span>
                <button
                  type="button"
                  onClick={() => copyCode('<TextInput type="url" placeholder="https://..." />', 'url')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'url' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'url' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. SHOWCASE C: CHOICES & PICKERS */}
      {(filter === 'all' || filter === 'choices') && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider font-mono">
              Choices &amp; Interactive Dropdowns
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* 1. Searchable Combobox */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-blue-600" />
                  <span>Searchable Combobox</span>
                </span>
                <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                  Interactive
                </span>
              </div>
              <FormField label="Where are you coming from?" name="demo-combo">
                <Combobox
                  options={[
                    'UX and UI designers',
                    'Engineering graduates',
                    'Developers and AI/ML',
                    'Product managers',
                    'Between roles',
                    'Qualified freshers',
                    'Ready for a change',
                    'Founders and business owners',
                  ]}
                  value={comboboxVal}
                  onChange={setComboboxVal}
                  placeholder="Choose one"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Filterable query · keyboard nav</span>
                <button
                  type="button"
                  onClick={() => copyCode('<Combobox options={[...]} placeholder="Choose one" />', 'combo')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'combo' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'combo' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 2. Dropdown Select */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <ListFilter className="w-3.5 h-3.5 text-purple-600" />
                  <span>Custom Dropdown Select</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  Custom
                </span>
              </div>
              <FormField label="Primary Track" name="demo-select">
                <CustomSelect
                  options={[
                    'The AI Programme (Cohort 1)',
                    'Employer & Hiring Partnership',
                    'Fees & Instalment Plans',
                    'Saturday Studio Tours',
                  ]}
                  value={selectVal}
                  onChange={(val) => setSelectVal(val)}
                  sizeVariant="lg"
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Accessible custom listbox</span>
                <button
                  type="button"
                  onClick={() => copyCode('<CustomSelect options={[...]} />', 'select')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'select' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'select' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 3. Checkbox Consent Card */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Checkbox &amp; Consent Card</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                  Card
                </span>
              </div>
              <CheckboxInput
                checked={checkboxVal}
                onChange={(e) => setCheckboxVal(e.target.checked)}
                label="I agree to admission evaluation terms"
                description="Studio Incubator does not send spam or share applicant details."
              />
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Electric yellow indicator tick</span>
                <button
                  type="button"
                  onClick={() => copyCode('<CheckboxInput label="..." description="..." />', 'checkbox')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'checkbox' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'checkbox' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 4. Date Picker Input */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>Calendar Date Picker</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  type=&quot;date&quot;
                </span>
              </div>
              <FormField label="Preferred Session Date" name="demo-date">
                <DatePickerInput
                  value={dateVal}
                  onChange={(e) => setDateVal(e.target.value)}
                />
              </FormField>
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Native picker with custom calendar icon</span>
                <button
                  type="button"
                  onClick={() => copyCode('<DatePickerInput />', 'date')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'date' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'date' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 5. Document Dropzone */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <UploadCloud className="w-3.5 h-3.5 text-blue-600" />
                  <span>Document Upload Dropzone</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                  Drag &amp; Drop
                </span>
              </div>
              <FileUploadInput
                description="Upload resume or portfolio PDF (Max 10MB)"
                accept=".pdf,.docx"
              />
              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>File size &amp; type validation</span>
                <button
                  type="button"
                  onClick={() => copyCode('<FileUploadInput accept=".pdf" description="..." />', 'file')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'file' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'file' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. SHOWCASE D: CONTENT & LAYOUT ELEMENTS (IN-BETWEEN HEADINGS, SUBTEXT, CALLOUTS) */}
      {(filter === 'all' || filter === 'layout') && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <h3 className="text-sm font-bold text-ink uppercase tracking-wider font-mono">
              In-Between Layout &amp; Content Elements
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* 1. Section Heading */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Heading className="w-3.5 h-3.5 text-blue-600" />
                  <span>Section Heading &amp; Subtitle</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  &lt;SectionHeading /&gt;
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200">
                <SectionHeading
                  title="Candidate Academic Profile"
                  subtitle="Details regarding your design background, education, and portfolio."
                  badge="Step 2 of 3"
                />
              </div>

              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>text-[26px] tracking-[-0.035em]</span>
                <button
                  type="button"
                  onClick={() => copyCode('<SectionHeading title="Profile" subtitle="..." badge="..." />', 'heading')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'heading' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'heading' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 2. Subtext / HTML Paragraph Block */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-purple-600" />
                  <span>Subtext / Rich HTML Paragraph</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  &lt;ParagraphBlock /&gt;
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200">
                <ParagraphBlock
                  html='We use your details only to confirm verification. No portfolio link yet? <a href="#" class="text-ink font-semibold underline">Ask SIA</a> for alternative verification or visit our <a href="#" class="text-ink underline">Saturday Studio Tour</a>.'
                />
              </div>

              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Supports inline links &amp; interactive triggers</span>
                <button
                  type="button"
                  onClick={() => copyCode('<ParagraphBlock html="..." />', 'paragraph')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'paragraph' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'paragraph' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 3. Verification Callout Card (Yellow, Blue, Green) */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Notice &amp; Verification Callout Cards</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold">
                  Image 3 Card
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CalloutCard
                  variant="yellow"
                  icon="shield"
                  title="Your details will be verified first."
                  description="To protect our curriculum, our mentors, and genuine candidates, admissions access is issued only after identity review."
                />

                <CalloutCard
                  variant="blue"
                  icon="info"
                  title="Cohort 1 Admissions Deadline"
                  description="Seats are evaluated on a rolling basis. Candidate interviews are scheduled within 48 hours of form receipt."
                />
              </div>

              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>Variants: yellow (frontend default), blue, green, neutral</span>
                <button
                  type="button"
                  onClick={() => copyCode('<CalloutCard variant="yellow" icon="shield" title="..." description="..." />', 'callout')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'callout' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'callout' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 4. Section Divider */}
            <div className="p-5 rounded-2xl bg-white border border-[var(--line-2)] shadow-2xs space-y-3 md:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                  <Minus className="w-3.5 h-3.5 text-slate-600" />
                  <span>Section Divider</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-fg-2">
                  &lt;FormDivider /&gt;
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200 space-y-3">
                <FormDivider label="OR SUBMIT VIA EMAIL" />
                <FormDivider />
              </div>

              <div className="text-[11px] text-fg-3 flex items-center justify-between pt-1 border-t border-slate-100">
                <span>With optional monospace uppercase label badge</span>
                <button
                  type="button"
                  onClick={() => copyCode('<FormDivider label="OR CONTINUE" />', 'divider')}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  {copiedName === 'divider' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedName === 'divider' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default FormComponentsLibrary
