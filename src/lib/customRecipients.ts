export interface CustomRecipient {
  email: string
  name?: string
  firstName?: string
  variables?: Record<string, string>
}

export interface DetectedCustomVariable {
  tag: string
  key: string
  label: string
  sampleValue: string
  isStandard?: boolean
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Extracts and sorts all detected variables across a list of recipients.
 * Custom attributes (e.g. role, company, discount) are placed first,
 * followed by standard attributes (first_name, name, email).
 */
export function extractDetectedCustomVariables(
  recipients: CustomRecipient[]
): DetectedCustomVariable[] {
  if (!recipients || recipients.length === 0) return []

  const keyMap = new Map<
    string,
    { tag: string; key: string; label: string; sampleValue: string; isStandard?: boolean }
  >()

  for (const r of recipients) {
    if (r.variables) {
      for (const [rawKey, val] of Object.entries(r.variables)) {
        const key = rawKey.trim().toLowerCase()
        if (!key || key === 'full_name') continue
        if (!keyMap.has(key) && val !== undefined && val !== null && String(val).trim() !== '') {
          const isStandard = ['email', 'name', 'first_name'].includes(key)
          const label = key
            .split('_')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' ')
          keyMap.set(key, {
            tag: `{{${key}}}`,
            key,
            label,
            sampleValue: String(val),
            isStandard,
          })
        }
      }
    }
  }

  return Array.from(keyMap.values()).sort((a, b) => {
    if (a.isStandard === b.isStandard) return a.key.localeCompare(b.key)
    return a.isStandard ? 1 : -1
  })
}

/**
 * Parses raw text containing emails and optional names, or direct JSON / CSV:
 * Supports:
 * - JSON text array of objects or strings: [{ name: "...", email: "...", role: "...", ... }]
 * - CSV formatted text with headers (e.g. "Name,Email,Role,Company")
 * - "Name <email@example.com>"
 * - "email@example.com"
 * - Comma, semicolon, or newline separated
 */
export function parseCustomRecipients(raw?: string | null): CustomRecipient[] {
  if (!raw) return []
  const trimmed = raw.trim()

  // Auto-detect JSON array or object
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const fromJson = parseJsonToRecipients(trimmed)
    if (fromJson.length > 0) {
      return fromJson
    }
  }

  // Auto-detect CSV with headers (contains comma and header indicators)
  const firstLine = trimmed.split(/\r?\n/)[0] || ''
  if (
    firstLine.includes(',') &&
    (firstLine.toLowerCase().includes('email') || firstLine.toLowerCase().includes('name'))
  ) {
    const fromCsv = parseCsvToRecipients(trimmed)
    if (fromCsv.length > 0) {
      return fromCsv
    }
  }

  const lines = raw.split(/[\n,;]+/)
  const recipients: CustomRecipient[] = []
  const seenEmails = new Set<string>()

  for (const line of lines) {
    const lineTrimmed = line.trim()
    if (!lineTrimmed) continue

    // Check for "Name <email@example.com>" format
    const angleMatch = lineTrimmed.match(/^([^<]+)<([^>]+)>$/)
    if (angleMatch) {
      const parsedName = angleMatch[1].trim()
      const parsedEmail = angleMatch[2].trim().toLowerCase()
      if (EMAIL_REGEX.test(parsedEmail) && !seenEmails.has(parsedEmail)) {
        seenEmails.add(parsedEmail)
        const firstName = parsedName.split(/\s+/)[0] || parsedName
        recipients.push({
          email: parsedEmail,
          name: parsedName,
          firstName,
          variables: {
            email: parsedEmail,
            name: parsedName,
            full_name: parsedName,
            first_name: firstName,
          },
        })
        continue
      }
    }

    // Bare email
    const cleanedEmail = lineTrimmed.toLowerCase()
    if (EMAIL_REGEX.test(cleanedEmail) && !seenEmails.has(cleanedEmail)) {
      seenEmails.add(cleanedEmail)
      const prefix = cleanedEmail.split('@')[0] || ''
      const parts = prefix.split(/[._-]+/).filter(Boolean)
      let derivedName = ''
      let derivedFirst = ''
      if (parts.length > 0) {
        derivedName = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ')
        derivedFirst = parts[0].charAt(0).toUpperCase() + parts[0].slice(1)
      }
      recipients.push({
        email: cleanedEmail,
        name: derivedName || undefined,
        firstName: derivedFirst || undefined,
        variables: {
          email: cleanedEmail,
          name: derivedName || 'Member',
          full_name: derivedName || 'Member',
          first_name: derivedFirst || 'Member',
        },
      })
    }
  }

  return recipients
}

