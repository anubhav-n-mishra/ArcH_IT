import { useState, useRef, useEffect } from 'react'
import {
  block,
  defaults,
  scenarios,
  requestPath,
  simulate,
  validDrawing,
  type Drawing,
  type Kind,
  type Block,
} from './simulator'
import { useProgress, update, byId, link, useMotion } from './store'
import { questions, domains } from './catalog'
import { CopyPrompt } from './Reader'
import { Download, Plus, Trash2, Undo2 } from 'lucide-react'

function seed(lld: boolean): Drawing {
  return lld
    ? {
        blocks: [
          {
            ...block(0, 60, 65, 'Class', 'Order'),
            details: 'id, status, lines\nadd(item), total()',
          },
          {
            ...block(1, 520, 65, 'Class', 'LineItem'),
            details: 'quantity, price\nsubtotal()',
          },
          {
            ...block(2, 60, 312, 'Interface', 'Payment'),
            details: 'charge(id, amount)',
          },
          {
            ...block(3, 520, 312, 'Class', 'CardPayment'),
            details: 'provider\ncharge(id, amount)',
          },
        ],
        wires: [
          { from: 0, to: 1, label: 'holds 1..*' },
          { from: 0, to: 2, label: 'uses' },
          { from: 3, to: 2, label: 'implements' },
        ],
      }
    : {
        blocks: [
          block(0, 42, 200, 'Client', 'Browser'),
          block(1, 340, 200, 'Service', 'Catalog API'),
          block(2, 636, 200, 'Database', 'Product store'),
        ],
        wires: [
          { from: 0, to: 1, label: 'GET /items' },
          { from: 1, to: 2, label: 'read' },
        ],
      }
}
function download(text: string, ext: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([text], {
      type: ext === 'svg' ? 'image/svg+xml' : 'application/json',
    }),
  )
  a.download = 'arch-it-design.' + ext
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const count = (v: number) => Math.round(v).toLocaleString('en-US')
function Traffic({ drawing: d }: { drawing: Drawing }) {
  const [second, seek] = useState(0)
  const [playing, play] = useState(false)
  const motion = useMotion()
  const [rate, setRate] = useState(600),
    [scenario, choose] = useState('Steady'),
    [target, setTarget] = useState(-1),
    [run, setRun] = useState(false)

  const { drawing, excluded } = requestPath(d)
  const [forward, limit] = useState(false)
  const options = forward ? drawing.blocks : d.blocks
  const failed = options.some((b) => b.id === target)
    ? target
    : (options[1]?.id ?? -1)
  const result = run
    ? simulate(forward ? drawing : d, rate, scenario, failed)
    : null
  const stats = result?.stats,
    line = result?.timeline,
    peak = line
      ? Math.max(
          1,
          ...line.map((l) => Math.max(l.demand, l.dropped, l.finished)),
        )
      : 1
  useEffect(() => {
    if (!motion || !line || second === 59) {
      play(false)
      return
    }
    if (!playing) return
    const timer = setTimeout(() => seek(second + 1), 220)
    return () => clearTimeout(timer)
  }, [motion, playing, second, !!line])
  const worst = stats
    ?.slice()
    .sort((a, b) => b.dropped - a.dropped || b.peak - a.peak)[0]
  return (
    <section className="panel sheet traffic">
      <div className="eyebrow">60 seconds · Local model</div>
      <h2>Load simulator</h2>
      <p>
        Predict the first bottleneck, then change one setting. Results update
        live after your first run. All traffic is imaginary.
      </p>
      <div className="toolbar">
        <label>
          Scenario
          <select value={scenario} onChange={(e) => choose(e.target.value)}>
            {scenarios.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Work units / second
          <input
            className="field"
            type="number"
            min={1}
            max={1000000}
            value={rate}
            onChange={(e) =>
              setRate(
                Math.min(1000000, Math.max(0, Math.round(+e.target.value))),
              )
            }
          />
        </label>
        {scenario === 'Outage' && (
          <label>
            Fail at 20 s
            <select value={failed} onChange={(e) => setTarget(+e.target.value)}>
              {options.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <button
          disabled={!rate}
          className="primary"
          onClick={() => setRun(true)}
        >
          Run simulation →
        </button>
      </div>
      <p>
        {
          [
            'Constant arrival rate.',
            '4× load for 15 seconds.',
            'A wave of messages from 35% to 165% of the base rate.',
            '15 seconds of tasks arrive together every 15 seconds.',
            'A synthetic 16× spike for 20 seconds. No network requests.',
            'The chosen block stops processing work for 15 seconds.',
          ][scenarios.indexOf(scenario)]
        }
      </p>
      {excluded.length > 0 && (
        <div className="brief">
          <p>
            For a single pass from{' '}
            {drawing.blocks.find((n) => n.kind === 'Client')?.name ??
              drawing.blocks[0]?.name}
            , exclude these components or connections from the model only.{' '}
            {excluded.join(', ')}.
          </p>
          <label>
            <input
              type="checkbox"
              checked={forward}
              onChange={(e) => {
                limit(e.target.checked)
                setTarget(-1)
              }}
            />{' '}
            Simulate the forward path only
          </label>
        </div>
      )}
      {result?.error && <p role="alert">{result.error}</p>}
      {stats && line && worst && (
        <>
          <div className="verdict" role="status">
            <strong>
              {worst.dropped > 0
                ? 'Loss at ' + worst.name
                : worst.peak > 1
                  ? 'Buffer absorbed a peak'
                  : 'No modeled drops'}
            </strong>
            <p>
              {worst.dropped > 0
                ? count(worst.dropped) +
                  ' units lost at this component. ' +
                  (scenario === 'Outage'
                    ? 'Try a queue before the failed block, then check whether it drains.'
                    : 'Try adding a replica or reducing incoming work with a cache on reads.')
                : 'The highest peak is ' +
                  Math.round(worst.peak * 100) +
                  '% of capacity at ' +
                  worst.name +
                  '. Test the next burst and check spare capacity.'}{' '}
              {count(line[59].waiting)} units still queued at 60 s.
            </p>
          </div>
          <svg
            viewBox="0 0 720 124"
            role="img"
            aria-label="Arrivals, completions and losses over sixty seconds"
            width="100%"
          >
            {[4, 34, 64, 94, 120].map((y) => (
              <path key={y} d={'M0 ' + y + 'h720'} stroke="var(--edge)" />
            ))}
            {(['dropped', 'finished', 'demand'] as const).map((key, i) => (
              <polyline
                key={key}
                points={line
                  .map(
                    (l, k) => k * 12.15 + ',' + (119 - (112 * l[key]) / peak),
                  )
                  .join(' ')}
                stroke={['#ef542f', '#149683', 'currentColor'][i]}
                strokeWidth={i === 2 ? 1.6 : 3}
                strokeDasharray={i === 2 ? '6 4' : ''}
                fill="none"
              />
            ))}
            <line
              x1={second * 12.15}
              x2={second * 12.15}
              y1={0}
              y2={124}
              stroke="var(--teal)"
              strokeWidth={2}
            />
          </svg>
          <div className="playhead">
            {motion && (
              <button
                className="secondary"
                onClick={() => {
                  if (second === 59) seek(0)
                  play(!playing)
                }}
              >
                {playing
                  ? 'Pause trace'
                  : second === 59
                    ? 'Replay trace'
                    : 'Play trace'}
              </button>
            )}
            <input
              aria-label="Simulation second"
              type="range"
              min={0}
              max={59}
              value={second}
              onChange={(e) => {
                play(false)
                seek(+e.target.value)
              }}
            />
            <span>
              {second}–{second + 1} s
            </span>
            <p>
              Arrivals {count(line[second].demand)} · Finished{' '}
              {count(line[second].finished)} · Waiting{' '}
              {count(line[second].waiting)} · Dropped{' '}
              {count(line[second].dropped)}
            </p>
          </div>
          <div className="toolbar legend">
            <span>0–60 s · peak {count(peak)}/s</span>
            <b>┄ Incoming {count(line.reduce((a, b) => a + b.demand, 0))}</b>
            <b style={{ color: 'var(--teal)' }}>
              ━ Terminal work {count(line.reduce((a, b) => a + b.finished, 0))}
            </b>
            <b style={{ color: 'var(--lav)' }}>
              ━ Dropped {count(line.reduce((a, b) => a + b.dropped, 0))}
            </b>
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {[
                    'Component',
                    'Received',
                    'Processed',
                    'Peak load',
                    'Max queued',
                    'Dropped',
                  ].map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {stats.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{count(s.received)}</td>
                    <td>{count(s.processed)}</td>
                    <td>{count(100 * s.peak)}%</td>
                    <td>{count(s.maxQueue)}</td>
                    <td>{count(s.dropped)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <details>
        <summary>How to read the model</summary>
        <p>
          The first client, or the first block if there is no client, generates
          work. Arrows point downstream. Each second, available capacity equals
          copies × units per copy. Queues hold ten seconds of capacity. Other
          blocks drop excess immediately. A balancer divides work evenly, a
          cache completes hits locally, and other branches each receive a full
          copy. Terminal work counts cache hits and leaf operations. Fan-out can
          produce several operations per request. Loops and disconnected blocks
          need editing. Class diagrams need an explicit request path to
          simulate. This estimate omits latency, retries, data correctness and
          real network behavior.
        </p>
      </details>
    </section>
  )
}

export function Playground({ id }: { id?: string }) {
  const p = useProgress(),
    q = questions.find((q) => q.id === id),
    domain = domains.find((d) => 'domain-' + d.num === id)
  const key =
      id &&
      /^[a-z0-9-]{1,60}$/i.test(id) &&
      !Object.hasOwn(Object.prototype, id)
        ? id
        : 'hld',
    lld = key === 'lld' || q?.kind === 'LLD'
  const lesson = byId(key.replace(/^(sketch|reference)-/, ''))
  const [d, set] = useState<Drawing>(() => p.projects[key] ?? seed(lld))
  const [selected, pick] = useState(d.blocks[0]?.id ?? -1),
    [history, past] = useState<Drawing[]>([])
  const svg = useRef<SVGSVGElement>(null)
  const [fit, fitView] = useState(false)
  const drag = useRef<{
    id: number
    x: number
    y: number
    old: Drawing
  } | null>(null)
  const n = d.blocks.find((b) => b.id === selected)
  function save(next: Drawing, old = d) {
    if (!validDrawing(next)) {
      alert(
        'Check the diagram. Use up to 40 blocks, 120 unique arrows and valid settings.',
      )
      return
    }
    past((h) => [...h.slice(-29), old])
    set(next)
    update({ projects: { ...p.projects, [key]: next } }, true)
  }
  function modify(change: Partial<Block>) {
    save({
      ...d,
      blocks: d.blocks.map((b) => (b === n ? { ...b, ...change } : b)),
    })
  }
  function point(e: React.PointerEvent) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    )
  }
  function add(kind: Kind) {
    const id = Math.max(-1, ...d.blocks.map((b) => b.id)) + 1
    const spots = Array.from({ length: 20 }, (_, i) => ({
      x: 8 + (i % 5) * 166,
      y: 10 + Math.floor(i / 5) * 132,
    }))
    const pos = spots.find((s) =>
      d.blocks.every(
        (b) => Math.abs(b.x - s.x) > 160 || Math.abs(b.y - s.y) > 102,
      ),
    ) ?? { x: 320, y: 30 }
    save({ ...d, blocks: [...d.blocks, block(id, pos.x, pos.y, kind)] })
    pick(id)
  }
  const title =
    q?.question ??
    domain?.title ??
    lesson?.title ??
    (key === 'hld'
      ? 'High-level design'
      : key === 'lld'
        ? 'Low-level design'
        : key)
  return (
    <>
      <div className="pageHead">
        <div className="eyebrow">
          Design playground · Autosaved on this device
        </div>
        <h1>{title}</h1>
        <p>
          {domain?.exercise ??
            (lld
              ? 'Describe classes, fields and methods. Add relationships such as “owns 1..*” or “implements”.'
              : 'Drag blocks to arrange them. Select a block, then choose a destination to add an arrow.')}
        </p>
        <div className="toolbar">
          <a className="secondary" href="#/playground/hld">
            HLD
          </a>
          <a className="secondary" href="#/playground/lld">
            LLD
          </a>
          <select
            aria-label="Open saved drawing"
            value=""
            onChange={(e) => {
              if (e.target.value)
                location.hash = '/playground/' + e.target.value
            }}
          >
            <option value="">
              Saved drawings ({Object.keys(p.projects).length})
            </option>
            {Object.keys(p.projects).map((k) => (
              <option key={k} value={k}>
                {questions.find((v) => v.id === k)?.question ?? k}
              </option>
            ))}
          </select>
          <button
            className="secondary"
            onClick={() => {
              const name = prompt('Project name (letters, numbers and hyphens)')
              if (
                name &&
                /^[a-zA-Z0-9-]{1,60}$/.test(name) &&
                !Object.hasOwn(Object.prototype, name) &&
                !p.projects[name] &&
                !['hld', 'lld'].includes(name)
              ) {
                update({
                  projects: {
                    ...p.projects,
                    [name]: { blocks: [], wires: [] },
                  },
                })
                location.hash = '/playground/' + name
              } else if (name)
                alert(
                  'Choose an unused name, up to 60 letters, digits or hyphens.',
                )
            }}
          >
            + New drawing
          </button>
          <a
            className="text-link"
            href={
              q
                ? '#/interviews/' + key
                : lesson
                  ? link(lesson.id)
                  : domain
                    ? '#/matrix/m' + domain.num + '-1'
                    : '#/start/4'
            }
          >
            {q || lesson || domain ? 'Back to exercise' : 'Drawing guide'} ↗
          </a>
        </div>
      </div>
      <section className="panel editor">
        <div className="toolbar">
          <select
            value=""
            aria-label="Add a block"
            onChange={(e) => add(e.target.value as Kind)}
          >
            <option value="" disabled>
              ＋ Add block
            </option>
            {Object.keys(defaults).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <button
            disabled={!history.length}
            onClick={() => {
              const prev = history.at(-1)!
              past(history.slice(0, -1))
              set(prev)
              pick(prev.blocks[0]?.id ?? -1)
              update({ projects: { ...p.projects, [key]: prev } })
            }}
          >
            <Undo2 size={15} /> Undo
          </button>
          <button
            onClick={() => {
              save(seed(!!lld))
              pick(0)
            }}
          >
            Reset template
          </button>
          <button
            onClick={() =>
              download(
                new XMLSerializer().serializeToString(svg.current!),
                'svg',
              )
            }
          >
            <Download size={15} /> SVG
          </button>
          <button onClick={() => download(JSON.stringify(d, null, 2), 'json')}>
            Save JSON
          </button>
          <button
            className="fitToggle"
            aria-pressed={fit}
            onClick={() => fitView(!fit)}
          >
            {fit ? 'Actual size' : 'Fit diagram'}
          </button>
          <label className="file">
            Import JSON
            <input
              type="file"
              accept=".json"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                try {
                  if (f.size > 500000) throw Error()
                  const value = JSON.parse(await f.text())
                  if (!validDrawing(value)) throw Error()
                  save(value)
                  pick(value.blocks[0]?.id ?? -1)
                } catch {
                  alert('Choose an ArcH IT diagram JSON file.')
                }
              }}
            />
          </label>
        </div>
        <div className="workspace">
          <div
            className={'canvas scroll' + (fit ? ' fit' : '')}
            role="region"
            aria-label="Architecture drawing"
            tabIndex={0}
          >
            <svg
              viewBox="0 0 850 540"
              ref={svg}
              xmlns="http://www.w3.org/2000/svg"
              fontFamily="Arial, sans-serif"
              onPointerMove={(e) => {
                const move = drag.current
                if (!move) return
                const pt = point(e)
                set({
                  ...d,
                  blocks: d.blocks.map((b) =>
                    b.id === move.id
                      ? {
                          ...b,
                          x: Math.min(
                            680,
                            Math.max(0, Math.round(pt.x - move.x)),
                          ),
                          y: Math.min(
                            430,
                            Math.max(0, Math.round(pt.y - move.y)),
                          ),
                        }
                      : b,
                  ),
                })
              }}
              onLostPointerCapture={() => {
                const move = drag.current
                if (move && move.old !== d) save(d, move.old)
                drag.current = null
              }}
            >
              <defs>
                <pattern
                  id="dots"
                  width="18"
                  height="18"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="3" cy="3" r="1" fill="#d4d4cd" />
                </pattern>
                <marker
                  id="arrowhead"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto"
                >
                  <path fill="#303634" d="M0 0L10 5L0 10Z" />
                </marker>
              </defs>
              <rect width="850" height="540" fill="#f8f8f4" />
              <rect width="850" height="540" fill="url(#dots)" />
              {!d.blocks.length && (
                <text textAnchor="middle" x="425" y="265">
                  Choose “Add block” to start drawing.
                </text>
              )}
              {d.wires.map((w) => {
                const a = d.blocks.find((b) => b.id === w.from)!,
                  b = d.blocks.find((b) => b.id === w.to)!
                const dx = b.x - a.x,
                  dy = b.y - a.y,
                  t = Math.min(
                    0.49,
                    1 / Math.max(Math.abs(dx) / 82, Math.abs(dy) / 51),
                  )
                return (
                  <g key={a.id + '-' + b.id}>
                    <line
                      x1={a.x + 80 + t * dx}
                      y1={a.y + 50 + t * dy}
                      x2={b.x + 80 - t * dx}
                      y2={b.y + 50 - t * dy}
                      stroke="#303634"
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                    <text
                      x={a.x + 80 + dx / 2}
                      y={a.y + 42 + dy / 2}
                      textAnchor="middle"
                      fontSize="13"
                      stroke="#f8f8f4"
                      strokeWidth="5"
                      paintOrder="stroke"
                    >
                      {w.label}
                    </text>
                  </g>
                )
              })}
              {d.blocks.map((b) => (
                <g
                  key={b.id}
                  transform={'translate(' + b.x + ' ' + b.y + ')'}
                  tabIndex={0}
                  role="button"
                  aria-label={b.name + ', select or move with arrow keys'}
                  aria-pressed={b.id === selected}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      pick(b.id)
                      return
                    }
                    const dx =
                      Number(e.key === 'ArrowRight') -
                      Number(e.key === 'ArrowLeft')
                    const dy =
                      Number(e.key === 'ArrowDown') -
                      Number(e.key === 'ArrowUp')
                    if (!dx && !dy) return
                    e.preventDefault()
                    pick(b.id)
                    const x = Math.max(0, Math.min(680, b.x + dx * 10))
                    const y = Math.max(0, Math.min(430, b.y + dy * 10))
                    if (b.x !== x || b.y !== y)
                      save({
                        ...d,
                        blocks: d.blocks.map((item) =>
                          item.id === b.id ? { ...b, x, y } : item,
                        ),
                      })
                  }}
                  style={{ cursor: 'grab', touchAction: 'none' }}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId)
                    const pt = point(e)
                    drag.current = {
                      id: b.id,
                      x: pt.x - b.x,
                      y: pt.y - b.y,
                      old: d,
                    }
                    pick(b.id)
                  }}
                >
                  <rect
                    width="160"
                    height="100"
                    rx="9"
                    fill="white"
                    stroke={n === b ? '#ee5423' : '#393d39'}
                    strokeWidth={n === b ? 3 : 1.5}
                  />
                  <text x="11" y="21" fill="#b3431a" fontSize="12">
                    {b.kind.toUpperCase()} · {b.copies}×
                  </text>
                  <text
                    x="11"
                    y="44"
                    fontSize="16"
                    fontWeight="bold"
                    textLength={b.name.length > 16 ? 139 : undefined}
                    lengthAdjust="spacingAndGlyphs"
                  >
                    {b.name}
                  </text>
                  <path d="M0 54H160" stroke="#dfdfda" />
                  {(b.details || count(b.capacity) + ' / s each')
                    .split('\n')
                    .slice(0, 2)
                    .map((s, i) => (
                      <text
                        key={i}
                        x="10"
                        y={72 + 17 * i}
                        fontSize="13"
                        textLength={s.length > 20 ? 139 : undefined}
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {s}
                      </text>
                    ))}
                </g>
              ))}
            </svg>
          </div>
          <div className="inspector">
            <label>
              Selected block
              <select value={selected} onChange={(e) => pick(+e.target.value)}>
                <option value="-1">Select a block</option>
                {d.blocks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} · {b.id}
                  </option>
                ))}
              </select>
            </label>
            {n && (
              <>
                <label>
                  Name
                  <input
                    maxLength={40}
                    value={n.name}
                    onChange={(e) => modify({ name: e.target.value })}
                  />
                </label>
                <label>
                  Role
                  <select
                    value={n.kind}
                    onChange={(e) => {
                      const kind = e.target.value as Kind
                      modify({ kind, capacity: defaults[kind] })
                    }}
                  >
                    {Object.keys(defaults).map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <div className="pair">
                  {(
                    [
                      'capacity',
                      'copies',
                      ...(n.kind === 'Cache' ? ['hit'] : []),
                    ] as const
                  ).map((k) => {
                    const key = k as 'capacity' | 'copies' | 'hit'
                    const min = k === 'hit' ? 0 : 1,
                      max = k === 'capacity' ? 1000000 : 100
                    return (
                      <label key={k}>
                        {k === 'capacity'
                          ? 'Units / s'
                          : k === 'hit'
                            ? 'Hit %'
                            : 'Copies'}
                        <input
                          type="number"
                          min={min}
                          max={max}
                          value={n[key]}
                          onChange={(e) =>
                            modify({
                              [key]: Math.max(
                                min,
                                Math.min(max, Math.round(+e.target.value)),
                              ),
                            })
                          }
                        />
                      </label>
                    )
                  })}
                </div>
                <label>
                  Fields / methods · two lines
                  <textarea
                    rows={2}
                    maxLength={160}
                    placeholder={'id, price\ntotal()'}
                    value={n.details}
                    onChange={(e) =>
                      modify({
                        details: e.target.value
                          .split('\n')
                          .slice(0, 2)
                          .join('\n'),
                      })
                    }
                  />
                </label>
                <label>
                  Connect to
                  <select
                    value=""
                    onChange={(e) =>
                      save({
                        ...d,
                        wires: [
                          ...d.wires,
                          { from: n.id, to: +e.target.value, label: '' },
                        ],
                      })
                    }
                  >
                    <option value="" disabled>
                      Choose destination
                    </option>
                    {d.blocks
                      .filter(
                        (b) =>
                          b !== n &&
                          !d.wires.some(
                            (w) => w.from === n.id && w.to === b.id,
                          ),
                      )
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} · {b.id}
                        </option>
                      ))}
                  </select>
                </label>
                {d.wires
                  .filter((w) => w.from === n.id)
                  .map((w) => (
                    <label key={w.to}>
                      → {d.blocks.find((b) => b.id === w.to)?.name}
                      <span className="flex">
                        <input
                          placeholder="Arrow label"
                          maxLength={80}
                          value={w.label}
                          onChange={(e) =>
                            save({
                              ...d,
                              wires: d.wires.map((x) =>
                                x === w ? { ...w, label: e.target.value } : x,
                              ),
                            })
                          }
                        />
                        <button
                          title="Remove arrow"
                          onClick={() =>
                            save({
                              ...d,
                              wires: d.wires.filter((x) => x !== w),
                            })
                          }
                        >
                          ×
                        </button>
                      </span>
                    </label>
                  ))}
                <button
                  className="text-link"
                  onClick={() => {
                    save({
                      blocks: d.blocks.filter((b) => b !== n),
                      wires: d.wires.filter(
                        (w) => w.from !== n.id && w.to !== n.id,
                      ),
                    })
                    pick(-1)
                  }}
                >
                  <Trash2 size={15} /> Remove block
                </button>
              </>
            )}
          </div>
        </div>
      </section>
      <Traffic drawing={d} />
      <CopyPrompt
        title={title}
        context="Ask me to explain my diagram, then review dependencies, bottlenecks and failure modes with me."
      />
    </>
  )
}
