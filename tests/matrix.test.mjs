import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import {
  parseCases,
  buildingBlocks,
  choices,
  orderStep,
  tickQueue,
  initialQueue,
} from '../src/matrixModel.ts'

const read = (file) => readFileSync(file, 'utf8')
const domains = readdirSync('src/matrix')
  .filter((f) => f.endsWith('.json'))
  .sort()
  .flatMap((file) => JSON.parse(read('src/matrix/' + file)))
const ids = domains.flatMap((d) =>
  d.topics.map((t, i) => [
    'm' + d.num + '-' + (i + 1),
    d.title,
    t.name,
    t.priority,
  ]),
)
const cases = readdirSync('src/cases')
  .filter((f) => f.endsWith('.txt'))
  .sort()
  .flatMap((file) => {
    const records = parseCases(read('src/cases/' + file))
    records.forEach((c, i) =>
      assert.equal(c.id, 'm' + file.slice(0, -4) + '-' + (i + 1)),
    )
    return records
  })

test('Every lesson retains its original ID, domain, title, priority and review checklist entry', () => {
  // sha256 of ID, domain, title and priority in catalog order at 5e61aec
  assert.equal(
    createHash('sha256').update(JSON.stringify(ids)).digest('hex'),
    '180768b10a7f89b844612576782ff1aac1a3efe9776f5f1368b1515105c66307',
  )
  assert.deepEqual(
    cases.map((c) => c.id),
    ids.map(([id]) => id),
  )
  const checklist = read('docs/handoff/topics.md')
    .split(/\r?\n/)
    .filter((line) => line.startsWith('- ['))
    .map((s) => s.slice(6))
  assert.deepEqual(
    checklist,
    ids.map(
      ([id, , name, priority]) => '`' + id + '` ' + name + ' · ' + priority,
    ),
  )
  const seen = new Set()
  for (const c of cases) {
    for (const id of buildingBlocks(c.id))
      assert(seen.has(id), c.id + ' requires a missing or later topic ' + id)
    seen.add(c.id)
  }
})

test('Individual explanations, animated states, decisions and transfer cases are substantive and distinct', () => {
  const texts = new Map()
  for (const c of cases) {
    const fields = [
      c.intro,
      c.problem,
      c.question,
      c.why,
      c.risk,
      c.transfer,
      c.answer,
      ...c.steps.map((s) => s.detail),
    ]
    assert.equal(c.steps.length, 3)
    assert.equal(new Set(c.steps.map((s) => s.label)).size, 3, c.id)
    assert(c.question.includes('?') && c.transfer.includes('?'), c.id)
    assert(fields.join(' ').split(/\s+/).length >= 90, c.id)
    assert.doesNotMatch(
      JSON.stringify(c),
      /\b(TODO|TBD|FIXME|lorem ipsum|coming soon|insert example)\b/i,
      c.id,
    )
    for (const value of fields) {
      const key = value
        .toLowerCase()
        .replace(/\d+/g, '#')
        .replace(/[^a-z#]/g, '')
      assert(value.length >= 20, c.id + ' short section ' + value)
      assert(
        !texts.has(key),
        c.id + ' duplicates ' + texts.get(key) + ' in ' + value,
      )
      texts.set(key, c.id)
    }
  }
})

test('Wrong steps leave state intact, retries advance and both choices explain their result', () => {
  for (const c of cases) {
    let picked = []
    for (let i = 0; i < 3; i++) {
      assert.equal(orderStep(picked, (i + 1) % 3), picked)
      picked = orderStep(picked, i)
    }
    assert.deepEqual(picked, [0, 1, 2])
    const options = choices(c)
    assert.notEqual(c.best, c.other)
    assert.deepEqual(
      options.find((x) => x.correct),
      { label: c.best, correct: true, feedback: c.why },
    )
    assert.deepEqual(
      options.find((x) => !x.correct),
      { label: c.other, correct: false, feedback: c.risk },
    )
    assert.deepEqual(choices(c), options)
  }
  assert.throws(() => parseCases('m01-1|incomplete'))
})

test('Producer limits keep queues bounded and account for all jobs during recovery', () => {
  for (const capacity of [20, 40]) {
    let state = initialQueue
    for (let i = 0; i < capacity / 4; i++) {
      assert.equal(state.waiting, 4 * i)
      state = tickQueue(state, 12, capacity)
    }
    assert.equal(state.waiting, capacity)
    state = tickQueue(state, 8, capacity)
    assert.equal(state.waiting, capacity)
    assert.equal(state.held, 4)
    for (let i = 0; i < capacity / 2; i++) {
      state = tickQueue(state, 6, capacity)
      assert.equal(
        state.waiting + state.held + 8 * state.elapsed,
        12 * state.elapsed,
      )
    }
    assert.equal(state.waiting, 0)
  }
})
