/**
 * Server-side Assessment Answer Key & Evaluation Engine
 * Single source of truth for scoring applicant assessments.
 * NEVER import this file into client components or browser bundles.
 */

import bankQuestions from './assessment-bank.json'

export interface QuestionDefinition {
  id: string
  key: string
  sec: string
  tag: string
  typ: string
  text: string
  opts?: string[]
  optional?: boolean
}

export interface AnswerKeyEntry {
  key: string
  sec: string
  typ: 'Single Select' | 'Multiple Select' | 'Short Answer' | 'Video'
  correct: number | number[] | null // 1-based indices
  score: number
}

export const ASSESSMENT_ANSWER_KEYS: Record<string, AnswerKeyEntry> = {
  // Judgement Scenarios (10 pts each)
  j_source: { key: 'j_source', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_privacy: { key: 'j_privacy', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_society: { key: 'j_society', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_problem: { key: 'j_problem', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_monday: { key: 'j_monday', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_vary: { key: 'j_vary', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_trust: { key: 'j_trust', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_tenpct: { key: 'j_tenpct', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_tricky: { key: 'j_tricky', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_train: { key: 'j_train', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_summary: { key: 'j_summary', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_bank: { key: 'j_bank', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_rag: { key: 'j_rag', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_loop: { key: 'j_loop', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_n8n: { key: 'j_n8n', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_cost: { key: 'j_cost', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_inject: { key: 'j_inject', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_d_wrong: { key: 'j_d_wrong', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_d_discover: { key: 'j_d_discover', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_d_error: { key: 'j_d_error', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_t_json: { key: 'j_t_json', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_t_eval: { key: 'j_t_eval', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_t_qa: { key: 'j_t_qa', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_p_value: { key: 'j_p_value', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_p_loan: { key: 'j_p_loan', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },
  j_p_tickets: { key: 'j_p_tickets', sec: 'Judgement Scenario', typ: 'Single Select', correct: 4, score: 10 },
  j_e_explain: { key: 'j_e_explain', sec: 'Judgement Scenario', typ: 'Single Select', correct: 2, score: 10 },
  j_e_learn: { key: 'j_e_learn', sec: 'Judgement Scenario', typ: 'Single Select', correct: 3, score: 10 },
  j_e_feedback: { key: 'j_e_feedback', sec: 'Judgement Scenario', typ: 'Single Select', correct: 1, score: 10 },

  // Spot the Problem (20 pts each, multi-select)
  s_hotel: { key: 's_hotel', sec: 'Spot the Problem', typ: 'Multiple Select', correct: [1, 2, 3, 5], score: 20 },
  s_summary: { key: 's_summary', sec: 'Spot the Problem', typ: 'Multiple Select', correct: [1, 2, 3, 5], score: 20 },
  s_agent: { key: 's_agent', sec: 'Spot the Problem', typ: 'Multiple Select', correct: [1, 2, 3, 4], score: 20 },
}

const questionsByKey: Record<string, QuestionDefinition> = {}
for (const q of bankQuestions as QuestionDefinition[]) {
  questionsByKey[q.key] = q
}

export interface ScoreResult {
  autoScoreScenarios: number
  autoScoreSpotProblem: number
  totalAutoScore: number
  breakdown: Record<string, {
    correct: boolean
    scoreAwarded: number
    maxScore: number
    studentAnswer: unknown
    correctAnswer: unknown
  }>
}

/**
 * Score student answers against the server-side answer key.
 */
export function evaluateAssessmentAnswers(
  answers: Array<{ key: string; section?: string; answer: string | string[] | null }>
): ScoreResult {
  let autoScoreScenarios = 0
  let autoScoreSpotProblem = 0
  const breakdown: ScoreResult['breakdown'] = {}

  for (const item of answers) {
    const key = item.key
    const rule = ASSESSMENT_ANSWER_KEYS[key]
    const qDef = questionsByKey[key]

    if (!rule || !qDef || !qDef.opts) {
      continue
    }

    if (rule.typ === 'Single Select' && typeof rule.correct === 'number') {
      const correctOptionText = qDef.opts[rule.correct - 1]
      const isCorrect = item.answer === correctOptionText

      const awarded = isCorrect ? rule.score : 0
      autoScoreScenarios += awarded

      breakdown[key] = {
        correct: isCorrect,
        scoreAwarded: awarded,
        maxScore: rule.score,
        studentAnswer: item.answer,
        correctAnswer: correctOptionText,
      }
    } else if (rule.typ === 'Multiple Select' && Array.isArray(rule.correct)) {
      const correctOptions = rule.correct.map((idx) => qDef.opts![idx - 1]).filter(Boolean)
      const submitted = Array.isArray(item.answer) ? item.answer : []

      // Exact set match for multi-select
      const submittedSet = new Set(submitted)
      const correctSet = new Set(correctOptions)

      const isExactMatch =
        submittedSet.size === correctSet.size &&
        [...submittedSet].every((val) => correctSet.has(val))

      const awarded = isExactMatch ? rule.score : 0
      autoScoreSpotProblem += awarded

      breakdown[key] = {
        correct: isExactMatch,
        scoreAwarded: awarded,
        maxScore: rule.score,
        studentAnswer: submitted,
        correctAnswer: correctOptions,
      }
    }
  }

  return {
    autoScoreScenarios,
    autoScoreSpotProblem,
    totalAutoScore: autoScoreScenarios + autoScoreSpotProblem,
    breakdown,
  }
}
