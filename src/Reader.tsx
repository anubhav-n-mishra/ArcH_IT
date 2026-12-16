import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Copy, X } from 'lucide-react'
import { definitions } from './terms'
import { topics, answers } from './catalog'
import { lessons, link } from './store'
import vocab from './vocabulary.txt?raw'

export function CopyPrompt({
  title,
  context,
}: {
  title: string
  context: string
}) {
  const [status, set] = useState('')
  const prompt =
    'Teach me “' +
    title +
    '” as my personal system design tutor. Adapt to my prior knowledge, goals, language and learning preferences if you know them. If unsure, ask first. Start with one concrete story, define new terms as they appear, and let me predict what happens. Draw a small text diagram. Work through this context: ' +
    context +
    ' Progress to scale, failure cases, trade-offs, cost and an engineering leadership decision. Ask one question at a time and wait for my answer. Correct my reasoning with examples. Finish with a retrieval exercise for tomorrow.'
  return (
    <div className="prompt">
      <button
        className="secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(prompt)
            set('Copied. Paste into your preferred AI.')
          } catch {
            set('Select and copy the prompt below.')
          }
        }}
      >
        <Copy size={15} /> Copy AI prompt
      </button>
      <small role="status">{status}</small>
      <details open={status.startsWith('Select')}>
        <summary>Read prompt</summary>
        <textarea
          aria-label="AI prompt"
          rows={6}
          readOnly
          value={prompt}
          onFocus={(e) => e.target.select()}
        />
      </details>
    </div>
  )
}
const entries = new Map<string, { term: string; body: string }>()
function register(term: string, body: string) {
  const k = term.toLowerCase()
  if (!entries.has(k)) entries.set(k, { term, body })
}
Object.entries(definitions).forEach(([key, v]) => register(key, v))
vocab
  .trim()
  .split(/\r?\n/)
  .forEach((l) => {
    const [key, v] = l.split('|')
    register(key, v)
  })
topics.forEach((t) => register(t.name, t.body))
export const definitionFor = (text: string) =>
  entries.get(
    text
      .toLowerCase()
      .replace(/^(what is|explain|define) (an? |the )?/, '')
      .replace(/[.?]+$/, '')
      .trim(),
  )?.body
const sorted = Array.from(entries.values()).sort((a, b) =>
  a.term.localeCompare(b.term),
)
const tokens = new Map<string, string>()
for (const key of entries.keys()) {
  tokens.set(key, key)
  if (!key.endsWith('s')) tokens.set(key + 's', key)
  if (key.endsWith('y')) tokens.set(key.slice(0, -1) + 'ies', key)
}
const splitter = new RegExp(
  '\\b(' +
    Array.from(tokens.keys())
      .sort((a, b) => b.length - a.length)
      .map((s) => s.replace(/[.*+?^$}{()|[\]\\]/g, '\\$&'))
      .join('|') +
    ')\\b',
  'gi',
)
const address = (k: string) =>
  '#/glossary/' + encodeURIComponent(k.toLowerCase())
