import { Fields, Controls, Dashboard, useLive } from './Experiment'
import { profiles, settings, linkOptions, kinds } from './profiles'
import { template, templates } from './scenarios'
import { Library, Roles, layout, zones, png } from './DrawingTools'
import { migrate } from './simulator'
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
import { useProgress, update, byId, link } from './store'
import { questions, domains } from './catalog'
import { CopyPrompt } from './Reader'
import './studio.css'
import { useCanvas } from './useCanvas'
import { bound, boxString, extent } from './viewport'
import {
  Download,
  Plus,
  Trash2,
  Undo2,
  Redo2,
  Minus,
  Maximize2,
  Minimize2,
  Scan,
  Settings2,
  X,
  SlidersHorizontal,
  CheckSquare,
} from 'lucide-react'

function seed(lld: boolean): Drawing {
  const portrait = matchMedia(
    '(max-width: 700px) and (orientation: portrait)',
  ).matches
  return lld
    ? {
        blocks: [
          {
            ...block(0, 60, 65, 'Class', 'Order'),
            details: 'id, status, lines\nadd(item), total()',
          },
          {
            ...block(1, portrait ? 340 : 520, 65, 'Class', 'LineItem'),
            details: 'quantity, price\nsubtotal()',
          },
          {
            ...block(2, 60, 312, 'Interface', 'Payment'),
            details: 'charge(id, amount)',
          },
          {
            ...block(3, portrait ? 340 : 520, 312, 'Class', 'CardPayment'),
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
          block(
            0,
            portrait ? 340 : 42,
            portrait ? 0 : 200,
            'Client',
            'Browser',
          ),
          block(
            1,
            portrait ? 340 : 340,
            portrait ? 160 : 200,
            'Service',
            'Catalog API',
          ),
          block(
            2,
            portrait ? 340 : 636,
            portrait ? 320 : 200,
            'Database',
            'Product store',
          ),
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
  const worst = stats
    ?.slice()
    .sort((a, b) => b.dropped - a.dropped || b.peak - a.peak)[0]
  return (
    <section className="panel sheet traffic">
      <div className="eyebrow">60 seconds · Local model</div>
      <h2>Load simulator · Classic</h2>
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
          </svg>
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
  const live = useLive(d)
  const [redo, future] = useState<Drawing[]>([]),
    [extra, multi] = useState<number[]>([]),
    [expanded, expand] = useState(false),
    [hideInspector, hide] = useState(false),
    [panel, open] = useState<'add' | 'tools' | 'inspect' | null>(null),
    [selectMany, toggleMany] = useState(false),
    [snap, grid] = useState(false),
    [collapsed, fold] = useState<string[]>([])
  const editor = useRef<HTMLElement>(null)
  const groups = zones(d.blocks)
  const bounds = extent(d.blocks)
  const hidden = (b: Block) =>
    groups.find((g) => collapsed.includes(g.path) && g.members.includes(b))
  const chosen = (b: Block) => b.id === selected || extra.includes(b.id)
  const n = d.blocks.find((b) => b.id === selected)
  function save(next: Drawing, old = d) {
    next = { ...next, version: 2 }
    if (!validDrawing(next)) {
      alert(
        'Check the diagram. Use up to 40 blocks, 120 unique arrows and valid settings.',
      )
      return
    }
    future([])
    past((h) => [...h.slice(-29), old])
    set(next)
    update({ projects: { ...p.projects, [key]: next } }, true)
  }
  function travel(back: boolean) {
    const stack = back ? history : redo,
      prev = stack.at(-1)
    if (!prev) return
    if (back) {
      past(stack.slice(0, -1))
      future([...redo, d])
    } else {
      future(stack.slice(0, -1))
      past([...history, d])
    }
    canvas.fit()
    set(prev)
    pick(prev.blocks[0]?.id ?? -1)
    multi([])
    update({ projects: { ...p.projects, [key]: prev } })
  }
  function duplicate() {
    const ids = new Map<number, number>()
    let next = Math.max(-1, ...d.blocks.map((b) => b.id))
    const copies = d.blocks.filter(chosen).map((b) => {
      ids.set(b.id, ++next)
      return {
        ...b,
        id: next,
        x: b.x > 650 ? b.x - 30 : b.x + 30,
        y: b.y > 400 ? b.y - 30 : b.y + 30,
      }
    })
    if (!copies.length || copies.length + d.blocks.length > 40) return
    save({
      ...d,
      blocks: [...d.blocks, ...copies],
      wires: [
        ...d.wires,
        ...d.wires
          .filter((w) => ids.has(w.from) && ids.has(w.to))
          .map((w) => ({ ...w, from: ids.get(w.from)!, to: ids.get(w.to)! })),
      ],
    })
    recenter()
    pick(copies[0].id)
    multi(copies.slice(1).map((b) => b.id))
  }
  function remove() {
    const ids = new Set(d.blocks.filter(chosen).map((b) => b.id))
    save({
      ...d,
      blocks: d.blocks.filter((b) => !ids.has(b.id)),
      wires: d.wires.filter((w) => !ids.has(w.from) && !ids.has(w.to)),
    })
    recenter()
    pick(-1)
    multi([])
  }
  const canvas = useCanvas(
    d,
    snap,
    [selected, ...extra],
    set,
    save,
    (id, extend, tap) => {
      if ((extend || (selectMany && tap)) && n && id !== selected) {
        multi(
          extra.includes(id) ? extra.filter((x) => x !== id) : [...extra, id],
        )
        return
      }
      if (!extra.includes(id) && id !== selected) {
        multi([])
        pick(id)
      } else if (tap && !selectMany) {
        multi([])
        pick(id)
      }
      if (tap && !selectMany) hide(false)
      open(
        tap && !selectMany && matchMedia('(max-width:1000px)').matches
          ? 'inspect'
          : null,
      )
    },
  )
  const { view, svg } = canvas
  function recenter() {
    canvas.fit()
    open(null)
    toggleMany(false)
  }
  function toggleExpand() {
    open(null)
    expand(!expanded)
  }
  useEffect(() => {
    if (!expanded) return
    const el = editor.current!
    const outside: Element[] = []
    for (
      let node: Element = el;
      node.parentElement && node !== document.body;
      node = node.parentElement
    ) {
      for (const other of node.parentElement.children)
        if (other !== node && !other.hasAttribute('inert')) {
          outside.push(other)
          other.setAttribute('inert', '')
        }
    }
    svg.current?.focus({ preventScroll: true })
    return () => outside.forEach((x) => x.removeAttribute('inert'))
  }, [expanded, svg])
  useEffect(() => {
    const print = () => {
      open(null)
      expand(false)
      canvas.fit()
    }
    window.addEventListener('beforeprint', print)
    return () => window.removeEventListener('beforeprint', print)
  })
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (panel) open(null)
        else if (expanded) expand(false)
        else {
          multi([])
          toggleMany(false)
        }
        return
      }
      if (
        (e.target as Element)?.closest(
          'input,select,textarea,[contenteditable]',
        )
      )
        return
      const k = e.key.toLowerCase()
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z') travel(!e.shiftKey)
        else if (k === 'y') travel(false)
        else if (k === 'd') duplicate()
        else return
        e.preventDefault()
      } else if (k === 'delete' && n) remove()
      else if (e.target === svg.current) {
        if (k === '+' || k === '=') canvas.zoom(1.25)
        else if (k === '-') canvas.zoom(0.8)
        else if (k === '0') canvas.fit()
        else if (k === 'f') toggleExpand()
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })
  function modify(change: Partial<Block>) {
    save({
      ...d,
      blocks: d.blocks.map((b) => (b === n ? { ...b, ...change } : b)),
    })
  }
  function point(e: { clientX: number; clientY: number }) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      svg.current!.getScreenCTM()!.inverse(),
    )
  }
  function add(kind: Kind, drop?: { x: number; y: number }) {
    if (d.blocks.length >= 40) {
      alert('A drawing supports up to 40 blocks.')
      return
    }
    const id = Math.max(-1, ...d.blocks.map((b) => b.id)) + 1
    const spots = Array.from({ length: 40 }, (_, i) => ({
      x: 8 + (i % 5) * 166,
      y: 10 + Math.floor(i / 5) * 132,
    }))
    spots.sort(
      (a, b) =>
        Math.hypot(a.x + 80 - canvas.current.x, a.y + 50 - canvas.current.y) -
        Math.hypot(b.x + 80 - canvas.current.x, b.y + 50 - canvas.current.y),
    )
    const pos = drop ??
      spots.find((s) =>
        d.blocks.every(
          (b) => Math.abs(b.x - s.x) > 160 || Math.abs(b.y - s.y) > 102,
        ),
      ) ?? { x: 320, y: 30 }
    save({ ...d, blocks: [...d.blocks, block(id, pos.x, pos.y, kind)] })
    if (drop) {
      open(null)
      toggleMany(false)
    } else recenter()
    pick(id)
    multi([])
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
      <div className="pageHead playgroundHead">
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
      <section
        ref={editor}
        className={
          'panel editor studio' +
          (expanded ? ' expanded' : '') +
          (panel === 'inspect' ? ' inspecting' : '') +
          (hideInspector ? ' hideInspector' : '')
        }
        aria-label="Diagram editor"
      >
        <div className="canvasBar">
          <button
            className="addBlock"
            aria-expanded={panel === 'add'}
            onClick={() => open(panel === 'add' ? null : 'add')}
          >
            <Plus size={18} /> Add
          </button>
          <button
            aria-label="Undo"
            title="Undo"
            disabled={!history.length}
            onClick={() => travel(true)}
          >
            <Undo2 size={18} />
          </button>
          <button
            aria-label="Redo"
            title="Redo"
            disabled={!redo.length}
            onClick={() => travel(false)}
          >
            <Redo2 size={18} />
          </button>
          <span className="barGap" />
          <small className="gestureHint">
            Drag to pan · Pinch or scroll to zoom
          </small>
          <button
            title="Tools"
            aria-label="Tools"
            aria-expanded={panel === 'tools'}
            onClick={() => open(panel === 'tools' ? null : 'tools')}
          >
            <Settings2 size={18} />
            <span>Tools</span>
          </button>
          <button
            className="desktopInspect"
            aria-label="Toggle inspector"
            title="Toggle inspector"
            aria-expanded={!hideInspector}
            onClick={() => hide(!hideInspector)}
          >
            <SlidersHorizontal size={18} />
            <span>Inspector</span>
          </button>
          <button
            className="inspectToggle"
            aria-label="Inspect block"
            title="Inspect block"
            aria-expanded={panel === 'inspect'}
            onClick={() => open(panel === 'inspect' ? null : 'inspect')}
          >
            <SlidersHorizontal size={18} />
          </button>
          <button
            aria-label={expanded ? 'Exit expanded canvas' : 'Expand canvas'}
            title={expanded ? 'Exit expanded canvas' : 'Expand canvas'}
            onClick={toggleExpand}
          >
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            <span>{expanded ? 'Exit' : 'Expand'}</span>
          </button>
        </div>
        <div className="workspace">
          <div className="canvas">
            {(panel === 'tools' || panel === 'add') && (
              <div className="canvasMenu" key={panel}>
                <div className="trayHeader">
                  {panel === 'add' ? 'Add a block' : 'Drawing tools'}
                  <button aria-label="Close menu" onClick={() => open(null)}>
                    <X size={18} />
                  </button>
                </div>
                {panel === 'add' ? (
                  <Library add={add} />
                ) : (
                  <>
                    <a
                      className="mobileGuide text-link"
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
                      {q || lesson || domain
                        ? 'Back to exercise'
                        : 'Drawing guide'}{' '}
                      ↗
                    </a>
                    <button
                      className="many"
                      aria-pressed={selectMany}
                      onClick={() => {
                        toggleMany(!selectMany)
                        multi([])
                        open(null)
                      }}
                    >
                      <CheckSquare size={17} /> Select multiple
                    </button>
                    <div className="toolbar">
                      <select
                        value=""
                        aria-label="Architecture templates"
                        onChange={(e) => {
                          save(template(+e.target.value))
                          recenter()
                          pick(0)
                          multi([])
                          fold([])
                        }}
                      >
                        <option disabled value="">
                          Architecture templates
                        </option>
                        {templates.map((x, i) => (
                          <option value={i} key={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => duplicate()}
                        disabled={
                          !n ||
                          d.blocks.filter(chosen).length + d.blocks.length > 40
                        }
                      >
                        Duplicate
                      </button>
                      <button
                        onClick={() => {
                          save(layout(d))
                          recenter()
                        }}
                      >
                        Auto layout
                      </button>
                      <button
                        disabled={!n || !extra.length}
                        onClick={() =>
                          save({
                            ...d,
                            blocks: d.blocks.map((b) =>
                              chosen(b) ? { ...b, y: n!.y } : b,
                            ),
                          })
                        }
                      >
                        Align row
                      </button>
                      <button
                        disabled={!n}
                        onClick={() => {
                          const name = prompt(
                            'Boundary path, e.g. Region / Zone / Network. Clear to ungroup.',
                            n?.group ?? '',
                          )
                          if (name !== null)
                            save({
                              ...d,
                              blocks: d.blocks.map((b) =>
                                chosen(b)
                                  ? {
                                      ...b,
                                      group: name
                                        .split('/')
                                        .map((x) => x.trim())
                                        .filter(Boolean)
                                        .join('/'),
                                    }
                                  : b,
                              ),
                            })
                        }}
                      >
                        Group
                      </button>
                      <label>
                        <input
                          type="checkbox"
                          checked={snap}
                          onChange={(e) => grid(e.target.checked)}
                        />{' '}
                        Snap
                      </label>
                    </div>
                    <div className="toolbar">
                      <small>
                        Drag to pan · Pinch or scroll to zoom · Shift-click to
                        select several · Ctrl/Cmd Z, Shift Z, D · Delete
                      </small>
                      {groups.map((g) => (
                        <button
                          key={g.path}
                          onClick={() =>
                            fold(
                              collapsed.includes(g.path)
                                ? collapsed.filter((x) => x !== g.path)
                                : [...collapsed, g.path],
                            )
                          }
                        >
                          {collapsed.includes(g.path) ? '＋' : '−'} {g.path}
                        </button>
                      ))}
                    </div>
                    <div className="toolbar">
                      <select
                        value=""
                        aria-label="Add a block"
                        onChange={(e) => add(e.target.value as Kind)}
                      >
                        <option value="" disabled>
                          ＋ Add block
                        </option>
                        <Roles />
                      </select>
                      <button
                        onClick={() => {
                          save(seed(!!lld))
                          recenter()
                          pick(0)
                          multi([])
                          fold([])
                        }}
                      >
                        Reset template
                      </button>
                      <button
                        onClick={() =>
                          download(
                            new XMLSerializer().serializeToString(
                              canvas.exportSvg(),
                            ),
                            'svg',
                          )
                        }
                      >
                        <Download size={15} /> SVG
                      </button>
                      <button
                        onClick={() =>
                          download(JSON.stringify(migrate(d), null, 2), 'json')
                        }
                      >
                        Save JSON
                      </button>
                      <button
                        onClick={() =>
                          png(canvas.exportSvg()).catch(() =>
                            alert('PNG export failed'),
                          )
                        }
                      >
                        PNG
                      </button>
                      <button
                        onClick={async () => {
                          const text = JSON.stringify(migrate(d))
                          try {
                            await navigator.clipboard.writeText(text)
                            alert('Diagram copied. Share as a JSON file.')
                          } catch {
                            download(text, 'json')
                          }
                        }}
                      >
                        Copy JSON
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
                              save(migrate(value))
                              recenter()
                              pick(value.blocks[0]?.id ?? -1)
                              multi([])
                              fold([])
                            } catch {
                              alert('Choose an ArcH IT diagram JSON file.')
                            }
                          }}
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
            )}
            {selectMany && (
              <button className="manyDone" onClick={() => toggleMany(false)}>
                Done · {extra.length + (n ? 1 : 0)} selected
              </button>
            )}
            <div className="zoomBar">
              <button
                aria-label="Zoom out"
                title="Zoom out"
                disabled={canvas.current.zoom <= 0.02}
                onClick={() => canvas.zoom(0.8)}
              >
                <Minus size={18} />
              </button>
              <button
                className="zoomValue"
                title="Actual size"
                aria-label="Reset zoom to 100%"
                onClick={() => canvas.move({ ...canvas.current, zoom: 1 })}
              >
                {Math.round(canvas.current.zoom * 100)}%
              </button>
              <button
                aria-label="Zoom in"
                title="Zoom in"
                disabled={canvas.current.zoom >= 4}
                onClick={() => canvas.zoom(1.25)}
              >
                <Plus size={18} />
              </button>
              <button
                aria-label="Fit diagram"
                title="Fit diagram"
                onClick={canvas.fit}
              >
                <Scan size={17} /> Fit
              </button>
            </div>
            <svg
              {...canvas.handlers}
              onPointerDown={(e) => {
                if (!(e.target as Element).closest('[data-block]')) open(null)
                canvas.handlers.onPointerDown(e)
              }}
              viewBox={boxString(view)}
              aria-label="Drawing canvas"
              tabIndex={0}
              className={canvas.current.zoom < 0.9 ? 'overview' : ''}
              ref={svg}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const k = e.dataTransfer.getData('application/arch') as Kind
                if (kinds.includes(k)) {
                  const pt = point(e)
                  add(k, {
                    x: bound(Math.round(pt.x - 80)),
                    y: bound(Math.round(pt.y - 50)),
                  })
                }
              }}
              xmlns="http://www.w3.org/2000/svg"
              fontFamily="Arial, sans-serif"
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
              <rect
                className="paper"
                x="-100000"
                y="-100000"
                width="200000"
                height="200000"
                fill="#f8f8f4"
              />
              <rect
                x="-100000"
                y="-100000"
                width="200000"
                height="200000"
                fill="url(#dots)"
              />
              {groups.map((g) => {
                const closed = collapsed.includes(g.path)
                if (
                  groups.some(
                    (x) =>
                      collapsed.includes(x.path) &&
                      g.path.startsWith(x.path + '/'),
                  )
                )
                  return null
                return (
                  <g key={g.path} pointerEvents="none">
                    <rect
                      x={g.x - 5}
                      y={g.y - 7}
                      width={closed ? 160 : g.width + 10}
                      height={closed ? 42 : g.height + 14}
                      fill="#dae9e7"
                      fillOpacity=".45"
                      stroke="#468877"
                      strokeDasharray="6 4"
                      rx="10"
                    />
                    <text
                      x={g.x}
                      y={closed ? g.y + 18 : g.y - 12}
                      fontSize="11"
                      fill="#22645a"
                    >
                      {g.path}
                      {closed ? ' · ' + g.members.length : ''}
                    </text>
                  </g>
                )
              })}
              {!d.blocks.length && (
                <text textAnchor="middle" x="425" y="265">
                  Select Add to start drawing.
                </text>
              )}
              {d.wires.map((w) => {
                const a = d.blocks.find((b) => b.id === w.from)!,
                  b = d.blocks.find((b) => b.id === w.to)!
                if (hidden(a) || hidden(b)) return null
                const link = live.frame?.links[a.id + '-' + b.id]
                const dx = b.x - a.x,
                  dy = b.y - a.y,
                  t = Math.min(
                    0.49,
                    1 / Math.max(Math.abs(dx) / 82, Math.abs(dy) / 51),
                  )
                return (
                  <g className="connection" key={a.id + '-' + b.id}>
                    <path
                      d={`M${a.x + 80 + t * dx} ${a.y + 50 + t * dy} ${w.options?.bend === 'elbow' ? 'H' + (b.x + 80 - t * dx) + ' V' : 'L' + (b.x + 80 - t * dx) + ' '}${b.y + 50 - t * dy}`}
                      className={
                        link?.rps && live.status === 'playing' && p.motion
                          ? 'movingFlow'
                          : ''
                      }
                      fill="none"
                      stroke={link?.rps ? '#13806b' : '#303634'}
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
                      <tspan>
                        {[w.label, w.options?.protocol]
                          .filter(Boolean)
                          .join(' ')}
                      </tspan>
                      {link && (
                        <tspan x={a.x + 80 + dx / 2} dy="21" fontSize="10">
                          {count(link.percent)}% · {count(link.rps)}/s ·{' '}
                          {count(link.ms)}ms
                        </tspan>
                      )}
                    </text>
                  </g>
                )
              })}
              {d.blocks
                .filter((b) => !hidden(b))
                .map((b) => {
                  const stat = live.frame?.stats.find((x) => x.id === b.id)
                  return (
                    <g
                      key={b.id}
                      transform={'translate(' + b.x + ' ' + b.y + ')'}
                      style={{ cursor: 'grab', touchAction: 'none' }}
                      data-block={b.id}
                    >
                      <rect
                        width="160"
                        height="100"
                        rx="9"
                        fill="white"
                        stroke={chosen(b) ? '#ee5423' : '#393d39'}
                        strokeWidth={chosen(b) ? 3 : 1.5}
                      />
                      {live.frame && (
                        <circle
                          cx="147"
                          cy="16"
                          r="6"
                          fill={stat?.health ?? 'grey'}
                        />
                      )}
                      <text
                        x="11"
                        y="21"
                        fill="#b3431a"
                        fontSize="12"
                        textLength={b.kind.length > 13 ? 120 : undefined}
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {b.kind.toUpperCase()} · {b.copies}×
                      </text>
                      <text
                        className="nodeName"
                        x="11"
                        y="44"
                        fontSize="16"
                        fontWeight="bold"
                        textLength={
                          b.name.length > (canvas.current.zoom < 0.9 ? 13 : 16)
                            ? 139
                            : undefined
                        }
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {b.name}
                      </text>
                      <path d="M0 54H160" stroke="#dfdfda" />
                      {(stat
                        ? count(stat.processed) +
                          '/s · ' +
                          count(stat.cpu) +
                          '% CPU\n' +
                          (stat.reason ||
                            count(stat.ms) +
                              ' ms · ' +
                              stat.instances +
                              ' active')
                        : b.details || count(b.capacity) + ' / s each'
                      )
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
                  )
                })}
            </svg>
          </div>
          <div
            className="inspector"
            key={panel === 'inspect' ? 'sheet' : 'sidebar'}
          >
            <div className="trayHeader">
              Inspector
              <button
                aria-label="Close inspector"
                onClick={() => {
                  open(null)
                  if (matchMedia('(min-width:1001px)').matches) hide(true)
                }}
              >
                <X size={18} />
              </button>
            </div>
            <svg
              className="minimap"
              viewBox={boxString(bounds)}
              aria-label="Minimap"
              onClick={(e) => {
                const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(
                  e.currentTarget.getScreenCTM()!.inverse(),
                )
                canvas.move({ x: pt.x, y: pt.y, zoom: canvas.current.zoom })
              }}
            >
              {d.blocks.map((b) => (
                <rect
                  key={b.id}
                  x={b.x}
                  y={b.y}
                  width="160"
                  height="100"
                  fill={chosen(b) ? '#ee5423' : '#78928d'}
                />
              ))}
              <rect
                x={view.x}
                y={view.y}
                width={view.width}
                height={view.height}
                stroke="#228572"
                strokeWidth="12"
                fill="none"
              />
            </svg>
            <label>
              Selected block
              <select
                value={selected}
                onChange={(e) => {
                  pick(+e.target.value)
                  multi([])
                }}
              >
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
                <label className="blockName">
                  Name
                  <input
                    maxLength={40}
                    value={n.name}
                    onChange={(e) => modify({ name: e.target.value })}
                  />
                </label>
                <label className="blockRole">
                  Role
                  <select
                    value={n.kind}
                    onChange={(e) => {
                      const kind = e.target.value as Kind
                      modify({
                        kind,
                        capacity: defaults[kind],
                        options: undefined,
                      })
                    }}
                  >
                    <Roles />
                  </select>
                </label>
                <button
                  className="injectButton"
                  onClick={() =>
                    live.inject(
                      live.manual.includes(n.id)
                        ? live.manual.filter((x) => x !== n.id)
                        : [...live.manual, n.id],
                    )
                  }
                >
                  {live.manual.includes(n.id) ? 'Recover' : 'Inject failure'} ·
                  ID {n.id}
                </button>
                {live.frame?.stats
                  .filter((x) => x.id === n.id)
                  .map((x) => (
                    <details key={n.id}>
                      <summary>
                        {x.health} · {x.reason || 'Live metrics'}
                      </summary>
                      {Object.entries(x).map(([k, v]) => (
                        <div key={k}>
                          {k} ·{' '}
                          {typeof v === 'number'
                            ? Math.round(v * 100) / 100
                            : v}
                        </div>
                      ))}
                    </details>
                  ))}
                <details>
                  <summary>Resources, routing & resilience</summary>
                  <p>
                    Capacity is per unit. Blue green selects the highest link
                    weight. Wait for all joins matching branch counts within a
                    step. Scaling thresholds use CPU %, requests/s or queue
                    depth.
                  </p>
                  <Fields
                    values={{ ...settings(n.kind), ...n.options }}
                    change={(v) => modify({ options: { ...n.options, ...v } })}
                  />
                </details>
                <div className="pair">
                  {(
                    [
                      'capacity',
                      'copies',
                      ...(profiles[n.kind][1] === 'cache' ? ['hit'] : []),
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
                    <div key={w.to}>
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
                      <details>
                        <summary>Link settings</summary>
                        <p>
                          Use canary or weighted round robin to split traffic by
                          relative weights. Zero disables this route.
                        </p>
                        <Fields
                          values={{ ...linkOptions, ...w.options }}
                          change={(v) =>
                            save({
                              ...d,
                              wires: d.wires.map((x) =>
                                x === w
                                  ? { ...w, options: { ...w.options, ...v } }
                                  : x,
                              ),
                            })
                          }
                        />
                      </details>
                    </div>
                  ))}
                <button className="text-link" onClick={remove}>
                  <Trash2 size={15} /> Remove block
                </button>
              </>
            )}
          </div>
        </div>
        <Controls
          d={d}
          save={save}
          live={live}
          onAnalytics={() => {
            expand(false)
            open(null)
          }}
        />
      </section>
      <Dashboard d={d} live={live} />
      <Traffic drawing={d} />
      <CopyPrompt
        title={title}
        context="Ask me to explain my diagram, then review dependencies, bottlenecks and failure modes with me."
      />
    </>
  )
}
