import { useEffect, useState } from 'react'
import { topics, domains, questions, answers } from './catalog'
import { useProgress, update, byId, link } from './store'
import { CopyPrompt, Terms } from './Reader'
import { Check, ChevronRight, Shuffle } from 'lucide-react'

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
  const q = questions.find((x) => x.id === id),
    t = topics.find((x) => x.id === id)
  const path = interviews ? '#/interviews/' : '#/matrix/'
  const rows = interviews
    ? questions.map((x) => ({
        id: x.id,
        name: x.question,
        group: x.company,
        tag: x.kind,
        extra: x.answer,
      }))
    : topics.map((x) => ({
        id: x.id,
        name: x.name,
        group: x.domain.title,
        tag: x.priority,
        extra: x.body,
      }))
  const items = rows.filter(
    (x) =>
      (!group || x.group === group) &&
      (!tag || x.tag === tag) &&
      (!openOnly || !p.mastered.includes(x.id)) &&
      [x.group, x.tag, x.name, x.extra]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  const current = items.find((x) => x.id === id)
  const next = items[items.indexOf(current!) + 1]
  const active = interviews ? q : t
  useEffect(() => {
    if (!active) return
    const item = document.querySelector<HTMLElement>(
      '.listItems [aria-current]',
    )
    if (item && item.parentElement) {
      const scroll = item.closest('.listItems')!
      scroll.scrollTop +=
        item.getBoundingClientRect().top -
        scroll.getBoundingClientRect().top -
        65
    }
    if (innerWidth <= 840)
      document.querySelector('.library .practice')?.scrollIntoView()
  }, [id])
  return (
    <>
      <div className="pageHead">
        <div className="eyebrow">
          {rows.filter((x) => p.mastered.includes(x.id)).length} / {rows.length}{' '}
          practiced
        </div>
        <h1>{interviews ? 'Interview practice' : 'Universal 46'}</h1>
        <p>
          {interviews
            ? 'Practice across 21 companies with 153 dated reports, 18 undated prompts and six original challenges. Answers are independent examples.'
            : '545 short field notes across 46 domains. Choose a topic, try the domain exercise, then explain your decision.'}
        </p>
      </div>
      <div className="toolbar">
        <input
          className="field"
          type="search"
          aria-label="Search practice"
          placeholder={interviews ? 'Search questions…' : 'Search topics…'}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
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
            location.hash =
              path + items[Math.floor(Math.random() * items.length)].id
          }}
        >
          <Shuffle size={15} /> Random
        </button>
      </div>
      <div className="library">
        <div className="panel catalog">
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
          <div className="listItems">
            {items.map((r, i) => (
              <div key={r.id}>
                {!interviews && items[i - 1]?.group !== r.group && (
                  <h4>{r.group}</h4>
                )}
                <a
                  href={path + r.id}
                  aria-current={r.id === id ? 'page' : undefined}
                >
                  <span>
                    <small>
                      {interviews ? r.group + ' · ' : ''}
                      {r.tag}
                    </small>
                    {r.name}
                  </span>
                  {p.mastered.includes(r.id) ? (
                    <Check size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </a>
              </div>
            ))}
            {!items.length && <p>No matches. Try clearing filters.</p>}
          </div>
        </div>
        <div className="panel sheet practice" key={id}>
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
                  : 'Begin with the essentials marked Must. Should covers common next steps. Conditional depends on the product, and Optional lets you explore special cases. Each domain shares a practical brief.'}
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
              <p>
                <Terms>{t.body}</Terms>
              </p>
              <a className="text-link" href={link(t.domain.lesson)}>
                Related lesson · {byId(t.domain.lesson)?.title} →
              </a>
              <div className="brief">
                <h3>Try it in context</h3>
                <p>
                  <Terms>{t.domain.exercise}</Terms>
                </p>
                <p>
                  Where does <b>{t.name}</b> change your answer? Name one
                  assumption and a way to check it.
                </p>
                <a
                  className="text-link"
                  href={'#/playground/domain-' + t.domain.num}
                >
                  Open domain drawing →
                </a>
              </div>
              <Response id={t.id} />
              <details>
                <summary>Compare with a worked solution</summary>
                <p>
                  <Terms>{answers[Number(t.domain.num) - 1]}</Terms>
                </p>
                <p>
                  Could a teammate reproduce your decision? Include one concrete
                  example, what happens if it fails, and which observation would
                  make you change it.
                </p>
                {t.domain.reading.map(([label, url]) => (
                  <a
                    className="text-link"
                    href={url}
                    key={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {label} ↗
                  </a>
                ))}
              </details>
              <CopyPrompt
                title={t.name}
                context={
                  t.body + ' Practice with this scenario. ' + t.domain.exercise
                }
              />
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
        </div>
      </div>
      {interviews && (
        <p className="credit">
          Reported themes include{' '}
          <a href="https://huggingface.co/datasets/landthelab/ai-lab-interview-questions">
            Land the Lab’s AI Lab Interview Questions
          </a>{' '}
          (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
          ), selected and adapted with new answers, and linked candidate posts.
          Reports are unverified.
        </p>
      )}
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
