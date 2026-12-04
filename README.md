# Studio Incubator

Official platform for **Studio Incubator** — Pune Shivajinagar Campus.
Built with Next.js 16 (App Router + React 19), Tailwind CSS, Drizzle ORM, PostgreSQL, and Cloudflare R2 object storage.

## Features
- **Public & Student Portal**: Curriculum, Saturday readiness sessions, admissions application, 8-gate progression, and fees calculator.
- **Admin Management Console (`/admin`)**:
  - Admissions pipeline & 8 selection gates evaluation
  - Candidate password provisioning & account access control
  - Cohorts & pricing configuration
  - Cloudflare R2 media library
  - Inbound lead management & transactional email templates
  - Admin team & campus operations settings

## Quick Start - Local Setup

1. Copy environment variables:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run migrations / seed database:
   ```bash
   npx tsx src/db/migrate.ts
   ```
4. Start development server (Port 3021):
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3021](http://localhost:3021) in your browser.
