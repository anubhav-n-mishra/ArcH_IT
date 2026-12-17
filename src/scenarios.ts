import {
  requestPath,
  validDrawing,
  block,
  type Drawing,
  type Kind,
} from './simulator.ts'
import { profiles, traffic } from './profiles.ts'
import { createEngine, type Frame } from './engine.ts'
const specs: [string, number, number, string, Kind[]][] = [
  [
    'Basic three tier architecture',
    600,
    90,
    'constant',
    ['Service', 'Database'],
  ],
  [
    'Scalable ecommerce platform',
    12000,
    90,
    'spike',
    [
      'Web Application Firewall',
      'Balancer',
      'Service',
      'Distributed Cache',
      'Database',
    ],
  ],
  [
    'URL shortener',
    9000,
    98,
    'ramp',
    ['Gateway', 'Service', 'Cache', 'Database Shard'],
  ],
  [
    'Distributed rate limiter',
    18000,
    95,
    'burst',
    ['Rate Limiter', 'Distributed Cache', 'Service'],
  ],
  [
    'Video streaming platform',
    6000,
    99,
    'spike',
    ['DNS', 'CDN', 'Object Storage'],
  ],
  [
    'Real time chat application',
    3500,
    35,
    'random',
    ['WebSocket Server', 'Message Broker', 'Service', 'Database Shard'],
  ],
  [
    'Social media platform',
    8500,
    85,
    'burst',
    ['Gateway', 'Service', 'Cache', 'Database Shard'],
  ],
  [
    'Search engine',
    2600,
    95,
    'ramp',
    ['Reverse Proxy', 'Cache', 'Search Engine'],
  ],
  [
    'Payment processing system',
    450,
    10,
    'random',
    [
      'Authentication Service',
      'Service',
      'Circuit Breaker',
      'External API',
      'Database',
    ],
  ],
  [
    'Banking transaction system',
    300,
    25,
    'constant',
    ['Gateway', 'Authentication Service', 'Service', 'Database'],
  ],
  [
    'Ride booking platform',
    1900,
    65,
    'spike',
    ['Gateway', 'Service', 'Event Streaming Platform', 'Worker', 'Database'],
  ],
  [
    'Notification system',
    4000,
    0,
    'burst',
    ['Gateway', 'Queue', 'Worker', 'Notification Service'],
  ],
  [
    'Event driven microservices',
    8500,
    20,
    'ramp',
    ['Service', 'Event Streaming Platform', 'Worker', 'Data Warehouse'],
  ],
  [
    'File storage platform',
    1200,
    65,
    'random',
    ['Identity Provider', 'Service', 'File Storage'],
  ],
  [
    'Multi region application',
    1500,
    80,
    'constant',
    ['Balancer', 'Service', 'Service', 'Database', 'Database'],
  ],
  [
    'AI inference platform',
    900,
    100,
    'burst',
    ['Rate Limiter', 'Vector Database', 'Container', 'External API'],
  ],
  [
    'Distributed job processing system',
    2000,
    0,
    'burst',
    ['Scheduler', 'Queue', 'Worker', 'Object Storage'],
  ],
  [
    'High availability enterprise application',
    4000,
    70,
    'constant',
    ['Service Mesh', 'Container', 'Container', 'Database', 'Database'],
  ],
]
export const templates = specs.map((x) => x[0])
export function template(index: number): Drawing {
  const [, rps, readPercent, pattern, roles] = specs[index]
  const blocks = (['Client', ...roles] as Kind[]).map((k, i) => {
    const b = block(i, 45 + (i < 3 ? i : 5 - i) * 292, i < 3 ? 92 : 320, k)
    const model = profiles[k][1]
    b.copies = Math.min(40, Math.max(1, Math.ceil(rps / b.capacity)))
    if (model === 'buffer')
      b.options = { partitions: 12, consumers: 12, queueSize: rps * 10 }
    if (model === 'store')
      b.options = {
        replicas: 2,
        lagMs: 12,
        consistency: index === 9 ? 'strong' : 'eventual',
      }
    if (k === 'DNS') b.hit = 0
    if (k === 'CDN') b.hit = 94
    if (k === 'Service')
      b.options = { scale: 'CPU', max: Math.min(100, b.copies * 3) }
    return b
  })
  const simulation = {
    ...traffic,
    rps,
    readPercent,
    pattern,
    payloadKB: index === 4 ? 256 : index === 13 ? 64 : 1,
  }
  const wires = roles.map((_, i) => ({ from: i, to: i + 1, label: '' }))
  if (index === 14 || index === 17) {
    blocks[1].options = { routing: 'local first' }
    for (const i of [2, 3, 4, 5]) {
      blocks[i].x = i < 4 ? 350 : 645
      blocks[i].y = i % 2 ? 320 : 92
      const region = i % 2 ? 'west' : 'east'
      blocks[i].group = 'Region / ' + region
      blocks[i].options = { ...blocks[i].options, region }
    }
    wires[2].from = 1
    wires[3].from = 2
    wires[4].from = 3
    Object.assign(
      simulation,
      index === 14
        ? { fault: 'component', target: 2 }
        : { fault: 'primary', target: 4 },
    )
  }
  if (index === 9) Object.assign(simulation, { fault: 'primary', target: 4 })
  return { version: 2, blocks, wires, simulation }
}
export type Row = Frame['metrics'] & { time: number; dt: number }
export function summarize(rows: Row[]) {
  const totals = (k: keyof Row) => rows.reduce((n, r) => n + r[k] * r.dt, 0)
  const t = rows.at(-1)?.time || 1
  const total = totals('incoming'),
    ok = totals('success')
  return {
    total,
    ok,
    throughput: ok / t,
    availability: total ? (100 * ok) / total : 0,
    peakP95: Math.max(0, ...rows.map((r) => r.p95)),
    cost: totals('usdPerHour') / t,
    cpu: totals('cpu') / t,
  }
}
export function assess(history: Frame['stats'][], rows: Row[], d: Drawing) {
  const last = history.at(-1)
  if (!last) return []
  const summary = summarize(rows)
  const notes: string[] = []
  let sustainable = Infinity
  for (const n of last) {
    if (
      n.id === last[0].id &&
      d.blocks.find((x) => x.id === n.id)?.kind === 'Client'
    )
      continue
    const series = history
      .map((a) => a.find((x) => x.id === n.id)!)
      .filter(Boolean)
    const peak = series.reduce((a, b) => (b.load > a.load ? b : a))
    const loss = series.reduce((s, x, i) => s + x.lost * rows[i].dt, 0)
    const avg = series.reduce((s, x) => s + x.cpu, 0) / series.length
    const b = d.blocks.find((x) => x.id === n.id)!
    if (n.received && n.cap)
      sustainable = Math.min(
        sustainable,
        (n.cap * rows.at(-1)!.incoming) / n.received,
      )
    if (
      n.instances <= 1 &&
      !b.options?.replicas &&
      !d.wires.some(
        (w) =>
          w.to === n.id &&
          d.wires.some((v) => v.from === w.from && v.to !== n.id),
      )
    )
      notes.push(
        n.name +
          ' has no parallel instance. A crash can interrupt this path. Add a standby and test failover.',
      )
    if (peak.load >= 1 || loss) {
      const gap = Math.max(0, peak.received - peak.cap)
      notes.push(
        n.name +
          ' · ' +
          (peak.reason ||
            series.find((x) => x.reason)?.reason ||
            'saturation') +
          '. Peak input ' +
          Math.round(peak.received) +
          '/s against ' +
          Math.round(peak.cap) +
          '/s. Lost ' +
          Math.round(loss) +
          '. ' +
          (!peak.units
            ? 'Route to another healthy zone during recovery.'
            : gap
              ? 'Add ' +
                Math.ceil(gap) +
                '/s of local capacity or shed that demand upstream. Retries can amplify this deficit.'
              : 'Check link limits, queue age and timeouts before scaling.'),
      )
    } else if (avg < 25)
      notes.push(
        n.name +
          ' averaged ' +
          avg.toFixed(1) +
          '% CPU. Test a smaller pool and check peak latency before removing redundancy.',
      )
    if (n.backlog)
      notes.push(
        n.name +
          ' needs approximately ' +
          Math.ceil(n.consumerLag) +
          ' s to drain at full capacity with producers paused.',
      )
    if (
      b.options?.scale &&
      b.options.scale !== 'off' &&
      n.units >= Number(b.options.max ?? 10)
    )
      notes.push(
        n.name +
          ' reached its scaling ceiling. Partition work before increasing the limit.',
      )
  }
  if (rows.at(-1)!.dropped + rows.at(-1)!.failed > 0)
    sustainable = Math.min(sustainable, rows.at(-1)!.success)
  notes.unshift(
    'Completed ' +
      summary.availability.toFixed(2) +
      '% of offered work. Mean CPU ' +
      summary.cpu.toFixed(1) +
      '%. ' +
      (Number.isFinite(sustainable)
        ? 'Estimated capacity at the final routing mix ≈ ' +
          Math.round(sustainable) +
          '/s before network constraints.'
        : 'No active flow for a capacity estimate.'),
  )
  return notes
}
export const challenges = [
  'Commerce · 1M/s · peak p95 ≤ 80 ms · $350/h',
  'Bank · 300 writes/s through primary failure · 100 ms · $5/h',
  'Notifications · 10M messages in 100 s · 250 ms · $80/h',
]
export function gradeDesign(d: Drawing, index: number) {
  const [rate, limit, budget] = [
    [1e6, 80, 350],
    [300, 100, 5],
    [100000, 250, 80],
  ][index]
  const target = d.blocks.find((b) => b.kind === 'Database')
  const roles =
    index === 2
      ? ['Queue', 'Worker', 'Notification Service']
      : ['Service', 'Database']
  const client = d.blocks.find((x) => x.kind === 'Client')
  if (
    !validDrawing(d) ||
    !client ||
    requestPath(d).excluded.length ||
    d.wires.some((w) => w.options?.mode === 'async')
  )
    throw Error('Use a connected, synchronous, acyclic design with one Client.')
  if (index === 1 && d.blocks.filter((x) => x.kind === 'Database').length !== 1)
    throw Error('Use one primary Database with its replica settings.')
  // Walk each (block, required stage) once, including parallel paths.
  const visited = new Set<string>()
  function walk(b: (typeof d.blocks)[number], stage: number) {
    const key = b.id + '-' + stage
    if (visited.has(key)) return
    visited.add(key)
    if (b.kind === roles[stage]) stage++
    const children = d.wires.filter((w) => w.from === b.id)
    if (
      (!children.length && stage !== roles.length) ||
      (profiles[b.kind][1] === 'cache' && !(index === 0 && stage === 1))
    )
      throw Error(
        'Every path must include ' +
          roles.join(' → ') +
          '. Only commerce can cache reads between Service and Database.',
      )
    for (const edge of children)
      walk(
        d.blocks.find((x) => x.id === edge.to)!,
        stage,
      )
  }
  walk(client, 0)
  if (
    d.blocks.some(
      (b) =>
        b.capacity > profiles[b.kind][2] ||
        Number(b.options?.writeRps ?? 0) > profiles[b.kind][2] ||
        Number(b.options?.serviceMs ?? Infinity) < profiles[b.kind][3] ||
        b.hit > 95 ||
        b.options?.degradePercent ||
        (b.kind === 'Client' && b !== client),
    )
  )
    throw Error(
      'Use stock or lower rates, default or higher latency, ≤95% hits, one client and no degraded responses.',
    )
  const simulation = {
    ...traffic,
    rps: rate,
    duration: 100,
    readPercent: index === 0 ? 90 : 0,
    fault: index === 1 ? 'primary' : 'none',
    target: target?.id ?? 0,
  }
  const engine = createEngine({ ...d, simulation })
  const rows = Array.from({ length: 100 }, () => {
    const f = engine.step()
    return { ...f.metrics, time: f.time, dt: f.dt }
  })
  const a = summarize(rows)
  const units = d.blocks.reduce(
    (s, x) =>
      s +
      x.copies *
        (1 + Number(x.options?.replicas ?? 0)) *
        Number(x.options?.shards ?? 1),
    0,
  )
  const economy = Math.min(
    1,
    budget / Math.max(0.01, a.cost),
    (index === 0 ? 2000 : index === 1 ? 20 : 1000) / units,
  )
  const reliability = Math.min(1, a.availability / 100)
  const stress = createEngine({
    ...d,
    simulation: { ...simulation, rps: rate * 1.25, fault: 'none' },
  })
  const scaled =
    Array.from({ length: 10 }, () => stress.step().metrics.success).reduce(
      (a, b) => a + b,
      0,
    ) / 10
  const scores = {
    throughput: a.throughput / rate,
    latency: limit / Math.max(1, a.peakP95),
    reliability,
    scalability: scaled / (rate * 1.25),
    efficiency: a.cpu / 55,
    cost: economy,
  }
  const score = Math.floor(
    (100 *
      reliability *
      economy *
      Object.values(scores).reduce((s, x) => s + Math.min(1, x), 0)) /
      6,
  )
  return { score, ...a, scores }
}
