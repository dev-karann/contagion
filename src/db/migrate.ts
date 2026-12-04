import { ensureDatabaseSchema } from './autoMigrate'

async function run() {
  console.log('Running database schema synchronization and seeds...')
  try {
    await ensureDatabaseSchema()
    console.log('Database tables, columns, and seed data initialized successfully!')
    process.exit(0)
  } catch (err) {
    console.error('Migration failed:', err)
    process.exit(1)
  }
}

run()
