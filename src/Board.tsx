import { fromBoard } from './simulator'
import { useState } from 'react'
import { Workflow, Plus, Trash2 } from 'lucide-react'
import { blank, reachable, reference, layouts, type Board } from './boards'
import { useProgress, update } from './store'
import './board.css'

export function Diagram({
  id,
  solution = false,
}: {
  id: string
  solution?: boolean
}) {
  const p = useProgress()
  const [mode, setMode] = useState(solution ? 'Outage' : 'Edit')
  const [selected, pick] = useState(-1)
  const [name, setName] = useState('')
  const [failed, fail] = useState(-1)
  const { nodes, edges } = solution ? reference(id) : (p.boards[id] ?? blank())
  const reach = reachable({ nodes, edges }, failed)
  const disconnected = [...reachable({ nodes, edges }, -1)].filter(
    (k) => !reach.has(k) && failed !== k,
  )
  function save(change: Board) {
    update({ boards: { ...p.boards, [id]: change } })
    pick(-1)
    setName('')
  }
  function edit(text: string) {
    if (selected < 0) return
    save({
      nodes: nodes.map((n, i) => (i === selected ? text : n)),
      edges: text ? edges : edges.filter((e) => !e.includes(selected)),
    })
  }
  function activate(i: number) {
    if (mode === 'Outage') {
      fail(failed === i ? -1 : i)
      return
    }
    if (mode === 'Connect' && selected >= 0 && selected !== i) {
      const exists = edges.some(([a, b]) => a === selected && b === i)
      save({
        nodes,
        edges: exists
          ? edges.filter(([a, b]) => a !== selected || b !== i)
          : [...edges, [selected, i]],
      })
      return
    }
    pick(selected === i ? -1 : i)
    setName(nodes[i])
  }
  return (
    <section className="board panel">
      <div className="eyebrow">
        <Workflow size={16} />
        {solution ? 'Reference path' : 'Architecture sketch'}
      </div>
      <a
        className="text-link"
        href={'#/playground/' + (solution ? 'reference-' : 'sketch-') + id}
        onClick={(e) => {
          const key = (solution ? 'reference-' : 'sketch-') + id
          if (
            p.projects[key] &&
            !confirm(
              'Replace the expanded drawing with this sketch? Cancel to reopen your saved expanded version.',
            )
          )
            return
          update({
            projects: { ...p.projects, [key]: fromBoard({ nodes, edges }) },
          })
        }}
      >
        Expand, simulate & download →
      </a>
      {!solution && (
        <div className="seg">
          {['Edit', 'Connect', 'Outage'].map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => {
                setMode(m)
                pick(-1)
                fail(-1)
              }}
            >
              {m}
            </button>
          ))}
        </div>
      )}
      <p>
        {mode === 'Edit'
          ? 'Choose a cell to add or rename a component. Your sketch saves on this device.'
          : mode === 'Connect'
            ? selected < 0
              ? 'Select a source, then a destination. Repeat a pair to remove its arrow.'
              : 'Choose a destination for ' + nodes[selected] + '.'
            : 'Select a component to take it offline. Follow the arrows from ' +
              nodes[3] +
              '. Select it again to restore it.'}
      </p>
      <div className="graph">
        <svg
          aria-hidden="true"
          viewBox="0 0 300 300"
          preserveAspectRatio="none"
        >
          <defs>
            <marker
              id={'tip' + Number(solution)}
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0 0L6 3 0 6Z" fill="#b793ff" />
            </marker>
          </defs>
          {edges.map(([a, b]) => {
            const x = (a % 3) * 100 + 50,
              y = Math.floor(a / 3) * 100 + 50
            const dx = ((b % 3) - (a % 3)) * 100,
              dy = (Math.floor(b / 3) - Math.floor(a / 3)) * 100
            const t = 1 / Math.max(Math.abs(dx) / 37, Math.abs(dy) / 24)
            const bend =
              (Math.abs(dx) === 200 && !dy) ||
              (Math.abs(dy) === 200 && !dx) ||
              (Math.abs(dx) === 200 && Math.abs(dy) === 200)
            const mid = bend
              ? 'Q' +
                (x + dx * 0.5 + dy * 0.38) +
                ' ' +
                (y + dy * 0.5 - dx * 0.38)
              : 'L'
            return (
              <path
                key={a + '-' + b}
                className={
                  failed === a || failed === b || disconnected.includes(a)
                    ? 'broken'
                    : ''
                }
                d={
                  'M' +
                  x +
                  ' ' +
                  y +
                  mid +
                  ' ' +
                  (x + dx * (1 - t)) +
                  ' ' +
                  (y + dy * (1 - t))
                }
                markerEnd={'url(#tip' + Number(solution) + ')'}
              />
            )
          })}
        </svg>
        {nodes.map((n, i) => (
          <button
            key={i}
            disabled={!n && mode !== 'Edit'}
            aria-label={n || 'Add component ' + (i + 1)}
            onClick={() => activate(i)}
            className={
              (n ? 'node' : 'slot') +
              (selected === i ? ' chosen' : '') +
              (i === failed
                ? ' failed'
                : disconnected.includes(i)
                  ? ' lost'
                  : '')
            }
          >
            {n || (mode === 'Edit' ? <Plus size={17} /> : null)}
          </button>
        ))}
      </div>
      {selected !== -1 && mode === 'Edit' && (
        <form
          className="flex"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) edit(name.trim())
          }}
        >
          <input
            className="field"
            required
            aria-label="Component name"
            placeholder="Component name"
            value={name}
            autoFocus
            maxLength={28}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="secondary">Save</button>
          {nodes[selected] && selected !== 3 && (
            <button
              type="button"
              className="icon"
              title="Delete component"
              onClick={() => edit('')}
            >
              <Trash2 size={16} />
            </button>
          )}
        </form>
      )}
      {mode === 'Outage' && failed >= 0 && (
        <p className="fault" role="status">
          {nodes[failed]} offline.{' '}
          {disconnected.length
            ? 'Lost from the entry path → ' +
              disconnected.map((k) => nodes[k]).join(', ') +
              '.'
            : 'No other reachable component lost its path.'}{' '}
          This checks connectivity only. A required dependency can still stop a
          request.
        </p>
      )}
      {solution && <p className="experiment">{layouts[id][2]}</p>}
    </section>
  )
}
