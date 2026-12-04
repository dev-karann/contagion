'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import {
  FormConfigItem,
  FormFieldItem,
  FormSubmitConfig,
  INITIAL_FORM_CONFIGS,
} from '@/app/(admin)/admin/(dashboard)/leads/_components/types'
import { FieldRenderer } from './FieldRenderer'
import { FormSuccessView } from './FormSuccessView'
import {
  validateFormFields,
  validateFormField,
  isLayoutField,
} from './formValidation'
import {
  pushFormSubmitAttempt,
  pushFormValidationError,
  pushFormSubmitError,
  pushFormSubmissionSuccess,
} from '@/lib/gtmEvents'
import { buildSettingsVarsFromData } from './formVariables'
import PixelArrow from '@/components/ui/PixelArrow'
import Label from '@/components/ui/Label'
import {
  submitLeadAction,
  getFormConfigBySlugAction,
} from '@/app/(admin)/admin/_actions/leadActions'
import {
  getDynamicFormOptionsAction,
  getFormStudioSettingsVariablesAction,
  DynamicOptionItem,
} from '@/app/(admin)/admin/_actions/formDynamicActions'
import { CampusSettingsData } from '@/app/(admin)/_actions/settingsActions'
import {
  getAttributionValues,
  isTrackingFieldName,
  AttributionBundle,
} from '@/lib/analytics/attribution'

export { buildSettingsVarsFromData } from './formVariables'

export interface DynamicFormProps {
  slug?: string
  form?: FormConfigItem
  fields?: FormFieldItem[]
  sizeVariant?: 'sm' | 'lg'
  submitButtonText?: string
  submitConfig?: Partial<FormSubmitConfig>
  onSubmit?: (values: Record<string, any>) => any | Promise<any>
  onSuccess?: (values: Record<string, any>) => void
  className?: string
  showSuccessState?: boolean
  successMessage?: string
  topBadgeLabel?: string
  initialSettings?: Partial<CampusSettingsData> | null
  initialDynamicOptions?: Record<string, DynamicOptionItem[]>
  headerSlot?: React.ReactNode
  footerSlot?: React.ReactNode
  noWrapper?: boolean
}