/**
 * Parses JSON text containing recipients and ANY arbitrary custom variables:
 * Supports:
 * [
 *   {
 *     "name": "Juily Gite",
 *     "email": "juily@studioincubator.com",
 *     "role": "Faculty Lead",
 *     "company": "Google",
 *     "discount": "20%",
 *     "custom_link": "https://..."
 *   }
 * ]
 */
export function parseJsonToRecipients(jsonText: string): CustomRecipient[] {
  if (!jsonText || !jsonText.trim()) return []

  try {
    const parsed = JSON.parse(jsonText.trim())
    const list: unknown[] = Array.isArray(parsed)
      ? parsed
      : Array.isArray((parsed as Record<string, unknown>).recipients)
      ? ((parsed as Record<string, unknown>).recipients as unknown[])
      : Array.isArray((parsed as Record<string, unknown>).emails)
      ? ((parsed as Record<string, unknown>).emails as unknown[])
      : Array.isArray((parsed as Record<string, unknown>).users)
      ? ((parsed as Record<string, unknown>).users as unknown[])
      : [parsed]

    const recipients: CustomRecipient[] = []
    const seen = new Set<string>()

    for (const item of list) {
      if (!item) continue

      if (typeof item === 'string') {
        const fromText = parseCustomRecipients(item)
        for (const r of fromText) {
          if (!seen.has(r.email)) {
            seen.add(r.email)
            recipients.push(r)
          }
        }
        continue
      }

      if (typeof item === 'object') {
        const obj = item as Record<string, unknown>
        const rawEmail = String(obj.email || obj.Email || obj.emailAddress || obj.mail || '').trim()
        const rawName = String(obj.name || obj.Name || obj.fullName || obj.full_name || '').trim()

        if (!rawEmail) continue

        const emailMatch = rawEmail.match(/<([^>]+)>/)
        const email = (emailMatch ? emailMatch[1] : rawEmail).toLowerCase()

        if (EMAIL_REGEX.test(email) && !seen.has(email)) {
          seen.add(email)
          const name = rawName || (emailMatch ? rawEmail.replace(/<[^>]+>/, '').trim() : '')
          const firstName = String(obj.firstName || obj.first_name || (name ? name.split(/\s+/)[0] : '')).trim()

          // Collect ALL additional custom attributes as dynamic variables (e.g. role, company, credits, discount, city...)
          const customVars: Record<string, string> = {}
          for (const [k, v] of Object.entries(obj)) {
            if (v !== undefined && v !== null && typeof v !== 'object') {
              const normalized = k.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/(^_|_$)/g, '')
              if (normalized) {
                customVars[normalized] = String(v)
              }
            }
          }

          if (name) {
            customVars.name = name
            customVars.full_name = name
          }
          if (firstName) {
            customVars.first_name = firstName
          }
          customVars.email = email

          recipients.push({
            email,
            name: name || undefined,
            firstName: firstName || undefined,
            variables: customVars,
          })
        }
      }
    }

    return recipients
  } catch (err) {
    console.warn('[parseJsonToRecipients] Failed to parse JSON:', err)
    return []
  }
}

/**
 * Parses CSV text to extract Name, Email, and ANY arbitrary additional columns as variables.
 */
