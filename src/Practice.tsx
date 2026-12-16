import {
  memo,
  useMemo,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { LessonBoundary, MatrixLesson } from './MatrixLesson'
import { topics, domains, questions, answers } from './catalog'
import { useProgress, update, byId, link } from './store'
import { CopyPrompt, Terms } from './Reader'
import {
  Check,
  ChevronRight,
  Shuffle,
  ListFilter,
  X,
  Search,
} from 'lucide-react'

function Response({
  id,
  label = 'Explain it in your own words',
}: {
  id: string
  label?: string
}) {
  const p = useProgress()
  return (
    <label className="response">
      {label}
      <textarea
        rows={5}
        maxLength={12000}
        value={p.practice[id] ?? ''}
        onChange={(e) =>
          update({ practice: { ...p.practice, [id]: e.target.value } })
        }
        placeholder="Write your reasoning here. Saved on this device."
      />
    </label>
  )
}
function Finish({ id }: { id: string }) {
  const p = useProgress(),
    done = p.mastered.includes(id)
  return (
    <button
      className="primary small"
      aria-pressed={done}
      onClick={() =>
        update(
          {
            mastered: done
              ? p.mastered.filter((m) => m !== id)
              : [...p.mastered, id],
            cards:
              id.startsWith('m') && !done && !p.cards[id]
                ? { ...p.cards, [id]: { level: 0, due: Date.now() } }
                : p.cards,
          },
          true,
        )
      }
    >
      <Check size={16} />
      {done ? 'Practiced · undo' : 'Mark practiced'}
    </button>
  )
}
function Picker({
  value,
  set,
  options,
  label,
}: {
  label: string
  value: string
  set: (v: string) => void
  options: string[]
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((s) => (
        <option key={s}>{s}</option>
      ))}
    </select>
  )
}
function Timer({ id }: { id: string }) {
  const [end, start] = useState(() => {
      try {
        return Number(sessionStorage.getItem('timer/' + id)) || 0
      } catch {
        return 0
      }
    }),
    [now, tick] = useState(Date.now)
  useEffect(() => {
    if (!end || now >= end) return
    const id = setInterval(() => tick(Date.now()), 500)
    return () => clearInterval(id)
  }, [end, now >= end])
  useEffect(() => {
    try {
      sessionStorage.setItem('timer/' + id, String(end))
    } catch {}
  }, [end, id])
  const remaining = Math.max(0, Math.ceil((end - now) / 1000))
  return (
    <button
      className="secondary"
      onClick={() => {
        tick(Date.now())
        start(end ? 0 : Date.now() + 35 * 60000)
      }}
    >
      {end
        ? (remaining
            ? Math.floor(remaining / 60) +
              ':' +
              String(remaining % 60).padStart(2, '0')
            : 'Time up') + ' · Reset'
        : 'Start 35 min mock'}
    </button>
  )
}
const interviewRows = questions.map((x, position) => ({
  position,
  id: x.id,
  name: x.question,
  group: x.company,
  tag: x.kind,
  extra: x.answer,
}))
const matrixRows = topics.map((x, position) => ({
  position,
  id: x.id,
  name: x.name,
  group: x.domain.title,
  tag: x.priority,
  extra: x.body,
}))

