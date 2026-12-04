import type { Sql } from 'postgres'
import bankQuestions from '../lib/data/assessment-bank.json'
import { ASSESSMENT_ANSWER_KEYS } from '../lib/data/assessmentKey'

export async function ensureQuizSchema(sql: Sql): Promise<void> {
  try {
    // 1. Assessment Questions Table
    await sql`
      CREATE TABLE IF NOT EXISTS custom_assessment_questions (
        id SERIAL PRIMARY KEY,
        key TEXT NOT NULL UNIQUE,
        section TEXT NOT NULL,
        track TEXT NOT NULL DEFAULT 'all',
        type TEXT NOT NULL,
        text TEXT NOT NULL,
        description TEXT,
        options JSONB,
        correct_answer JSONB,
        score_weight INTEGER NOT NULL DEFAULT 10,
        difficulty TEXT NOT NULL DEFAULT 'medium',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `
    await sql`
      ALTER TABLE custom_assessment_questions ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
    `

    // 2. Video Speaking Topics Table
    await sql`
      CREATE TABLE IF NOT EXISTS custom_video_topics (
        id SERIAL PRIMARY KEY,
        topic_key TEXT NOT NULL UNIQUE,
        prompt_text TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'General',
        track TEXT NOT NULL DEFAULT 'all',
        hints JSONB DEFAULT '[]'::jsonb,
        min_duration_seconds INTEGER NOT NULL DEFAULT 120,
        max_duration_seconds INTEGER NOT NULL DEFAULT 150,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `
    await sql`
      ALTER TABLE custom_video_topics ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;
    `

    // 3. Quiz Presets Table (Shuffling, Counts, Retakes)
    await sql`
      CREATE TABLE IF NOT EXISTS custom_quiz_presets (
        id SERIAL PRIMARY KEY,
        preset_name TEXT NOT NULL DEFAULT 'Default Adaptive Pipeline',
        shuffle_scenarios BOOLEAN NOT NULL DEFAULT true,
        scenarios_count INTEGER NOT NULL DEFAULT 8,
        spot_problem_count INTEGER NOT NULL DEFAULT 1,
        randomize_video_topic BOOLEAN NOT NULL DEFAULT true,
        allow_retakes BOOLEAN NOT NULL DEFAULT true,
        max_retakes INTEGER NOT NULL DEFAULT 3,
        session_limit_minutes INTEGER NOT NULL DEFAULT 10,
        self_check_outcomes JSONB,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
      );
    `
    await sql`
      ALTER TABLE custom_quiz_presets ADD COLUMN IF NOT EXISTS self_check_outcomes JSONB;
    `

    // 4. Seed Questions from JSON Bank if Table is Empty
    const [existingQCount] = await sql`SELECT count(*)::int as count FROM custom_assessment_questions;`
    if (!existingQCount || existingQCount.count === 0) {
      console.log('[QuizMigration] Seeding initial questions into custom_assessment_questions...')
      let order = 0
      for (const q of bankQuestions as any[]) {
        order++
        const keyRule = (ASSESSMENT_ANSWER_KEYS as Record<string, any>)[q.key]
        const scoreWeight = keyRule ? keyRule.score : 10
        const correctAnswer = keyRule ? JSON.stringify(keyRule.correct) : null
        const optionsJson = q.opts ? JSON.stringify(q.opts) : null

        await sql`
          INSERT INTO custom_assessment_questions (
            key, section, track, type, text, description, options, correct_answer, score_weight, difficulty, sort_order, is_active
          ) VALUES (
            ${q.key},
            ${q.sec || 'General'},
            ${q.tag || 'all'},
            ${q.typ || 'Single Select'},
            ${q.text || ''},
            ${null},
            ${optionsJson ? sql.json(q.opts) : null},
            ${correctAnswer ? sql.json(keyRule.correct) : null},
            ${scoreWeight},
            ${'medium'},
            ${order},
            ${true}
          )
          ON CONFLICT (key) DO NOTHING;
        `
      }
      console.log(`[QuizMigration] Successfully seeded ${bankQuestions.length} questions.`)
    }

    // 5. Seed Default Video Speaking Topics if Empty
    const [existingTCount] = await sql`SELECT count(*)::int as count FROM custom_video_topics;`
    if (!existingTCount || existingTCount.count === 0) {
      console.log('[QuizMigration] Seeding default video topics...')
      const defaultTopics = [
        {
          topicKey: 'v_experience_redesign',
          promptText:
            'Introduce yourself and what drew you to AI product design. Walk us through a digital tool or software you found either exceptionally well designed or deeply frustrating, and what 2 or 3 specific things you would redesign.',
          category: 'Product Design',
          track: 'all',
          hints: [
            'Introduce your background and what excites you about agentic AI',
            'Pick a concrete product (e.g. Figma, Linear, Notion, or your banking app)',
            'Highlight how you would leverage AI or thoughtful UX to fix its shortcomings',
          ],
          minDurationSeconds: 120,
          maxDurationSeconds: 150,
          sortOrder: 1,
        },
        {
          topicKey: 'v_automation_experiment',
          promptText:
            'Tell us about a time you tried building something with AI or automating a manual task. What was the goal, what tools did you explore, where did it get stuck or surprise you, and what was your key takeaway?',
          category: 'Agentic Automation',
          track: 'all',
          hints: [
            'Describe the manual friction or problem you wanted to automate',
            'Mention tools explored (e.g. ChatGPT, Claude, n8n, Zapier, Python scripts, v0)',
            'Share what unexpected edge case occurred and how you reasoned through it',
          ],
          minDurationSeconds: 120,
          maxDurationSeconds: 150,
          sortOrder: 2,
        },
        {
          topicKey: 'v_workflow_agent',
          promptText:
            'Describe a real-world workflow or problem in your current job or studies that feels ripe for an AI agent. How would users interact with it, what guardrails would you put in place, and what failure modes would you watch out for?',
          category: 'AI Workflow',
          track: 'all',
          hints: [
            'Pick a realistic high-friction workflow (e.g. customer triage, dossier parsing, asset generation)',
            'Explain human-in-the-loop vs full autonomous execution',
            'Discuss privacy, hallucinations, and fallback handling',
          ],
          minDurationSeconds: 120,
          maxDurationSeconds: 150,
          sortOrder: 3,
        },
        {
          topicKey: 'v_fellowship_aspiration',
          promptText:
            'Why Studio Incubator, and why right now? Where do you want your career to be 12 months after completing the fellowship, and how will working in Pune studio pods help you get there?',
          category: 'Career & Motivation',
          track: 'all',
          hints: [
            'Explain your motivation for learning in-person in Pune with industry mentors',
            'Define your 12-month ambition (e.g. AI product designer, lead automation engineer, venture founder)',
            'Share how peer accountability and real-world ship cycles fit your learning style',
          ],
          minDurationSeconds: 120,
          maxDurationSeconds: 150,
          sortOrder: 4,
        },
      ]

      for (const t of defaultTopics) {
        await sql`
          INSERT INTO custom_video_topics (
            topic_key, prompt_text, category, track, hints, min_duration_seconds, max_duration_seconds, sort_order, is_active
          ) VALUES (
            ${t.topicKey},
            ${t.promptText},
            ${t.category},
            ${t.track},
            ${sql.json(t.hints)},
            ${t.minDurationSeconds},
            ${t.maxDurationSeconds},
            ${t.sortOrder},
            ${true}
          )
          ON CONFLICT (topic_key) DO NOTHING;
        `
      }
      console.log('[QuizMigration] Successfully seeded default video topics.')
    }

    // 6. Seed Default Quiz Preset if Empty
    const [existingPCount] = await sql`SELECT count(*)::int as count FROM custom_quiz_presets;`
    if (!existingPCount || existingPCount.count === 0) {
      console.log('[QuizMigration] Seeding default quiz preset...')
      await sql`
        INSERT INTO custom_quiz_presets (
          preset_name, shuffle_scenarios, scenarios_count, spot_problem_count, randomize_video_topic, allow_retakes, max_retakes, session_limit_minutes
        ) VALUES (
          'Default Adaptive Pipeline',
          true,
          8,
          1,
          true,
          true,
          3,
          10
        );
      `
      console.log('[QuizMigration] Successfully seeded quiz preset.')
    }

    // 7. Seed Self-Check Quiz Questions if not already present
    const selfCheckQuestions = [
      {
        key: 'sc_role',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'What best describes you right now?',
        description: 'Learner profile and background diagnostic.',
        options: [
          'Final-year student or fresh graduate',
          'Working in UX, UI or design',
          'Working in tech (developer, QA, data)',
          'Working in product, business or analysis',
          'Between roles or returning after a break',
        ],
        scoreWeight: 0,
        sortOrder: 1,
      },
      {
        key: 'sc_ai_usage',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'How do you use AI tools today?',
        description: 'Current AI workflow and familiarity.',
        options: [
          'Hardly at all',
          'Sometimes, for quick tasks',
          'Daily, for real work',
          "I've built something with them (an automation, a bot, a prototype)",
        ],
        scoreWeight: 1,
        sortOrder: 2,
      },
      {
        key: 'sc_ai_critical',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'When an AI tool gives you an answer, what do you usually do?',
        description: 'Critical evaluation and verification habit.',
        options: [
          'Use it as it is',
          'Skim it and adjust',
          'Check it against a source',
          'Test it on tricky cases before trusting it',
        ],
        scoreWeight: 1,
        sortOrder: 3,
      },
      {
        key: 'sc_built_product',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'Have you designed or built a digital product end to end?',
        description: 'End-to-end product delivery experience.',
        options: [
          'Not yet',
          'As a college or personal project',
          'Yes, at work',
          "Yes, several, and I've led some",
        ],
        scoreWeight: 1,
        sortOrder: 4,
      },
      {
        key: 'sc_preference',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'Which sounds most like what you want?',
        description: 'Programme direction and learner intent.',
        options: [
          'A strong UI/UX foundation first',
          'To design how AI products behave',
          'To build AI agents and automations',
          'To lead AI work in a team or business',
        ],
        scoreWeight: 0,
        sortOrder: 5,
      },
      {
        key: 'sc_commitment',
        section: 'Self-Check Quiz',
        track: 'all',
        type: 'Single Select',
        text: 'Can you be at the studio in Shivajinagar on weekday mornings for 12 weeks?',
        description: 'Physical studio attendance commitment check.',
        options: [
          'Yes',
          'Probably, with some planning',
          'Not sure yet',
          'No',
        ],
        scoreWeight: 0,
        sortOrder: 6,
      },
    ]

    for (const sc of selfCheckQuestions) {
      await sql`
        INSERT INTO custom_assessment_questions (
          key, section, track, type, text, description, options, correct_answer, score_weight, difficulty, sort_order, is_active
        ) VALUES (
          ${sc.key},
          ${sc.section},
          ${sc.track},
          ${sc.type},
          ${sc.text},
          ${sc.description},
          ${sql.json(sc.options)},
          ${null},
          ${sc.scoreWeight},
          ${'easy'},
          ${sc.sortOrder},
          ${true}
        )
        ON CONFLICT (key) DO NOTHING;
      `
    }
  } catch (err) {
    console.warn('[QuizMigration] Failed to ensure quiz schema:', err)
  }
}
