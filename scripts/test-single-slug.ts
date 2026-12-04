export {}

async function check(slug: string) {
  const url = `http://localhost:3021/blog/${slug}`
  const res = await fetch(url, { redirect: 'manual' })
  console.log(`[${res.status}] ${url}`)
}
async function main() {
  await check('rag-explained-without-code')
  await check('how-to-evaluate-an-ai-feature')
  await check('ai-product-design-vs-ux-design')
}
main()
