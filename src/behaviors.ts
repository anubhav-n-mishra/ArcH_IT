import type { Block } from './simulator.ts'
import type { settings, specialized } from './profiles.ts'

export type Config = typeof specialized.store &
  typeof specialized.cache &
  typeof specialized.buffer &
  typeof specialized.router &
  typeof specialized.breaker &
  typeof specialized.filter &
  ReturnType<typeof settings>
type Workload = { b: Block; p: Config; read: number; primary: boolean }
type ServiceModel = (work: Workload) => {
  rate: number
  ms: number
  lag: number
}

// Register per-copy capacity models here. Admission, network and timing
// constraints are applied uniformly after the component-specific model.
export const behaviors: Record<string, ServiceModel> = {
  compute: ({ b, p }) => ({ rate: b.capacity, ms: p.serviceMs, lag: 0 }),
  buffer: ({ b, p }) => ({
    rate:
      Math.min(
        b.capacity,
        (1000 * Math.min(p.consumers, p.partitions)) / p.processingMs,
      ) / p.groups,
    ms: p.serviceMs + p.processingMs,
    lag: 0,
  }),
  store({ b, p, read, primary }) {
    const replicas = Math.max(0, p.replicas - Number(primary))
    const shards = 1 / Math.max(1 / p.shards, p.hotPercent / 100)
    const readers = p.consistency === 'strong' ? 1 : 1 + replicas
    const writeFactor =
      p.consistency === 'strong'
        ? 1 + replicas
        : p.consistency === 'quorum'
          ? 1 + Math.floor((replicas + 1) / 2)
          : 1
    // Weighted service demand in seconds per operation.
    const demand =
      read / (b.capacity * readers) +
      ((1 - read) * writeFactor) / Math.max(0.001, p.writeRps)
    const contention = (4 * read * (1 - read) * p.contentionPercent) / 100
    const rate =
      !p.writeRps && read < 1 ? 0 : (shards * (1 - contention)) / demand
    const lag = replicas || b.kind === 'Database Read Replica' ? p.lagMs : 0
    const ms =
      p.serviceMs + (p.consistency === 'eventual' ? 0 : lag * (1 - read))
    return { rate, ms, lag }
  },
}

// A bounded sample of equally sized key ranges. Popularity follows a
// square-root CDF. Each entry represents many keys, never a request.
export function cacheState() {
  return {
    slots: new Map<number, { used: number; count: number; until: number }>(),
    initialized: false,
    cursor: 0,
    tick: 0,
  }
}
export function cacheLookup(
  state: ReturnType<typeof cacheState>,
  b: Block,
  p: Config,
  units: number,
  reads: number,
  time: number,
  dt: number,
) {
  const size = Math.min(64, p.keys)
  const capacity = Math.min(
    size,
    Math.round((size * p.entries * units) / p.keys),
  )
  const mass = (i: number) => Math.sqrt((i + 1) / size) - Math.sqrt(i / size)
  const { slots } = state
  let evicted = 0
  function trim() {
    while (slots.size > capacity) {
      let victim = -1,
        low = Infinity
      for (const [k, v] of slots) {
        const score = p.eviction === 'LFU' ? v.count : v.used
        if (score < low) {
          low = score
          victim = k
        }
      }
      slots.delete(victim)
      evicted++
    }
  }
  function access(i: number) {
    const prior = slots.get(i)
    slots.set(i, {
      used: ++state.tick,
      count: (prior?.count ?? 0) + mass(i),
      until: prior?.until ?? time + p.ttlSec,
    })
    trim()
  }
  if (!state.initialized && p.initial === 'warm')
    for (let i = 0; i < size; i++) access(i)
  state.initialized = true
  if (
    !units ||
    (p.invalidateSec > 0 &&
      time <= p.invalidateSec &&
      time + dt > p.invalidateSec)
  )
    slots.clear()
  for (const [k, v] of slots) if (v.until <= time) slots.delete(k)
  trim()
  let coverage = 0
  for (const i of slots.keys()) coverage += mass(i)
  const valid = reads * (1 - p.penetrationPercent / 100)
  const hit = valid * (b.hit / 100) * Math.min(1, coverage)
  const touched = Math.min(size, Math.ceil((valid * size) / p.keys))
  for (let j = 0; j < touched; j++) access(state.cursor++ % size)
  return { hit, evicted, occupancy: (slots.size / size) * p.keys }
}
