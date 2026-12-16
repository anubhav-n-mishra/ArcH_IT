import {
  Component,
  use,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import {
  ArrowRight,
  Check,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  GitBranch,
  Layers,
  Flag,
  ChevronLeft,
} from 'lucide-react'
import { topics } from './catalog'
import { experiments } from './comparisons'
import { Terms } from './Reader'
import { useMotion } from './store'
import {
  buildingBlocks,
  parseCases,
  choices,
  orderStep,
  tickQueue,
  initialQueue,
  type Case,
} from './matrixModel'

const packs = import.meta.glob<string>('./cases/*.txt', {
  query: '?raw',
  import: 'default',
})
const cache = new Map<string, Promise<Case[]>>()
function domainPack(num: string) {
  let pending = cache.get(num)
  if (!pending) {
    pending = packs['./cases/' + num + '.txt']().then(parseCases)
    cache.set(num, pending)
  }
  return pending
}

function Walkthrough({ lesson: c }: { lesson: Case }) {
  const [at, show] = useState(0)
  const [playing, play] = useState(false)
  const motion = useMotion()
  const last = at === c.steps.length - 1
  useEffect(() => {
    if (!motion || last) play(false)
  }, [motion, last])
  const jump = (step: number) => {
    play(false)
    show(step)
  }
  const readingTime = Math.max(
    5500,
    c.steps[at].detail.split(/\s+/).length * 330,
  )
  return (
    <section className="walk" aria-label="Animated walkthrough">
      <div className="walkTop">
        <strong>Worked example</strong>
        <span>
          Step {at + 1} of {c.steps.length}
        </span>
      </div>
      <p className="problem">{c.problem}</p>
      <div className="stations">
        <div className="track" aria-hidden>
          <i style={{ width: at * 50 + '%' }} />
          {motion && !last && (
            <span
              key={at}
              className="advance"
              style={{
                left: at * 50 + '%',
                animationDuration: readingTime + 'ms',
                animationPlayState: playing ? 'running' : 'paused',
              }}
              onAnimationEnd={() => {
                if (playing) show(at + 1)
              }}
            />
          )}
        </div>
        {c.steps.map(({ label }, i) => {
          const Icon = [Layers, GitBranch, Flag][i]
          return (
            <button
              key={i}
              aria-current={i === at ? 'step' : undefined}
              className={i < at ? 'passed' : ''}
              onClick={() => jump(i)}
            >
              <span>{i < at ? <Check size={19} /> : <Icon size={19} />}</span>
              {label}
            </button>
          )
        })}
      </div>
      <div className="frame" aria-live="polite" aria-atomic="true">
        {/* The same grid cell sizes all steps, keeping playback controls still. */}
        {c.steps.map(({ detail }, i) => (
          <div key={i} aria-hidden={i !== at}>
            {c.id === 'm01-1' && (
              <strong>
                {
                  [
                    'Mira applies · 1 seat open',
                    'Eligibility confirmed · 1 seat claimed',
                    'Receipt issued · 0 seats left',
                  ][i]
                }
              </strong>
            )}
            <p>{detail}</p>
          </div>
        ))}
      </div>
      <div className="transport">
        {motion && (
          <button
            className="playCase"
            onClick={() => {
              if (last) show(0)
              play(!playing)
            }}
          >
            {playing ? (
              <Pause size={15} />
            ) : last ? (
              <RotateCcw size={15} />
            ) : (
              <Play size={15} />
            )}{' '}
            {playing ? 'Pause' : last ? 'Replay' : 'Play'}
          </button>
        )}
        <button
          aria-label="Previous step"
          disabled={at === 0}
          onClick={() => jump(at - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        <button onClick={() => jump(last ? 0 : at + 1)}>
          {last ? 'Restart' : 'Step'}
          <StepForward size={15} />
        </button>
      </div>
    </section>
  )
}

function Sequence({ lesson: c }: { lesson: Case }) {
  const [picked, set] = useState<number[]>([])
  const [miss, wrong] = useState<number | null>(null)
  const reset = () => {
    set([])
    wrong(null)
  }
  return (
    <details className="sequence">
      <summary>Rebuild the sequence</summary>
      <p>Choose the stages in the order they happened in this example.</p>
      <div className="orderChoices">
        {(c.intro.length % 2 ? [2, 0, 1] : [1, 2, 0]).map((i) => (
          <button
            key={i}
            className="secondary"
            disabled={picked.includes(i)}
            onClick={() => {
              const next = orderStep(picked, i)
              wrong(next === picked ? i : null)
              set(next)
            }}
          >
            {picked.includes(i) && <Check size={15} />}
            {c.steps[i].label}
          </button>
        ))}
      </div>
      <p role="status">
        {miss !== null
          ? 'Before “' +
            c.steps[miss].label +
            '”, consider this step. ' +
            c.steps[picked.length].detail
          : picked.length === 3
            ? 'Sequence complete. ' + c.steps.map((s) => s.label).join(' → ')
            : picked.length
              ? c.steps[picked.length - 1].detail
              : 'Select the first stage.'}
      </p>
      <button className="text-link" onClick={reset}>
        Reset order
      </button>
    </details>
  )
}

function Decision({ lesson: c, hint }: { lesson: Case; hint: string }) {
  const [index, select] = useState<number | null>(null)
  const [help, toggle] = useState(false)
  const buttons = choices(c)
  const picked = index === null ? undefined : buttons[index]
  const first = useRef<HTMLButtonElement>(null)
  return (
    <section className="decision">
      <div className="eyebrow">Your turn · Change one condition</div>
      <h3>{c.question}</h3>
      <div className="options">
        {buttons.map((option, i) => (
          <button
            className="choice"
            key={i}
            ref={i === 0 ? first : null}
            aria-pressed={index === i}
            onClick={() => select(i)}
            data-result={
              index === i ? (option.correct ? 'yes' : 'no') : undefined
            }
          >
            <b>{i === 0 ? 'A' : 'B'}</b>
            <span>{option.label}</span>
            {index === i && option.correct ? (
              <Check size={18} />
            ) : (
              <ArrowRight size={16} />
            )}
          </button>
        ))}
      </div>
      <div className="exerciseActions">
        <button
          className="text-link"
          aria-expanded={help}
          onClick={() => toggle(!help)}
        >
          <Lightbulb size={16} />
          {help ? 'Hide hint' : 'Hint'}
        </button>
        {(picked || help) && (
          <button
            className="text-link"
            onClick={() => {
              select(null)
              toggle(false)
              first.current?.focus()
            }}
          >
            <RotateCcw size={15} />
            {picked && !picked.correct ? 'Try again' : 'Reset'}
          </button>
        )}
      </div>
      {help && <p className="hint">{hint}</p>}
      <div role="status">
        {picked && (
          <div
            key={index}
            className={'feedback ' + (picked.correct ? 'positive' : '')}
          >
            <strong>
              {picked.correct ? 'That works here.' : 'Reconsider this choice.'}
            </strong>
            <p>{picked.feedback}</p>
          </div>
        )}
      </div>
      {picked && (
        <details key={index} className="solution">
          <summary>Worked solution</summary>
          <p>
            <strong>
              {picked.correct
                ? 'Compare with the other choice'
                : 'A better choice'}
            </strong>
          </p>
          <p>{picked.correct ? c.other : c.best}</p>
          <p>
            <Terms>{picked.correct ? c.risk : c.why}</Terms>
          </p>
        </details>
      )}
    </section>
  )
}

function Comparison({ id }: { id: string }) {
  const example = experiments[id]
  const [min, start, max] = example.range
  const [value, adjust] = useState(start)
  const amounts = example.measure(value)
  const scale = Math.max(
    ...example.measure(min),
    ...example.measure(max),
    ...amounts,
  )
  return (
    <section className="queueLab comparison">
      <h3>Test the numbers</h3>
      <p>{example.prompt}</p>
      <label>
        {example.control} · {value}
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => adjust(Number(e.target.value))}
        />
      </label>
      {amounts.map((amount, i) => (
        <div key={i}>
          {example.labels[i]} ·{' '}
          <b>
            {Number(amount.toFixed(5))} {example.unit}
          </b>
          <div
            className={i === 0 ? 'costBar' : 'costBar auto'}
            style={{ width: (100 * amount) / scale + '%' }}
          />
        </div>
      ))}
      <output>{example.explain(value, ...amounts)}</output>
      <button className="text-link" onClick={() => adjust(start)}>
        Reset example
      </button>
    </section>
  )
}

function Percentiles() {
  const [rank, choose] = useState(95)
  const [slow, set] = useState(10)
  const threshold = 100 - slow
  const time = rank <= threshold ? 100 : rank < 100 ? 900 : 2000
  const mean = (threshold * 100 + (slow - 1) * 900 + 2000) / 100
  return (
    <section className="queueLab">
      <h3>Find the slowest visits</h3>
      <p>
        Each bar represents one search in a sorted sample of 100. Change the
        number of slow searches and watch the selected cutoff move.
      </p>
      <div className="latencyPlot" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <i
            key={i}
            style={{ height: i < threshold ? '5%' : i === 99 ? '100%' : '45%' }}
            className={i === rank - 1 ? 'selected' : ''}
          />
        ))}
      </div>
      <label>
        Percentile · p{rank}
        <input
          type="range"
          min={1}
          max={100}
          value={rank}
          onChange={(e) => choose(+e.target.value)}
        />
      </label>
      <label>
        Searches taking at least 900 ms · {slow}
        <input
          type="range"
          min={1}
          max={50}
          value={slow}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output>
        Rank {rank} takes {time} ms. The mean is {mean} ms.
      </output>
      <p>
        {threshold} searches finish in 100 ms, {slow - 1} in 900 ms and one in
        2,000 ms. The highlighted bar marks the chosen rank. Compare p90 with
        p99 before and after changing the sample.
      </p>
      <button
        className="text-link"
        onClick={() => {
          choose(95)
          set(10)
        }}
      >
        Reset distribution
      </button>
    </section>
  )
}

