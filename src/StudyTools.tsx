import { topics, questions } from './catalog'
const matrixCards = topics.map((t) => ({
  id: t.id,
  unit: -2,
  question:
    'Explain ' + t.name + ' with an example from ' + t.domain.title + '.',
  answer: t.body,
  why: t.domain.exercise,
}))
const deck = [...lessons, ...matrixCards]
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Bookmark,
  Brain,
  Check,
  Download,
  NotebookPen,
  RotateCcw,
  Upload,
  ChevronRight,
} from 'lucide-react'
import { grade, validate, type Progress } from './core'
import { chapters, lessons, link, update, useProgress, byId } from './store'
import { Note } from './Lesson'
import { ProgressBox, BookmarkBtn } from './Home'
import { labData } from './models'
import { layouts } from './boards'
export function Flashcards() {
  const p = useProgress()
  const [unit, select] = useState('-1')
  const [now, setNow] = useState(Date.now)
  const [show, flip] = useState(false)
  const [seen, set] = useState<string[]>([])
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(timer)
  }, [])
  const list = deck.filter((l) => unit === '-1' || unit === String(l.unit))
  const due = list.filter((l) => p.cards[l.id]?.due <= now)
  const queue = [...due, ...list.filter((l) => !p.cards[l.id])]
  const [reviewOnly, toggle] = useState(false)
  const l = queue.find((item) => !reviewOnly || p.cards[item.id])
  const next = Math.min(...list.map((x) => p.cards[x.id]?.due ?? Infinity))
  function judge(known: boolean) {
    if (!l) return
    const time = Date.now()
    update(
      { cards: { ...p.cards, [l.id]: grade(p.cards[l.id], known, time) } },
      true,
    )
    setNow(time)
    flip(false)
    set([...seen, l.id])
  }
  function reset() {
    flip(false)
    set([])
    setNow(Date.now())
  }
  return (
    <div className="narrow">
      <div className="pageHead">
        <div className="eyebrow">
          <Brain size={17} />
          Spaced repetition
        </div>
        <h1>Flashcards</h1>
        <p>
          Answer from memory before you flip. Missed cards return in ten
          minutes. Correct answers return after 1, 3, 7, 14, 30 and 60 days.
        </p>
      </div>
      <div className="flex between filters">
        <select
          aria-label="Flashcard module"
          value={unit}
          onChange={(e) => {
            select(e.target.value)
            reset()
          }}
        >
          <option value="-1">All lessons & matrix</option>
          <option value="-2">Universal 46</option>
          {chapters.map((c, i) => (
            <option value={i} key={i}>
              {c.title}
            </option>
          ))}
        </select>
        <div className="seg">
          <button
            aria-pressed={!reviewOnly}
            onClick={() => {
              toggle(false)
              reset()
            }}
          >
            All cards
          </button>
          <button
            aria-pressed={reviewOnly}
            onClick={() => {
              toggle(true)
              reset()
            }}
          >
            Due ({due.length})
          </button>
        </div>
      </div>
      {l ? (
        <>
          <button className="panel card" onClick={() => flip(!show)}>
            <span className="eyebrow">
              {show
                ? 'Answer'
                : l.unit === -2
                  ? 'Universal 46'
                  : chapters[l.unit].title}
            </span>
            <strong key={String(show)}>{show ? l.answer : l.question}</strong>
            {show && <span>{l.why}</span>}
            <small>
              <RotateCcw size={16} />
              {show ? 'See question' : 'Flip card'}
            </small>
          </button>
          <div className="flex between filters">
            <a
              className="text-link"
              href={l.unit === -2 ? '#/matrix/' + l.id : link(l.id)}
            >
              <BookOpen size={16} /> View topic
            </a>
            {show ? (
              <div className="flex">
                <button className="secondary" onClick={() => judge(false)}>
                  Again
                </button>
                <button className="primary small" onClick={() => judge(true)}>
                  Got it <Check size={16} />
                </button>
              </div>
            ) : (
              <span>{seen.length} reviewed</span>
            )}
          </div>
        </>
      ) : (
        <div className="panel block">
          <h2>Nothing waiting</h2>
          <p>
            {isFinite(next)
              ? 'Next review · ' + new Date(next).toLocaleString()
              : 'Complete a lesson to put it in your review queue.'}
          </p>
          <button
            className="secondary"
            onClick={() => {
              toggle(false)
              reset()
            }}
          >
            Check all cards
          </button>
        </div>
      )}
    </div>
  )
}
export function Notebook() {
  const p = useProgress()
  const [tab, choose] = useState(0)
  const [q, search] = useState('')
  const practice = Object.entries(p.practice)
    .map(([id, body]) => {
      const topic = topics.find((t) => t.id === id),
        question = questions.find((q) => q.id === id)
      return {
        body,
        name: topic
          ? topic.name + ' · ' + topic.domain.title
          : question?.question || id,
        url: (topic ? '#/matrix/' : '#/interviews/') + id,
      }
    })
    .filter(
      (r) =>
        r.body &&
        (r.name + ' ' + r.body).toLowerCase().includes(q.toLowerCase()),
    )
  const items = lessons.filter(
    (l) =>
      (tab ? p.saved.includes(l.id) : p.notes[l.id] !== undefined) &&
      (l.title + ' ' + (p.notes[l.id] ?? ''))
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  return (
    <div className="narrow">
      <div className="pageHead">
        <div className="eyebrow">
          <NotebookPen size={17} />
          Study library
        </div>
        <h1>Notebook</h1>
      </div>
      <div className="flex between filters">
        <div className="seg">
          <button aria-pressed={!tab} onClick={() => choose(0)}>
            Notes
          </button>
          <button aria-pressed={tab === 1} onClick={() => choose(1)}>
            Bookmarks
          </button>
          <button aria-pressed={tab === 2} onClick={() => choose(2)}>
            Practice
          </button>
        </div>
        <input
          className="field"
          aria-label="Search notebook"
          placeholder="Search notebook"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {tab === 2 ? (
        practice.length ? (
          practice.map((r) => (
            <div key={r.url} className="panel sheet">
              <a className="text-link" href={r.url}>
                {r.name} →
              </a>
              <p style={{ whiteSpace: 'pre-wrap' }}>{r.body}</p>
            </div>
          ))
        ) : (
          <div className="panel empty">
            <NotebookPen />
            <h2>{q ? 'No matching drafts' : 'Your practice drafts'}</h2>
            <p>
              {q
                ? 'Try another search.'
                : 'Write a response in Matrix or Interviews to see it here.'}
            </p>
            <a className="text-link" href="#/matrix">
              Open Matrix <ArrowRight size={16} />
            </a>
          </div>
        )
      ) : (
        items.map((l) => (
          <div className="panel block" key={l.id}>
            <div className="flex between">
              <a className="text-link" href={link(l.id)}>
                {l.title}
                <ChevronRight size={16} />
              </a>
              <BookmarkBtn id={l.id} />
            </div>
            {!tab && <Note l={l} />}
          </div>
        ))
      )}
      {!items.length && tab !== 2 && (
        <div className="panel empty">
          <Bookmark size={30} />
          <h2>
            {q
              ? 'No matches'
              : tab
                ? 'Save a lesson'
                : 'A place for your ideas'}
          </h2>
          <p>
            {q
              ? 'Try another word.'
              : tab
                ? 'Use the bookmark beside a lesson to keep it here.'
                : 'Write in any lesson’s notes area and it will appear here.'}
          </p>
          <a className="text-link" href="#/">
            Browse lessons <ArrowRight size={17} />
          </a>
        </div>
      )}
    </div>
  )
}
function backup(p: Progress) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'arch-it-progress.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
export function Profile({
  offline,
  install,
}: {
  offline: boolean
  install?: () => void
}) {
  const p = useProgress()
  const [msg, set] = useState('')
  async function restore(file: File) {
    try {
      const v = validate(JSON.parse(await file.text()))
      if (
        [...v.done, ...v.saved, ...Object.keys(v.notes)].some(
          (id) => !byId(id),
        ) ||
        Object.keys(v.cards).some((id) => !deck.some((c) => c.id === id)) ||
        v.labWins.some((id) => !labData.some((l) => l.id === id)) ||
        Object.keys(v.boards).some((id) => !Object.hasOwn(layouts, id))
      )
        throw Error()
      if (
        confirm(
          'Replace your current notes, progress and settings with this backup?',
        )
      ) {
        update(v)
        set('Backup imported.')
      }
    } catch {
      set('Could not read this backup. Choose an ArcH IT JSON export.')
    }
  }
  return (
    <div className="narrow">
      <a href="#/" className="back">
        <ArrowLeft />
        Course
      </a>
      <div className="pageHead">
        <h1>Study settings</h1>
      </div>
      <ProgressBox detail />
      <section className="panel block">
        <h3>Learning activity</h3>
        <p>
          {p.days.length} study days · {p.challenges.length} daily challenges ·{' '}
          {p.saved.length} bookmarks
        </p>
        <a href="#/flashcards" className="text-link">
          {deck.filter((l) => p.cards[l.id]?.due <= Date.now()).length} cards
          due <ArrowRight size={16} />
        </a>
      </section>
      <section className="panel block">
        <h3>App settings</h3>
        <label className="flex motion">
          <input
            type="checkbox"
            checked={p.motion}
            onChange={() => update({ motion: !p.motion })}
          />
          Enable animations
        </label>
        <p>
          Your device’s reduced-motion preference also pauses animations. Step
          controls remain available.
        </p>
        <h3>{offline ? 'Available offline' : 'Offline copy not ready'}</h3>
        <p>
          {offline
            ? 'Lessons and tools are saved in this browser. YouTube and external links still require internet.'
            : 'Open the production build online over HTTPS or localhost to download the offline copy.'}
        </p>
        {install ? (
          <button className="secondary" onClick={install}>
            Install ArcH IT
          </button>
        ) : (
          <p>
            To install, use your browser’s Install app or Add to Home Screen
            menu where available.
          </p>
        )}
      </section>
      <section className="panel block">
        <h3>Back up your study data</h3>
        <p>
          Progress and notes stay in this browser. Export a copy before changing
          devices or clearing site data.
        </p>
        <div className="flex filters">
          <button onClick={() => backup(p)} className="secondary">
            <Download size={16} />
            Export JSON
          </button>
          <button
            className="secondary"
            onClick={() => document.getElementById('restore')?.click()}
          >
            <Upload size={16} />
            Import JSON
          </button>
          <input
            hidden
            type="file"
            accept=".json"
            id="restore"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) restore(f)
              e.target.value = ''
            }}
          />
        </div>
        <p role="status">{msg}</p>
      </section>
    </div>
  )
}
