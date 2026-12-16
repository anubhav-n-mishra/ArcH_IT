import { CopyPrompt, Terms, definitionFor } from './Reader'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleHelp,
  Lightbulb,
  MessageCircle,
  NotebookPen,
  Play,
  Send,
  Video,
  ChevronRight,
  Brain,
  RotateCcw,
} from 'lucide-react'
import { type Lesson as Topic, day } from './core'
import {
  byId,
  chapters,
  lessons,
  markDone,
  link,
  pad,
  saveNote,
  update,
  useProgress,
} from './store'
import { BookmarkBtn } from './Home'
import { Simulation } from './Labs'
import { Diagram } from './Board'
import { definitions, matchingTerms } from './terms'
import { reviews } from './reviews'
const media: Record<string, [string, string]> = {
  '1-2': [
    'AlkDbnbv7dk',
    'What happens when you type a URL into your browser? · ByteByteGo',
  ],
  '5-6': ['vz0QUa4CS3o', 'What are Bloom Filters?'],
  '8-1': [
    'mBUCF1WGI_I',
    'Distributed Systems 5.1 · Replication · Martin Kleppmann',
  ],
  '12-1': ['do17HkyvGSc', 'Why code is breaking production · Google engineers'],
  '15-6': [
    'T-D1OfcDW1M',
    'What is Retrieval-Augmented Generation? · IBM Technology',
  ],
}
function Watch({ id }: { id: string }) {
  const [play, set] = useState(false)
  if (!media[id]) return null
  const [video, name] = media[id]
  return (
    <section className="panel block">
      <div className="eyebrow">
        <Video size={17} />
        Optional video · Online only
      </div>
      <h3>{name}</h3>
      {play ? (
        <>
          <iframe
            title={name}
            allowFullScreen
            loading="lazy"
            src={
              'https://www.youtube-nocookie.com/embed/' + video + '?autoplay=1'
            }
          />
          <a
            className="text-link"
            target="_blank"
            rel="noreferrer"
            href={'https://www.youtube.com/watch?v=' + video}
          >
            Open on YouTube ↗
          </a>
        </>
      ) : (
        <button className="secondary" onClick={() => set(true)}>
          <Play size={16} /> Load YouTube video
        </button>
      )}
    </section>
  )
}
export function Note({ l }: { l: Topic }) {
  const p = useProgress()
  return (
    <label className="note">
      <span className="flex">
        <NotebookPen size={17} />
        {l.studio ? 'Your design brief' : 'My notes'}
        <small>Saved on this device</small>
      </span>
      <textarea
        value={p.notes[l.id] || ''}
        onChange={(e) => saveNote(l.id, e.target.value)}
        placeholder={
          l.studio
            ? 'State a target. Sketch the data path with →. Who owns the write? What can fail? How would you recover?'
            : 'Explain this in your own words. Which trade-off would you remember?'
        }
      />
    </label>
  )
}
function Quiz({ l, daily = false }: { l: Topic; daily?: boolean }) {
  const p = useProgress()
  const [correct, set] = useState<boolean>()
  const [order] = useState(() =>
    Math.random() < 0.5 ? [true, false] : [false, true],
  )
  const next = lessons[l.index + 1]
  function answer(ok: boolean) {
    set(ok)
    if (ok && daily)
      update({ challenges: [...new Set([...p.challenges, day()])] }, true)
    if (ok && !daily) markDone(l.id)
  }
  return (
    <section className="panel block quiz">
      <div className="eyebrow">
        <Brain size={17} />
        {daily ? 'Daily challenge' : 'Check your intuition'}
      </div>
      <h2>
        <Terms>{l.question}</Terms>
      </h2>
      {order.map((ok, i) => (
        <button
          key={i}
          disabled={correct !== undefined}
          onClick={() => answer(ok)}
          className={
            'option ' + (correct === ok ? (ok ? 'right' : 'wrong') : '')
          }
        >
          <b>{i ? 'B' : 'A'}</b>
          {ok ? l.answer : l.other}
        </button>
      ))}
      {correct !== undefined && (
        <div className={'answer ' + (correct ? 'correct' : '')} role="status">
          <strong>
            {correct
              ? daily
                ? 'Daily challenge complete'
                : 'Lesson complete · Added to review'
              : 'Try another approach'}
          </strong>
          <p>
            <Terms>{l.why}</Terms>
          </p>
          {correct ? (
            <a
              className="primary small"
              href={daily ? link(l.id) : next ? link(next.id) : '#/progress'}
            >
              {daily ? 'Read lesson' : next ? 'Next lesson' : 'View progress'}
              <ArrowRight size={16} />
            </a>
          ) : (
            <button className="secondary" onClick={() => set(undefined)}>
              <RotateCcw size={15} />
              Try again
            </button>
          )}
        </div>
      )}
      {daily && (
        <a className="back" href={link(l.id)}>
          Study this topic <ArrowRight />
        </a>
      )}
    </section>
  )
}
export function Challenge() {
  const p = useProgress()
  const pool = lessons.filter((l) => p.done.includes(l.id))
  const choices = pool.length >= 5 ? pool : lessons.slice(0, 8)
  const now = new Date()
  const index =
    Math.floor(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
    ) % choices.length
  return (
    <div className="narrow">
      <a className="back" href="#/">
        <ArrowLeft /> Course
      </a>
      {p.challenges.includes(day()) ? (
        <div className="panel block">
          <h2>Daily challenge complete</h2>
          <p>
            Tomorrow brings a new question. Keep practicing with your review
            deck.
          </p>
          <a className="primary" href="#/flashcards">
            Review cards <ArrowRight size={17} />
          </a>
        </div>
      ) : (
        <Quiz daily l={choices[index]} />
      )}
    </div>
  )
}
const words = (s: string) =>
  s
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.filter(
      (w) =>
        w.length > 1 &&
        !'an are can do does for from how in is it of on or tell me about that the this to what when why with work you explain vs and'
          .split(' ')
          .includes(w),
    ) ?? []
