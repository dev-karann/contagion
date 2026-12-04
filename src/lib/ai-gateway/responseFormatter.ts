import type { AiSuccessEnvelope, AiErrorEnvelope } from './types'

/**
 * Standardized Success Response for AI Agents
 */
export function formatAiSuccess<T = any>(
  code: string,
  message: string,
  data: T
): AiSuccessEnvelope<T> {
  return {
    success: true,
    code,
    message,
    data,
  }
}

/**
 * Standardized Actionable Failure Response (Self-Healing Protocol)
 * Empowers LLMs to understand why an operation was denied or failed,
 * with concrete steps to rectify without crashing.
 */
export function formatAiError(params: {
  code: string
  issue: string
  blockedScope?: string
  resolution: string
  details?: Record<string, any>
}): AiErrorEnvelope {
  return {
    success: false,
    code: params.code,
    issue: params.issue,
    ...(params.blockedScope ? { blockedScope: params.blockedScope } : {}),
    resolution: params.resolution,
    ...(params.details ? { details: params.details } : {}),
  }
}
