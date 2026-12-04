'use client'

import React from 'react'
import { FormFieldItem } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'
import { DynamicOptionItem } from '@/app/(admin)/admin/_actions/formDynamicActions'
import { FormField } from './FormField'
import { TextInput } from './TextInput'
import { PasswordInput } from './PasswordInput'
import { PhoneInput } from './PhoneInput'
import { TextareaInput } from './TextareaInput'
import { CustomSelect } from './CustomSelect'
import { Combobox } from './Combobox'
import { CheckboxInput } from './CheckboxInput'
import { DatePickerInput } from './DatePickerInput'
import { FileUploadInput } from './FileUploadInput'
import { SectionHeading, ParagraphBlock, CalloutCard, FormDivider } from './FormLayoutElements'

interface FieldRendererProps {
  field: FormFieldItem
  val: any
  fieldError?: string
  dynamicOptionsMap: Record<string, DynamicOptionItem[]>
  loadingDynamicSources: Record<string, boolean>
  sizeVariant: 'sm' | 'lg'
  showAsterisks?: boolean
  resolvedLabel: string
  resolvedHelpText?: string
  resolvedPlaceholder?: string
  resolvedContent?: string
  resolvedSubheading?: string
  onChange: (name: string, val: any) => void
  onBlur: (name: string) => void
}

