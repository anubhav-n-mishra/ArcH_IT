import test from 'node:test'
import assert from 'node:assert/strict'
import { block, migrate, validDrawing } from '../src/simulator.ts'
import { createEngine, weights } from '../src/engine.ts'
import { choices, kinds } from '../src/profiles.ts'
import { empty, validate } from '../src/core.ts'
function chain(...roles) {
  const blocks = ['Client', ...roles].map((k, i) => block(i, 0, 0, k))
  return {
    blocks,
    wires: roles.map((_, i) => ({ from: i, to: i + 1, label: '' })),
    simulation: { rps: 1000 },
  }
}
function frames(d, n = 1) {
  const engine = createEngine(d)
  return Array.from({ length: n }, () => engine.step())
}
function check(rows) {
  let balance = 0
  for (const { dt, metrics: m } of rows) {
    balance += dt * (m.incoming - m.failed - m.dropped - m.success)
    assert.ok(
      Math.abs(balance - m.waiting) < 1e-5,
      JSON.stringify({ balance, m }),
    )
  }
}
test('million/s through 800/s API and 400/s database', () => {
  const d = chain('Service', 'Database')
  d.simulation.rps = 1e6
  const [a] = frames(d)
  assert.deepEqual(
    a.stats.map((n) => n.received),
    [1e6, 1e6, 800],
  )
  assert.equal(a.metrics.success, 400)
  assert.equal(a.metrics.dropped, 999600)
  d.blocks[2].copies = 2
  assert.equal(frames(d)[0].metrics.success, 800)
  d.blocks[1].copies = 2
  d.blocks[2].copies = 4
  assert.equal(frames(d)[0].metrics.success, 1600)
  check([a])
})
test('warm cache, misses, cold fill, invalidation, penetration and eviction', () => {
  const d = chain('Service', 'Cache', 'Database')
  d.simulation.rps = 1e6
  const [a] = frames(d)
  assert.equal(a.stats[3].received, 160)
  assert.equal(a.metrics.success, 800)
  d.blocks[2].options = { initial: 'cold', keys: 800, ttlSec: 2 }
  assert.deepEqual(
    frames(d, 3).map((f) => f.metrics.success),
    [400, 800, 400],
  )
  d.blocks[2].options = {
    entries: 2500,
    penetrationPercent: 50,
    eviction: 'LFU',
  }
  assert.equal(frames(d)[0].metrics.hitPercent, 20)
})
test('all balancing policies conserve load and avoid unhealthy targets', () => {
  for (const algorithm of choices.algorithm) {
    const d = chain('Balancer', 'Service', 'Service')
    d.wires[2].from = 1
    d.wires[2].options = { weight: 300 }
    d.blocks[1].options = { algorithm }
    const [f] = frames(d)
    check([f])
    if (algorithm === 'weighted round robin')
      assert.equal(f.stats.find((b) => b.id === 3).received, 750)
    assert.equal(
      createEngine(d)
        .step(d, [2])
        .stats.find((b) => b.id === 3).received,
      1000,
    )
  }
  for (const name of ['least connections', 'least response time'])
    assert.ok(
      weights(name, [
        { active: 0, latency: 1 },
        { active: 9, latency: 10 },
      ])[0] > 0.5,
    )
})
test('replicas increase reads, sharding increases writes, skew limits both', () => {
  const d = chain('Database')
  d.blocks[1].options = { replicas: 2 }
  assert.equal(frames(d)[0].metrics.success, 1000)
  d.simulation.readPercent = 0
  assert.equal(frames(d)[0].metrics.success, 400)
  d.blocks[1].options = { shards: 4, hotPercent: 50 }
  assert.equal(frames(d)[0].metrics.success, 800)
  d.blocks[1].options = { replicas: 1, failoverSec: 1 }
  Object.assign(d.simulation, { fault: 'primary', startSec: 0 })
  assert.deepEqual(
    frames(d, 2).map((x) => x.metrics.success),
    [0, 400],
  )
})
test('queue accumulation, bounded backpressure, drain, expiry and DLQ', () => {
  const d = chain('Queue')
  d.blocks[1].options = { queueSize: 200, pressure: 'backpressure' }
  Object.assign(d.simulation, { pattern: 'custom', custom: '1000,0,0' })
  const rows = frames(d, 3)
  check(rows)
  assert.equal(rows[0].metrics.backlog, 200)
  assert.ok(Math.abs(rows[1].metrics.success - 400) < 1e-8)
  d.blocks[1].options = { expirySec: 1 }
  assert.equal(frames(d, 2)[1].stats[1].expired, 400)
  d.blocks[1].options = { retryPercent: 100, maxAttempts: 1 }
  const replay = frames(d, 4)
  check(replay)
  // 400 first attempts from backlog precede 200 retries in the second tick.
  assert.equal(replay[1].stats[1].dead, 200)
  assert.ok(
    Math.abs(replay.reduce((n, x) => n + x.stats[1].dead, 0) - 1000) < 1e-8,
  )
})
test('autoscale after startup and recover from injected outage', () => {
  const d = chain('Service')
  d.blocks[1].options = { scale: 'CPU', upSec: 1, startupSec: 1 }
  const engine = createEngine(d)
  assert.deepEqual(
    [
      engine.step(),
      engine.step(),
      engine.step(),
      engine.step(d, [1]),
      engine.step(),
    ].map((x) => x.metrics.success),
    [800, 800, 1000, 0, 1000],
  )
})
test('breaker trips, suppresses calls and closes after reset', () => {
  const d = chain('Circuit Breaker', 'Database')
  const e = createEngine(d)
  assert.equal(e.step(d, [2]).metrics.failed, 1000)
  assert.equal(e.step().stats[1].reason, 'Breaker open')
  for (let i = 0; i < 4; i++) e.step()
  assert.equal(e.step().metrics.success, 400)
})
test('bandwidth, timeout, latency and resource utilization', () => {
  const d = chain('Service')
  d.wires[0].options = { bandwidthMbps: 4, latencyMs: 10 }
  const [a] = frames(d)
  assert.equal(a.metrics.success, 500)
  assert.equal(a.stats[1].cpu, 62.5)
  assert.equal(a.metrics.p99, 20 + 5 * (1 + 0.625 ** 2 * 0.25))
  assert.equal(a.metrics.averageMs, a.metrics.p50)
  d.wires[0].options.timeoutMs = 10
  assert.equal(frames(d)[0].metrics.failed, 1000)
  d.wires[0].options = {}
  d.blocks[1].options = { threads: 1 }
  assert.equal(frames(d)[0].metrics.success, 200)
})
test('seeded mixed workload with cycles, disconnected nodes and bounded retries', () => {
  const d = chain('Gateway', 'Cache', 'Queue', 'Database')
  d.wires.push({ from: 4, to: 1, label: '' })
  d.blocks.push(block(10, 0, 0, 'Worker'))
  d.blocks[2].options = { failurePercent: 20, retries: 2 }
  Object.assign(d.simulation, { pattern: 'random', step: 0.5, readPercent: 50 })
  const a = frames(d, 80)
  check(a)
  assert.deepEqual(a, frames(d, 80))
  assert.equal(a[0].excluded.length, 2)
})
test('unversioned backup, v2 migration, invalid settings', () => {
  const { simulation, ...legacy } = chain('Class', 'Interface')
  assert.deepEqual(
    validate({ ...empty(), projects: { lld: legacy } }).projects.lld,
    legacy,
  )
  const d = migrate(legacy)
  assert.deepEqual(migrate(JSON.parse(JSON.stringify(d))), d)
  for (const v of [
    { version: 3 },
    { simulation: { step: 0 } },
    { simulation: { rps: Infinity } },
  ])
    assert.ok(!validDrawing({ ...d, ...v }))
})
test(
  '40 components at a million/s stay finite across 100 steps',
  { timeout: 5000 },
  () => {
    const d = chain(...kinds.filter((x) => x !== 'Client'), 'Service')
    d.simulation = { rps: 1e6, duration: 100 }
    const a = frames(d, 100)
    assert.equal(a[0].stats.length, 40)
    check(a)
    for (const row of a)
      assert.ok(Object.values(row.metrics).every(Number.isFinite))
  },
)
import { templates, template, gradeDesign, assess } from '../src/scenarios.ts'
test('all 18 templates run to completion and generate local assessments', () => {
  assert.equal(templates.length, 18)
  templates.forEach((_, i) => {
    const d = template(i),
      a = frames(d, 60)
    check(a)
    assert.ok(a.some((x) => x.metrics.success > 0))
    assert.ok(
      assess(
        a.map((x) => x.stats),
        a.map((x) => ({ ...x.metrics, time: x.time, dt: x.dt })),
        d,
      ).length,
    )
  })
})
test('synchronous fan-out joins once, unmatched branches fail, async loss is separate', () => {
  const d = chain('Service', 'Service', 'Service')
  d.simulation.rps = 100
  d.wires[1].from = 0
  d.wires.push({ from: 1, to: 3, label: '' })
  d.blocks[3].options = { fanIn: 'wait for all' }
  const [a] = frames(d)
  assert.equal(a.stats.at(-1).received, 100)
  assert.equal(a.metrics.success, 100)
  const bad = createEngine(d).step(d, [1])
  check([bad])
  assert.equal(bad.metrics.failed, 100)
  const async = chain('Worker')
  async.wires[0].options = { mode: 'async' }
  const [row] = frames(async)
  assert.equal(row.metrics.backgroundLoss, 850)
  assert.equal(row.metrics.success, 1000)
})
test('read/write routing, regional latency, canary split and blue green switch', () => {
  const d = chain('Gateway', 'Database Read Replica', 'Database')
  d.wires[2].from = 1
  d.wires[1].options = { condition: 'reads' }
  d.wires[2].options = { condition: 'writes' }
  d.blocks[2].options = { region: 'west' }
  d.simulation.readPercent = 70
  const [f] = frames(d)
  assert.equal(f.links['1-2'].rps, 700)
  assert.ok(f.links['1-2'].ms >= 51)
  assert.ok(Math.abs(f.links['1-3'].rps - 300) < 1e-6)
  d.simulation.readPercent = 100
  d.blocks[1].options = { routing: 'canary' }
  d.wires[1].options = { weight: 10 }
  d.wires[2].options = { weight: 90 }
  assert.equal(frames(d)[0].links['1-2'].rps, 100)
  d.blocks[1].options.routing = 'blue green'
  assert.equal(frames(d)[0].links['1-3'].rps, 1000)
})
test('challenge scoring uses fixed workloads and rejects capacity and route bypasses', () => {
  const d = chain('Service', 'Database')
  const baseline = gradeDesign(d, 1)
  d.blocks[2].options = { replicas: 1, failoverSec: 1 }
  assert.ok(gradeDesign(d, 1).ok > baseline.ok)
  d.blocks[2].capacity = 1000000
  assert.throws(() => gradeDesign(d, 1))
  d.blocks[2].capacity = 400
  d.wires.push({ from: 0, to: 2, label: '' })
  assert.throws(() => gradeDesign(d, 1))
  const oversized = chain('Service', 'Database')
  oversized.blocks.forEach((x) => (x.copies = 100))
  assert.ok(gradeDesign(oversized, 1).score < 50)
})
test('backoff, outage and recovery conserve work at fractional steps', () => {
  const d = chain('Service')
  d.blocks[1].options = { retries: 2, backoffSec: 1 }
  Object.assign(d.simulation, {
    step: 0.5,
    pattern: 'custom',
    custom: '100,0,0,0',
    fault: 'network',
    target: 1,
    startSec: 0,
    recoverySec: 1,
  })
  d.blocks[0].options = { retries: 2, backoffSec: 1 }
  const a = frames(d, 8)
  check(a)
  assert.equal(a[0].metrics.waiting, 50)
  assert.equal(a[2].metrics.success, 100)
  assert.ok(a[2].metrics.p50 > 1000)
})
test('eviction policy, request coalescing, and invalidation change origin work', () => {
  const d = chain('Cache', 'Database')
  d.blocks[1].options = { keys: 1000, entries: 250 }
  const lru = frames(d)[0]
  d.blocks[1].options.eviction = 'LFU'
  const lfu = frames(d)[0]
  assert.ok(lfu.metrics.hitPercent > lru.metrics.hitPercent)
  assert.ok(lru.stats[1].evicted > 0)
  d.blocks[1].options = { keys: 100, initial: 'cold', invalidateSec: 2 }
  const a = frames(d, 3)
  check(a)
  assert.equal(a[0].stats[2].received, 100)
  assert.equal(a[2].metrics.hitPercent, 0)
  d.blocks[1].options.stampede = 'duplicate'
  assert.equal(frames(d)[0].stats[2].received, 1000)
})
test('regional outage, vertical scaling and independent database resource limits', () => {
  const d = chain('Service')
  d.blocks[1].options = {
    region: 'west',
    scale: 'requests',
    threshold: 900,
    axis: 'vertical',
    upSec: 1,
    startupSec: 0,
  }
  Object.assign(d.simulation, { fault: 'region', startSec: 2 })
  const a = frames(d, 3)
  assert.equal(a[1].stats[1].instances, 1)
  assert.equal(a[1].metrics.success, 1000)
  assert.equal(a[2].metrics.failed, 1000)
  const store = chain('Database')
  store.blocks[1].options = { pool: 1 }
  assert.equal(frames(store)[0].metrics.success, 100)
  store.blocks[1].options = { diskMBps: 1 }
  store.simulation.payloadKB = 20
  assert.equal(frames(store)[0].metrics.success, 50)
})