export function findTopics(query: string) {
  const terms = words(query)
  if (!query.trim()) return lessons
  const keys = terms.length ? terms : [query.trim().toLowerCase()]
  return lessons
    .map((l) => {
      const title = words(l.title),
        other = words(l.idea + ' ' + l.example + ' ' + l.hook)
      const score = keys.reduce(
        (sum, w) =>
          sum +
          (title.includes(w)
            ? 12
            : l.title.toLowerCase().includes(w)
              ? 7
              : other.includes(w)
                ? 3
                : 0),
        0,
      )
      return { l, score }
    })
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.l)
}
function Guide({ l }: { l: Topic }) {
  const [thread, set] = useState<{ q: string; a: string; topic?: Topic }[]>([])
  const [input, change] = useState('')
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = panel.current.scrollHeight
  }, [thread])
  function ask(q: string, a?: string) {
    if (!q.trim()) return
    const definition = definitionFor(q)
    const topic = a || definition ? undefined : findTopics(q)[0]
    const terms = matchingTerms(q)
    const term =
      terms.length === 1 && words(q).length <= 2
        ? definitions[terms[0]]
        : undefined
    set([
      ...thread,
      {
        q,
        topic,
        a:
          a ??
          definition ??
          term ??
          topic?.idea ??
          'I couldn’t match that to the course. Try a term like quorum, DNS or replication.',
      },
    ])
    change('')
  }
  return (
    <section className="panel guide">
      <h3 className="flex">
        <MessageCircle size={18} />
        Study chat
      </h3>
      <p>Offline answers from the course</p>
      <div ref={panel} className="thread" aria-live="polite">
        {thread.map(({ q, a, topic }, i) => (
          <div key={i}>
            <div className="you">{q}</div>
            <div className="reply">
              <Terms>{a}</Terms>
              {topic && <a href={link(topic.id)}>{topic.title} →</a>}
            </div>
          </div>
        ))}
      </div>
      <div className="chips">
        <button
          onClick={() =>
            ask(
              'What should I remember?',
              l.idea
                .split(/(?<=\.) /)
                .slice(0, 2)
                .join(' '),
            )
          }
        >
          Key idea
        </button>
        <button onClick={() => ask('Give me an example', l.example)}>
          Example
        </button>
        <button
          onClick={() =>
            ask(
              'Test me',
              l.question + ' Explain your choice before checking it below.',
            )
          }
        >
          Test me
        </button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <input
          aria-label="Ask about a course topic"
          value={input}
          onChange={(e) => change(e.target.value)}
          placeholder="Ask about a topic…"
        />
        <button className="icon" title="Ask" type="submit">
          <Send size={16} />
        </button>
      </form>
    </section>
  )
}
function Glossary({ l }: { l: Topic }) {
  const terms = matchingTerms(
    [l.hook, l.idea, l.example, l.title].join(' '),
    true,
  )
  const [active, set] = useState('')
  if (!terms.length) return null
  return (
    <div className="glossary">
      <div className="chips">
        <small>Look up</small>
        {terms.map((term) => (
          <button
            key={term}
            aria-pressed={active === term}
            onClick={() => set(active === term ? '' : term)}
          >
            {term}
          </button>
        ))}
      </div>
      {active && (
        <p role="status">
          {definitions[active]}{' '}
          <a
            className="text-link"
            href={'#/glossary/' + encodeURIComponent(active.toLowerCase())}
          >
            Full explanation →
          </a>
        </p>
      )}
    </div>
  )
}
export function Lesson({ id }: { id: string }) {
  const p = useProgress()
  const l = byId(id) ?? lessons[0]
  const c = chapters[l.unit]
  const [show, setShow] = useState(!l.studio)
  const review = c.lessons.at(-1) === l ? reviews[l.unit + 1] : undefined
  useEffect(() => {
    update({ last: l.id })
  }, [l.id])
  return (
    <div className="study">
      <article>
        <a className="back" href="#/">
          <ArrowLeft /> Learning path
        </a>
        <div className="flex between">
          <div className="eyebrow">
            Module {pad(l.unit + 1)} <ChevronRight size={14} />
            {c.title}
          </div>
          <BookmarkBtn id={l.id} />
        </div>
        <h1>{l.title}</h1>
        <div className="hook">
          <CircleHelp size={21} />
          <Terms>{l.hook}</Terms>
        </div>
        {l.studio && (
          <>
            <Diagram id={l.id} />
            <Note l={l} />
            <button
              className="secondary reveal"
              aria-expanded={show}
              onClick={() => setShow(!show)}
            >
              {show ? 'Hide' : 'Compare with'} reference design{' '}
              <ArrowRight size={16} />
            </button>
          </>
        )}
        {show && (
          <>
            <h2>{l.studio ? 'Reference design' : 'The idea'}</h2>
            <p>
              <Terms>{l.idea}</Terms>
            </p>
            <Glossary l={l} />
            {l.studio && <Diagram id={l.id} solution />}
            <section className="example">
              <h3 className="flex">
                <Lightbulb size={18} />
                {l.studio ? 'Pressure test' : 'In practice'}
              </h3>
              <p>
                <Terms>{l.example}</Terms>
              </p>
            </section>
          </>
        )}
        {l.lab && <Simulation key={id} id={l.lab} />}
        <CopyPrompt title={l.title} context={l.hook + ' ' + l.question} />
        <Watch id={id} />
        {review && (
          <section className="panel block review">
            <div className="eyebrow">Module challenge</div>
            <h3>{review[0]}</h3>
            <p>
              <Terms>{review[1]}</Terms>
            </p>
            <details>
              <summary>See a worked answer</summary>
              <p>
                <Terms>{review[2]}</Terms>
              </p>
            </details>
          </section>
        )}
        {!l.studio && <Note l={l} />}
        <Quiz l={l} />
      </article>
      <aside className="side">
        <Guide l={l} />
        <section className="panel outline">
          <h3 className="flex">
            <BookOpen size={17} />
            In this module
          </h3>
          {c.lessons.map((x) => (
            <a key={x.id} className={x === l ? 'active' : ''} href={link(x.id)}>
              {x.title}
              {p.done.includes(x.id) && <Check size={15} />}
            </a>
          ))}
        </section>
      </aside>
    </div>
  )
}
