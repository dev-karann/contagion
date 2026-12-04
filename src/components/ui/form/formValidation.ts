import { FormFieldItem } from '@/app/(admin)/admin/(dashboard)/leads/_components/types'

/**
 * Layout and non-input presentation elements that do not hold values or need validation
 */
export const LAYOUT_FIELD_TYPES = new Set([
  'heading',
  'paragraph',
  'html',
  'callout',
  'divider',
])

export function isLayoutField(type: string): boolean {
  return LAYOUT_FIELD_TYPES.has(type)
}

/**
 * Strict email format validation
 * Requires username, @, domain name with at least 1 dot, and 2+ char TLD
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false
  const trimmed = email.trim()
  if (trimmed.length > 254) return false
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailRegex.test(trimmed)
}

/**
 * Clean and validate Indian 10-digit mobile number
 * Strips whitespace, dashes, parens, and optional +91 / 91 country prefix.
 * Valid numbers are exactly 10 digits and begin with 6, 7, 8, or 9.
 */
export function cleanIndianPhone(phone: string): string {
  if (!phone || typeof phone !== 'string') return ''
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2)
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1)
  }
  return digits
}

export function validateIndianPhone(phone: string): boolean {
  const clean = cleanIndianPhone(phone)
  if (clean.length !== 10) return false
  return /^[6-9]\d{9}$/.test(clean)
}

/**
 * Validate standard URL (http or https)
 */
export function validateUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Validate a single form field value
 * Returns error string or null if valid
 */
export function validateFormField(
  field: FormFieldItem,
  value: unknown,
  interpolateFn: (text: string) => string = (t) => t
): string | null {
  if (isLayoutField(field.type)) return null

  const rawLabel = field.label || 'This field'
  const cleanLabel = interpolateFn(rawLabel)
    .replace(/<[^>]*>?/gm, '')
    .trim()

  const isValueEmpty =
    value === undefined ||
    value === null ||
    (typeof value === 'string' && value.trim() === '') ||
    (field.type === 'checkbox' && !value)

  // 1. Required Check
  if (field.required && isValueEmpty) {
    if (field.customErrorMessage) {
      return interpolateFn(field.customErrorMessage)
    }
    if (field.type === 'checkbox') {
      return 'Please agree to the terms to continue'
    }
    return `${cleanLabel} is required`
  }

  // If empty and not required, format checks are skipped
  if (isValueEmpty) {
    return null
  }

  const strVal = String(value).trim()

  // 2. Type-specific Format Validations
  if (field.type === 'email') {
    if (!validateEmail(strVal)) {
      return field.customErrorMessage
        ? interpolateFn(field.customErrorMessage)
        : 'Please enter a valid email address (e.g. you@example.com)'
    }
  }

  if (field.type === 'tel') {
    if (!validateIndianPhone(strVal)) {
      return field.customErrorMessage
        ? interpolateFn(field.customErrorMessage)
        : 'Please enter a valid 10-digit mobile number'
    }
  }

  if (field.type === 'url') {
    if (field.pattern) {
      try {
        const regex = new RegExp(`^${field.pattern}$`)
        if (!regex.test(strVal)) {
          return (
            (field.customErrorMessage && interpolateFn(field.customErrorMessage)) ||
            field.title ||
            'Please enter a valid URL matching the required format'
          )
        }
      } catch {
        if (!validateUrl(strVal)) {
          return 'Please enter a valid URL starting with https://'
        }
      }
    } else if (!validateUrl(strVal)) {
      return 'Please enter a valid URL starting with https://'
    }
  }

  // 3. Length Validations
  if (field.minLength && strVal.length < field.minLength) {
    return `${cleanLabel} must be at least ${field.minLength} characters`
  }

  // 4. Custom Pattern Validation
  if (field.pattern && field.type !== 'url') {
    try {
      const regex = new RegExp(`^${field.pattern}$`)
      if (!regex.test(strVal)) {
        return (
          (field.customErrorMessage && interpolateFn(field.customErrorMessage)) ||
          field.title ||
          'Please match the requested format'
        )
      }
    } catch {
      // Ignore invalid regex patterns from user configuration
    }
  }

  return null
}

/**
 * Validate an entire collection of form fields
 */
export function validateFormFields(
  fields: FormFieldItem[],
  values: Record<string, unknown>,
  isFieldVisible: (f: FormFieldItem) => boolean,
  interpolateFn: (text: string) => string = (t) => t
): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const field of fields) {
    if (!isFieldVisible(field) || isLayoutField(field.type)) {
      continue
    }

    const val = values[field.name]
    const error = validateFormField(field, val, interpolateFn)
    if (error) {
      errors[field.name] = error
    }
  }

  return errors
}
