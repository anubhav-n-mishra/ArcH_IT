import { limit } from './viewport.ts'
import type { Board } from './boards.ts'
import {
  defaults,
  settings,
  linkOptions,
  traffic,
  validOptions,
  type Kind,
  type Settings,
} from './profiles.ts'
export { defaults, type Kind }
export type Block = {
  id: number
  x: number
  y: number
  name: string
  kind: Kind
  capacity: number
  copies: number
  hit: number
  options?: Settings
  group?: string
  details: string
}
export type Wire = {
  from: number
  to: number
  label: string
  options?: Settings
}
export type Drawing = {
  version?: 1 | 2
  simulation?: Partial<typeof traffic>
  blocks: Block[]
  wires: Wire[]
}
export function block(
  id: number,
  x: number,
  y: number,
  kind: Kind,
  name: string = kind,
): Block {
  return {
    id,
    x,
    y,
    kind,
    name,
    capacity: defaults[kind],
    copies: 1,
    hit: 80,
    details: '',
  }
}
export function fromBoard(b: Board): Drawing {
  return {
    blocks: b.nodes.flatMap((s, i) =>
      s
        ? [
            block(
              i,
              42 + (i % 3) * 285,
              35 + Math.floor(i / 3) * 158,
              i === 3
                ? 'Client'
                : /cache/i.test(s)
                  ? 'Cache'
                  : /table|store|ledger|index|log|database/i.test(s)
                    ? 'Database'
                    : /queue|jobs/i.test(s)
                      ? 'Queue'
                      : /worker/i.test(s)
                        ? 'Worker'
                        : 'Service',
              s,
            ),
          ]
        : [],
    ),
    wires: b.edges.map(([from, to]) => ({ from, to, label: '' })),
  }
}
const between = (n: number, lo: number, hi: number) =>
  Number.isInteger(n) && n >= lo && n <= hi
