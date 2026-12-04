import postgres from 'postgres'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

const dbUrl =
  process.env.DATABASE_URL || 'postgresql://postgres:1234@127.0.0.1:5432/studio-incubator'

async function cleanAndSeed() {
  console.log('Connecting to database:', dbUrl)
  const sql = postgres(dbUrl)

  try {
    // 1. Check existing admin users
    console.log('\n--- Admin Users ---')
    const admins = await sql`SELECT id, email, name, role, status FROM custom_admin_users`
    console.log('Current admins:', admins)

    // Check if hello@studioincubator.com exists
    const [helloAdmin] = await sql`SELECT id, email, role FROM custom_admin_users WHERE email = 'hello@studioincubator.com'`

    const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@1234'
    const passwordHash = await bcrypt.hash(defaultPassword, 10)

    if (helloAdmin) {
      // Ensure it has superadmin role
      await sql`
        UPDATE custom_admin_users 
        SET role = 'superadmin', name = 'Super Admin', status = 'active'
        WHERE email = 'hello@studioincubator.com'
      `
      console.log('✓ Updated existing hello@studioincubator.com to role superadmin')
    } else {
      // Check if admin@studioincubator.com exists to update it, or insert fresh
      const [oldAdmin] = await sql`SELECT id FROM custom_admin_users WHERE email = 'admin@studioincubator.com'`
      if (oldAdmin) {
        await sql`
          UPDATE custom_admin_users
          SET email = 'hello@studioincubator.com', name = 'Super Admin', role = 'superadmin', password_hash = ${passwordHash}, status = 'active'
          WHERE id = ${oldAdmin.id}
        `
        console.log('✓ Converted admin@studioincubator.com -> hello@studioincubator.com (superadmin)')
      } else {
        await sql`
          INSERT INTO custom_admin_users (email, password_hash, name, role, status)
          VALUES ('hello@studioincubator.com', ${passwordHash}, 'Super Admin', 'superadmin', 'active')
        `
        console.log('✓ Created fresh superadmin hello@studioincubator.com')
      }
    }

    // Remove any redundant admin@studioincubator.com if hello@studioincubator.com is present
    await sql`DELETE FROM custom_admin_users WHERE email = 'admin@studioincubator.com' AND email != 'hello@studioincubator.com'`

    // Seed/Update Developer & Faculty Team
    console.log('\n--- Seeding Developer & Faculty Accounts ---')
    // Krishna Paralkar (Developer)
    await sql`
      INSERT INTO custom_admin_users (email, password_hash, name, role, job_title, bio, status)
      VALUES (
        'krishna.paralkar@qquench.ai',
        ${passwordHash},
        'Krishna Paralkar',
        'developer',
        'Developer',
        'Lead Developer & AI Systems Engineer at Qquench.',
        'active'
      )
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        role = EXCLUDED.role,
        job_title = EXCLUDED.job_title,
        bio = EXCLUDED.bio,
        status = EXCLUDED.status
    `
    console.log('✓ Seeded/Updated Developer: Krishna Paralkar (krishna.paralkar@qquench.ai)')

    // Juily Gite (jgite@qquench.ai)
    await sql`
      INSERT INTO custom_admin_users (email, password_hash, name, role, job_title, avatar, bio, status)
      VALUES (
        'jgite@qquench.ai',
        ${passwordHash},
        'Juily Gite',
        'faculty',
        'Founder, Studio Incubator',
        '/images/juily-gite.webp',
        'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
        'active'
      )
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        job_title = EXCLUDED.job_title,
        avatar = EXCLUDED.avatar,
        bio = EXCLUDED.bio,
        status = EXCLUDED.status
    `
    console.log('✓ Seeded/Updated Faculty: Juily Gite (jgite@qquench.ai)')

    // Jitendra Bhavsar (jbhavsar@qquench.ai)
    await sql`
      INSERT INTO custom_admin_users (email, password_hash, name, role, job_title, avatar, bio, status)
      VALUES (
        'jbhavsar@qquench.ai',
        ${passwordHash},
        'Jitendra Bhavsar (JB)',
        'faculty',
        'Co-faculty, AI build',
        '/images/jitendra-bhavsar.webp',
        'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
        'active'
      )
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        job_title = EXCLUDED.job_title,
        avatar = EXCLUDED.avatar,
        bio = EXCLUDED.bio,
        status = EXCLUDED.status
    `
    console.log('✓ Seeded/Updated Faculty: Jitendra Bhavsar (jbhavsar@qquench.ai)')

    // 2. Clean dummy student/candidate seed data
    console.log('\n--- Cleaning Student Seed Data ---')
    const dummyEmails = ['sameer.joshi@example.com', 'aarav.sharma@example.com']
    const deletedStudents = await sql`
      DELETE FROM custom_students
      WHERE email = ANY(${dummyEmails})
      RETURNING id, email, name
    `
    console.log(`✓ Removed ${deletedStudents.length} dummy student seed account(s):`, deletedStudents)

    const remainingStudents = await sql`SELECT count(*) FROM custom_students`
    console.log('Remaining real students count:', remainingStudents[0].count)

    // 3. Verify journey triggers (email templates)
    console.log('\n--- Journey Triggers / Email Templates ---')
    const triggerCount = await sql`SELECT count(*) FROM custom_journey_triggers`
    console.log('Total journey trigger templates:', triggerCount[0].count)

    // 4. Verify admin users
    const finalAdmins = await sql`SELECT id, email, name, role, status FROM custom_admin_users`
    console.log('\nFinal Admin Users:', finalAdmins)

    console.log('\n🎉 Successfully cleaned user seed data and configured super admin hello@studioincubator.com!')
  } catch (err) {
    console.error('Error cleaning and seeding users:', err)
  } finally {
    await sql.end()
  }
}

cleanAndSeed()
