const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync, readdirSync } = require('node:fs')

const read = (path) => readFileSync(`${process.env.BRAND_EXPORT_DIR || 'out'}/${path}`, 'utf8')
const title = '이때의 나 – AI와 함께 만들고 배우고 남기는 기록'
const description = 'AI 에이전트로 서비스와 콘텐츠를 만들면서 배운 것과 느낀 걸 남기는 공간'
const author = {
  '@type': 'Person',
  name: '황성준',
  alternateName: '황이태',
  url: 'https://get6.github.io/about',
}
const structured = (html, type) => {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)]
    .map((match) => JSON.parse(match[1]))
  const result = scripts.find((item) => item['@type'] === type)
  assert.ok(result, `missing ${type} JSON-LD`)
  return result
}

test('home metadata, hidden heading and structured data agree', () => {
  const html = read('index.html')
  assert.ok(html.includes(`<title>${title}</title>`))
  for (const key of ['description', 'og:description']) {
    assert.match(html, new RegExp(`<meta (?:name|property)="${key}" content="${description}"`))
  }
  assert.ok(html.includes(`property="og:title" content="${title}"`))
  assert.ok(html.includes('property="og:site_name" content="이때의 나"'))
  assert.ok(html.includes('rel="canonical" href="https://get6.github.io"'))
  assert.match(html, new RegExp(`<h1[^>]*class="[^"]*sr-only[^"]*"[^>]*>${title}</h1>`))
  const website = structured(html, 'WebSite')
  assert.equal(website['@context'], 'https://schema.org')
  assert.equal(website.name, title)
  assert.equal(website.description, description)
  assert.deepEqual(website.author, author)
})

test('about and post author identify the same person', () => {
  const about = read('about.html')
  const visible = about.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
  assert.equal((visible.match(/황이태로도 활동해요\./g) || []).length, 1)
  const person = structured(about, 'Person')
  assert.equal(person.name, author.name)
  assert.equal(person.alternateName, author.alternateName)
  assert.equal(person.url, author.url)
  const postsDir = `${process.env.BRAND_EXPORT_DIR || 'out'}/posts`
  const post = readdirSync(postsDir).find((name) => name.endsWith('.html'))
  assert.ok(post, 'no exported post to verify')
  for (const path of [`posts/${post}`, `en/posts/${post}`, `ja/posts/${post}`]) {
    const html = read(path)
    assert.deepEqual(structured(html, 'BlogPosting').author, author)
    assert.match(html, /<a[^>]+href="\/about"[^>]*>황성준<\/a>/)
  }
})

test('published text, sitemap and robots remain consistent', () => {
  const llms = read('llms.txt')
  assert.ok(llms.includes(title))
  assert.ok(llms.includes(description))
  assert.match(read('sitemap.xml'), /<loc>https:\/\/get6\.github\.io\/?<\/loc>/)
  assert.match(read('robots.txt'), /sitemap:\s*https:\/\/get6\.github\.io\/sitemap\.xml/i)
})
