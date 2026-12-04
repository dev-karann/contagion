import postgres from 'postgres'
import * as dotenv from 'dotenv'

dotenv.config()

const connectionString =
  process.env.DATABASE_URL ||
  `postgresql://${process.env.POSTGRES_USER || 'postgres'}:${process.env.POSTGRES_PASSWORD || 'postgres'}@${process.env.POSTGRES_HOST || '127.0.0.1'}:${process.env.POSTGRES_PORT || '5432'}/${process.env.POSTGRES_DB || 'studio_incubator'}`

async function addColumns() {
  console.log('Connecting to database to add any missing columns...')
  const sql = postgres(connectionString, { max: 1 })

  try {
    await sql`
      ALTER TABLE custom_students 
      ADD COLUMN IF NOT EXISTS avatar TEXT,
      ADD COLUMN IF NOT EXISTS cohort TEXT NOT NULL DEFAULT 'cohort-1',
      ADD COLUMN IF NOT EXISTS assigned_pod TEXT DEFAULT 'unassigned',
      ADD COLUMN IF NOT EXISTS applied_date TIMESTAMP DEFAULT NOW(),
      ADD COLUMN IF NOT EXISTS decision_date TIMESTAMP,
      ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
      ADD COLUMN IF NOT EXISTS faculty_notes TEXT,
      ADD COLUMN IF NOT EXISTS feedback_to_candidate TEXT,

      ADD COLUMN IF NOT EXISTS stage1_completed BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS speaking_task_status TEXT DEFAULT 'pending',
      ADD COLUMN IF NOT EXISTS speaking_task_url TEXT,
      ADD COLUMN IF NOT EXISTS speaking_task_score INTEGER,
      ADD COLUMN IF NOT EXISTS speaking_task_notes TEXT,
      ADD COLUMN IF NOT EXISTS thinking_task_status TEXT DEFAULT 'pending',
      ADD COLUMN IF NOT EXISTS thinking_task_url TEXT,
      ADD COLUMN IF NOT EXISTS thinking_task_score INTEGER,
      ADD COLUMN IF NOT EXISTS thinking_task_notes TEXT,
      ADD COLUMN IF NOT EXISTS direction_preference TEXT,
      ADD COLUMN IF NOT EXISTS conversation_status TEXT DEFAULT 'not_scheduled',
      ADD COLUMN IF NOT EXISTS conversation_date TIMESTAMP,
      ADD COLUMN IF NOT EXISTS interviewer TEXT DEFAULT 'Juily & JB',
      ADD COLUMN IF NOT EXISTS conversation_notes TEXT,

      ADD COLUMN IF NOT EXISTS checklist_hardware BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_tools BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_attendance BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_integrity BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_discovery_booked BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS checklist_submitted_at TIMESTAMP,

      ADD COLUMN IF NOT EXISTS final_fee INTEGER NOT NULL DEFAULT 148000,
      ADD COLUMN IF NOT EXISTS credit_events JSONB DEFAULT '{"selfCheckCompleted":false,"speakingTaskCompleted":false,"readinessBooked":false,"socialShareCompleted":false}',

      ADD COLUMN IF NOT EXISTS can_access_syllabus BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS can_submit_tasks BOOLEAN DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS can_view_pod_roster BOOLEAN DEFAULT FALSE,
      ADD COLUMN IF NOT EXISTS custom_notice TEXT;
    `
    console.log('Columns added or verified successfully!')
    await sql.end()
  } catch (err) {
    console.error('Migration error:', err)
    await sql.end()
    process.exit(1)
  }
}

addColumns()
