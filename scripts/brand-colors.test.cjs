const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

const read = (name) => readFileSync(name, 'utf8')
const block = (css, selector) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...css.matchAll(new RegExp(`(?:^|\\n)[ \\t]*${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  const match = matches.at(-1)
  assert.ok(match, `missing ${selector}`)
  return match[1]
}
const color = (css, property) => {
  const match = css.match(new RegExp(`${property}:\\s*#([a-f\\d]{6})\\b`, 'i'))
  assert.ok(match, `missing ${property}`)
  return match[1].toLowerCase()
}

test('tag hover uses approved theme colors with AA contrast', () => {
  const css = read('app/globals.css')
  const light = block(css, ':root')
  const dark = block(css, '.dark')
  const lightLink = color(light, '--brand-link')
  const darkLink = color(dark, '--brand-link')
  const lightHover = color(light, '--brand-tag-hover')
  const darkHover = color(dark, '--brand-tag-hover')
  assert.equal(lightLink, '0869c5')
  assert.equal(darkLink, '1ebbff')
  assert.equal(lightHover, 'd6f5ff')
  assert.equal(darkHover, '353a42')
  assert.match(block(css, '@theme inline'), /--color-brand-tag-hover:\s*var\(--brand-tag-hover\)/)
  const components = ['app/ui/Badge.tsx', 'app/ui/TagLink.tsx', 'app/ui/tags/TagList.tsx']
  for (const file of components) {
    const source = read(file)
    assert.match(source, /(?:^|\s)hover:bg-brand-tag-hover(?:\s|$)/, file)
    assert.match(source, /dark:hover:bg-brand-tag-hover/, file)
    assert.doesNotMatch(source, /(?:hover:)?bg-blue-\d+/, file)
  }
  const luminance = (hex) => {
    const values = hex.match(/[a-f\d]{2}/gi).map((s) => parseInt(s, 16) / 255)
    return values.map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)
  }
  const contrast = (a, b) => {
    const values = [luminance(a), luminance(b)].sort((x, y) => x - y)
    return (values[1] + 0.05) / (values[0] + 0.05)
  }
  assert.ok(contrast(lightLink, lightHover) >= 4.5)
  assert.ok(contrast(darkLink, darkHover) >= 4.5)
})

test('selected tags remain visibly distinguishable', () => {
  const badge = read('app/ui/Badge.tsx')
  const choices = badge.match(/name === param\s*\? '([^']*)'\s*: '([^']*)'/)
  assert.ok(choices)
  assert.ok(choices[1].split(/\s+/).includes('underline'))
  assert.ok(!choices[2].split(/\s+/).includes('underline'))
  const tag = read('app/ui/TagLink.tsx')
  assert.match(tag, /data-\[active=true\]:underline(?:\s|$)/)
  const classes = tag.match(/className=\{`([^`]+)/)
  assert.ok(classes)
  assert.ok(!classes[1].split(/\s+/).includes('underline'))
})

test('blue accents use the approved palette', () => {
  const files = ['app/ui/MobileToc.tsx', 'app/ui/Toc.tsx', 'app/ui/ProgressBar.tsx', 'app/ui/NotFoundScreen.tsx', 'app/ui/books/ReadingBook.tsx']
  for (const file of files) assert.doesNotMatch(read(file), /\b(?:bg|ring)-blue-\d+/, file)
  for (const file of files.slice(0, 3)) assert.match(read(file), /\bbg-brand-link\b/, file)
  assert.match(read('app/ui/NotFoundScreen.tsx'), /\bhover:bg-brand-strong-hover\b/)
  assert.equal(color(block(read('app/globals.css'), '@theme inline'), '--color-brand-strong-hover'), '0d5a9b')
  assert.match(read('app/ui/books/ReadingBook.tsx'), /\bbg-brand-tag\s+dark:bg-brand-card\b/)
  assert.match(read('app/ui/ProgressBar.tsx'), /\bbg-brand-tag\s+dark:bg-brand-card\b/)
  assert.match(read('app/ui/NotFoundScreen.tsx'), /\bfocus:ring-brand-link\b/)
  const css = read('app/globals.css')
  assert.match(block(css, '.page-title-glow::after'), /#edfbff[\s\S]*#d6f5ff[\s\S]*transparent/i)
  assert.match(block(css, '.dark .page-title-glow::before'), /transparent,\s*#0869c5/i)
  assert.match(block(css, '.dark .page-title-glow::after'), /#181c23[\s\S]*#0869c5[\s\S]*transparent/i)
  assert.match(block(css, '.scroll-progress'), /#0869c5[\s\S]*#1ebbff/i)
  assert.doesNotMatch(read('app/globals.css'), /#(?:bae6fd|bfdbfe|1d4ed8|0c4a6e|0141ff|3b82f6|8b5cf6)\b/i)
})
