const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')

test('llms.txt describes the approved home title and description', () => {
  const definitions = readFileSync('app/lib/definitions.ts', 'utf8')
  assert.match(definitions, /이때의 나 – AI와 함께 만들고 배우고 남기는 기록/)
  assert.match(definitions, /AI 에이전트로 서비스와 콘텐츠를 만들면서 배운 것과 느낀 걸 남기는 공간/)
  const text = readFileSync('public/llms.txt', 'utf8')
  assert.match(text, /이때의 나 – AI와 함께 만들고 배우고 남기는 기록/)
  assert.match(text, /AI 에이전트로 서비스와 콘텐츠를 만들면서 배운 것과 느낀 걸 남기는 공간/)
})