const CatalogRows = memo(function CatalogRows({
  items,
  path,
  topicId,
  interviews,
  practicedIds,
}: {
  items: typeof matrixRows
  path: string
  topicId?: string
  interviews: boolean
  practicedIds: Set<string>
}) {
  return (
    <>
      {items.map((r, i) => (
        <div key={r.id}>
          {!interviews && items[i - 1]?.group !== r.group && <h4>{r.group}</h4>}
          <a
            href={path + r.id}
            aria-current={r.id === topicId ? 'page' : undefined}
          >
            <span>
              <small>
                {interviews ? r.group + ' · ' : ''}
                {r.tag}
              </small>
              {r.name}
            </span>
            {practicedIds.has(r.id) ? (
              <Check size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </a>
        </div>
      ))}
    </>
  )
})
export function Practice({
  id,
  interviews = false,
}: {
  id?: string
  interviews?: boolean
}) {
  const p = useProgress()
  const [query, search] = useState(''),
    [group, select] = useState(''),
    [tag, filter] = useState(''),
    [openOnly, only] = useState(false)
  const [browsing, browse] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const pane = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const initialScroll = useRef(0)
  const readingAt = useRef(0)
  function closePicker() {
    browse(false)
    toggle.current?.focus({ preventScroll: true })
    requestAnimationFrame(() => window.scrollTo(0, readingAt.current))
  }
  const topicId = id || (!interviews ? topics[0].id : undefined)
  const opened = useRef(topicId)
  const q = questions.find((x) => x.id === id),
    t = topics.find((x) => x.id === topicId)
  const path = interviews ? '#/interviews/' : '#/matrix/'
  const rows = interviews ? interviewRows : matrixRows
  const practicedIds = useMemo(() => new Set(p.mastered), [p.mastered])
  const needle = query.trim().toLowerCase()
  const items = useMemo(
    () =>
      rows.filter(
        (x) =>
          (!group || x.group === group) &&
          (!tag || x.tag === tag) &&
          (!openOnly || !practicedIds.has(x.id)) &&
          [x.group, x.tag, x.name, x.extra, x.id]
            .join(' ')
            .toLowerCase()
            .includes(needle),
      ),
    [rows, group, tag, openOnly, practicedIds, needle],
  )

  const selected = rows.findIndex((x) => x.id === topicId)
  const next = items.find((x) => x.position > selected)
  const active = interviews ? q : t
  const practiced = rows.filter((x) => practicedIds.has(x.id)).length
  useLayoutEffect(() => {
    browse(false)
    if (pane.current && opened.current !== topicId) {
      opened.current = topicId
      pane.current.focus({ preventScroll: true })
      pane.current.scrollTop = 0
    }
  }, [topicId])
  useLayoutEffect(() => {
    const holder = list.current
    if (!holder) return
    if (browsing) {
      holder.scrollTop = initialScroll.current
      holder
        .closest('aside')
        ?.querySelector('input')
        ?.focus({ preventScroll: true })
    }
    const row = holder.querySelector<HTMLElement>('[aria-current]')
    if (row && holder.clientHeight) {
      const bounds = holder.getBoundingClientRect(),
        box = row.getBoundingClientRect()
      if (box.top < bounds.top) holder.scrollTop += box.top - bounds.top
      else if (box.bottom > bounds.bottom)
        holder.scrollTop += box.bottom - bounds.bottom
    }
  }, [topicId, browsing])
  const noun = interviews ? 'questions' : 'topics'
  return (
    <>
      <div className="shelfHead">
        <h1>{interviews ? 'Interview practice' : 'Universal 46'}</h1>
        <div className="progressLabel">
          <progress
            value={practiced}
            max={rows.length}
            aria-label="Practiced"
          />
          <span>
            {practiced} / {rows.length} practiced
          </span>
        </div>
        <button
          className="secondary catalogToggle"
          ref={toggle}
          aria-expanded={browsing}
          aria-controls="topic-browser"
          onClick={() => {
            if (browsing) {
              closePicker()
              return
            }
            readingAt.current = window.scrollY
            browse(true)
            window.scrollTo(0, 0)
          }}
        >
          {browsing ? <X size={16} /> : <ListFilter size={16} />}
          {browsing ? 'Close' : interviews ? 'Questions' : 'Topics'}
        </button>
      </div>
      <div
        className={'library' + (browsing ? ' choosing' : '')}
        onKeyDown={(e) => {
          if (browsing && e.key === 'Escape') {
            closePicker()
          }
        }}
      >
        <aside
          id="topic-browser"
          className="panel catalog"
          aria-label={'Browse ' + noun}
        >
          <div className="filtersPanel">
            <div className="searchRow">
              <Search size={16} />
              <input
                className="field"
                type="search"
                aria-label="Search practice"
                placeholder={
                  interviews ? 'Search questions…' : 'Search topics…'
                }
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </div>
            <div className="pickerRow">
              <Picker
                label={interviews ? 'All companies' : 'All domains'}
                options={
                  interviews
                    ? [...new Set(questions.map((x) => x.company))].sort()
                    : domains.map((x) => x.title)
                }
                value={group}
                set={select}
              />
              <Picker
                label={interviews ? 'All formats' : 'All priorities'}
                options={[...new Set(rows.map((x) => x.tag))]}
                value={tag}
                set={filter}
              />
            </div>
            <div className="flex between">
              <label className="flex">
                <input
                  type="checkbox"
                  checked={openOnly}
                  onChange={(e) => only(e.target.checked)}
                />
                Unpracticed
              </label>
              <button
                className="secondary"
                disabled={!items.length}
                onClick={() => {
                  const pool =
                    items.length > 1
                      ? items.filter((x) => x.id !== topicId)
                      : items
                  browse(false)
                  location.hash =
                    path + pool[Math.floor(Math.random() * pool.length)].id
                }}
              >
                <Shuffle size={15} /> Random
              </button>
            </div>
          </div>
          <div className="flex between">
            <b>{items.length} results</b>
            <button
              className="text-link"
              onClick={() => {
                search('')
                select('')
                filter('')
                only(false)
              }}
            >
              Clear filters
            </button>
          </div>
          <div
            className="listItems"
            onClick={(event) => {
              const anchor = (event.target as Element).closest('a')
              if (
                !anchor ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
              )
                return
              browse(false)
              if (anchor.hash === path + topicId) {
                window.scrollTo(0, 0)
                requestAnimationFrame(() => {
                  pane.current?.focus({ preventScroll: true })
                  pane.current?.scrollTo(0, 0)
                })
              }
            }}
            tabIndex={0}
            role="region"
            aria-label={'Matching ' + noun}
            ref={list}
            onScroll={(e) => {
              initialScroll.current = e.currentTarget.scrollTop
            }}
          >
            <CatalogRows
              items={items}
              path={path}
              topicId={topicId}
              interviews={interviews}
              practicedIds={practicedIds}
            />
            {!items.length && <p>No matches. Try clearing filters.</p>}
          </div>
        </aside>
        <article
          ref={pane}
          key={topicId}
          tabIndex={0}
          data-topic={topicId}
          className="panel sheet practice"
          aria-label={interviews ? 'Interview exercise' : 'Topic lesson'}
        >
          {!items.length && (
            <p className="emptyFilters" role="status">
              No matches.{' '}
              <button
                className="text-link"
                onClick={() => {
                  search('')
                  select('')
                  filter('')
                  only(false)
                }}
              >
                Clear filters
              </button>
            </p>
          )}
          {!active && (
            <>
              <div className="eyebrow">
                {interviews ? 'Mock interview' : 'Study session'}
              </div>
              <h2>
                {interviews
                  ? 'Think aloud before you draw.'
                  : 'Where should I start?'}
              </h2>
              <p>
                {interviews
                  ? 'Spend five minutes clarifying the problem. Estimate demand and sketch the simplest useful design. Reserve ten minutes for failures, cost and alternatives.'
                  : 'Begin with the essentials marked Must. Should covers common next steps. Conditional depends on the product, and Optional lets you explore special cases. Each topic has a walkthrough, an exercise and a new case to solve.'}
              </p>
              {items[0] && (
                <a className="primary" href={path + items[0].id}>
                  Start with {items[0].name} →
                </a>
              )}
              <a className="text-link" href="#/start/4">
                Learn to draw HLD and LLD →
              </a>
            </>
          )}
          {interviews && q && (
            <>
              <div className="eyebrow">
                {q.company} / {q.kind}{' '}
                {q.date ? ' / ' + q.date : q.url ? ' / Unconfirmed date' : ''}
              </div>
              <h2>{q.question}</h2>
              <div className="toolbar">
                <Timer id={q.id} />
                <a className="secondary" href={'#/playground/' + q.id}>
                  Draw & simulate →
                </a>
              </div>
              <Response
                id={q.id}
                label="Your assumptions, design and trade-offs"
              />
              <details>
                <summary>Reveal a worked approach</summary>
                <p>
                  <Terms>{q.answer}</Terms>
                </p>
                <p>
                  {q.kind === 'LLD'
                    ? 'Now test an invalid transition and a duplicate call. Which object owns each rule?'
                    : q.kind === 'AI'
                      ? 'Which evaluation examples would reveal a costly failure before launch?'
                      : 'What breaks first at ten times the traffic? Which guarantee would you preserve?'}
                </p>
              </details>
              {q.url ? (
                <a
                  className="text-link"
                  href={q.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Reported question · {new URL(q.url).hostname} ↗
                </a>
              ) : (
                <small>Original ArcH IT exercise</small>
              )}
              <CopyPrompt
                title={q.question}
                context={
                  'Act as a ' +
                  q.kind +
                  ' interviewer. Give no solution until I present a design. Then challenge the weakest assumption.'
                }
              />
            </>
          )}
          {!interviews && t && (
            <>
              <div className="eyebrow">
                {t.domain.num} / {t.domain.title} · {t.priority}
              </div>
              <h2>{t.name}</h2>

              <LessonBoundary>
                <Suspense fallback={<p role="status">Opening lesson…</p>}>
                  <MatrixLesson topic={t}>
                    <Response id={t.id} />
                  </MatrixLesson>
                </Suspense>
              </LessonBoundary>
              <div className="further">
                <a className="text-link" href={link(t.domain.lesson)}>
                  Related lesson · {byId(t.domain.lesson)?.title} →
                </a>
                <details>
                  <summary>Apply it across the domain</summary>
                  <p>
                    <Terms>{t.domain.exercise}</Terms>
                  </p>
                  <a
                    className="text-link"
                    href={'#/playground/domain-' + t.domain.num}
                  >
                    Open domain drawing →
                  </a>
                  <details>
                    <summary>Compare with a worked solution</summary>
                    <p>
                      <Terms>{answers[Number(t.domain.num) - 1]}</Terms>
                    </p>
                  </details>
                </details>
                <div className="readingLinks">
                  {t.domain.reading.map(([label, url]) => (
                    <a
                      className="text-link"
                      href={url}
                      key={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {label} ↗
                    </a>
                  ))}
                </div>
                <CopyPrompt
                  title={t.name}
                  context={
                    t.body +
                    ' Practice with this scenario. ' +
                    t.domain.exercise
                  }
                />
              </div>
            </>
          )}
          {active && (
            <div className="toolbar">
              <Finish id={active.id} />
              {next && (
                <a className="text-link" href={path + next.id}>
                  Next {interviews ? 'question' : 'topic'} →
                </a>
              )}
            </div>
          )}
          {interviews && (
            <p className="credit">
              Reported themes include{' '}
              <a href="https://huggingface.co/datasets/landthelab/ai-lab-interview-questions">
                Land the Lab’s AI Lab Interview Questions
              </a>{' '}
              (
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              ), selected and adapted with new answers, and linked candidate
              posts. Reports are unverified.
            </p>
          )}
        </article>
      </div>
    </>
  )
}

const steps = [
  [
    'Meet a computer',
    'A computer follows instructions. A program is a set of those instructions. Data is the information it works with. If a machine knows the price of a sandwich and how many you want, it can multiply them to find the total.',
    'A sandwich costs ₹40. Change the number ordered and predict what the computer should show.',
    'Why count the price and quantity separately?',
    'Either can change independently. A variable gives a value a name so you can reuse it.',
  ],
  [
    'Make a page say hello',
    'A browser reads HTML to decide what belongs on a page. The opening tag <h1> starts a heading. The closing tag </h1> ends it. The characters between them are what a visitor reads.',
    'Replace Hello, world! below. This small preview shows the text safely, without running any pasted code.',
    'Will the greeting still work when the internet disappears?',
    'Yes, once the page and its files are saved locally. A message that needs a live server would be different.',
  ],
  [
    'Give the page a rule',
    'HTML describes what you see. JavaScript can decide what happens. Read this rule aloud. If at least one sandwich remains, accept an order and subtract one. Otherwise show “Sold out”.',
    'Two students arrive. Press Order twice. Predict the second result before pressing.',
    'Would the rule work on two phones holding separate copies of the count?',
    'Both could claim the last item. A shared service needs to make the check and update one indivisible operation.',
  ],
  [
    'Trace the request',
    'A client asks for work. A server receives a request, applies a rule and sends back a response. A database keeps records even when the server program stops.',
    'Step through one order. Notice who has enough information to promise the last item.',
    'Where should the final count live?',
    'At a shared authority such as a database. The phone can display a copy but other buyers may have changed it.',
  ],
  [
    'Draw a high-level design',
    'An HLD is the wide view. Start with the person and the outcome. Draw one box for each responsibility. Connect boxes with arrows labeled with the action and mark which box owns each fact.',
    'Design a campus shop. A browser sends an order to the shop service. The service asks the database to claim stock. A queue can pass a receipt job to a worker after purchase. Draw the three essential boxes first.',
    'The shop gets 20 orders a second and each one needs two writes. How many writes must storage sustain?',
    'At least 40 writes a second before retries or extra headroom. In the playground try 40 units per second, then simulate a flash sale and inspect drops.',
  ],
  [
    'Draw a low-level design',
    'LLD zooms inside one box. Write nouns as classes, the facts they hold as fields and the verbs as methods. An interface describes a promise that different implementations can keep.',
    'An Order owns one or more LineItems. In UML the label 1..* means one or more. Each LineItem knows quantity and price. Order.total() sums their subtotals. A Payment interface lets the order request a charge without choosing a bank.',
    'What should happen if two payment confirmations arrive for order 7?',
    'Allow a single pending → paid change for that order. Return the existing receipt on repeats. Test a duplicate confirmation, a negative quantity and an attempt to pay a canceled order.',
  ],
]
export function Start({ id }: { id?: string }) {
  const step = steps[Number(id)] ? Number(id) : 0
  const [title, lesson, task, question, answer] = steps[step]
  const [quantity, buy] = useState(1),
    [message, say] = useState('Hello, world!'),
    [orders, place] = useState(0),
    [stage, advance] = useState(0)
  return (
    <div className="narrow">
      <a className="back" href="#/">
        ← Course
      </a>
      <div className="pageHead">
        <div className="eyebrow">From zero · {step + 1} / 6</div>
        <h1>{title}</h1>
      </div>
      <div className="toolbar">
        {steps.map(([name], i) => (
          <a
            key={i}
            className={step === i ? 'primary small' : 'secondary'}
            href={'#/start/' + i}
          >
            {i + 1} · {name}
          </a>
        ))}
      </div>
      <section className="panel sheet practice">
        <p>
          <Terms>{lesson}</Terms>
        </p>
        <div className="brief">
          <p>
            <Terms>{task}</Terms>
          </p>
          {step === 0 && (
            <>
              <input
                type="range"
                min="1"
                max="10"
                aria-label="Sandwiches"
                value={quantity}
                onChange={(e) => buy(+e.target.value)}
              />
              <h2>
                {quantity} × ₹40 = ₹{quantity * 40}
              </h2>
            </>
          )}
          {step === 1 && (
            <>
              <label>
                &lt;h1&gt;{' '}
                <input
                  className="field"
                  aria-label="Greeting"
                  value={message}
                  onChange={(e) => say(e.target.value)}
                />{' '}
                &lt;/h1&gt;
              </label>
              <h2>{message}</h2>
            </>
          )}
          {step === 2 && (
            <>
              <pre>if (stock &gt; 0) stock = stock - 1</pre>
              <div className="toolbar">
                <button className="primary" onClick={() => place(orders + 1)}>
                  Order
                </button>
                <button className="text-link" onClick={() => place(0)}>
                  Reset
                </button>
                <b aria-live="polite">
                  {
                    ['1 left', 'Accepted · 0 left', 'Sold out'][
                      Math.min(2, orders)
                    ]
                  }
                </b>
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <div className="flowSteps">
                {['Phone', 'Shop', 'Database', 'Shop', 'Phone'].map((v, i) => (
                  <span className={stage === i ? 'here' : ''} key={i}>
                    {v}
                  </span>
                ))}
              </div>
              <div className="toolbar">
                <button
                  className="primary small"
                  onClick={() => advance((stage + 1) % 5)}
                >
                  {stage === 4 ? 'Replay' : 'Next hop →'}
                </button>
                {
                  [
                    'Send order',
                    'Check the request',
                    'Claim the last item',
                    'Prepare receipt',
                    'Show confirmation',
                  ][stage]
                }
              </div>
            </>
          )}
          {step >= 4 && (
            <a
              href={'#/playground/' + (step === 4 ? 'hld' : 'lld')}
              className="primary"
            >
              Try the {step === 4 ? 'HLD' : 'LLD'} playground →
            </a>
          )}
        </div>
        <h3>{question}</h3>
        <details>
          <summary>Check my prediction</summary>
          <p>
            <Terms>{answer}</Terms>
          </p>
        </details>
        <CopyPrompt title={title} context={task} />
        <div className="toolbar">
          <Finish id={'start-' + step} />
          <a
            className="text-link"
            href={step === 5 ? link('1-1') : '#/start/' + (step + 1)}
          >
            {step === 5 ? 'Start module 01' : 'Next step'} →
          </a>
        </div>
      </section>
    </div>
  )
}
