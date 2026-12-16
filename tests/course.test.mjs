import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  parseCourse,
  grade,
  streak,
  day,
  empty,
  validate,
} from '../src/core.ts'
import { labData } from '../src/models.ts'
import { reference, validBoard, layouts, reachable } from '../src/boards.ts'
import { matchingTerms } from '../src/terms.ts'
import { reviews } from '../src/reviews.ts'
const raw = readFileSync('src/course.txt', 'utf8')
const { chapters, lessons } = parseCourse(raw)

test('Every lesson has distinct content, two choices and feedback', () => {
  assert.equal(chapters.length, 18)
  assert.equal(lessons.length, 118)
  for (const k of ['id', 'title', 'question', 'hook', 'example', 'why'])
    assert.equal(new Set(lessons.map((l) => l[k])).size, lessons.length)
  for (const c of chapters) {
    assert.ok(c.objective && c.lessons.length >= 5)
    for (const l of c.lessons) {
      assert.ok(l.idea && l.example && l.answer && l.other && l.why)
      assert.notEqual(l.answer, l.other)
      if (l.lab) assert.ok(labData.some((m) => m.id === l.lab))
    }
  }
  for (const row of raw.trim().split(/\r?\n/))
    assert.ok(
      row.startsWith('#')
        ? row.split('|').length === 2
        : [8, 9].includes(row.split('|').length),
    )
})
test('Each lab has a reachable solution and a default outside the target', () => {
  const solutions = {
    seat: [2, 10, 40],
    trip: [50, 50, 0],
    capacity: [1200, 6, 250],
    budget: [99.95, 4, 5],
    volume: [1000, 1, 2],
    queue: [300, 8, 50],
    tokens: [10, 5, 25],
    tail: [20, 0.1],
    cache: [10000, 95],
    ring: [15],
    quorum: [5, 3, 3],
    retry: [3, 3, 1],
    cost: [150000, 10000, 2],
    model: [2000, 300, 10000],
  }
  for (const m of labData) {
    const args = solutions[m.id]
    assert.ok(lessons.some((l) => l.lab === m.id))
    assert.equal(m.calc(...m.controls.map((c) => c[3]))[2], false, m.id)
    for (const [i, [, min, max, , step]] of m.controls.entries()) {
      assert.ok(args[i] >= min && args[i] <= max)
      const steps = (args[i] - min) / (step ?? 1)
      assert.ok(Math.abs(Math.round(steps) - steps) < 1e-6)
    }
    const [value, , ok] = m.calc(...args)
    if (m.id === 'seat') assert.equal(value, '2')
    else assert.equal(ok, true, m.id)
  }
})
test('Race boundary, quorum, tail and retry models', () => {
  const run = (id, ...args) => labData.find((m) => m.id === id).calc(...args)[0]
  assert.equal(run('seat', 6, 0, 5), '6')
  assert.equal(run('seat', 3, 10, 10), '1')
  assert.equal(run('quorum', 5, 3, 3), '1')
  assert.equal(run('quorum', 3, 4, 2), 'Invalid')
  assert.equal(run('tail', 100, 1), '63.4%')
  assert.equal(run('retry', 3, 3, 3), '27')
  assert.equal(run('cache', 10000, 95), '500/s')
})
test('Reference boards point only to existing nodes and every studio has a board', () => {
  const ids = lessons.filter((l) => l.studio).map((l) => l.id)
  assert.deepEqual(ids, Object.keys(layouts))
  for (const id of ids) assert.ok(validBoard(reference(id)), id)
  const b = reference('16-1')
  assert.equal(reachable(b, 1).has(5), true)
  assert.equal(reachable(b, 4).has(5), false)
  assert.equal(reachable(b, 3).size, 0)
})
test('Misses reset review to ten minutes, correct reviews are capped at 60 days', () => {
  let card = grade(undefined, false, 0)
  assert.equal(card.due, 600000)
  for (const d of [1, 3, 7, 14, 30, 60, 60]) {
    card = grade(card, true, 0)
    assert.equal(card.due, d * 86400000)
  }
  assert.equal(grade(card, false, 0).level, 0)
})
test('Calendar streak continues through month and year boundaries', () => {
  const now = new Date(2026, 0, 1, 0, 5)
  assert.equal(day(now, -1), '2025-12-31')
  assert.equal(streak(['2025-12-31', '2025-12-30'], now), 2)
  assert.equal(streak(['2026-01-01', '2025-12-31'], now), 2)
  assert.equal(streak(['2025-12-30'], now), 0)
})
test('Backups preserve notes and diagrams, invalid progress is rejected', () => {
  const p = {
    ...empty(),
    boards: { '16-1': reference('16-1') },
    notes: { '1-1': 'Review' },
  }
  assert.deepEqual(validate(JSON.parse(JSON.stringify(p))), p)
  for (const patch of [
    { version: 5 },
    { days: 'abc' },
    { done: ['1', '1'] },
    { notes: { a: 7 } },
    { boards: { a: { nodes: [], edges: [[]] } } },
    { cards: { a: { level: -1 } } },
  ])
    assert.throws(() => validate({ ...p, ...patch }))
})
test('Lesson terms work online and offline', () => {
  assert.ok(matchingTerms('HTTP, DNS, replicas').includes('replica'))
  assert.ok(matchingTerms('an HTTPS request').includes('HTTPS'))
  assert.deepEqual(matchingTerms('get the cap on HTTPS', true), ['HTTPS'])
})
test('Each chapter ends in a studio or a worked transfer problem', () => {
  chapters.forEach((c, i) =>
    assert.ok(c.lessons.at(-1).studio || reviews[i + 1]?.every(Boolean)),
  )
})
test('Support addresses appear in the site and repository guide', () => {
  for (const file of ['src/store.ts', 'README.md']) {
    const data = readFileSync(file, 'utf8')
    for (const url of [
      'https://buymeacoffee.com/anubhav_mishra',
      'https://github.com/sponsors/anubhav-n-mishra',
    ])
      assert.ok(data.includes(url))
  }
})
