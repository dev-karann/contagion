import { NextResponse } from 'next/server'
import { ensureDatabaseSchema } from '@/db/autoMigrate'

export async function GET() {
  try {
    await ensureDatabaseSchema()
  } catch (err) {
    console.error('Healthcheck DB sync notice:', err)
  }

  return NextResponse.json(
    {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  )
}