export function parseCsvToRecipients(csvText: string): CustomRecipient[] {
  if (!csvText) return []
  const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)
  if (lines.length === 0) return []

  const recipients: CustomRecipient[] = []
  const seen = new Set<string>()

  let nameColIdx = 0
  let emailColIdx = 1
  let startIndex = 0

  const firstLineCols = lines[0].split(',').map((c) => c.replace(/^["']|["']$/g, '').trim().toLowerCase())
  const hasHeader = firstLineCols.some((c) => c.includes('email') || c.includes('name'))

  if (hasHeader) {
    startIndex = 1
    const foundEmail = firstLineCols.findIndex((c) => c.includes('email'))
    const foundName = firstLineCols.findIndex((c) => c.includes('name'))
    if (foundEmail !== -1) emailColIdx = foundEmail
    if (foundName !== -1) nameColIdx = foundName
  }

  for (let i = startIndex; i < lines.length; i++) {
    const rawLine = lines[i]
    const cols = (rawLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || rawLine.split(','))
      .map((c) => c.replace(/^["']|["']$/g, '').trim())

    let email = ''
    let name = ''

    if (cols.length === 1) {
      const single = cols[0]
      const angle = single.match(/^([^<]+)<([^>]+)>$/)
      if (angle) {
        name = angle[1].trim()
        email = angle[2].trim().toLowerCase()
      } else if (EMAIL_REGEX.test(single.toLowerCase())) {
        email = single.toLowerCase()
      }
    } else {
      email = (cols[emailColIdx] || '').toLowerCase()
      name = cols[nameColIdx] || ''

      if (!EMAIL_REGEX.test(email)) {
        const altEmail = cols.find((c) => EMAIL_REGEX.test(c.toLowerCase()))
        if (altEmail) {
          email = altEmail.toLowerCase()
          name = cols.find((c) => c !== altEmail) || ''
        }
      }
    }

    if (EMAIL_REGEX.test(email) && !seen.has(email)) {
      seen.add(email)
      const firstName = name ? name.split(/\s+/)[0] : undefined

      // Collect all extra columns as dynamic variables
      const customVars: Record<string, string> = {}
      if (hasHeader) {
        for (let c = 0; c < firstLineCols.length; c++) {
          const headerKey = firstLineCols[c].replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)/g, '')
          const val = cols[c]
          if (headerKey && val !== undefined) {
            customVars[headerKey] = val
          }
        }
      }
      if (name) {
        customVars.name = name
        customVars.full_name = name
      }
      if (firstName) {
        customVars.first_name = firstName
      }
      customVars.email = email

      recipients.push({
        email,
        name: name || undefined,
        firstName: firstName || undefined,
        variables: customVars,
      })
    }
  }

  return recipients
}

/**
 * Formats a list of recipients into standard text (or JSON if custom variables exist)
 */
export function formatRecipientsToText(recipients: CustomRecipient[]): string {
  // If recipients contain custom variables beyond name/email, output formatted JSON
  const hasExtraVars = recipients.some((r) => {
    if (!r.variables) return false
    const keys = Object.keys(r.variables).filter(
      (k) => !['name', 'email', 'full_name', 'first_name'].includes(k)
    )
    return keys.length > 0
  })

  if (hasExtraVars) {
    const formatted = recipients.map((r) => {
      const { full_name, first_name, email, name, ...extraVars } = r.variables || {}
      return {
        name: r.name || 'Member',
        email: r.email,
        ...extraVars,
      }
    })
    return JSON.stringify(formatted, null, 2)
  }

  return recipients
    .map((r) => (r.name ? `${r.name} <${r.email}>` : r.email))
    .join('\n')
}

/**
 * Returns formatted content for a downloadable sample JSON template with custom variables!
 */
export function getSampleJsonTemplateContent(): string {
  return JSON.stringify(
    [
      {
        name: 'Juily Gite',
        email: 'juily@studioincubator.com',
        role: 'Faculty Lead',
        cohort_name: 'Cohort 1',
        city: 'Pune',
        credits: '5,000',
      },
      {
        name: 'Sameer Joshi',
        email: 'sameer.joshi@example.com',
        role: 'Design Lead',
        company: 'Thoughtworks',
        city: 'Mumbai',
        credits: '4,000',
      },
      {
        name: 'Priya Patil',
        email: 'priya.patil@example.com',
        role: 'Product Designer',
        city: 'Bengaluru',
        discount: '15%',
      },
      {
        email: 'advisor@partner.com',
        role: 'Advisory Board',
        company: 'Agency.io',
      },
    ],
    null,
    2
  )
}

/**
 * Returns formatted content for a downloadable sample CSV template
 */
export function getSampleCsvTemplateContent(): string {
  return [
    'Full Name,Email Address,Role,Company,City,Discount',
    'Juily Gite,juily@studioincubator.com,Faculty Lead,Studio Incubator,Pune,None',
    'Sameer Joshi,sameer.joshi@example.com,Design Lead,Thoughtworks,Mumbai,10%',
    'Priya Patil,priya.patil@example.com,Product Designer,Freelance,Bengaluru,15%',
    ',advisor@partner.com,Advisory Board,Agency.io,Remote,None',
  ].join('\r\n')
}
