import { RotateCcw, Square, ChartColumn } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { bounds, choices, traffic, type Settings } from './profiles'
import { type Drawing } from './simulator'
import { createEngine, type Frame } from './engine'
import {
  assess,
  challenges,
  gradeDesign,
  summarize,
  type Row,
} from './scenarios'
import './experiment.css'

export function downloadFile(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'arch-it-' + name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export function Fields({
  values,
  change,
}: {
  values: Settings
  change: (value: Settings) => void
}) {
  return (
    <div className="paramGrid">
      {Object.entries(values).map(([k, v]) => {
        const [min, max] = bounds(k)
        const label = k.replace(/([a-z])([A-Z])/g, '$1 $2')
        return (
          <label key={k}>
            {(
              {
                rps: 'Requests / s',
                step: 'Step (s)',
                duration: 'Duration (s)',
                target: 'Fault target ID',
                users: 'Concurrent users',
                growthPerSec: 'Growth / s',
                requestsPerUser: 'Requests / user / s',
                weight: 'Route weight',
                min: 'Min units',
                max: 'Max units',
                threshold: 'Scale threshold',
                custom: 'Custom RPS sequence',
                entries: 'Cache entries',
                keys: 'Working set keys',
                maxAttempts: 'Message retries',
                retries: 'Request retries',
                diskMBps: 'Disk MB / s',
                networkMbps: 'Network Mb / s',
                bandwidthMbps: 'Bandwidth Mb / s',
              } as Record<string, string>
            )[k] ?? label}
            {choices[k] ? (
              <select
                value={v}
                onChange={(e) => change({ [k]: e.target.value })}
              >
                {choices[k].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : k === 'custom' ? (
              <input
                key={v}
                defaultValue={v}
                maxLength={512}
                onBlur={(e) => {
                  if (/^\d{1,8}(,\d{1,8})*$/.test(e.target.value))
                    change({ custom: e.target.value })
                  else {
                    alert('Enter comma-separated whole rates, one per second.')
                    e.target.value = String(v)
                  }
                }}
              />
            ) : (
              <input
                type="number"
                min={min}
                max={max}
                step={k === 'step' ? 0.1 : 1}
                value={v}
                onChange={(e) =>
                  change({
                    [k]: Math.min(
                      max,
                      Math.max(
                        min,
                        k === 'step'
                          ? Number(e.target.value)
                          : Math.round(+e.target.value),
                      ),
                    ),
                  })
                }
              />
            )}
          </label>
        )
      })}
    </div>
  )
}
type Run = {
  engine: ReturnType<typeof createEngine>
  rows: Row[]
  history: Frame['stats'][]
  events: { time: number; d: Drawing; manual: number[] }[]
}
export function useLive(d: Drawing) {
  const current = useRef<Run | null>(null)
  const [frame, show] = useState<Frame>(),
    [status, set] = useState('idle'),
    [speed, pace] = useState(5),
    [manual, inject] = useState<number[]>([]),
    [error, warn] = useState('')
  const latest = useRef({ d, manual })
  latest.current = { d, manual }
  const topology = JSON.stringify([
    d.blocks.map((b) => [b.id, b.kind]),
    d.wires.map((w) => [w.from, w.to]),
  ])
  useEffect(() => {
    current.current = null
    show(undefined)
    set('idle')
    inject([])
    warn('')
  }, [topology])
  function start() {
    try {
      current.current = {
        engine: createEngine(d),
        rows: [],
        history: [],
        events: [],
      }
      show(undefined)
      warn('')
      set('playing')
    } catch (e) {
      warn(String(e))
      set('idle')
    }
  }
  const step = d.simulation?.step ?? 1
  useEffect(() => {
    if (status !== 'playing') return
    // Batch short steps, but yield to input and rendering within 8 ms.
    const batch = Math.ceil((speed * 0.05) / step)
    const timer = setInterval(
      () => {
        const run = current.current
        if (!run) return
        try {
          const { d, manual } = latest.current
          const prev = run.events.at(-1)
          if (prev?.d !== d || prev.manual !== manual)
            run.events.push({ time: run.rows.at(-1)?.time ?? 0, d, manual })
          const deadline = performance.now() + 8
          for (let i = 0; i < batch; i++) {
            if (
              (run.rows.at(-1)?.time ?? 0) >=
              (d.simulation?.duration ?? traffic.duration)
            ) {
              set('finished')
              break
            }
            const f = run.engine.step(d, manual)
            run.rows.push({ ...f.metrics, time: f.time, dt: f.dt })
            run.history.push(f.stats)
            show(f)
            if (f.time >= (d.simulation?.duration ?? traffic.duration) - 1e-8) {
              set('finished')
              break
            }
            if (performance.now() >= deadline) break
          }
        } catch (e) {
          warn(String(e))
          set('stopped')
        }
      },
      (1000 * batch * step) / speed,
    )
    return () => clearInterval(timer)
  }, [status, speed, step])
  return {
    frame,
    status,
    set,
    speed,
    pace,
    manual,
    inject,
    error,
    start,
    run: current.current,
  }
}
type Live = ReturnType<typeof useLive>
const fmt = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: 2 })
const storage = 'arch-it/runs/v2'
type Saved = { title: string; rows: Row[] }
function load(): Saved[] {
  try {
    const a = JSON.parse(localStorage.getItem(storage) ?? '[]')
    return Array.isArray(a)
      ? a.filter(
          (x) =>
            typeof x?.title === 'string' &&
            Array.isArray(x.rows) &&
            x.rows.every((r: Row) => r && Number.isFinite(r.time)),
        )
      : []
  } catch {
    return []
  }
}
export function Controls({
  onAnalytics,
  d,
  save,
  live,
}: {
  d: Drawing
  save: (d: Drawing) => void
  live: Live
  onAnalytics: () => void
}) {
  const o = { ...traffic, ...d.simulation }
  const { frame: f, status, set, start, speed, pace, error } = live
  return (
    <div className="labControls">
      <div className="toolbar">
        <strong>
          <span>Experiment · {status} · </span> {fmt(f?.time ?? 0)} /{' '}
          {o.duration} s
        </strong>
        {status === 'playing' ? (
          <button onClick={() => set('paused')}>Pause</button>
        ) : status === 'paused' ? (
          <button className="primary" onClick={() => set('playing')}>
            Resume
          </button>
        ) : (
          <button className="primary" onClick={start}>
            Play
          </button>
        )}
        <button aria-label="Restart" title="Restart" onClick={start}>
          <RotateCcw size={16} />
          <span>Restart</span>
        </button>
        <button
          aria-label="Stop"
          title="Stop"
          disabled={!['playing', 'paused'].includes(status)}
          onClick={() => set('stopped')}
        >
          <Square size={15} />
          <span>Stop</span>
        </button>
        <label>
          <span>Speed</span>
          <select
            aria-label="Speed"
            value={speed}
            onChange={(e) => pace(+e.target.value)}
          >
            {[0.5, 1, 2, 5, 10, 25, 50].map((x) => (
              <option key={x} value={x}>
                {x}×
              </option>
            ))}
          </select>
        </label>
        <a
          href="#metrics"
          aria-label="Analytics"
          title="Analytics"
          onClick={(e) => {
            e.preventDefault()
            onAnalytics()
            requestAnimationFrame(() =>
              document.getElementById('metrics')?.scrollIntoView(),
            )
          }}
        >
          <ChartColumn size={18} />
          <span>Analytics ↓</span>
        </a>
      </div>
      <details>
        <summary>
          Traffic & failures · {o.pattern} ·{' '}
          {fmt(o.users ? o.users * o.requestsPerUser : o.rps)}/s
        </summary>
        <div className="trafficSettings">
          <p>
            Users × requests per user per second overrides RPS when users &gt;
            0. Remaining traffic is writes. Custom rates repeat once per second.
            Target uses the block ID. Region applies to regional outages.
            Restart to reseed. Topology edits reset the experiment.
          </p>
          <Fields
            values={o}
            change={(v) => save({ ...d, simulation: { ...o, ...v } })}
          />
        </div>
      </details>
      {error && <p role="alert">{error}</p>}
      {f?.excluded.length ? (
        <p>Excluded from this run · {f.excluded.join(', ')}</p>
      ) : null}
    </div>
  )
}
const units: Record<string, string> = {
  incoming: '/s',
  success: '/s',
  failed: '/s',
  dropped: '/s',
  backgroundLoss: '/s',
  cpu: '%',
  memory: '%',
  database: '%',
  availability: '%',
  p50: ' ms',
  p95: ' ms',
  p99: ' ms',
}
function chart(rows: Row[], k: keyof Row, peak: number) {
  const end = rows.at(-1)?.time || 1
  const stride = Math.max(1, Math.floor(rows.length / 300))
  const points = []
  for (let i = 0; i < rows.length; i += stride) {
    let high = rows[i]
    for (let j = i + 1; j < Math.min(rows.length, i + stride); j++)
      if (rows[j][k] > high[k]) high = rows[j]
    points.push((300 * high.time) / end + ',' + (66 - (62 * high[k]) / peak))
  }
  return '0,' + (66 - (62 * rows[0][k]) / peak) + ' ' + points.join(' ')
}
export function Dashboard({ live, d }: { live: Live; d: Drawing }) {
  const { frame: f, run, status } = live
  const [saved, remember] = useState(load),
    [compare, choose] = useState(-1),
    [challenge, pick] = useState(0),
    [grade, report] = useState('')
  const rows = run?.rows ?? [],
    other = saved[compare]?.rows ?? []
  const a = summarize(rows)
  const finished = status === 'stopped' || status === 'finished'
  function store() {
    const next = [
      {
        title: new Date().toLocaleString() + ' · ' + fmt(a.throughput) + '/s',
        rows: [...rows],
      },
      ...saved,
    ].slice(0, 5)
    try {
      localStorage.setItem(storage, JSON.stringify(next))
      remember(next)
      choose(-1)
    } catch {
      alert('Local storage full. Export results instead.')
    }
  }
  return (
    <section className="panel sheet experiment" id="metrics">
      <div className="eyebrow">Local estimates · Not production benchmarks</div>
      <h2>Experiment results</h2>
      {f && run ? (
        <>
          <p>
            {fmt(a.ok)} of {fmt(a.total)} request equivalents completed ·{' '}
            {fmt(a.throughput)}/s average · peak interval p95 ≈ {fmt(a.peakP95)}{' '}
            ms
          </p>
          <div className="toolbar">
            <button onClick={store}>Save run</button>
            <select
              aria-label="Compare runs"
              value={compare}
              onChange={(e) => choose(+e.target.value)}
            >
              <option value={-1}>Compare with saved run</option>
              {saved.map((x, i) => (
                <option key={i} value={i}>
                  {x.title}
                </option>
              ))}
            </select>
            <button
              onClick={() =>
                downloadFile(
                  new Blob(
                    [
                      JSON.stringify({
                        rows,
                        nodes: run.history,
                        events: run.events,
                        excluded: f.excluded,
                      }),
                    ],
                    { type: 'application/json' },
                  ),
                  'run.json',
                )
              }
            >
              Results JSON
            </button>
            <button
              onClick={() =>
                downloadFile(
                  new Blob(
                    [
                      [
                        Object.keys(rows[0]).join(','),
                        ...rows.map((r) => Object.values(r).join(',')),
                      ].join('\n'),
                    ],
                    { type: 'text/csv' },
                  ),
                  'metrics.csv',
                )
              }
            >
              Metrics CSV
            </button>
            <button onClick={() => window.print()}>Print / PDF</button>
          </div>
          <p>
            0–{fmt(f.time)} s · each graph scales from zero to its peak. Long
            runs show peak samples per window.{' '}
            {other.length
              ? 'Orange shows the saved run stretched to the same width.'
              : ''}{' '}
            Latencies approximate weighted completion paths. CPU and memory show
            mean percentages.
          </p>
          {other.length > 0 && (
            <p>
              Saved baseline · {fmt(summarize(other).throughput)}/s ·{' '}
              {fmt(summarize(other).peakP95)} ms peak p95 ·{' '}
              {fmt(summarize(other).availability)}% completed · $
              {fmt(summarize(other).cost)}/h
            </p>
          )}
          <div className="charts">
            {(Object.keys(f.metrics) as (keyof Frame['metrics'])[]).map((k) => {
              const max = Math.max(
                0.001,
                ...rows.map((r) => r[k]),
                ...other.map((r) => r[k]),
              )
              return (
                <div key={k}>
                  <small>{k.replace(/([a-z])([A-Z])/g, '$1 $2')}</small>
                  <strong>
                    {fmt(f.metrics[k])}
                    {units[k]}
                  </strong>
                  <svg
                    viewBox="0 0 300 70"
                    role="img"
                    aria-label={k + ' peak ' + fmt(max)}
                  >
                    <title>Peak {fmt(max)}</title>
                    {other.length > 0 && (
                      <polyline
                        points={chart(other, k, max)}
                        fill="none"
                        stroke="#e86a34"
                        strokeWidth="3"
                      />
                    )}
                    <polyline
                      points={chart(rows, k, max)}
                      fill="none"
                      stroke="var(--teal)"
                      strokeWidth="3"
                    />
                  </svg>
                </div>
              )
            })}
          </div>
          {finished && (
            <>
              <h3>Architecture assessment</h3>
              <ul>
                {assess(run.history, rows, run.events.at(-1)!.d).map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </>
          )}
        </>
      ) : (
        <p>
          Play the diagram above to trace throughput, resource use and failure
          propagation.
        </p>
      )}
      <details>
        <summary>Model assumptions</summary>
        <p>
          Fixed steps use fractional traffic. The first client is the source.
          Loops and unreachable nodes are excluded. Each synchronous fan-out
          branch gets a share of completion credit. Merged inputs pool work and
          average elapsed time. Async dispatch completes at the sender and
          downstream losses count separately. Percentiles weight successful
          batches, so they do not model individual tail jitter. Availability is
          the success share of resolved work. Prices are illustrative per
          provisioned unit per hour.
        </p>
      </details>
      <div className="designChallenges">
        <h3>Design challenges</h3>
        <select
          aria-label="Challenge"
          value={challenge}
          onChange={(e) => {
            pick(+e.target.value)
            report('')
          }}
        >
          {challenges.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <p>
          Use synchronous paths from Client through{' '}
          {challenge === 2
            ? 'Queue → Worker → Notification Service'
            : 'Service → Database'}
          .{' '}
          {
            [
              '90% reads. Try caching reads.',
              'All writes. Primary fails at 20 s for 15 s.',
              'All writes. Drain all work within 100 seconds.',
            ][challenge]
          }{' '}
          Parallel paths are allowed. Stock capacity limits apply. A 25% stress
          test checks scaling. Extra instances and replicas consume budget.
        </p>
        <button
          className="secondary"
          onClick={() => {
            try {
              const g = gradeDesign(d, challenge)
              report(
                g.score +
                  '/100 · ' +
                  fmt(g.ok) +
                  ' completed · ' +
                  fmt(g.peakP95) +
                  ' ms peak p95 · $' +
                  fmt(g.cost) +
                  '/h · ' +
                  Object.entries(g.scores)
                    .map(([k, x]) => k + ' ' + fmt(100 * Math.min(1, x)) + '%')
                    .join(' · '),
              )
            } catch (e) {
              report(String(e))
            }
          }}
        >
          Evaluate design
        </button>
        <p role="status">{grade}</p>
      </div>
    </section>
  )
}
