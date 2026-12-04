import bankQuestions from '@/lib/data/assessment-bank.json'

export interface Question {
  id?: string
  key: string
  sec: string
  tag: string
  typ: string
  text: string
  opts?: string[]
  optional?: boolean
}

export const BANK: Question[] = bankQuestions as Question[]

export const byKey: Record<string, Question> = {}
BANK.forEach((q) => {
  byKey[q.key] = q
})

export function pool(sec: string, tag?: string): Question[] {
  return BANK.filter((q) => q.sec === sec && (tag == null || q.tag === tag))
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

export function take(arr: Question[], n: number, used: string[]): Question[] {
  const out: Question[] = []
  shuffle(arr).forEach((q) => {
    if (out.length < n && !used.includes(q.key)) {
      out.push(q)
      used.push(q.key)
    }
  })
  return out
}

export const OPEN_STEPS = [
  {
    title: 'About you',
    sub: 'So we can pick questions that fit your background.',
    keys: ['role', 'years', 'current', 'education', 'city', 'link'],
  },
  {
    title: 'Can you make it?',
    sub: "Honest answers help. A 'no' here means we'll talk, not that you're out.",
    keys: ['g_studio', 'g_home', 'g_laptop', 'g_tools'],
  },
  {
    title: 'You and AI',
    sub: 'There are no right answers on this page.',
    keys: ['ai_use', 'ai_tools', 'goal', 'excites', 'stuck'],
  },
]

export interface AdaptiveRoute {
  track: string
  level: string
  senior: boolean
}

/**
 * Compute adaptive candidate route from steps 1-3 responses
 */
export function calculateRoute(currentAnswers: Record<string, any>): AdaptiveRoute {
  const rOpt = currentAnswers['role']
  const roleQ = byKey['role']
  const rIdx = roleQ?.opts ? roleQ.opts.indexOf(rOpt) : -1

  const yOpt = currentAnswers['years']
  const yearsQ = byKey['years']
  const yIdx = yearsQ?.opts ? yearsQ.opts.indexOf(yOpt) : -1

  const trackMap = ['early', 'early', 'design', 'tech', 'product', 'product', 'early', 'early']
  let track = trackMap[rIdx] || 'early'
  const senior = yIdx >= 4 // 5+ years experience
  if (track === 'early' && senior) track = 'product'

  const aiUse = (currentAnswers['ai_use'] || []) as string[]
  const aiTools = (currentAnswers['ai_tools'] || []) as string[]

  const hasBuilderUse =
    aiUse.includes('Automations or bots') ||
    aiUse.includes("I've built something using an AI API")
  const hasBuilderTools =
    aiTools.includes('n8n, Make or Zapier') ||
    aiTools.includes('Cursor, v0 or Bolt')

  let level = 'core'
  if (hasBuilderUse || hasBuilderTools) {
    level = 'builder'
  } else if (aiUse.length >= 2 || aiTools.length >= 2) {
    level = 'user'
  }

  return { track, level, senior }
}

/**
 * Draw suitable assessment questions adaptively based on route
 */
export function pickQuestions(rt: AdaptiveRoute): string[] {
  const used: string[] = []
  const J = 'Judgement Scenario'
  let sc: Question[] = []

  if (rt.level === 'builder') {
    sc = take(pool(J, 'core'), 2, used).concat(
      take(pool(J, rt.track), 2, used),
      take(pool(J, 'user'), 1, used),
      take(pool(J, 'builder'), 3, used)
    )
  } else if (rt.level === 'user') {
    sc = take(pool(J, 'core'), 3, used).concat(
      take(pool(J, rt.track), 2, used),
      take(pool(J, 'user'), 3, used)
    )
  } else {
    sc = take(pool(J, 'core'), 5, used).concat(
      take(pool(J, rt.track), 2, used),
      take(pool(J, 'user'), 1, used)
    )
  }
  sc = shuffle(sc)

  const spot = pool('Spot the Problem', rt.level)[0] || pool('Spot the Problem', 'core')[0]
  const task = pool('AI Task', rt.track)[0] || pool('AI Task', 'early')[0]
  const shortQ =
    rt.level === 'builder'
      ? byKey['w_built']
      : take(pool('Short Answers', 'all'), 1, used)[0] || byKey['w_proud']
  const vids = pool('Video Interview', rt.track).concat(pool('Video Interview', 'all'))
  const vid = take(vids, 1, used)[0] || byKey['v_wrong']

  return sc
    .map((q) => q.key)
    .concat([spot.key, task.key, shortQ.key, vid.key])
}