function BreakEven() {
  const [months, duration] = useState(12)
  const [hours, setHours] = useState(10)
  const manual = months * hours,
    automated = 60 + months * 2
  const scale = Math.max(manual, automated)
  return (
    <section className="queueLab">
      <h3>When does automation pay off?</h3>
      <p>
        Move the retirement date and compare total staff hours. Automation needs
        60 hours upfront and two hours each month to maintain.
      </p>
      <label>
        Months left · {months}
        <input
          type="range"
          value={months}
          min={1}
          max={24}
          onChange={(e) => duration(+e.target.value)}
        />
      </label>
      <label>
        Manual hours per month · {hours}
        <input
          type="range"
          value={hours}
          min={1}
          max={20}
          onChange={(e) => setHours(+e.target.value)}
        />
      </label>
      <div>
        Manual · {hours} × {months} = {manual} h
        <div
          className="costBar"
          style={{ width: (manual / scale) * 100 + '%' }}
        />
      </div>
      <div>
        Automated · 60 + 2 × {months} = {automated} h
        <div
          className="costBar auto"
          style={{ width: (automated / scale) * 100 + '%' }}
        />
      </div>
      <output>
        {manual === automated
          ? 'Both plans take the same time.'
          : (manual > automated ? 'Automation' : 'Manual work') +
            ' saves ' +
            Math.abs(manual - automated) +
            ' hours.'}
      </output>
      <p>
        {hours <= 2
          ? 'Monthly upkeep costs at least as much as the original process. The initial investment cannot be recovered.'
          : 'The setup effort is recovered after 60 ÷ ' +
            (hours - 2) +
            ' ≈ ' +
            Number((60 / (hours - 2)).toFixed(2)) +
            ' months at these rates.'}
      </p>
      <button
        className="text-link"
        onClick={() => {
          duration(12)
          setHours(10)
        }}
      >
        Reset comparison
      </button>
    </section>
  )
}

