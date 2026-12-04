export {}

async function main() {
  const url = 'http://localhost:3021/blog/what-is-agentic-ai-sdgdfg-fgdfgdf'
  const res = await fetch(url, { redirect: 'manual' })
  console.log(`[${res.status}] ${url}`)
  const html = await res.text()
  console.log(`Length: ${html.length}`)
  console.log(`Preview:`, html.substring(0, 1000))
  if (html.includes('This page couldn') || html.includes('Internal Server Error') || html.includes('A server error occurred')) {
    console.log(`FOUND ERROR SCREEN!`)
  }
}
main()
