const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

const read = (name) => readFileSync(name, 'utf8')

test('tag hover uses approved theme colors with AA contrast', () => {
  const css = read('app/globals.css')
  assert.match(css, /--brand-tag-hover:\s*#d6f5ff/i)
  assert.match(css, /--brand-tag-hover:\s*#353a42/i)
  const components = ['app/ui/Badge.tsx', 'app/ui/TagLink.tsx', 'app/ui/tags/TagList.tsx']
  for (const file of components) {
    const source = read(file)
    assert.match(source, /hover:bg-brand-tag-hover/, file)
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
  assert.ok(contrast('0869c5', 'd6f5ff') >= 4.5)
  assert.ok(contrast('1ebbff', '353a42') >= 4.5)
})

test('selected tags remain visibly distinguishable', () => {
  assert.match(read('app/ui/Badge.tsx'), /name === param[\s\S]*?\? '[^']*underline/)
  assert.match(read('app/ui/TagLink.tsx'), /data-\[active=true\]:underline(?:\s|$)/)
})

test('blue accents use the approved palette', () => {
  const files = ['app/ui/MobileToc.tsx', 'app/ui/Toc.tsx', 'app/ui/ProgressBar.tsx', 'app/ui/NotFoundScreen.tsx', 'app/ui/books/ReadingBook.tsx']
  for (const file of files) assert.doesNotMatch(read(file), /\b(?:bg|ring)-blue-\d+/, file)
  assert.doesNotMatch(read('app/globals.css'), /#(?:bae6fd|bfdbfe|1d4ed8|0c4a6e|0141ff|3b82f6|8b5cf6)\b/i)
})
