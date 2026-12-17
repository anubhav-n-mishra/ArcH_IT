import {
  requestPath,
  validDrawing,
  type Drawing,
  type Block,
} from './simulator.ts'
import { profiles, settings, traffic, linkOptions } from './profiles.ts'

type Options = typeof traffic
import { behaviors, cacheState, cacheLookup, type Config } from './behaviors.ts'
const clamp = (x: number, hi = 1) => Math.min(hi, Math.max(0, x))
const ratio = (x: number, y: number) => (y > 0 ? x / y : 0)
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
export function demand(o: Options, t: number, rand: number) {
  const base = o.users ? o.users * o.requestsPerUser : o.rps
  const custom = o.custom.split(',').map(Number)
  return clamp(
    (
      {
        constant: base,
        ramp: base + t * o.growthPerSec,
        spike: base * (t >= o.duration / 3 && t < o.duration / 2 ? 5 : 1),
        burst: base * (t % 10 < 2 ? 5 : 0),
        random: 2 * rand * base,
        custom: custom[Math.floor(t) % custom.length],
      } as Record<string, number>
    )[o.pattern],
    1e7,
  )
}
// Count, reads, request-equivalents, accumulated milliseconds, retry depth.
function flow(n = 0, r = 0, c = 0, ms = 0, attempt = 0) {
  return { n, r, c, ms, attempt }
}
type Flow = ReturnType<typeof flow>
function part(a: Flow, f: number) {
  return flow(a.n * f, a.r * f, a.c * f, a.ms * f, a.attempt)
}
function merge(a: Flow, b: Flow) {
  a.n += b.n
  a.r += b.r
  a.c += b.c
  a.ms += b.ms
  a.attempt = Math.max(a.attempt, b.attempt)
}
function state(b: Block) {
  return {
    units: b.copies,
    configured: b.copies,
    changeAt: 0,
    pending: 0,
    cool: 0,
    over: 0,
    under: 0,
    downUntil: 0,
    openUntil: 0,
    cache: cacheState(),
    load: 0,
    latency: 0,
    active: 0,
    queue: [] as { at: number; data: Flow }[],
    retry: [] as { at: number; data: Flow }[],
    backlog: 0,
  }
}
export function weights(
  algorithm: string,
  targets: { id: number; weight: number; active: number; latency: number }[],
  rand: () => number,
) {
  if (!targets.length) return []
  let w = targets.map((x) => x.weight)
  if (algorithm === 'round robin') w = w.map(() => 1)
  if (algorithm === 'least connections' || algorithm === 'least response time')
    w = targets.map(
      (x) =>
        1 / (1 + (algorithm === 'least connections' ? x.active : x.latency)),
    )
  if (algorithm === 'random') w = w.map(() => rand())
  if (algorithm === 'IP hash' || algorithm === 'consistent hashing') {
    w = w.map(() => 0)
    for (let key = 0; key < 128; key++) {
      let index = key % w.length,
        best = -1
      if (algorithm === 'consistent hashing')
        targets.forEach(({ id }, j) => {
          let h =
            Math.imul(key + 1, 2654435761) ^ Math.imul(id + 17, 2246822519)
          h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
          const score = (h ^ (h >>> 16)) >>> 0
          if (score > best) {
            best = score
            index = j
          }
        })
      w[index]++
    }
  }
  const total = sum(w)
  return w.map((x) => ratio(x, total))
}
export function createEngine(input: Drawing) {
  if (!validDrawing(input)) throw Error('Invalid graph')
  const { drawing, excluded } = requestPath(input)
  const root =
    drawing.blocks.find((b) => b.kind === 'Client') ?? drawing.blocks[0]
  if (!root || !drawing.wires.length)
    throw Error('Connect a source to a destination.')
  const order: number[] = [],
    seen = new Set<number>()
  function visit(id: number) {
    if (seen.has(id)) return
    seen.add(id)
    for (const w of drawing.wires) if (w.from === id) visit(w.to)
    order.unshift(id)
  }
  visit(root.id)
  const parents = new Map(
    order.map((id) => [
      id,
      drawing.wires.filter((w) => w.to === id).map((w) => w.from),
    ]),
  )
  const states = new Map(drawing.blocks.map((b) => [b.id, state(b)]))
  let time = 0,
    seed = input.simulation?.seed ?? traffic.seed
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function step(d: Drawing = input, manual: number[] = []) {
    if (!validDrawing(d)) throw Error('Invalid settings')
    if (
      d.blocks.length !== input.blocks.length ||
      d.wires.length !== input.wires.length ||
      d.blocks.some(
        (b, i) =>
          b.id !== input.blocks[i].id || b.kind !== input.blocks[i].kind,
      ) ||
      d.wires.some(
        (w, i) => w.from !== input.wires[i].from || w.to !== input.wires[i].to,
      )
    )
      throw Error('Restart after editing the topology')
    const o = { ...traffic, ...d.simulation },
      dt = Math.min(o.step, o.duration - time)
    if (dt <= 0) throw Error('Run finished')
    const fault =
      time >= o.startSec && time < o.startSec + o.recoverySec ? o.fault : 'none'
    const incoming = demand(o, time, rand()) * dt
    let failed = 0,
      dropped = 0,
      success = 0,
      backgroundLoss = 0,
      cost = 0,
      hits = 0,
      lookup = 0,
      waiting = 0
    const samples: { ms: number; n: number }[] = []
    function finish(a: Flow) {
      success += a.c
      if (a.c > 0) samples.push({ ms: ratio(a.ms, a.n), n: a.c })
    }
    function lose(a: Flow, error = false) {
      if (error) failed += a.c
      else dropped += a.c
      if (!a.c) backgroundLoss += a.n
    }
    const nodes = new Map(
      order.map((id) => {
        const b = d.blocks.find((x) => x.id === id)!,
          s = states.get(id)!,
          p = { ...settings(b.kind), ...b.options } as Config
        const [, model, , base, price] = profiles[b.kind]
        if (b.copies !== s.configured || p.scale === 'off') {
          s.configured = s.units = b.copies
          s.pending = 0
        }
        if (s.pending && time >= s.changeAt) {
          s.units = s.pending
          s.pending = 0
          s.cool = time + p.cooldownSec
        }
        if (p.scale !== 'off')
          s.units = Math.max(p.min, Math.min(Math.max(p.min, p.max), s.units))
        if (rand() < 1 - Math.pow(1 - p.failurePercent / 100, dt))
          s.downUntil = time + Math.max(dt, p.repairSec)
        const primary =
          fault === 'primary' && id === o.target && model === 'store'
        const down =
          manual.includes(id) ||
          s.downUntil > time ||
          s.openUntil > time ||
          (fault === 'component' && id === o.target) ||
          (fault === 'region' && p.region === o.region) ||
          (primary && (!p.replicas || time - o.startSec < p.failoverSec))
        const units = down
          ? 0
          : Math.max(
              0,
              s.units - Number(fault === 'instance' && id === o.target),
            )
        const copies =
          p.axis === 'vertical' && p.scale !== 'off'
            ? Math.min(b.copies, units)
            : units
        const shards = model === 'store' ? p.shards : 1,
          replicas = model === 'store' ? p.replicas : 0
        cost += price * s.units * shards * (1 + replicas)
        return [
          id,
          {
            b,
            p,
            s,
            model,
            base,
            primary,
            units,
            copies,
            arr: flow(),
            branches: new Map<number, Flow>(),
            edges: drawing.wires
              .filter((x) => x.from === id)
              .map((w) => ({
                ...w,
                ...linkOptions,
                ...d.wires.find((v) => v.from === id && v.to === w.to)?.options,
              })),
          },
        ]
      }),
    )
    merge(
      nodes.get(root.id)!.arr,
      flow(incoming, (incoming * o.readPercent) / 100, incoming),
    )
    const links: Record<
      string,
      { rps: number; ms: number; lost: number; percent: number }
    > = {}
    const stats = []
    for (const id of order) {
      const { b, p, s, model, units, copies, arr, branches, edges, primary } =
        nodes.get(id)!
      if (p.fanIn === 'wait for all' && parents.get(id)!.length > 1) {
        const inputs = parents
          .get(id)!
          .map((parent) => branches.get(parent) ?? flow())
        const common = Math.min(...inputs.map((x) => x.n))
        const credit = sum(inputs.map((x) => x.c * ratio(common, x.n)))
        failed += Math.max(0, sum(inputs.map((x) => x.c)) - credit)
        merge(
          arr,
          flow(
            common,
            common * ratio(inputs[0].r, inputs[0].n),
            credit,
            common * Math.max(...inputs.map((x) => ratio(x.ms, x.n))),
          ),
        )
      }
      const received = arr.n
      const due = s.retry.filter((x) => x.at <= time).map((x) => x.data)
      if (model !== 'buffer') for (const x of due) merge(arr, x)
      s.retry = s.retry.filter((x) => x.at > time)
      let lost = 0,
        dead = 0,
        hit = 0,
        expired = 0,
        retried = 0
      function reject(a: Flow, error = false) {
        if (a.n <= 0) return
        if (a.attempt < p.retries && s.retry.length < 128) {
          const delay = Math.max(dt, p.backoffSec * 2 ** a.attempt)
          a.attempt++
          a.ms += delay * 1000 * a.n
          s.retry.push({ at: time + delay, data: a })
          retried += a.n
          return
        }
        const fallback = p.degradePercent / 100
        finish(part(a, fallback))
        lose(part(a, 1 - fallback), error)
        lost += a.n * (1 - fallback)
      }
      const read = ratio(arr.r, arr.n),
        kb = o.payloadKB
      if (b.kind === 'Database Read Replica' && arr.n > arr.r) {
        reject(part(arr, 1 - read), true)
        arr.n = arr.r
        arr.c *= read
        arr.ms *= read
      }
      const service = (behaviors[model] ?? behaviors.compute)({
        b,
        p,
        read: b.kind === 'Database Read Replica' ? 1 : read,
        primary,
      })
      const { rate, lag } = service
      let ms = service.ms
      const seconds = Math.max(0.000001, ms / 1000)
      const caps = {
        CPU: rate,
        threads: p.threads / seconds,
        connections:
          Math.min(p.connections, model === 'store' ? p.pool : Infinity) /
          seconds,
        memory: (p.memoryMB * 1000) / kb / seconds,
        network: (p.networkMbps * 125) / kb,
        disk:
          model === 'store' || model === 'buffer'
            ? (p.diskMBps * 1000) / kb
            : Infinity,
      }
      const resource = Object.entries(caps).sort((a, b) => a[1] - b[1])[0]
      const cap = resource[1] * units * dt
      const offered =
        arr.n + s.backlog + (model === 'buffer' ? sum(due.map((x) => x.n)) : 0)
      const load = offered ? offered / Math.max(0.000001, cap) : 0
      let done = flow(),
        attempted = 0
      if (model === 'buffer') {
        while (s.queue.length && time - s.queue[0].at >= p.expirySec) {
          const x = s.queue.shift()!.data
          s.backlog -= x.n
          expired += x.n
          lose(x)
          lost += x.n
        }
        // Preserve attempt numbers across retries, even with new arrivals.
        let producer = p.producerRps * units * dt
        for (const batch of [...due, arr]) {
          const admit = Math.min(
            batch.n,
            producer,
            Math.max(0, p.queueSize + cap - s.backlog),
          )
          if (admit) {
            s.queue.push({ at: time, data: part(batch, admit / batch.n) })
            s.backlog += admit
            producer -= admit
          }
          if (admit < batch.n) {
            const excess = part(batch, 1 - admit / batch.n)
            if (p.pressure === 'backpressure' && excess.attempt < 6) {
              excess.attempt++
              excess.ms += dt * 1000 * excess.n
              s.retry.push({ at: time + dt, data: excess })
              retried += excess.n
            } else reject(excess, !units)
          }
        }
        const retriesByAttempt = new Map<number, Flow>()
        while (s.queue.length && attempted < cap) {
          const x = s.queue[0],
            count = Math.min(x.data.n, cap - attempted),
            f = count / x.data.n
          const a = part(x.data, f)
          a.ms += a.n * (time - x.at) * 1000
          s.backlog -= count
          attempted += count
          if (f >= 1) s.queue.shift()
          else {
            x.data = part(x.data, 1 - f)
          }
          const bad = part(a, p.retryPercent / 100)
          merge(done, part(a, 1 - p.retryPercent / 100))
          if (bad.n && bad.attempt < p.maxAttempts) {
            bad.attempt++
            bad.ms += bad.n * dt * 1000
            const pending = retriesByAttempt.get(bad.attempt) ?? flow()
            merge(pending, bad)
            retriesByAttempt.set(bad.attempt, pending)
            retried += bad.n
          } else if (bad.n) {
            dead += bad.n
            lost += bad.n
            lose(bad, true)
          }
        }
        for (const data of retriesByAttempt.values())
          s.retry.push({ at: time + dt, data })
        s.backlog = Math.max(0, s.backlog)
      } else if (arr.n) {
        const fraction = clamp(cap / arr.n)
        done = part(arr, fraction)
        reject(part(arr, 1 - fraction), !units)
      }
      const processed = model === 'buffer' ? attempted : done.n
      const use = (v: number) => 100 * clamp(ratio(processed, v * units * dt))
      const cpu = use(rate)
      ms *= 1 + Math.min(4, load * load) * 0.25
      s.active = (processed / dt) * seconds
      s.latency = ms
      s.load = load
      done.ms += ms * done.n
      if (ratio(done.ms, done.n) > p.timeoutMs) {
        reject(done, true)
        done = flow()
      }
      if (model === 'filter') {
        reject(part(done, p.rejectPercent / 100))
        done = part(done, 1 - p.rejectPercent / 100)
      }
      let evicted = 0,
        occupancy = 0
      if (model === 'cache') {
        const lookupResult = cacheLookup(s.cache, b, p, units, done.r, time, dt)
        lookup += done.r
        hit = lookupResult.hit
        evicted = lookupResult.evicted
        occupancy = lookupResult.occupancy
        hits += hit
        const miss = done.r - hit
        const f = ratio(hit, done.n)
        finish(part(done, f))
        done = part(done, 1 - f)
        done.r = miss
        if (p.stampede === 'coalesce' && miss > p.keys && p.entries > 0) {
          const saved = (miss - p.keys) * (1 - p.penetrationPercent / 100)
          const remain = 1 - saved / done.n
          done.n -= saved
          done.ms *= remain
          done.r -= saved
        }
      }
      const before = lost
      for (const write of [false, true]) {
        const count = write ? done.n - done.r : done.r
        if (count <= 0) continue
        const stream = part(done, count / done.n)
        stream.r = write ? 0 : count
        if (!edges.length) {
          finish(stream)
          continue
        }
        let routes = edges.filter(
          (e) =>
            e.weight > 0 &&
            (e.condition === 'all' ||
              e.condition === (write ? 'writes' : 'reads')),
        )
        const healthy = routes.filter((e) => nodes.get(e.to)!.units)
        if (
          (model === 'router' ||
            p.routing === 'failover' ||
            p.routing === 'local first') &&
          healthy.length
        )
          routes = healthy
        if (p.routing === 'blue green')
          routes = routes.sort((a, b) => b.weight - a.weight).slice(0, 1)
        if (p.routing === 'failover') routes = routes.slice(0, 1)
        if (p.routing === 'local first') {
          const local = routes.filter(
            (e) => nodes.get(e.to)!.p.region === p.region,
          )
          if (local.length) routes = local
        }
        if (!routes.length) {
          reject(stream, true)
          continue
        }
        const fan = p.routing === 'fan out'
        const shares = weights(
          p.routing === 'canary'
            ? 'weighted round robin'
            : (p.algorithm ?? 'weighted round robin'),
          routes.map((e) => {
            const t = nodes.get(e.to)!
            return {
              id: e.to,
              weight: e.weight,
              active: t.s.active,
              latency: t.s.latency || t.p.serviceMs,
            }
          }),
          rand,
        )
        const sync = routes.filter((e) => e.mode === 'sync').length
        if (fan && !sync) finish(stream)
        routes.forEach((e, i) => {
          const target = nodes.get(e.to)!,
            key = id + '-' + e.to
          const x = part(stream, fan ? 1 : shares[i])
          if (fan) x.c = e.mode === 'async' ? 0 : x.c / sync
          else if (e.mode === 'async') {
            finish(x)
            x.c = 0
          }
          const l = (links[key] ??= { rps: 0, ms: 0, lost: 0, percent: 0 })
          const delay =
            e.latencyMs + (target.p.region === p.region ? 0 : e.regionalMs)
          const limit = Math.min(
            (e.bandwidthMbps * 125) / kb,
            (e.connectionLimit * 1000) / Math.max(0.001, delay),
          )
          const congestion = clamp(ratio(l.rps + x.n / dt, limit))
          l.ms = delay * (1 + congestion ** 2)
          const error =
            (fault === 'network' && (id === o.target || e.to === o.target)) ||
            l.ms > e.timeoutMs
          const fraction = error
            ? 0
            : clamp(ratio((limit - l.rps) * dt, x.n)) *
              (1 - e.lossPercent / 100)
          const sent = part(x, fraction)
          l.percent += 100 * ratio(x.n, done.n)
          l.rps += sent.n / dt
          l.lost += (x.n - sent.n) / dt
          reject(part(x, 1 - fraction), true)
          sent.ms += sent.n * l.ms
          sent.attempt = 0
          if (
            target.p.fanIn === 'wait for all' &&
            parents.get(e.to)!.length > 1
          ) {
            const batch = target.branches.get(id) ?? flow()
            merge(batch, sent)
            target.branches.set(id, batch)
          } else merge(target.arr, sent)
        })
      }
      if (
        model === 'breaker' &&
        units &&
        processed &&
        (edges.some(
          (e) => !nodes.get(e.to)!.units || nodes.get(e.to)!.s.load > 1,
        ) ||
          (100 * (lost - before)) / processed >= p.tripPercent)
      )
        s.openUntil = time + p.resetSec
      const signal =
        p.scale === 'queue'
          ? s.backlog
          : p.scale === 'CPU'
            ? cpu
            : received / dt
      s.over = signal >= p.threshold ? s.over + dt : 0
      s.under = signal < p.threshold / 2 ? s.under + dt : 0
      if (p.scale !== 'off' && !s.pending && time >= s.cool) {
        const delta =
          s.over && s.over >= p.upSec
            ? 1
            : s.under && s.under >= p.downSec
              ? -1
              : 0
        if (delta && s.units + delta <= p.max && s.units + delta >= p.min) {
          s.pending = s.units + delta
          s.changeAt = time + dt + (delta > 0 ? p.startupSec : 0)
          s.over = s.under = 0
        }
      }
      waiting += sum([...s.queue, ...s.retry].map((x) => x.data.c))
      stats.push({
        id,
        name: b.name,
        model,
        received: received / dt,
        processed: processed / dt,
        lost: lost / dt,
        cap: cap / dt,
        load,
        cpu,
        memory: use(caps.memory),
        network: use(caps.network),
        disk: use(caps.disk),
        active: s.active,
        instances: copies,
        units,
        ms,
        lag,
        evicted,
        occupancy,
        hit: hit / dt,
        backlog: s.backlog,
        consumerLag: ratio(s.backlog, cap / dt),
        expired,
        dead,
        retried,
        reason: !units
          ? s.openUntil > time
            ? 'Breaker open'
            : 'Unavailable'
          : load >= 1
            ? resource[0]
            : lost
              ? 'Policy or link'
              : '',
        health:
          !units || lost || load > 1
            ? 'red'
            : !offered
              ? 'grey'
              : load >= 0.8
                ? 'yellow'
                : 'green',
      })
    }
    samples.sort((a, b) => a.ms - b.ms)
    function percentile(q: number) {
      let n = success * q
      return samples.find((x) => (n -= x.n) <= 0)?.ms ?? samples.at(-1)?.ms ?? 0
    }
    time = Math.min(o.duration, Math.round((time + dt) * 1e9) / 1e9)
    const avg = (a: number[]) => ratio(sum(a), a.length)
    const metrics = {
      incoming: incoming / dt,
      success: success / dt,
      failed: failed / dt,
      dropped: dropped / dt,
      backgroundLoss: backgroundLoss / dt,
      waiting,
      errorPercent: 100 * ratio(failed + dropped, success + failed + dropped),
      availability: 100 * ratio(success, success + failed + dropped),
      averageMs: ratio(sum(samples.map((x) => x.ms * x.n)), success),
      p50: percentile(0.5),
      p95: percentile(0.95),
      p99: percentile(0.99),
      cpu: avg(stats.map((x) => x.cpu)),
      memory: avg(stats.map((x) => x.memory)),
      database: avg(
        stats
          .filter((x) => x.model === 'store')
          .map((x) => 100 * clamp(x.load)),
      ),
      hitPercent: 100 * ratio(hits, lookup),
      backlog: sum(stats.map((x) => x.backlog)),
      instances: sum(stats.map((x) => x.instances)),
      usdPerHour: cost,
    }
    return { time, dt, metrics, stats, links, excluded }
  }
  return { step }
}
export type Frame = ReturnType<ReturnType<typeof createEngine>['step']>
