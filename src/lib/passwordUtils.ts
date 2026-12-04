import crypto from 'crypto'

/**
 * Generates a purely random, cryptographically secure temporary password
 * without any dictionary word prefixes.
 *
 * Guarantees a mix of uppercase letters, lowercase letters, digits, and symbols.
 * Example outputs: "m9#B7kQ!2x", "4v$K8p@Rw3", "z6&T9m#Np4" (10 chars).
 */
export function generateSecureTemporaryPassword(length = 10): string {
  const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const LOWER = 'abcdefghijkmnopqrstuvwxyz'
  const DIGITS = '23456789'
  const SYMBOLS = '!@#$%&*?'
  const ALL = UPPER + LOWER + DIGITS + SYMBOLS

  // Ensure at least one from each character class
  const chars: string[] = [
    UPPER[crypto.randomInt(0, UPPER.length)],
    LOWER[crypto.randomInt(0, LOWER.length)],
    DIGITS[crypto.randomInt(0, DIGITS.length)],
    SYMBOLS[crypto.randomInt(0, SYMBOLS.length)],
  ]

  // Fill the remaining length with purely random characters
  for (let i = chars.length; i < length; i++) {
    chars.push(ALL[crypto.randomInt(0, ALL.length)])
  }

  // Fisher-Yates cryptographically secure shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1)
    const temp = chars[i]
    chars[i] = chars[j]
    chars[j] = temp
  }

  return chars.join('')
}

/**
 * Validates whether a new password meets basic candidate security criteria
 */
export function validateNewPassword(password: string): { isValid: boolean; reason?: string } {
  if (!password || password.trim().length < 8) {
    return { isValid: false, reason: 'Password must be at least 8 characters long.' }
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return { isValid: false, reason: 'Password must contain both uppercase and lowercase letters.' }
  }
  if (!/[0-9]/.test(password) && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    return { isValid: false, reason: 'Password must contain at least one number or symbol.' }
  }
  return { isValid: true }
}
