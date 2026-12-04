import { db } from '../src/db'
import { adminUsers, blogPosts } from '../src/db/schema'
import { eq, or, ilike } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

async function run() {
  console.log('--- Seeding Authors in adminUsers and syncing Blog Posts ---')

  const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'Staff@Password123'
  const passwordHash = await bcrypt.hash(defaultPassword, 10)

  // 1. Krishna Paralkar (Developer)
  let [krishna] = await db
    .select()
    .from(adminUsers)
    .where(ilike(adminUsers.email, 'krishna.paralkar@qquench.ai'))

  if (!krishna) {
    const [inserted] = await db
      .insert(adminUsers)
      .values({
        email: 'krishna.paralkar@qquench.ai',
        name: 'Krishna Paralkar',
        role: 'developer',
        jobTitle: 'Developer',
        status: 'active',
        bio: 'Lead Developer & AI Systems Engineer at Qquench.',
        passwordHash,
      })
      .returning()
    krishna = inserted
    console.log('Inserted Krishna Paralkar into adminUsers, ID:', krishna.id)
  } else {
    await db
      .update(adminUsers)
      .set({
        name: 'Krishna Paralkar',
        role: 'developer',
        jobTitle: 'Developer',
        status: 'active',
        bio: 'Lead Developer & AI Systems Engineer at Qquench.',
      })
      .where(eq(adminUsers.id, krishna.id))
    console.log('Updated Krishna Paralkar in adminUsers, ID:', krishna.id)
  }

  // 2. Juily Gite (jgite@qquench.ai)
  let [juily] = await db
    .select()
    .from(adminUsers)
    .where(
      or(
        ilike(adminUsers.email, 'jgite@qquench.ai'),
        ilike(adminUsers.email, 'juily@studioincubator.com')
      )
    )

  if (!juily) {
    const [inserted] = await db
      .insert(adminUsers)
      .values({
        email: 'jgite@qquench.ai',
        name: 'Juily Gite',
        role: 'faculty',
        jobTitle: 'Founder, Studio Incubator',
        avatar: '/images/juily-gite.webp',
        bio: 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
        status: 'active',
        passwordHash,
      })
      .returning()
    juily = inserted
    console.log('Inserted Juily Gite into adminUsers, ID:', juily.id)
  } else {
    await db
      .update(adminUsers)
      .set({
        email: 'jgite@qquench.ai',
        name: 'Juily Gite',
        jobTitle: 'Founder, Studio Incubator',
        avatar: '/images/juily-gite.webp',
        bio: 'Juily has spent 25+ years in design and enterprise learning, and once led creative teams of up to 1,500 designers. She runs the studio and teaches the AI Product Design and Agentic AI programme in person in Pune.',
      })
      .where(eq(adminUsers.id, juily.id))
    console.log('Updated Juily Gite in adminUsers, ID:', juily.id)
  }

  // 3. Jitendra Bhavsar (JB) (jbhavsar@qquench.ai)
  let [jb] = await db
    .select()
    .from(adminUsers)
    .where(
      or(
        ilike(adminUsers.email, 'jbhavsar@qquench.ai'),
        ilike(adminUsers.email, 'jb@studioincubator.com')
      )
    )

  if (!jb) {
    const [inserted] = await db
      .insert(adminUsers)
      .values({
        email: 'jbhavsar@qquench.ai',
        name: 'Jitendra Bhavsar (JB)',
        role: 'faculty',
        jobTitle: 'Co-faculty, AI build',
        avatar: '/images/jitendra-bhavsar.webp',
        bio: 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
        status: 'active',
        passwordHash,
      })
      .returning()
    jb = inserted
    console.log('Inserted Jitendra Bhavsar (JB) into adminUsers, ID:', jb.id)
  } else {
    await db
      .update(adminUsers)
      .set({
        email: 'jbhavsar@qquench.ai',
        name: 'Jitendra Bhavsar (JB)',
        jobTitle: 'Co-faculty, AI build',
        avatar: '/images/jitendra-bhavsar.webp',
        bio: 'JB leads technical delivery and AI automation at Qquench and teaches the build side of the programme.',
      })
      .where(eq(adminUsers.id, jb.id))
    console.log('Updated Jitendra Bhavsar (JB) in adminUsers, ID:', jb.id)
  }

  // 4. Update all 4 blog posts with exact author details and photos
  const postsMap = [
    {
      slug: 'what-is-agentic-ai',
      user: juily,
    },
    {
      slug: 'rag-explained-without-code',
      user: jb,
    },
    {
      slug: 'ai-product-design-vs-ux-design',
      user: juily,
    },
    {
      slug: 'how-to-evaluate-an-ai-feature',
      user: jb,
    },
  ]

  for (const item of postsMap) {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, item.slug))
    if (post) {
      const cleanBio = (item.user.bio || '').replace(/\s*\[photo\]\s*$/i, '').trim()
      await db
        .update(blogPosts)
        .set({
          authorUserId: item.user.id,
          authorName: item.user.name,
          authorRole: item.user.jobTitle || 'Faculty & Design Lead',
          authorAvatarText: item.user.name ? item.user.name[0].toUpperCase() : 'J',
          authorAvatarImage: item.user.avatar,
          authorBio: cleanBio,
          updatedAt: new Date(),
        })
        .where(eq(blogPosts.id, post.id))
      console.log(`Updated post "${item.slug}" -> Author: ${item.user.name}, Avatar: ${item.user.avatar}`)
    } else {
      console.warn(`Post with slug "${item.slug}" not found in DB!`)
    }
  }

  console.log('--- Author Sync Complete! ---')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