export const FieldRenderer: React.FC<FieldRendererProps> = ({
  field,
  val,
  fieldError,
  dynamicOptionsMap,
  loadingDynamicSources,
  sizeVariant,
  showAsterisks = false,
  resolvedLabel,
  resolvedHelpText,
  resolvedPlaceholder,
  resolvedContent,
  resolvedSubheading,
  onChange,
  onBlur,
}) => {
  // 0. Hidden Form Field
  if (field.type === 'hidden') {
    return (
      <input
        type="hidden"
        id={`field-${field.name}`}
        name={field.name}
        value={val ?? field.defaultValue ?? ''}
      />
    )
  }

  // 1. Layout & Content Elements
  if (field.type === 'heading') {
    return (
      <SectionHeading
        key={field.id}
        title={resolvedLabel}
        subtitle={resolvedSubheading || resolvedHelpText}
      />
    )
  }

  if (field.type === 'paragraph') {
    return (
      <ParagraphBlock
        key={field.id}
        content={resolvedContent || resolvedHelpText}
        html={resolvedContent || resolvedHelpText}
      />
    )
  }

  if (field.type === 'html') {
    const widthClass =
      field.width === '50'
        ? 'col-span-12 md:col-span-6'
        : field.width === '33'
          ? 'col-span-12 md:col-span-4'
          : field.width === '66'
            ? 'col-span-12 md:col-span-8'
            : 'col-span-12'

    return (
      <div
        key={field.id}
        className={`${widthClass} text-[13.5px] text-fg-2 leading-relaxed [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-blue-link [&_strong]:text-ink [&_strong]:font-semibold`}
        dangerouslySetInnerHTML={{ __html: resolvedContent || resolvedHelpText || '' }}
      />
    )
  }

  if (field.type === 'callout') {
    return (
      <CalloutCard
        key={field.id}
        variant={field.calloutVariant || 'yellow'}
        icon={field.calloutIcon || 'shield'}
        iconBg={field.calloutIconBg || 'ink'}
        iconColor={field.calloutIconColor || 'yellow'}
        title={
          !field.hideLabel &&
          resolvedLabel &&
          resolvedLabel !== 'Callout Notice' &&
          resolvedLabel !== 'Verification note'
            ? resolvedLabel
            : undefined
        }
        description={resolvedContent || resolvedHelpText || ''}
      />
    )
  }

  if (field.type === 'divider') {
    return (
      <FormDivider
        key={field.id}
        label={resolvedLabel && resolvedLabel !== 'Section Divider' ? resolvedLabel : undefined}
      />
    )
  }

  // Subtext helper content (supports interactive Ask SIA or custom HTML)
  const hintNode = resolvedHelpText ? (
    resolvedHelpText.includes('<') && resolvedHelpText.includes('>') ? (
      <span
        className="[&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[2px] [&_a:hover]:text-blue-link [&_strong]:text-ink [&_strong]:font-semibold"
        dangerouslySetInnerHTML={{ __html: resolvedHelpText }}
      />
    ) : resolvedHelpText.includes('Ask SIA') ? (
      <span>
        {resolvedHelpText.split('Ask SIA')[0]}
        <button
          type="button"
          data-sia-open="true"
          className="text-ink font-medium underline underline-offset-[3px] hover:text-ink/80 transition-colors cursor-pointer"
        >
          Ask SIA
        </button>
        {resolvedHelpText.split('Ask SIA')[1]}
      </span>
    ) : (
      resolvedHelpText
    )
  ) : undefined

  return (
    <FormField
      id={`field-${field.name}`}
      label={
        field.hideLabel || field.type === 'date_chips' || field.type === 'checkbox'
          ? undefined
          : resolvedLabel
      }
      name={field.name}
      required={field.required}
      showAsterisk={showAsterisks}
      width={field.width || '100'}
      hint={field.type === 'checkbox' ? undefined : (hintNode as any)}
      error={fieldError}
      className="animate-in fade-in slide-in-from-top-1 duration-200"
    >
      {field.type === 'tel' && !field.noPrefix ? (
        <PhoneInput
          id={`field-${field.name}`}
          name={field.name}
          value={val || ''}
          onChange={(newVal) => onChange(field.name, newVal)}
          onBlur={() => onBlur(field.name)}
          placeholder={
            resolvedPlaceholder ||
            (field.placeholder !== undefined ? field.placeholder : '98XXXXXXXX')
          }
          autoComplete={field.autoComplete || 'tel-national'}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'tel' ? (
        <TextInput
          id={`field-${field.name}`}
          name={field.name}
          type="tel"
          inputMode="tel"
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
          placeholder={resolvedPlaceholder}
          autoComplete={field.autoComplete || 'tel'}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'email' ? (
        <TextInput
          id={`field-${field.name}`}
          name={field.name}
          type="email"
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
          placeholder={resolvedPlaceholder}
          autoComplete={field.autoComplete || 'email'}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'textarea' ? (
        <TextareaInput
          id={`field-${field.name}`}
          name={field.name}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
          placeholder={resolvedPlaceholder || 'Tell us what you would like to know...'}
          autoComplete={field.autoComplete}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'combobox' ? (
        <Combobox
          id={`field-${field.name}`}
          name={field.name}
          options={
            field.dynamicSource && dynamicOptionsMap[field.name]?.length
              ? dynamicOptionsMap[field.name].map((o) => ({ label: o.label, value: o.value }))
              : field.options || []
          }
          value={val || ''}
          onChange={(newVal) => onChange(field.name, newVal)}
          placeholder={field.placeholder || 'Choose one'}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'select' ? (
        <CustomSelect
          id={`field-${field.name}`}
          name={field.name}
          options={
            field.dynamicSource && dynamicOptionsMap[field.name]?.length
              ? dynamicOptionsMap[field.name]
              : field.options || []
          }
          value={val || ''}
          onChange={(newVal) => {
            onChange(field.name, newVal)
            const chosen = dynamicOptionsMap[field.name]?.find(
              (o) => String(o.value) === String(newVal)
            )
            if (chosen?.label) {
              onChange(`${field.name}_label`, chosen.label)
            }
          }}
          placeholder={field.placeholder || 'Choose one'}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'radio' ? (
        <fieldset className="flex flex-wrap items-center gap-4 text-[15px] pt-1">
          {(
            field.dynamicSource && dynamicOptionsMap[field.name]?.length
              ? dynamicOptionsMap[field.name].map((o) => o.label)
              : field.options || []
          ).map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 cursor-pointer text-ink font-medium text-[14px]"
            >
              <input
                type="radio"
                name={field.name}
                value={opt}
                checked={val === opt}
                onChange={() => onChange(field.name, opt)}
                className="accent-[var(--ink)] w-4 h-4 cursor-pointer"
              />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
      ) : field.type === 'date_chips' ? (
        <div className="w-full -mt-1.5 mb-0.5">
          {loadingDynamicSources[field.name] ||
          (!dynamicOptionsMap[field.name] && field.dynamicSource) ? (
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full"
              role="status"
              aria-label="Loading available sessions"
            >
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex flex-col items-center justify-center min-h-[58px] sm:min-h-[62px] py-2.5 sm:py-3 px-2 rounded-2xl border border-[var(--line-2)] bg-slate-50/70 animate-pulse"
                >
                  <div className="h-3.5 w-14 bg-slate-200 rounded mb-1.5" />
                  <div className="h-2.5 w-6 bg-slate-200 rounded" />
                </div>
              ))}
            </div>
          ) : (dynamicOptionsMap[field.name]?.length ?? 0) === 0 && field.dynamicSource ? (
            <div className="p-3.5 rounded-xl border border-[var(--line-2)] bg-slate-50 text-xs text-[var(--fg-3)] text-center">
              No upcoming Saturday sessions scheduled right now.
            </div>
          ) : (
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full"
              role="group"
              aria-label={field.label}
            >
              {(
                dynamicOptionsMap[field.name] ||
                field.options?.map((o, idx) => ({
                  value: String(idx + 1),
                  label: o,
                  meta: { dayMonth: o, weekday: 'SAT', label: o },
                })) ||
                []
              )
                .slice(0, 4)
                .map((opt, idx) => {
                  const isSelected =
                    String(val) === String(opt.value) || (!val && idx === 0)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        onChange(field.name, opt.value)
                        if (opt.label || opt.meta?.label) {
                          onChange('session_label', opt.meta?.label || opt.label)
                        }
                      }}
                      className={`flex flex-col items-center justify-center min-h-[58px] sm:min-h-[62px] py-2.5 sm:py-3 px-2 rounded-2xl border transition-all cursor-pointer font-sans select-none ${
                        isSelected
                          ? 'bg-[#132855] border-[#132855] text-white shadow-sm'
                          : 'border border-[var(--line-2)] bg-white hover:border-slate-300 hover:bg-slate-50/50 text-ink'
                      }`}
                    >
                      <span
                        className={`text-[14px] font-semibold font-[600] tracking-tight leading-tight ${
                          isSelected ? 'text-white' : 'text-ink'
                        }`}
                      >
                        {opt.meta?.dayMonth || opt.label}
                      </span>
                      <span
                        className={`text-[10px] font-mono tracking-[0.12em] uppercase font-[400] font-normal mt-0.5 ${
                          isSelected ? 'text-[var(--yellow)]' : 'text-[var(--fg-3)]'
                        }`}
                      >
                        {opt.meta?.weekday || 'SAT'}
                      </span>
                    </button>
                  )
                })}
            </div>
          )}
          <input
            type="hidden"
            name={field.name}
            value={val || dynamicOptionsMap[field.name]?.[0]?.value || ''}
          />
        </div>
      ) : field.type === 'checkbox' ? (
        <CheckboxInput
          id={`field-${field.name}`}
          name={field.name}
          checked={Boolean(val)}
          onChange={(e) => onChange(field.name, e.target.checked)}
          label={resolvedLabel}
          description={hintNode || resolvedHelpText}
          variant={field.checkboxVariant || 'inline'}
          hasError={Boolean(fieldError)}
          actionSlot={
            field.extraAction ? (
              <button
                id={field.extraAction.id || `${field.name}-extra-action`}
                type="button"
                data-sia-open={field.extraAction.dataSiaOpen ? 'true' : undefined}
                onClick={() => {
                  if (field.extraAction?.href && typeof window !== 'undefined') {
                    window.location.href = field.extraAction.href
                  }
                }}
                className="text-ink underline underline-offset-[3px] hover:text-blue-link hover:decoration-blue-link transition-colors cursor-pointer text-[13.5px]"
              >
                {field.extraAction.label}
              </button>
            ) : undefined
          }
        />
      ) : field.type === 'password' ? (
        <PasswordInput
          id={`field-${field.name}`}
          name={field.name}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete || 'current-password'}
          minLength={field.minLength}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'date' ? (
        <DatePickerInput
          id={`field-${field.name}`}
          name={field.name}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : field.type === 'file' ? (
        <FileUploadInput
          id={`field-${field.name}`}
          name={field.name}
          value={val}
          onChange={(file) => onChange(field.name, file)}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      ) : (
        <TextInput
          id={`field-${field.name}`}
          name={field.name}
          type={field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'}
          value={val || ''}
          onChange={(e) => onChange(field.name, e.target.value)}
          onBlur={() => onBlur(field.name)}
          placeholder={field.placeholder}
          autoComplete={field.autoComplete || (field.name === 'name' ? 'name' : undefined)}
          pattern={field.pattern}
          title={field.title}
          sizeVariant={sizeVariant}
          hasError={Boolean(fieldError)}
        />
      )}
    </FormField>
  )
}
export default FieldRenderer
