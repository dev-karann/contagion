/**
 * Safe dataLayer dispatcher with payload sanitization and standard GTM event lifecycle
 */

export function pushToDataLayer(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  try {
    const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
    win.dataLayer = win.dataLayer || []
    win.dataLayer.push(payload)
  } catch (err) {
    console.warn('[GTM] Failed to push event to window.dataLayer:', err)
  }
}

/**
 * Remove sensitive credentials from analytics payloads so passwords/tokens
 * are never transmitted to Google Tag Manager or third-party marketing tags.
 */
export function sanitizeGtmPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const sensitiveKeys = new Set([
    'password',
    'confirmPassword',
    'token',
    'devToken',
    'resetToken',
    'currentPassword',
    'newPassword',
    'verificationCode',
  ])

  const sanitized: Record<string, unknown> = {}
  for (const [key, val] of Object.entries(payload)) {
    if (!sensitiveKeys.has(key)) {
      sanitized[key] = val
    }
  }
  return sanitized
}

/**
 * Dispatched when user attempts to submit a form (clicks button)
 */
export function pushFormSubmitAttempt(formId: string, formName: string): void {
  pushToDataLayer({
    event: 'form_submit_attempt',
    form_id: formId,
    form_name: formName,
    timestamp: new Date().toISOString(),
  })
}

/**
 * Dispatched when client-side or server-side validation rejects submission
 */
export function pushFormValidationError(params: {
  formId: string
  formName: string
  errors: Record<string, string>
  failedFields?: string[]
  errorSource?: 'client' | 'server'
}): void {
  const failedFields = params.failedFields || Object.keys(params.errors)
  pushToDataLayer({
    event: 'form_validation_error',
    form_id: params.formId,
    form_name: params.formName,
    error_source: params.errorSource || 'client',
    error_count: failedFields.length,
    failed_fields: failedFields,
    errors: params.errors,
    timestamp: new Date().toISOString(),
  })
}

/**
 * Dispatched when server action or network call throws an error
 */
export function pushFormSubmitError(params: {
  formId: string
  formName: string
  errorMessage: string
  errorSource?: 'server' | 'network'
}): void {
  pushToDataLayer({
    event: 'form_submit_error',
    form_id: params.formId,
    form_name: params.formName,
    error_source: params.errorSource || 'server',
    error_message: params.errorMessage,
    timestamp: new Date().toISOString(),
  })
}

/**
 * Dispatched strictly AFTER form has successfully submitted and recorded
 */
export function pushFormSubmissionSuccess(params: {
  formId: string
  formName: string
  payload?: Record<string, unknown>
}): void {
  const cleanPayload = params.payload ? sanitizeGtmPayload(params.payload) : {}
  pushToDataLayer({
    event: 'form_submission',
    form_id: params.formId,
    form_name: params.formName,
    ...cleanPayload,
    timestamp: new Date().toISOString(),
  })
}