export const DynamicForm: React.FC<DynamicFormProps> = ({
  slug,
  form: propForm,
  fields: propFields,
  sizeVariant = 'lg',
  submitButtonText,
  submitConfig: propSubmitConfig,
  onSubmit,
  onSuccess,
  className = '',
  showSuccessState = true,
  successMessage,
  topBadgeLabel,
  initialSettings,
  initialDynamicOptions,
  headerSlot,
  footerSlot,
  noWrapper = false,
}) => {
  const [remoteForm, setRemoteForm] = useState<FormConfigItem | null>(null)

  useEffect(() => {
    if (slug && !propForm) {
      getFormConfigBySlugAction(slug)
        .then((cfg) => {
          if (cfg) setRemoteForm(cfg)
        })
        .catch(() => {})
    }
  }, [slug, propForm])

  // Resolve form config or fields
  const activeForm = useMemo(() => {
    if (propForm) return propForm
    if (remoteForm) return remoteForm
    if (slug) {
      return INITIAL_FORM_CONFIGS.find((f) => f.slug === slug)
    }
    return null
  }, [propForm, remoteForm, slug])

  const formFields = propFields || activeForm?.fields || []
  const formSlug = slug || activeForm?.slug || 'form'

  const resolvedSubmitConfig: FormSubmitConfig = useMemo(() => {
    const baseConfig = activeForm?.submitConfig || {
      buttonText: submitButtonText || 'Submit',
      actionType: 'card',
      successTitle: successMessage || 'Thank you, we have your message.',
      successDescription:
        'Our admissions & faculty team will review your submission and reply within one working day.',
      successIconStyle: 'yellow_dot',
      allowReset: true,
    }
    return propSubmitConfig ? { ...baseConfig, ...propSubmitConfig } : baseConfig
  }, [propSubmitConfig, activeForm?.submitConfig, submitButtonText, successMessage])

  const resolvedButtonText =
    submitButtonText ||
    resolvedSubmitConfig.buttonText ||
    (activeForm ? `Submit ${activeForm.name}` : 'Submit Response')

  // Form values state initialized with defaults
  const [values, setValues] = useState<Record<string, any>>(() => {
    const init: Record<string, any> = {}
    formFields.forEach((f) => {
      if (f.type === 'checkbox') {
        init[f.name] = Boolean(f.defaultValue === 'true')
      } else if (f.type === 'hidden') {
        init[f.name] = f.defaultValue || f.placeholder || ''
      } else if (f.type === 'combobox' || f.type === 'select') {
        init[f.name] = f.defaultValue || (f.placeholder ? '' : f.options?.[0] || '')
      } else if (f.type === 'radio') {
        init[f.name] = f.defaultValue || f.options?.[0] || ''
      } else if (f.type === 'date_chips') {
        init[f.name] = initialDynamicOptions?.[f.name]?.[0]?.value || ''
      } else {
        init[f.name] = f.defaultValue || ''
      }
    })
    return init
  })

  // Synchronize tracking parameters and initialize any newly loaded fields from remoteForm
  useEffect(() => {
    const attr = getAttributionValues()
    setValues((prev) => {
      let changed = false
      const next = { ...prev }

      formFields.forEach((f) => {
        const isTracking = isTrackingFieldName(f.name)
        const attrVal = attr[f.name as keyof AttributionBundle]

        if (isTracking) {
          // If a tracking parameter was captured from URL or persistent storage, use it!
          if (typeof attrVal === 'string' && attrVal.trim() !== '') {
            if (next[f.name] !== attrVal) {
              next[f.name] = attrVal
              changed = true
            }
          } else {
            // No captured value: use configured defaultValue if valid, otherwise empty string.
            // NEVER leave undefined or literal "$undefined"!
            const fallback =
              f.defaultValue && f.defaultValue !== '$undefined' && f.defaultValue !== 'undefined'
                ? f.defaultValue
                : ''
            if (
              next[f.name] === undefined ||
              next[f.name] === '$undefined' ||
              next[f.name] === 'undefined'
            ) {
              next[f.name] = fallback
              changed = true
            } else if (!next[f.name] && fallback) {
              next[f.name] = fallback
              changed = true
            }
          }
        } else {
          // Normal form field
          if (
            next[f.name] === undefined ||
            next[f.name] === '$undefined' ||
            next[f.name] === 'undefined'
          ) {
            next[f.name] =
              f.defaultValue && f.defaultValue !== '$undefined' && f.defaultValue !== 'undefined'
                ? f.defaultValue
                : ''
            changed = true
          }
        }
      })

      return changed ? next : prev
    })
  }, [formFields, remoteForm])

  // Dynamic Options State for fields with dynamicSource
  const [dynamicOptionsMap, setDynamicOptionsMap] = useState<
    Record<string, DynamicOptionItem[]>
  >(() => initialDynamicOptions || {})

  const [loadingDynamicSources, setLoadingDynamicSources] = useState<
    Record<string, boolean>
  >(() => {
    const map: Record<string, boolean> = {}
    formFields.forEach((f) => {
      if (f.dynamicSource && !initialDynamicOptions?.[f.name]) {
        map[f.name] = true
      }
    })
    return map
  })

  // Studio Settings dynamic variables state
  const [isSettingsLoading, setIsSettingsLoading] = useState(!initialSettings)
  const [settingsVars, setSettingsVars] = useState<Record<string, string>>(() =>
    buildSettingsVarsFromData(initialSettings)
  )

  useEffect(() => {
    if (initialSettings) {
      setSettingsVars(buildSettingsVarsFromData(initialSettings))
      setIsSettingsLoading(false)
    }
  }, [initialSettings])

  useEffect(() => {
    if (initialDynamicOptions) {
      setDynamicOptionsMap((prev) => ({ ...prev, ...initialDynamicOptions }))
      setLoadingDynamicSources((prev) => {
        const next = { ...prev }
        Object.keys(initialDynamicOptions).forEach((k) => {
          next[k] = false
        })
        return next
      })

      // Resolve URL hash (e.g. #d2026-11-28) or default to the earliest chronological session
      Object.entries(initialDynamicOptions).forEach(([fieldName, opts]) => {
        if (opts && opts.length > 0) {
          let urlMatchedOpt: DynamicOptionItem | undefined = undefined
          if (typeof window !== 'undefined') {
            const rawHash = window.location.hash || ''
            const cleanHash = rawHash.replace(/^#(d|date-)?/, '').trim()
            const params = new URLSearchParams(window.location.search)
            const queryVal = (
              params.get('date') ||
              params.get('d') ||
              params.get('session_id') ||
              params.get('session') ||
              ''
            ).trim()
            const targetKey = cleanHash || queryVal

            if (targetKey) {
              urlMatchedOpt = opts.find(
                (o) =>
                  o.meta?.dateStr === targetKey ||
                  String(o.value) === targetKey ||
                  o.label.toLowerCase().includes(targetKey.toLowerCase())
              )
            }
          }

          setValues((prev) => {
            const chosen = urlMatchedOpt || opts[0]
            const next = { ...prev }
            next[fieldName] = chosen.value
            if (chosen.label || chosen.meta?.label) {
              next['session_label'] = chosen.meta?.label || chosen.label
            }
            return next
          })
        }
      })
    }
  }, [initialDynamicOptions])

  useEffect(() => {
    let isMounted = true

    getFormStudioSettingsVariablesAction()
      .then((liveVars) => {
        if (isMounted && liveVars) {
          setSettingsVars(liveVars)
          setIsSettingsLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) setIsSettingsLoading(false)
      })

    formFields.forEach(async (f) => {
      if (f.dynamicSource) {
        try {
          const opts = await getDynamicFormOptionsAction(f.dynamicSource)
          if (isMounted) {
            setLoadingDynamicSources((prev) => ({ ...prev, [f.name]: false }))
            if (opts && opts.length > 0) {
              setDynamicOptionsMap((prev) => ({ ...prev, [f.name]: opts }))

            // Check if URL hash (e.g. #d2026-11-28) or query param specifies a target date
            let urlMatchedOpt: DynamicOptionItem | undefined = undefined
            if (typeof window !== 'undefined') {
              const rawHash = window.location.hash || ''
              const cleanHash = rawHash.replace(/^#(d|date-)?/, '').trim()
              const params = new URLSearchParams(window.location.search)
              const queryVal = (
                params.get('date') ||
                params.get('d') ||
                params.get('session_id') ||
                params.get('session') ||
                ''
              ).trim()
              const targetKey = cleanHash || queryVal

              if (targetKey) {
                urlMatchedOpt = opts.find(
                  (o) =>
                    o.meta?.dateStr === targetKey ||
                    String(o.value) === targetKey ||
                    o.label.toLowerCase().includes(targetKey.toLowerCase())
                )
              }
            }

            // Ensure field has an initial value and session_label is initialized
            setValues((prev) => {
              const currentVal = prev[f.name]
              const exists = currentVal && opts.some((o) => String(o.value) === String(currentVal))
              const chosen =
                urlMatchedOpt ||
                (exists
                  ? opts.find((o) => String(o.value) === String(currentVal))!
                  : opts[0])

              const next = { ...prev }
              next[f.name] = chosen.value
              if (chosen.label || chosen.meta?.label) {
                next['session_label'] = chosen.meta?.label || chosen.label
              }
              return next
            })
          }
        }
      } catch (err) {
          console.error(`Error loading dynamic options for field ${f.name}:`, err)
          if (isMounted) {
            setLoadingDynamicSources((prev) => ({ ...prev, [f.name]: false }))
          }
        }
      }
    })

    return () => {
      isMounted = false
    }
  }, [formFields])

  // Listen to hashchange events to reactively sync URL hashes like #d2026-11-28
  useEffect(() => {
    if (typeof window === 'undefined') return

    const handleHashSync = () => {
      const rawHash = window.location.hash || ''
      const cleanHash = rawHash.replace(/^#(d|date-)?/, '').trim()
      if (!cleanHash) return

      Object.entries(dynamicOptionsMap).forEach(([fieldName, opts]) => {
        const match = opts.find(
          (o) =>
            o.meta?.dateStr === cleanHash ||
            String(o.value) === cleanHash ||
            o.label.toLowerCase().includes(cleanHash.toLowerCase())
        )
        if (match) {
          handleFieldChange(fieldName, match.value)
          if (match.label || match.meta?.label) {
            handleFieldChange('session_label', match.meta?.label || match.label)
          }
        }
      })
    }

    handleHashSync()
    window.addEventListener('hashchange', handleHashSync)
    return () => window.removeEventListener('hashchange', handleHashSync)
  }, [dynamicOptionsMap])

  const interpolatedButtonText = useMemo(() => {
    let text = resolvedButtonText
    Object.entries(values).forEach(([k, v]) => {
      if (typeof v === 'string' || typeof v === 'number') {
        text = text.replace(new RegExp(`{{${k}}}`, 'g'), String(v))
      }
    })
    if (text.includes('{{session_label}}')) {
      let targetLabel = ''
      if (typeof window !== 'undefined') {
        const rawHash = window.location.hash || ''
        const cleanHash = rawHash.replace(/^#(d|date-)?/, '').trim()
        if (cleanHash) {
          const match = dynamicOptionsMap['session_id']?.find(
            (o) => o.meta?.dateStr === cleanHash || String(o.value) === cleanHash
          )
          if (match?.label) {
            targetLabel = match.label
          }
        }
      }
      const fallbackLabel = targetLabel || dynamicOptionsMap['session_id']?.[0]?.label || 'Upcoming Saturday'
      text = text.replace(/{{session_label}}/g, fallbackLabel)
    }
    // Also resolve studio variables in button text if present
    Object.entries(settingsVars).forEach(([k, v]) => {
      text = text.replace(new RegExp(`{{${k}}}`, 'gi'), v)
    })
    return text
  }, [resolvedButtonText, values, dynamicOptionsMap, settingsVars])

  const interpolateWithValuesAndSettings = (text?: string): string => {
    if (!text) return ''
    let result = text

    // 1. Interpolate submitter values (e.g. {{name}}, {{first_name}}, {{session_label}})
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        result = result.replace(new RegExp(`{{${k}}}`, 'gi'), String(v))
      }
    })
    if (values.name) {
      const firstName = String(values.name).trim().split(/\s+/)[0]
      result = result.replace(/{{first_name}}/gi, firstName)
    }

    // 2. Interpolate studio settings variables (e.g. {{studio_phone}}, {{studio_whatsapp}}, etc.)
    Object.entries(settingsVars).forEach(([k, v]) => {
      result = result.replace(new RegExp(`{{${k}}}`, 'gi'), v)
    })

    // 3. Clean spaces inside href="tel:..." attributes to make clickable tel links 100% compliant
    result = result.replace(/href="tel:([^"]+)"/gi, (_, phone) => {
      return `href="tel:${phone.replace(/\s+/g, '')}"`
    })

    return result
  }

  const interpolatedFootnoteHtml = useMemo(() => {
    if (!resolvedSubmitConfig.footnoteHtml) return ''
    return interpolateWithValuesAndSettings(resolvedSubmitConfig.footnoteHtml)
  }, [resolvedSubmitConfig.footnoteHtml, settingsVars, values])

  const interpolatedSuccessFootnoteHtml = useMemo(() => {
    if (!resolvedSubmitConfig.successFootnoteHtml) return ''
    return interpolateWithValuesAndSettings(resolvedSubmitConfig.successFootnoteHtml)
  }, [resolvedSubmitConfig.successFootnoteHtml, settingsVars, values])

  const interpolateDynamicContent = (text?: string): string => {
    return interpolateWithValuesAndSettings(text)
  }

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)
  const [isSuccess, setIsSuccess] = useState(false)

  // Reactive Conditional Field Evaluator
  const isFieldVisible = (field: FormFieldItem): boolean => {
    if (!field.conditional?.enabled || !field.conditional.dependsOnField) {
      return true
    }

    const parentVal = values[field.conditional.dependsOnField]
    const target = field.conditional.value

    switch (field.conditional.operator) {
      case 'equals':
        return String(parentVal || '').toLowerCase() === String(target).toLowerCase()
      case 'not_equals':
        return String(parentVal || '').toLowerCase() !== String(target).toLowerCase()
      case 'is_checked':
        return Boolean(parentVal === true || parentVal === 'true' || parentVal === 'on' || parentVal === '1')
      case 'is_unchecked':
        return Boolean(!parentVal || parentVal === false || parentVal === 'false' || parentVal === '0')
      case 'is_not_empty':
        return Boolean(parentVal && String(parentVal).trim() !== '')
      case 'contains':
        return String(parentVal || '').toLowerCase().includes(String(target).toLowerCase())
      case 'greater_than':
        return Number(parentVal) > Number(target)
      case 'less_than':
        return Number(parentVal) < Number(target)
      case 'greater_than_or_equal':
        return Number(parentVal) >= Number(target)
      case 'less_than_or_equal':
        return Number(parentVal) <= Number(target)
      default:
        return true
    }
  }

  const handleFieldChange = (name: string, val: any) => {
    setValues((prev) => ({ ...prev, [name]: val }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleFieldBlur = (name: string) => {
    const field = formFields.find((f) => f.name === name)
    if (!field || !isFieldVisible(field) || isLayoutField(field.type)) return

    const val = values[name]
    const error = validateFormField(field, val, interpolateWithValuesAndSettings)
    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }))
    } else if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting || submitLockRef.current) return
    submitLockRef.current = true

    // 1. Notify GTM of submit attempt
    pushFormSubmitAttempt(formSlug, activeForm?.name || formSlug)

    // 2. Validate all visible non-layout fields using central validation engine
    const newErrors = validateFormFields(
      formFields,
      values,
      isFieldVisible,
      interpolateWithValuesAndSettings
    )

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      // Push validation error event with detailed failed fields and counts
      pushFormValidationError({
        formId: formSlug,
        formName: activeForm?.name || formSlug,
        errors: newErrors,
        errorSource: 'client',
      })
      submitLockRef.current = false
      return
    }

    // Filter out hidden conditional fields and layout elements from submission payload
    const sanitizedPayload: Record<string, any> = {}
    formFields.forEach((field) => {
      if (isFieldVisible(field) && !isLayoutField(field.type)) {
        let val = values[field.name]
        // Never submit undefined or literal "$undefined"
        if (val === undefined || val === '$undefined' || val === 'undefined') {
          val =
            field.defaultValue && field.defaultValue !== '$undefined' && field.defaultValue !== 'undefined'
              ? field.defaultValue
              : null
        }
        sanitizedPayload[field.name] = val
      }
    })

    // Always attach resolved session_label if present in form state or matching date_chips option
    if (values.session_label && String(values.session_label) !== '$undefined') {
      sanitizedPayload.session_label = String(values.session_label)
    } else if (sanitizedPayload.session_id && dynamicOptionsMap['session_id']) {
      const matchedOpt = dynamicOptionsMap['session_id'].find(
        (o) => String(o.value) === String(sanitizedPayload.session_id)
      )
      if (matchedOpt) {
        sanitizedPayload.session_label = matchedOpt.meta?.label || matchedOpt.label
      }
    }

    // Attach full attribution context (first-touch and last-touch) to every form submission
    const attr = getAttributionValues()
    sanitizedPayload.first_touch_attribution = attr.first_touch || null
    sanitizedPayload.last_touch_attribution = attr.last_touch || null

    // Ensure all 8 core tracking parameters are guaranteed to be present with clean values or null
    const coreTrackingKeys = [
      'gclid',
      'gbraid',
      'wbraid',
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'adgroup',
      'keyword',
      'fbclid',
      'msclkid',
      'ttclid',
    ] as const

    coreTrackingKeys.forEach((k) => {
      const existing = sanitizedPayload[k]
      if (existing === undefined || existing === '$undefined' || existing === 'undefined') {
        sanitizedPayload[k] = attr[k] || null
      } else if (existing === '' && attr[k]) {
        sanitizedPayload[k] = attr[k]
      }
    })

    setIsSubmitting(true)

    try {
      if (onSubmit) {
        const customRes = (await onSubmit(sanitizedPayload)) as any
        if (customRes && typeof customRes === 'object' && customRes.success === false) {
          const errMsg = customRes.error || 'Failed to submit form.'
          setErrors({ form: errMsg })
          pushFormSubmitError({
            formId: formSlug,
            formName: activeForm?.name || formSlug,
            errorMessage: errMsg,
            errorSource: 'server',
          })
          setIsSubmitting(false)
          return
        }
      } else {
        const res = await submitLeadAction(
          formSlug,
          sanitizedPayload,
          activeForm?.notifications
        )
        if (!res.success) {
          const errMsg = res.error || 'Failed to submit form. Please try again.'
          setErrors({ form: errMsg })
          pushFormSubmitError({
            formId: formSlug,
            formName: activeForm?.name || formSlug,
            errorMessage: errMsg,
            errorSource: 'server',
          })
          setIsSubmitting(false)
          return
        }
      }

      // 3. Only upon verified successful submission, push GTM conversion event
      pushFormSubmissionSuccess({
        formId: formSlug,
        formName: activeForm?.name || formSlug,
        payload: sanitizedPayload,
      })

      setIsSuccess(true)
      if (onSuccess) {
        onSuccess(sanitizedPayload)
      }

      if (
        resolvedSubmitConfig.actionType === 'redirect' &&
        resolvedSubmitConfig.redirectUrl &&
        typeof window !== 'undefined'
      ) {
        window.location.href = resolvedSubmitConfig.redirectUrl
        return
      }
    } catch (err: any) {
      const errMsg = err?.message || 'An error occurred while submitting. Please try again.'
      setErrors({ form: errMsg })
      pushFormSubmitError({
        formId: formSlug,
        formName: activeForm?.name || formSlug,
        errorMessage: errMsg,
        errorSource: 'server',
      })
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setValues({})
    setErrors({})
    setIsSuccess(false)
  }

  if (isSuccess && showSuccessState && resolvedSubmitConfig.actionType !== 'inline') {
    return (
      <FormSuccessView
        submitConfig={resolvedSubmitConfig}
        onReset={handleReset}
        interpolateFn={interpolateWithValuesAndSettings}
        headerSlot={headerSlot}
        noWrapper={noWrapper}
        className={className}
      />
    )
  }

  return (
    <form
      id={
        formSlug === 'create_account'
          ? 'create-account-form'
          : formSlug === 'login'
            ? 'login-form'
            : formSlug === 'programme_guide'
              ? 'guide-form'
              : `form-${formSlug}`
      }
      name={formSlug}
      data-gtm-form={formSlug}
      onSubmit={handleSubmit}
      noValidate={true}
      className={
        noWrapper
          ? `flex flex-col gap-4 sm:gap-4.5 w-full ${className}`
          : `glass flex flex-col gap-4 sm:gap-4.5 rounded-[28px] p-6 sm:p-7 shadow-card border border-[var(--line-2)] ${className}`
      }
    >
      {headerSlot}

      {topBadgeLabel && (
        <div className="flex items-center gap-2">
          <Label dot>{topBadgeLabel}</Label>
        </div>
      )}

      {errors.form && (
        <div
          role="alert"
          className="rounded-[14px] border border-orange-200 bg-orange-50 p-3.5 text-xs font-medium text-orange-900"
        >
          {errors.form}
        </div>
      )}

      {/* Responsive Grid Layout */}
      <div className="grid grid-cols-12 gap-3.5 sm:gap-4">
        {formFields.map((field) => {
          const visible = isFieldVisible(field)
          if (!visible) return null

          return (
            <FieldRenderer
              key={field.id}
              field={field}
              val={values[field.name]}
              fieldError={errors[field.name]}
              dynamicOptionsMap={dynamicOptionsMap}
              loadingDynamicSources={loadingDynamicSources}
              sizeVariant={sizeVariant}
              showAsterisks={resolvedSubmitConfig.showAsterisks ?? false}
              resolvedLabel={interpolateDynamicContent(field.label)}
              resolvedHelpText={interpolateDynamicContent(field.helpText)}
              resolvedPlaceholder={interpolateDynamicContent(field.placeholder)}
              resolvedContent={interpolateDynamicContent(field.content)}
              resolvedSubheading={interpolateDynamicContent(field.subheading)}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
            />
          )
        })}
      </div>

      {/* Submit Button with animated pixel arrow */}
      <div className="pt-2 flex flex-col items-start gap-2.5 w-full">
        <button
          id={
            formSlug === 'create_account'
              ? 'create-account-submit-btn'
              : formSlug === 'login'
                ? 'login-submit-btn'
                : formSlug === 'programme_guide'
                  ? 'guide-submit-btn'
                  : `btn-submit-${formSlug}`
          }
          type="submit"
          disabled={isSubmitting}
          className={`btn btn-primary min-h-[52px] px-6 rounded-[14px] bg-[var(--yellow)] hover:bg-[#fff940] text-[var(--ink)] font-bold text-[15px] inline-flex items-center gap-2 cursor-pointer shadow-md transition-all active:scale-[0.99] disabled:opacity-60 ${
            resolvedSubmitConfig.fullWidthButton && formSlug !== 'login'
              ? 'w-full justify-center'
              : 'self-start w-auto max-w-max'
          }`}
        >
          <span>
            {isSubmitting
              ? resolvedSubmitConfig.buttonText === 'Log in'
                ? 'Logging in…'
                : 'Sending...'
              : interpolatedButtonText}
          </span>
          <PixelArrow />
        </button>

        {resolvedSubmitConfig.footnoteHtml && isSettingsLoading ? (
          <div className="w-full flex flex-col gap-1.5 pt-1 animate-pulse" aria-hidden="true">
            <div className="h-3 bg-slate-200/80 rounded w-full max-w-[340px]" />
            <div className="h-3 bg-slate-200/80 rounded w-2/3 max-w-[220px]" />
          </div>
        ) : interpolatedFootnoteHtml ? (
          <p
            className="text-[13px] leading-relaxed text-fg-3 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-[3px] [&_a:hover]:text-blue-link [&_button]:text-ink [&_button]:underline [&_button]:underline-offset-[3px] [&_button:hover]:text-blue-link [&_button]:cursor-pointer"
            dangerouslySetInnerHTML={{ __html: interpolatedFootnoteHtml }}
          />
        ) : null}

        {footerSlot && <div className="w-full pt-1">{footerSlot}</div>}

        {/* Inline confirmation message below button if configured */}
        {isSuccess && resolvedSubmitConfig.actionType === 'inline' && (
          <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-950 text-xs font-semibold flex items-center gap-2.5 animate-in fade-in duration-200 shadow-2xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="flex-1">
              <span className="font-bold block">Submission Received</span>
              <span className="text-emerald-800 font-normal">
                {resolvedSubmitConfig.inlineMessage ||
                  'Thank you! Your submission has been received successfully.'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-[11px] underline text-emerald-700 hover:text-emerald-900 cursor-pointer shrink-0 font-medium"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </form>
  )
}

export default DynamicForm