type Tip = { key: string; anchor: HTMLElement }
let show: (value: Tip | null) => void = () => {}
let timer: number
function delay() {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => show(null), 320)
}
export function Terms({ children }: { children: string }) {
  return (
    <>
      {children.split(splitter).map((s, i) => {
        if (i % 2 === 0) return s
        const key = tokens.get(s.toLowerCase())!,
          entry = entries.get(key)!
        if (
          entry.term.toUpperCase() === entry.term &&
          s !== entry.term &&
          s !== entry.term + 's'
        )
          return s
        const open = (e: React.SyntheticEvent<HTMLElement>) => {
          window.clearTimeout(timer)
          show({ key, anchor: e.currentTarget })
        }
        return (
          <button
            className="term"
            key={i}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') open(e)
            }}
            onPointerLeave={(e) => {
              if (e.pointerType === 'mouse') delay()
            }}
            onFocus={open}
            onClick={open}
            aria-label={'Explain ' + s}
          >
            {s}
          </button>
        )
      })}
    </>
  )
}
export function FloatingDefinition() {
  const [tip, set] = useState<Tip | null>(null)
  const bubble = useRef<HTMLDivElement>(null)
  useEffect(() => {
    show = set
    const close = (e?: Event) => {
      if (!e || e.target !== bubble.current) set(null)
    }
    const dismiss = (e: Event) => {
      const el = e.target as HTMLElement
      if (!bubble.current?.contains(el) && !el.closest?.('.term')) close()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('hashchange', close)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      window.removeEventListener('hashchange', close)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [])
  if (!tip || !tip.anchor.isConnected) return null
  const v = entries.get(tip.key)!,
    box = tip.anchor.getBoundingClientRect()
  return createPortal(
    <div
      ref={bubble}
      role="dialog"
      aria-label={v.term}
      className="bubble"
      onPointerEnter={() => clearTimeout(timer)}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') delay()
      }}
      style={{
        left: Math.max(10, Math.min(innerWidth - 344, box.left - 20)),
        ...(box.top > innerHeight / 2
          ? { bottom: innerHeight - box.top + 7 }
          : { top: box.bottom + 7 }),
      }}
    >
      <div className="flex between">
        <strong>{v.term}</strong>
        <button title="Close definition" onClick={() => set(null)}>
          <X size={16} />
        </button>
      </div>
      <p>{v.body}</p>
      <a
        href={address(tip.key)}
        className="text-link"
        onClick={() => set(null)}
      >
        Full explanation →
      </a>
    </div>,
    document.body,
  )
}
export function GlossaryPage({ id }: { id?: string }) {
  const [query, search] = useState(() => {
    try {
      return decodeURIComponent(location.hash.split('?')[1] || '')
    } catch {
      return ''
    }
  })
  let k = ''
  try {
    k = decodeURIComponent(id || '').toLowerCase()
  } catch {}
  const entry = entries.get(k)
  const matches = sorted.filter((v) =>
    (v.term + ' ' + v.body).toLowerCase().includes(query.toLowerCase()),
  )
  if (!entry)
    return (
      <>
        <div className="pageHead">
          <div className="eyebrow">{sorted.length} entries</div>
          <h1>Glossary</h1>
          <input
            className="field"
            placeholder="Search terms and definitions"
            aria-label="Search glossary"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <div className="glossGrid">
          {matches.map((v) => (
            <a className="panel sheet" key={v.term} href={address(v.term)}>
              <h3>{v.term} ↗</h3>
              <p>{v.body}</p>
            </a>
          ))}
          {!matches.length && <p>No matching term.</p>}
        </div>
      </>
    )
  const extra = topics.filter((t) => t.name.toLowerCase() === k)
  const contexts = lessons
    .filter((l) =>
      [l.title, l.idea, l.example, l.hook].some((s) =>
        s.toLowerCase().includes(k),
      ),
    )
    .slice(0, 3)
  return (
    <div className="narrow">
      <a className="back" href="#/glossary">
        ← All terms
      </a>
      <div className="pageHead">
        <h1>{entry.term}</h1>
        <p>{entry.body}</p>
      </div>
      {extra.map((t) => (
        <section className="panel sheet" key={t.id}>
          <h3>Apply it in {t.domain.title}</h3>
          <p>{t.domain.exercise}</p>
          <p>{answers[Number(t.domain.num) - 1]}</p>
          <a className="text-link" href={'#/matrix/' + t.id}>
            Practice this topic →
          </a>
        </section>
      ))}
      {contexts.map((l) => (
        <section className="panel sheet" key={l.id}>
          <h3>{l.title}</h3>
          <p>{l.idea}</p>
          <p>{l.example}</p>
          <a className="text-link" href={link(l.id)}>
            Open lesson →
          </a>
        </section>
      ))}
      {!extra.length && !contexts.length && (
        <p>
          Try explaining how {entry.term} applies to an online shop. What would
          change if the shop served a thousand customers at once?
        </p>
      )}
      <CopyPrompt title={entry.term} context={entry.body} />
    </div>
  )
}