function QueueLab() {
  const [state, set] = useState(initialQueue)
  const [limit, choose] = useState(12)
  const [capacity, size] = useState(20)
  const [running, run] = useState(false)
  const motion = useMotion()
  function advance() {
    set((q) => tickQueue(q, limit, capacity))
  }
  useEffect(() => {
    if (!motion || state.elapsed >= 60) {
      run(false)
      return
    }
    if (!running) return
    const timer = setTimeout(
      () => set((q) => tickQueue(q, limit, capacity)),
      1000,
    )
    return () => clearTimeout(timer)
  }, [running, state, limit, capacity, motion])
  function reset(max: number) {
    size(max)
    set(initialQueue)
    run(false)
    choose(12)
  }
  return (
    <section className="queueLab">
      <h3>Can you drain the buffer?</h3>
      <p>
        12 jobs arrive every second. A worker finishes up to 8. Predict when the
        waiting line fills, then slow admission to 8 and finally 6 jobs/s.
      </p>
      <div className="flex between">
        <label>
          Admit per second{' '}
          <select value={limit} onChange={(e) => choose(+e.target.value)}>
            {[12, 8, 6].map((rate) => (
              <option key={rate}>{rate}</option>
            ))}
          </select>
        </label>
        <label>
          Buffer size{' '}
          <select value={capacity} onChange={(e) => reset(+e.target.value)}>
            <option>20</option>
            <option>40</option>
          </select>
        </label>
      </div>
      <div className="jobGrid" aria-hidden>
        {Array.from({ length: capacity }, (_, i) => (
          <i key={i} className={i < state.waiting ? 'occupied' : ''} />
        ))}
      </div>
      <output>
        {state.elapsed} s · {state.waiting} / {capacity} queued · {state.held}{' '}
        waiting upstream
      </output>
      <div className="orderChoices">
        {motion && (
          <button
            className="primary small"
            disabled={state.elapsed === 60}
            onClick={() => run(!running)}
          >
            {running ? 'Pause' : 'Run'}
          </button>
        )}
        <button
          className="secondary"
          disabled={state.elapsed === 60}
          onClick={() => {
            run(false)
            advance()
          }}
        >
          +1 second
        </button>
        <button className="text-link" onClick={() => reset(capacity)}>
          Reset queue
        </button>
      </div>
      <p>
        Each second the worker can also start newly arrived jobs. Jobs that
        cannot enter wait with the producer. A full queue caps admission at 8
        even if the control allows more. Changing buffer size resets the
        60-second experiment.
      </p>
    </section>
  )
}