const short = (s: string, n = 80) => typeof s === 'string' && s.length <= n
export function validDrawing(d: Drawing) {
  if (
    !Array.isArray(d?.blocks) ||
    (d.version !== undefined && d.version !== 1 && d.version !== 2) ||
    !validOptions(d.simulation, traffic) ||
    !Array.isArray(d.wires) ||
    d.blocks.length > 40 ||
    d.wires.length > 120
  )
    return false
  if (
    !d.blocks.every(
      (n) =>
        n &&
        between(n.id, 0, 1e6) &&
        between(
          n.x,
          d.version === 2 ? -limit : 0,
          d.version === 2 ? limit : 680,
        ) &&
        between(
          n.y,
          d.version === 2 ? -limit : 0,
          d.version === 2 ? limit : 430,
        ) &&
        typeof n.kind === 'string' &&
        Object.hasOwn(defaults, n.kind) &&
        validOptions(n.options, settings(n.kind)) &&
        (n.group === undefined || short(n.group)) &&
        short(n.name, 40) &&
        short(n.details, 160) &&
        between(n.capacity, 1, 1e6) &&
        between(n.copies, 1, 100) &&
        between(n.hit, 0, 100),
    )
  )
    return false
  const ids = new Set(d.blocks.map((b) => b.id))
  return (
    ids.size === d.blocks.length &&
    d.wires.every(
      (w) =>
        w &&
        ids.has(w.from) &&
        ids.has(w.to) &&
        w.from !== w.to &&
        validOptions(w.options, linkOptions) &&
        short(w.label),
    ) &&
    new Set(d.wires.map((w) => w.from + '-' + w.to)).size === d.wires.length
  )
}
export function migrate(d: Drawing): Drawing {
  if (!validDrawing(d)) throw Error('Invalid diagram or unsupported version')
  return { ...d, version: 2, simulation: { ...traffic, ...d.simulation } }
}
export const scenarios = [
  'Steady',
  'Flash sale',
  'Event stream',
  'Task batch',
  'DDoS surge',
  'Outage',
]
// Keep a single forward pass from the primary caller. Extra producers and
// cycle-closing arrows stay on the drawing and are listed as exclusions.
export function requestPath(d: Drawing) {
  const entry = d.blocks.find((n) => n.kind === 'Client') ?? d.blocks[0]
  const visited = new Set<number>(),
    active = new Set<number>()
  const wires: Wire[] = [],
    excluded: string[] = []
  function walk(b: Block) {
    visited.add(b.id)
    active.add(b.id)
    for (const w of d.wires.filter((w) => w.from === b.id)) {
      const target = d.blocks.find((n) => n.id === w.to)!
      if (active.has(target.id)) {
        excluded.push(b.name + ' → ' + target.name + ' (loop)')
        continue
      }
      wires.push(w)
      if (!visited.has(w.to)) walk(target)
    }
    active.delete(b.id)
  }
  if (entry) walk(entry)
  const blocks = d.blocks.filter((b) => visited.has(b.id))
  for (const b of d.blocks)
    if (!visited.has(b.id)) excluded.push(b.name + ' (outside path)')
  return { drawing: { blocks, wires }, excluded }
}
export function simulate(
  d: Drawing,
  base: number,
  scenario: string,
  failed: number,
) {
  const entry = d.blocks.find((n) => n.kind === 'Client') ?? d.blocks[0]
  if (!entry || !d.wires.length)
    return {
      error: 'Connect a source to at least one destination to trace a request.',
    }
  const out = d.blocks.map((n) =>
    d.wires
      .filter((w) => w.from === n.id)
      .map((w) => d.blocks.findIndex((m) => m.id === w.to)),
  )
  const order: number[] = [],
    seen = new Set<number>(),
    active = new Set<number>()
  function visit(i: number): boolean {
    if (active.has(i)) return false
    if (seen.has(i)) return true
    active.add(i)
    seen.add(i)
    for (const j of out[i]) if (!visit(j)) return false
    active.delete(i)
    order.unshift(i)
    return true
  }
  if (!visit(d.blocks.indexOf(entry)))
    return {
      error:
        'The request path loops. Remove return arrows for simulation. Replies are implicit.',
    }
  if (order.length < d.blocks.length)
    return {
      error:
        'Connect every component downstream of ' +
        entry.name +
        '. The first client (or first block) sends all work.',
    }
  const stats = d.blocks.map((n) => ({
    name: n.name,
    id: n.id,
    peak: 0,
    dropped: 0,
    waiting: 0,
    maxQueue: 0,
    processed: 0,
    hit: 0,
    received: 0,
  }))
  const timeline = []
  for (let t = 0; t < 60; t++) {
    const demand =
      base *
      (scenario === 'Flash sale' && t >= 15 && t < 30
        ? 4
        : scenario === 'DDoS surge' && t >= 15 && t < 35
          ? 16
          : scenario === 'Task batch'
            ? t % 15 === 0
              ? 15
              : 0
            : scenario === 'Event stream'
              ? 1 + Math.sin(t / 3) * 0.65
              : 1)
    const arrivals = d.blocks.map(() => 0)
    arrivals[order[0]] = demand
    let dropped = 0,
      waiting = 0,
      finished = 0
    for (const i of order) {
      const n = d.blocks[i],
        s = stats[i],
        children = out[i],
        cap = n.capacity * n.copies
      const down = scenario === 'Outage' && t >= 20 && t < 35 && n.id === failed
      const received = arrivals[i],
        work = received + s.waiting,
        done = down ? 0 : Math.min(work, cap)
      s.waiting = n.kind === 'Queue' ? Math.min(work - done, cap * 10) : 0
      const lost = work - done - s.waiting
      const hits = n.kind === 'Cache' ? (done * n.hit) / 100 : 0
      s.received += received
      s.processed += done
      s.dropped += lost
      s.hit += hits
      s.peak = Math.max(s.peak, received / cap)
      s.maxQueue = Math.max(s.maxQueue, s.waiting)
      dropped += lost
      waiting += s.waiting
      finished += children.length ? hits : done
      for (const j of children)
        arrivals[j] +=
          (done - hits) / (n.kind === 'Balancer' ? children.length : 1)
    }
    timeline.push({ demand, dropped, waiting, finished })
  }
  return { stats, timeline, source: entry.name }
}
