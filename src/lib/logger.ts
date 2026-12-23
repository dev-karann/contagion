export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

type EffectiveLogLevel = LogLevel | 'silent'

const LEVEL_PRIORITY: Record<EffectiveLogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  silent: 100,
}

const SENSITIVE_KEY_PATTERN =
  /pass(word)?|secret|token|auth(orization)?|cookie|api[-_]?key|access[-_]?key|private[-_]?key|session|jwt|cvv|card/i

const MAX_DEPTH = 4
const MAX_STRING_LEN = 1000

function getConfiguredLevel(): EffectiveLogLevel {
  const raw =
    typeof process !== 'undefined' && process.env && process.env.LOG_LEVEL
      ? String(process.env.LOG_LEVEL).trim().toLowerCase()
      : 'info'

  if (raw === 'debug' || raw === 'info' || raw === 'warn' || raw === 'error' || raw === 'silent') {
    return raw
  }
  return 'info'
}

function shouldLog(level: LogLevel): boolean {
  const configured = getConfiguredLevel()
  return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[configured]
}

function truncateString(value: string, maxLen = MAX_STRING_LEN): string {
  if (value.length <= maxLen) return value
  return `${value.slice(0, maxLen)}…[truncated ${value.length - maxLen} chars]`
}

function sanitizeValue(
  value: unknown,
  seen: WeakSet<object>,
  depth: number
): unknown {
  if (value === null || value === undefined) return value
  if (typeof value === 'boolean' || typeof value === 'number') {
    return Number.isFinite(value) || typeof value === 'boolean' ? value : String(value)
  }
  if (typeof value === 'bigint') return value.toString()
  if (typeof value === 'string') return truncateString(value)
  if (typeof value === 'symbol' || typeof value === 'function') {
    return `[${typeof value}]`
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? 'Invalid Date' : value.toISOString()
  }

  if (value instanceof Error) {
    return serializeError(value)
  }

  if (typeof value !== 'object') {
    return String(value)
  }

  if (seen.has(value)) {
    return '[Circular]'
  }
  if (depth >= MAX_DEPTH) {
    return Array.isArray(value) ? `[Array(${value.length})]` : '[Object]'
  }

  seen.add(value)

  try {
    if (Array.isArray(value)) {
      return value.slice(0, 50).map((item) => sanitizeValue(item, seen, depth + 1))
    }

    const out: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        out[key] = '[REDACTED]'
      } else {
        out[key] = sanitizeValue(val, seen, depth + 1)
      }
    }
    return out
  } finally {
    seen.delete(value)
  }
}

/**
 * Normalizes any thrown error (including AWS SDK S3 errors) into a safe, serializable object.
 */
export function serializeError(err: unknown): Record<string, unknown> {
  if (err instanceof Error) {
    const record = err as Error & {
      code?: unknown
      statusCode?: unknown
      $metadata?: { httpStatusCode?: unknown; requestId?: unknown }
    }

    const serialized: Record<string, unknown> = {
      name: record.name || 'Error',
      message: truncateString(record.message || ''),
    }

    if (record.code !== undefined) {
      serialized.code = String(record.code)
    }

    const httpStatus =
      record.statusCode ?? record.$metadata?.httpStatusCode
    if (httpStatus !== undefined) {
      serialized.statusCode = Number(httpStatus)
    }

    if (record.$metadata?.requestId !== undefined) {
      serialized.requestId = String(record.$metadata.requestId)
    }

    if (record.stack) {
      serialized.stack = truncateString(
        record.stack.split('\n').slice(0, 8).join('\n'),
        1000
      )
    }

    return serialized
  }

  if (typeof err === 'object' && err !== null) {
    return sanitizeValue(err, new WeakSet<object>(), 0) as Record<string, unknown>
  }

  return { message: truncateString(String(err)) }
}

function emit(
  level: LogLevel,
  scope: string,
  msg: string,
  meta?: Record<string, unknown>
): void {
  try {
    if (!shouldLog(level)) return

    const seen = new WeakSet<object>()
    const sanitizedMeta =
      meta && typeof meta === 'object'
        ? (sanitizeValue(meta, seen, 0) as Record<string, unknown>)
        : undefined

    const payload: Record<string, unknown> = {
      ts: new Date().toISOString(),
      level,
      scope,
      msg: truncateString(msg),
    }

    if (sanitizedMeta) {
      for (const [key, val] of Object.entries(sanitizedMeta)) {
        if (key === 'ts' || key === 'level' || key === 'scope' || key === 'msg') {
          payload[`meta_${key}`] = val
        } else {
          payload[key] = val
        }
      }
    }

    const line = JSON.stringify(payload)

    if (level === 'warn' || level === 'error') {
      if (
        typeof process !== 'undefined' &&
        process.stderr &&
        typeof process.stderr.write === 'function'
      ) {
        process.stderr.write(`${line}\n`)
      } else if (level === 'error') {
        console.error(line)
      } else {
        console.warn(line)
      }
      return
    }

    if (
      typeof process !== 'undefined' &&
      process.stdout &&
      typeof process.stdout.write === 'function'
    ) {
      process.stdout.write(`${line}\n`)
    } else {
      console.log(line)
    }
  } catch {
    // Logging must never throw or disrupt application execution
  }
}

/**
 * Structured single-line JSON logger for Dokploy / Docker stdout & stderr.
 */
export const logger = {
  debug(scope: string, msg: string, meta?: Record<string, unknown>) {
    emit('debug', scope, msg, meta)
  },
  info(scope: string, msg: string, meta?: Record<string, unknown>) {
    emit('info', scope, msg, meta)
  },
  warn(scope: string, msg: string, meta?: Record<string, unknown>) {
    emit('warn', scope, msg, meta)
  },
  error(scope: string, msg: string, meta?: Record<string, unknown>) {
    emit('error', scope, msg, meta)
  },
}
