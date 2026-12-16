import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { parseCourse, empty, validate } from '../src/core.ts'
import {
  block,
  requestPath,
  validDrawing,
  simulate,
  fromBoard,
  scenarios,
} from '../src/simulator.ts'
import { reference, layouts } from '../src/boards.ts'

const read = (path) => readFileSync('src/' + path, 'utf8')
const all = (dir) =>
  readdirSync('src/' + dir)
    .filter((f) => f.endsWith('.json'))
    .flatMap((f) => JSON.parse(read(dir + '/' + f)))
const domains = all('matrix'),
  bank = all('questions')
const { lessons } = parseCourse(read('course.txt'))
test('All 46 domains have worked exercises, verified lesson IDs and 545 original notes', () => {
  assert.equal(domains.length, 46)
  const solutions = read('worked.txt').trim().split(/\r?\n/)
  assert.equal(solutions.length, domains.length)
  const topics = domains.flatMap((d) => d.topics)
  assert.equal(topics.length, 545)
  assert.equal(new Set(topics.map((t) => t.body)).size, 545)
  domains.forEach((d, i) => {
    assert.equal(Number(d.num), i + 1)
    assert.ok(lessons.some((l) => l.id === d.lesson))
    assert.ok(d.exercise.length > 40 && solutions[i].length > 130)
    assert.ok(d.reading.every(([, url]) => new URL(url).protocol === 'https:'))
    for (const t of d.topics) {
      assert.ok(
        t.name &&
          t.body.length > 40 &&
          ['Must', 'Should', 'Conditional', 'Optional'].includes(t.priority),
      )
    }
  })
})
test('Sources, unique questions, practice IDs and independently written answers', () => {
  const sourced = bank.filter((q) => q.url)
  assert.ok(sourced.filter((q) => q.date).length >= 150)
  assert.equal(new Set(sourced.map((q) => q.url)).size, sourced.length)
  assert.equal(new Set(sourced.map((q) => q.company)).size, 21)
  for (const key of ['id', 'question', 'answer'])
    assert.equal(new Set(bank.map((q) => q[key])).size, bank.length)
  assert.ok(bank.filter((q) => q.company === 'ArcH IT' && !q.url).length >= 6)
  for (const q of bank) {
    assert.ok(
      q.answer.length >= 85 && ['HLD', 'LLD', 'AI'].includes(q.kind),
      q.question,
    )
    if (q.url) assert.ok(new URL(q.url).protocol === 'https:')
  }
})
function example(kind = 'Service') {
  const blocks = [
    block(0, 0, 0, 'Client'),
    block(1, 200, 0, kind),
    block(2, 400, 0, 'Database'),
  ]
  return {
    blocks,
    wires: [
      { from: 0, to: 1, label: '' },
      { from: 1, to: 2, label: '' },
    ],
  }
}
test('A slow store drops work until capacity or hit rate changes', () => {
  const d = example()
  const run = () => simulate(d, 600, 'Steady', -1)
  assert.equal(run().stats[2].dropped, 12000)
  d.blocks[2].copies = 2
  assert.equal(run().stats[2].dropped, 0)
  d.blocks[2].copies = 1
  d.blocks[1].kind = 'Cache'
  assert.equal(run().stats[2].received, 7200)
  assert.equal(run().timeline[0].finished, 600)
  assert.equal(simulate(d, 600, 'DDoS surge', -1).timeline[15].demand, 9600)
})
test('Bounded queues absorb short bursts and overflow under sustained demand', () => {
  const d = example('Queue')
  const batch = simulate(d, 100, 'Task batch', -1)
  assert.equal(batch.timeline[0].waiting, 900)
  assert.equal(batch.timeline[2].waiting, 0)
  assert.equal(simulate(d, 1000, 'Steady', -1).stats[1].maxQueue, 6000)
  assert.equal(simulate(d, 100, 'Outage', 2).stats[2].dropped, 1500)
})
test('Balancing splits work while ordinary branches duplicate it', () => {
  const d = example('Balancer')
  d.blocks.push(block(3, 600, 0, 'Worker'))
  d.wires.push({ from: 1, to: 3, label: '' })
  assert.equal(simulate(d, 100, 'Steady', -1).stats[3].received, 3000)
  d.blocks[1].kind = 'Service'
  assert.equal(simulate(d, 100, 'Steady', -1).stats[3].received, 6000)
  d.wires.push({ from: 2, to: 0, label: '' })
  assert.match(simulate(d, 100, 'Steady', -1).error, /loops/)
  d.wires = []
  assert.ok(simulate(d, 100, 'Steady', -1).error)
})
test('Imported drawings reject missing endpoints, invalid capacity and duplicate IDs', () => {
  for (const bad of [
    null,
    { capacity: -1 },
    { id: 1 },
    { kind: 'unknown' },
    { x: 2000 },
  ]) {
    const d = example()
    d.blocks[0] = bad === null ? null : { ...d.blocks[0], ...bad }
    assert.ok(!validDrawing(d))
    assert.throws(() => validate({ ...empty(), projects: { hld: d } }))
  }
  const broken = example()
  broken.wires[0].to = 40
  assert.ok(!validDrawing(broken))
})
test('Studio diagrams are portable and scenario calculations are deterministic', () => {
  for (const id of Object.keys(layouts)) {
    const d = fromBoard(reference(id))
    assert.ok(validDrawing(d))
    for (const scenario of scenarios) {
      const run = () => simulate(requestPath(d).drawing, 800, scenario, 3)
      assert.equal(run().timeline?.length, 60, id)
      assert.deepEqual(run(), run())
    }
  }
})
test('An earlier backup loads with empty new fields and a new one round trips', () => {
  const { projects, mastered, practice, dark, ...legacy } = empty()
  assert.deepEqual(validate(legacy), empty())
  const state = {
    ...empty(),
    practice: { q5: 'Notes' },
    projects: { hld: example() },
    mastered: ['m01-1'],
    dark: true,
  }
  assert.deepEqual(validate(JSON.parse(JSON.stringify(state))), state)
})