export class LessonBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <section role="alert">
        <p>
          This lesson could not be opened. Check your connection and reload to
          refresh the offline copy. Your other topics are still available in the
          list.
        </p>
        <button className="secondary" onClick={() => location.reload()}>
          Reload lesson
        </button>
      </section>
    ) : (
      this.props.children
    )
  }
}

export function MatrixLesson({
  topic,
  children,
}: {
  topic: (typeof topics)[number]
  children: ReactNode
}) {
  const pack = use(domainPack(topic.domain.num))
  const c = pack.find((record) => record.id === topic.id)!
  const motion = useMotion()
  return (
    <>
      <p className="lessonLead">
        <Terms>{c.intro}</Terms>
      </p>
      <details className="basics">
        <summary>Background for this topic</summary>
        {buildingBlocks(c.id).map((id) => {
          const related = topics.find((t) => t.id === id)!
          return (
            <div key={id}>
              <a className="text-link" href={'#/matrix/' + id}>
                {related.name} · {related.domain.title} →
              </a>
              <p>
                <Terms>{related.body}</Terms>
              </p>
            </div>
          )
        })}
        <a className="text-link" href="#/start/0">
          New to software? Start with a computer →
        </a>
      </details>
      <Walkthrough lesson={c} />
      <details className="transcript" open={!motion}>
        <summary>Read all three steps</summary>
        <ol>
          {c.steps.map(({ label, detail }, i) => (
            <li key={i}>
              <strong>{label}</strong>
              <p>
                <Terms>{detail}</Terms>
              </p>
            </li>
          ))}
        </ol>
      </details>
      {experiments[c.id] && <Comparison id={c.id} />}
      {c.id === 'm17-2' && <Percentiles />}
      {c.id === 'm17-10' && <QueueLab />}
      {c.id === 'm46-10' && <BreakEven />}
      <Sequence lesson={c} />
      <Decision lesson={c} hint={topic.body} />
      <section className="transfer">
        <div className="eyebrow">Apply it again</div>
        <h3>{c.transfer}</h3>
        {children}
        <details>
          <summary>Check your reasoning</summary>
          <p>
            <Terms>{c.answer}</Terms>
          </p>
        </details>
      </section>
      <div className="takeaway">
        <strong>Remember</strong>
        <p>
          <Terms>{topic.body}</Terms>
        </p>
      </div>
    </>
  )
}
