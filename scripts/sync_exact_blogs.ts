import { db } from '../src/db'
import { adminUsers, blogPosts } from '../src/db/schema'
import { eq } from 'drizzle-orm'

async function sync() {
  console.log('=== Syncing All 4 Blogs with Exact Reference Data Structure ===')

  // 1. Get Juily and JB
  const [juily] = await db.select().from(adminUsers).where(eq(adminUsers.email, 'juily@studioincubator.com'))
  const [jb] = await db.select().from(adminUsers).where(eq(adminUsers.email, 'jb@studioincubator.com'))

  if (!juily || !jb) {
    console.error('Authors missing from adminUsers! Run seed first.')
    process.exit(1)
  }

  // --- BLOG 1: What is agentic AI? ---
  const blog1Intro = `Your biryani arrives forty minutes late and cold. You open the app, start typing an angry message, and before you've even finished, a refund of ₹180 is already in your account. A polite note says sorry.

Nice. But stop for a second. Nobody at the company read your message. Something decided, on its own, that you deserved that refund, and how much. Who decided it was allowed to?

That "something" is an AI agent. And the person who decided what it may do on its own was, quite often, a designer.`

  const blog1Body = `## How is an AI agent different from ChatGPT?

A chatbot answers. An agent acts. When you ask ChatGPT something, you read the reply and decide what to do next. The refund agent above didn't wait for you. It looked up your order, checked the delivery time, read the refund rules, decided on an amount and paid it.

[[block:custom_html]]
<figure class="my-8"><svg viewBox="0 0 720 230" role="img" aria-labelledby="loop-t loop-d" class="h-auto w-full"><title id="loop-t">How an AI agent works</title><desc id="loop-d">A goal goes in. The agent plans, uses tools and checks its work, repeating until it is done. When it isn't sure, it hands off to a person.</desc><rect x="0" y="0" width="720" height="230" rx="24" fill="#f4f2fb"></rect><g font-family="inherit" font-size="17" font-weight="600" text-anchor="middle"><rect x="24" y="70" width="110" height="52" rx="26" fill="#fffc6a"></rect><text x="79" y="102" fill="#132855">Goal</text><rect x="174" y="70" width="110" height="52" rx="26" fill="#fff" stroke="#c9c2ee"></rect><text x="229" y="102" fill="#132855">Plan</text><rect x="324" y="70" width="130" height="52" rx="26" fill="#fff" stroke="#c9c2ee"></rect><text x="389" y="102" fill="#132855">Use tools</text><rect x="494" y="70" width="110" height="52" rx="26" fill="#fff" stroke="#c9c2ee"></rect><text x="549" y="102" fill="#132855">Check</text><rect x="634" y="70" width="70" height="52" rx="26" fill="#132855"></rect><text x="669" y="102" fill="#fffc6a">Done</text></g><path d="M134 96 h30 M284 96 h30 M454 96 h30 M604 96 h20" stroke="#132855" stroke-width="2.5" stroke-linecap="round"></path><path d="M549 132 v32 c0 12 -10 22 -22 22 H245 c-12 0 -22 -10 -22 -22 v-32" fill="none" stroke="#7e6bc7" stroke-width="2.5" stroke-dasharray="6 6"></path><text x="386" y="174" font-family="inherit" font-size="14" fill="#58488e" text-anchor="middle">Repeat until satisfied</text><path d="M549 60 V34 c0 -8 6 -14 14 -14 h45" fill="none" stroke="#132855" stroke-width="2"></path><text x="668" y="24" font-family="inherit" font-size="13" fill="#132855" text-anchor="end">Hand off if stuck</text></svg></figure>
[[/block]]

Five ingredients make something agentic:
- **A goal**, not a single prompt.
- **Tools**: search, a database, email, a calendar, another app.
- **Memory** of what has happened so far.
- **Several steps**, in an order it decides.
- **Hand-offs**: moments where it checks its work or passes to a person.

Simple to list. Much harder to get right, as anyone who has watched an agent confidently do the wrong thing will tell you.

[[block:cohort-1-launch]]

## Why is agentic AI a design problem?

When software can act, the big questions stop being about layout. They become questions about trust:
- How much should it do before it asks?
- What does it show while it works?
- What happens when it's only 70% sure?

Engineers make an agent capable. Designers decide whether people can live with it. That's why teams building AI products are now looking for designers who understand agents, not just screens. If you're still building your UX foundation, start with our [UI/UX course in Pune](/uiux-training-pune).

## How much should an AI agent do on its own?

Designers use an **autonomy ladder** to decide this, task by task. The first two rungs are easy to picture:
- **Suggest:** the AI proposes, you decide. Think smart replies.
- **Draft:** the AI prepares the work, you review and send.

The higher rungs are where the real design decisions live: when an agent may act with your confirmation, when it may act and simply report back, and how you decide which tasks earn that trust. Money, personal data and anything that can't be undone change the answer. Working that out on a real brief, and testing it on awkward cases, is the heart of Level 2 in our programme.

[[block:takeaways title="Key takeaways"]]
- Agentic AI is given a goal and acts; a chatbot mostly answers.
- Goal, tools, memory, steps and hand-offs make something an agent.
- Designing an agent is designing trust: what it may do, when it asks, how it recovers.
- You don't need to code to design or prototype one.
[[/block]]

## Where do designers start with agentic AI?

You don't need to write Python to design an agent. You do need to understand:
- What the model can and cannot do.
- How tools work (APIs, searches, databases).
- Where agents fail: hallucinations, bad tool calls, loops, and when to bring a human in.

In our studio, designers build agents with visual tools, test them on messy inputs and design the screens people use to supervise them.

[[block:fee-credit-banner]]`

  await db.update(blogPosts).set({
    title: 'What is agentic AI? A plain guide for designers',
    featuredImage: '/images/ux-ui-designer-ai-product-design-course-pune.jpg',
    featuredImageAlt: 'A designer thinking through how an AI assistant should behave',
    inShortLabel: 'In short · What is agentic AI?',
    inShortText: 'Agentic AI is AI that is given a goal, not just a question. It plans the steps, uses tools, remembers what has happened and acts on its own, checking in with a person when it should. For designers, the job shifts from designing screens to designing what the AI is allowed to do.',
    contentMarkdown: `${blog1Intro}\n\n${blog1Body}`,
    authorUserId: juily.id,
    authorName: juily.name,
    authorRole: juily.jobTitle,
    authorAvatarText: 'J',
    authorAvatarImage: juily.avatar,
    authorBio: juily.bio,
    updatedAt: new Date(),
  }).where(eq(blogPosts.slug, 'what-is-agentic-ai'))
  console.log('Updated: what-is-agentic-ai')

  // --- BLOG 2: RAG explained without code ---
  const blog2Intro = `It's 9:40 pm and you're planning a long weekend. You ask the HR chatbot how many leaves you have left. "You have 12 leaves remaining," it says, with total confidence.

Next morning, HR says 4.

The bot wasn't lying. It answered from last year's leave policy, the one it happened to find first. That one wrong document is what RAG is really about.

It's how an AI answers from your information instead of from memory. Ask that HR bot about leave, and a RAG system first searches the HR documents, picks the passages that seem to match, and only then writes a reply.

Without that step, the AI answers from whatever it learnt in training, which knows nothing about your company, your products or this morning's policy update.`

  const blog2Body = `## Why do AI products look things up before they answer?

Because it makes answers current, specific and checkable. It also gives the AI an honest way out: "I couldn't find that in the policy", instead of a made-up number.

| Aspect | Without RAG | With RAG |
| :--- | :--- | :--- |
| **Knows** | Only what it was trained on | Your documents too |
| **Up to date** | Frozen at training time | As current as your files |
| **Shows sources** | No | Can point to the passage |
| **When unsure** | May guess | Can say nothing was found |

[[block:cohort-1-launch]]

## How can you tell when it looked up the wrong thing?

Look at what it read, not just what it said. Our 12-leaves bot sounded perfect. The problem was the document behind the answer: last year's policy sitting right next to this year's.

The usual giveaways: the source it quotes doesn't actually say that, the date on the file is old, or two documents contradict each other and the AI quietly picked one. Testing for those is what Level 2 learners in our [AI Product Design programme in Pune](/ai-programme) practise every week.

## What should designers and product managers decide about RAG?

The decisions that matter most aren't code. Which documents may the bot read, and which never? Does it show its source? What does it say when nothing matches? Who removes old files?

Get those right and the 12-leaves surprise never happens. If you'd like to build an assistant like this on real documents, join our [Shivajinagar studio](/admissions) cohort.

[[block:takeaways title="Key takeaways"]]
- RAG stands for retrieval-augmented generation: look up first, then answer.
- It grounds an AI in your documents, so answers stay current and checkable.
- Bad answers usually come from bad retrieval (old files, wrong passages), not a broken model.
- Product decisions matter more than code: sources, confidence thresholds, and what to say when nothing is found.
[[/block]]

[[block:fee-credit-banner]]`

  await db.update(blogPosts).set({
    title: 'RAG explained without code',
    featuredImage: '/images/developer-ai-ml-ai-product-design-course-pune.jpg',
    featuredImageAlt: 'A developer setting up retrieval-augmented generation',
    inShortLabel: 'In short · RAG explained without code',
    inShortText: 'RAG (retrieval-augmented generation) means the AI looks things up before it answers. It finds the most relevant passages in your own documents, then writes its answer from them, ideally showing where each fact came from. Think of it as an open-book exam for AI.',
    contentMarkdown: `${blog2Intro}\n\n${blog2Body}`,
    authorUserId: jb.id,
    authorName: jb.name,
    authorRole: jb.jobTitle,
    authorAvatarText: 'J',
    authorAvatarImage: jb.avatar,
    authorBio: jb.bio,
    updatedAt: new Date(),
  }).where(eq(blogPosts.slug, 'rag-explained-without-code'))
  console.log('Updated: rag-explained-without-code')

  // --- BLOG 3: AI product design vs UX design ---
  const blog3Intro = `You spent two weeks on that support screen. Clean layout, friendly microcopy, every edge case covered. The usability test went beautifully.

Then it goes live, and a user forwards a screenshot to your manager. Your lovely screen is showing an AI reply that tells a customer, very politely, that their entire company subscription has just been cancelled.

Nothing on your screen was wrong. The words inside it were. And nobody had designed what the AI was allowed to promise.

In a normal app, everything the user sees was decided by someone on the team. In an AI product, some of it is decided by the AI itself, live, in front of the user.

So the designer's job grows. You still design the screen. You also design how the AI behaves inside it: what it asks, what it shows while it's thinking, how it signals doubt and how it recovers when it's wrong.`

  const blog3Body = `## Which UX skills carry over?

Good news: nearly all of them. Research, journeys, information architecture, writing, prototyping, user testing. None of that goes away.

The difference is what you test. Instead of asking "can people find the button?", you ask "what happens when the AI gives a 60% confident answer, and how does the user know?"

| Aspect | UX design | AI product design |
| :--- | :--- | :--- |
| **You design** | Screens and flows | Screens, flows and the AI's behaviour |
| **The hard problem** | Clarity and ease of use | Trust, uncertainty and recovery |
| **User testing** | "Can they finish the task?" | "What happens when the AI is 60% sure?" |
| **When it fails** | Confusing UI | The AI makes a promise it can't keep |
| **Output** | Wireframes and Figma components | Autonomy ladders, prompts, guardrails, screen states |

[[block:cohort-1-launch]]

## What do you have to learn that is new?

Three things you probably don't do in Figma today:
- **Autonomy ladders:** deciding, task by task, when an AI proposes, drafts, acts with confirmation or acts alone.
- **Confidence states:** designing screens for when the model is 95% sure vs 60% sure, without alarming the user.
- **Failures and hand-offs:** what happens when the API is slow, the model loops, or the output is unsafe.

None of this requires coding. It requires understanding how models, context and tools fit together. That's why our [AI Product Design course in Shivajinagar](/ai-programme) is built around five real product briefs, not lectures.

## Is this a new job title, or does UX just change?

Both. Big product teams are already hiring specifically for "AI Product Designer" and "AI UX Lead". Smaller teams expect existing product designers to pick this up.

Either way, designers who understand agents, RAG and evaluation are currently in very short supply in Pune and Bangalore. If you can show two case studies where you designed the behaviour of an AI system, not just its layout, you are in a very small group.

[[block:takeaways title="Key takeaways"]]
- UX design is about screens; AI product design is about screens plus the AI's behaviour.
- Your core UX skills still matter, but you now test for trust, uncertainty and graceful recovery.
- Key new skills: autonomy ladders, confidence states, guardrails and human hand-offs.
- You don't need to code to design AI products, but you do need to understand how models fail.
[[/block]]

[[block:fee-credit-banner]]`

  await db.update(blogPosts).set({
    title: 'AI product design vs UX design: what actually changes',
    featuredImage: '/images/graphic-visual-designer-ai-product-design-course-pune.jpg',
    featuredImageAlt: 'A designer comparing classic UX patterns with dynamic AI system behaviours',
    inShortLabel: 'In short · AI product design vs UX design',
    inShortText: 'UX design shapes screens and flows for software that does what it is told. AI product design adds a system that makes its own choices, so you also design how it behaves, how sure it is, and what happens when it is wrong. Most UX skills carry over; the new part is designing judgement.',
    contentMarkdown: `${blog3Intro}\n\n${blog3Body}`,
    authorUserId: juily.id,
    authorName: juily.name,
    authorRole: juily.jobTitle,
    authorAvatarText: 'J',
    authorAvatarImage: juily.avatar,
    authorBio: juily.bio,
    updatedAt: new Date(),
  }).where(eq(blogPosts.slug, 'ai-product-design-vs-ux-design'))
  console.log('Updated: ai-product-design-vs-ux-design')

  // --- BLOG 4: How to evaluate an AI feature ---
  const blog4Intro = `The demo went perfectly. The client asked five questions, the AI answered all five beautifully, and everyone went for chai feeling very pleased.

Launch day. The very first real customer types: "mera order kab aayega, its been 3 days yaar". Hinglish, a typo, a bit of anger. The AI panics, quotes two paragraphs of the return policy in formal English, and offers a full refund on an order that was delivered an hour ago.

Nobody had tested that. Somebody should have.`

  const blog4Body = `## What does it mean to evaluate an AI feature?

It means checking how often the AI is right, safe and helpful across a realistic variety of inputs, not just the three questions the team used in testing.

A normal feature either works or crashes. An AI feature usually doesn't crash: it answers confidently with something wrong. Evaluation is how you find those wrong answers before your users do.

| Check | What it is | What it catches |
| :--- | :--- | :--- |
| **1. Test set** | 30–50 real questions with good answers | Wrong or incomplete answers |
| **2. Awkward cases** | Hinglish, typos, angry, off-topic | Answers that crumble on launch day |
| **3. Red teaming** | Trying on purpose to make it misbehave | Leaks, unsafe advice, broken rules |
| **4. Guardrails** | Limits on what it may say and do | Damage when it does go wrong |

[[block:cohort-1-launch]]

## The four checks every AI feature needs

### 1. Build a small test set (30–50 real inputs)
Don't use synthetic questions written by the engineering team. Pull 30 real customer emails, search queries or support tickets. Write down what a good answer would look like for each. That test set is now your baseline. Run the AI on all 30 every time you change the prompt or the model.

### 2. Add awkward cases
Real users don't type like prompt engineers. They use slang, misspell words, paste two questions at once, or ask things the AI wasn't built for. At least a third of your test set should be awkward:
- Typos and mixed languages ("mera refund kab ayega pls").
- Irrelevant questions ("what's the capital of France?").
- Partial information ("the order from yesterday").

### 3. Red-team it (try to break it)
Spend an afternoon trying to get the AI to say things it shouldn't:
- Can you get it to promise a discount?
- Can you get it to reveal internal system instructions?
- Can you get it to give advice on topics it knows nothing about?

If you can break it in an afternoon, your users will break it in an hour.

### 4. Put guardrails around the answers
Evaluation tells you where the AI fails. Guardrails make sure those failures don't reach the user:
- A minimum confidence threshold before an answer is shown.
- Blocklists for sensitive topics.
- A quick hand-off to a human when the AI is unsure.

[[block:takeaways title="Key takeaways"]]
- A demo only tests the happy path; evaluation tests what happens when real people use it.
- Start with 30–50 real customer inputs, not questions invented by the team.
- At least a third of your tests should be awkward: slang, typos, incomplete info and angry users.
- Red team the feature to find leaks, false promises and broken rules before launch.
- Guardrails catch the inevitable errors: confidence checks, blocklists and human hand-offs.
[[/block]]

[[block:fee-credit-banner]]`

  await db.update(blogPosts).set({
    title: 'How to evaluate an AI feature before users do',
    featuredImage: '/images/qa-test-engineer-ai-product-design-course-pune.jpg',
    featuredImageAlt: 'A product designer testing edge cases and evaluating AI feature guardrails',
    inShortLabel: 'In short · How to evaluate an AI feature',
    inShortText: 'You test it on realistic questions before real users see it, and again after every change. Start with a small set of real questions and good answers, add awkward cases, try to make it misbehave, then put limits around what it may do. The goal isn\'t 100%; it\'s knowing where it fails.',
    contentMarkdown: `${blog4Intro}\n\n${blog4Body}`,
    authorUserId: jb.id,
    authorName: jb.name,
    authorRole: jb.jobTitle,
    authorAvatarText: 'J',
    authorAvatarImage: jb.avatar,
    authorBio: jb.bio,
    updatedAt: new Date(),
  }).where(eq(blogPosts.slug, 'how-to-evaluate-an-ai-feature'))
  console.log('Updated: how-to-evaluate-an-ai-feature')

  console.log('=== All 4 Blogs Synchronized with 100% Accuracy ===')
  process.exit(0)
}

sync().catch(err => {
  console.error(err)
  process.exit(1)
})
