import { CopyPrompt, Terms } from './Reader'
import { useState } from 'react'
import {
  Check,
  ArrowRight,
  RotateCcw,
  FlaskConical,
  ArrowLeft,
  Play,
  Target,
} from 'lucide-react'
import { labData } from './models'
import { lessons, link, update, useProgress, pad } from './store'
export function Simulation({ id }: { id: string }) {
  const lab = labData.find((l) => l.id === id)!
  const p = useProgress()
  const initial = lab.controls.map((c) => c[3])
  const [values, set] = useState(initial)
  const [atomic, toggle] = useState(false)
  const [ran, run] = useState(false)
  const [a, b, c] = values
  const [value, label, ok, reason] = lab.calc(a, b, c)
  const seat = id === 'seat'
  const success = seat ? atomic && value !== '1' : ok
  const [trial, setTrial] = useState(0)
  function execute() {
    setTrial(trial + 1)
    run(true)
    update(
      success ? { labWins: Array.from(new Set([...p.labWins, id])) } : {},
      true,
    )
  }
  const valueText = seat && atomic ? '1' : value
  const feedback =
    seat && atomic
      ? 'The store checks and writes in a single operation. The first successful claim changes the condition for everyone else. ' +
        (success
          ? a === 2
            ? 'The second buyer sees “taken”.'
            : 'The other ' + (a - 1) + ' buyers see “taken”.'
          : 'Decrease the arrival gap below the write time to test competing claims.')
      : reason
  return (
    <section className="panel sim">
      <div className="flex between">
        <div className="eyebrow">
          <FlaskConical size={15} />
          Interactive lab
        </div>
        <button
          className="icon"
          title="Reset lab"
          onClick={() => {
            set(initial)
            run(false)
            toggle(false)
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <h2>{lab.title}</h2>
      <p>
        <Terms>{lab.goal}</Terms>
      </p>
      <CopyPrompt title={lab.title} context={lab.goal} />
      <div key={trial} className={'flow ' + (ran ? 'running' : '')}>
        {lab.flow.map((name, i) => (
          <div key={name}>
            {i > 0 && (
              <span className="pipe">
                <i />
              </span>
            )}
            <strong>
              {seat
                ? [
                    a + ' buyers',
                    atomic ? 'Atomic claim' : 'Check → write',
                    valueText + ' sold',
                  ][i]
                : name}
            </strong>
          </div>
        ))}
      </div>
      {seat && (
        <div className="seg rule">
          {['Check then write', 'Atomic claim'].map((txt, i) => (
            <button
              key={i}
              aria-pressed={atomic === !!i}
              onClick={() => {
                toggle(!!i)
                run(false)
              }}
            >
              {txt}
            </button>
          ))}
        </div>
      )}
      <div className="controls">
        {lab.controls.map(([name, min, max, , step], i) => (
          <label key={name}>
            {name}
            <b>{values[i]}</b>
            <input
              type="range"
              min={min}
              max={max}
              step={step ?? 1}
              value={values[i]}
              onChange={(e) => {
                set(
                  values.map((x, j) => (j === i ? Number(e.target.value) : x)),
                )
                run(false)
              }}
            />
          </label>
        ))}
      </div>
      {seat && (
        <div className="timeline" key={'buyers' + trial}>
          {Array.from({ length: a }, (_, i) => (
            <div key={i}>
              <span>Buyer {i + 1}</span>
              <div>
                <i
                  className={
                    i >= Number(valueText)
                      ? 'rejected'
                      : i === 0
                        ? 'won'
                        : 'clash'
                  }
                  style={{
                    left: (i * b * 100) / ((a - 1) * b + c) + '%',
                    width: (100 * c) / ((a - 1) * b + c) + '%',
                    animationDelay: i * 0.06 + 's',
                  }}
                />
              </div>
              <span>
                {i >= Number(valueText)
                  ? 'Taken'
                  : i === 0
                    ? 'Booked'
                    : 'Conflict'}
              </span>
            </div>
          ))}
          <small>Arrival → decision · {(a - 1) * b + c} ms total</small>
        </div>
      )}
      {id === 'quorum' && b <= a && c <= a && (
        <div className="replicas">
          {Array.from({ length: a }, (_, i) => (
            <div key={i}>
              <span>R{i + 1}</span>
              <i className={i < b ? 'write' : ''}>W</i>
              <i className={i >= a - c ? 'read' : ''}>R</i>
            </div>
          ))}
          <small>
            Smallest overlap · Writes start on the left, reads on the right.
          </small>
        </div>
      )}
      {id === 'ring' && (
        <div className="hash">
          <div
            style={{
              background:
                'conic-gradient(#a47bff ' +
                a +
                '%, #59dcca ' +
                a +
                '% 40%, #f4b864 40% 75%, #606686 75%)',
            }}
          >
            <b>D · {a}</b>
          </div>
          <ul>
            <li>D receives {a} keys</li>
            <li>B retains {40 - a}</li>
            <li>C retains 35</li>
            <li>A retains 25</li>
          </ul>
        </div>
      )}
      <div className="result">
        <strong>{valueText}</strong>
        <span>{seat && valueText === '1' ? 'confirmation' : label}</span>
        <button className="primary small" onClick={execute}>
          <Play size={14} fill="currentColor" />
          {ran ? 'Run again' : 'Run test'}
        </button>
      </div>
      <p className="math">{feedback}</p>
      {ran && (
        <div role="status" className={'answer ' + (success ? 'correct' : '')}>
          <strong>
            {success ? 'Target reached · Lab saved' : 'Outside the target'}
          </strong>
          {!success && (
            <p>
              {seat
                ? 'Try an atomic claim with a gap smaller than the write time.'
                : 'Compare the result and each setting against the target, then run again.'}
            </p>
          )}
        </div>
      )}
    </section>
  )
}
export function Labs({ id }: { id?: string }) {
  const p = useProgress()
  const lab = labData.find((l) => l.id === id)
  if (lab)
    return (
      <div className="narrow">
        <a className="back" href="#/labs">
          <ArrowLeft /> All labs
        </a>
        <Simulation id={lab.id} />
        <h3>Related lessons</h3>
        {lessons
          .filter((l) => l.lab === id)
          .map((l) => (
            <a className="entry" key={l.id} href={link(l.id)}>
              {l.title}
              <ArrowRight size={16} />
            </a>
          ))}
      </div>
    )
  return (
    <>
      <div className="pageHead">
        <div className="eyebrow">
          <Target size={16} />
          {p.labWins.length} / {labData.length} solved
        </div>
        <h1>Interactive labs</h1>
        <p>Predict an outcome, tune the system, then run a test.</p>
      </div>
      <div className="labGrid">
        {labData.map((l, i) => (
          <a className="panel labCard" key={l.id} href={'#/labs/' + l.id}>
            <div className="flex between">
              <div className="eyebrow">
                <FlaskConical size={16} />
                Lab {pad(i + 1)}
              </div>
              {p.labWins.includes(l.id) ? (
                <Check color="var(--teal)" />
              ) : (
                <ArrowRight size={18} />
              )}
            </div>
            <h3>{l.title}</h3>
            <p>{l.goal}</p>
          </a>
        ))}
      </div>
    </>
  )
}
