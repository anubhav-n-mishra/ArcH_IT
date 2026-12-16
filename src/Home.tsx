import { questions } from './catalog'
import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  FlaskConical,
  Layers,
  Map as MapIcon,
  List,
  Pause,
  Play,
  Zap,
  Route,
  Flame,
  Trophy,
  ArrowUpRight,
} from 'lucide-react'
import { City } from './City'
import { Scene, Gem } from './Art'
import {
  chapters,
  lessons,
  useProgress,
  useMotion,
  nextLesson,
  pad,
  link,
  toggleSave,
} from './store'
import { day, streak, type Lesson } from './core'
import { labData } from './models'
export function BookmarkBtn({ id }: { id: string }) {
  const saved = useProgress().saved.includes(id)
  return (
    <button
      className={'icon bookmark ' + (saved ? 'selected' : '')}
      onClick={() => toggleSave(id)}
      title={saved ? 'Remove bookmark' : 'Bookmark lesson'}
      aria-pressed={saved}
    >
      <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
function Row({ l, current }: { l: Lesson; current: boolean }) {
  const done = useProgress().done.includes(l.id)
  return (
    <div
      className={
        'lesson-row ' + (current ? 'current ' : '') + (done ? 'done' : '')
      }
    >
      <a href={link(l.id)}>
        <span className="status">
          {done ? (
            <Check size={13} strokeWidth={3} />
          ) : current ? (
            <Play size={10} fill="currentColor" />
          ) : null}
        </span>
        <span className="row-title">{l.title}</span>
        {current ? (
          <span className="tag">Up next</span>
        ) : l.studio ? (
          <span className="tag gold">Design</span>
        ) : (
          l.lab && (
            <span className="tag teal">
              <FlaskConical size={12} /> Lab
            </span>
          )
        )}
        <span className="duration">{l.minutes} min</span>
      </a>
      <BookmarkBtn id={l.id} />
    </div>
  )
}
export function ProgressBox({ detail = false }: { detail?: boolean }) {
  const p = useProgress()
  const n = p.done.length,
    percent = Math.round((100 * n) / lessons.length)
  const monday = (new Date().getDay() + 6) % 7
  return (
    <section className="panel progress">
      <div className="flex between">
        <h3>Your progress</h3>
        {!detail && (
          <a className="icon" title="Study statistics" href="#/progress">
            <ArrowUpRight size={19} />
          </a>
        )}
      </div>
      <div className="flex ring-part">
        <div
          className="ring"
          style={{
            background:
              'conic-gradient(var(--purple) ' + percent + '%, var(--edge) 0)',
          }}
        >
          <b>{percent}%</b>
        </div>
        <div className="tallies">
          <p>
            <BookOpen size={16} />{' '}
            <span>
              <strong>{n}</strong> / {lessons.length} lessons
            </span>
          </p>
          <p>
            <FlaskConical size={16} />{' '}
            <span>
              <strong>{p.labWins.length}</strong> / {labData.length} labs
            </span>
          </p>
          <p>
            <Trophy size={16} />{' '}
            <span>
              <strong>
                {
                  chapters.filter((c) =>
                    c.lessons.every((l) => p.done.includes(l.id)),
                  ).length
                }
              </strong>{' '}
              / {chapters.length} modules
            </span>
          </p>
        </div>
      </div>
      <div className="week">
        <div className="flex between">
          <strong>This week</strong>
          <span className="flex">
            <Flame size={16} fill="#ff854b" stroke="#ffad63" />
            {streak(p.days)} day streak
          </span>
        </div>
        <div className="days">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
            const date = day(new Date(), i - monday),
              active = p.days.includes(date)
            return (
              <div
                key={i}
                title={date + (active ? ' · Studied' : '')}
                className={i === monday ? 'today' : ''}
              >
                <div className={active ? 'studied' : ''}>
                  {active ? (
                    <Check size={16} />
                  ) : i === monday ? (
                    <span />
                  ) : null}
                </div>
                {d}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
function Side() {
  const p = useProgress()
  const won = p.challenges.includes(day())
  return (
    <aside className="side">
      <ProgressBox />
      <section className="panel daily">
        <div className="spark">
          <Zap fill="#ffcf74" strokeWidth={1.3} size={54} />
        </div>
        <div className="eyebrow">
          <Zap size={15} fill="currentColor" /> Daily challenge
        </div>
        <h3>{won ? 'Challenge complete' : 'Quick recall'}</h3>
        <p>
          {won
            ? 'Come back tomorrow for another question.'
            : 'One design question. A fresh one every day.'}
        </p>
        <a className="text-link" href={won ? '#/flashcards' : '#/challenge'}>
          {won ? 'Review flashcards' : 'Take challenge'}{' '}
          <ArrowRight size={16} />
        </a>
      </section>
      <a className="panel jump flex" href="#/labs">
        <FlaskConical />
        <div>
          <h3>Interactive labs</h3>
          <p>Try a system simulation.</p>
        </div>
        <ChevronRight />
      </a>
    </aside>
  )
}
export function Home() {
  const motion = useMotion()
  const p = useProgress()
  const next = nextLesson(p)
  const [opened, setOpen] = useState<number[]>([next.unit])
  const [map, setMap] = useState(false)
  const [alternate, swap] = useState(false)
  const [pause, setPause] = useState(false)
  const complete = p.done.length === lessons.length
  return (
    <>
      <section
        className={
          'hero ' + (pause ? 'paused ' : '') + (alternate ? 'classic' : 'draft')
        }
      >
        {alternate ? <Scene /> : <City />}
        <div className="hero-content">
          <div className="eyebrow">
            <span className="bar-icon">
              <i />
              <i />
              <i />
              <i />
            </span>{' '}
            Interactive course
          </div>
          <h1>
            System Design<span>.</span>
          </h1>
          <p>From your first request to systems that serve millions.</p>
          <div className="metadata">
            <span>
              <Layers />
              {chapters.length} modules
            </span>
            <i />
            <span>
              <BookOpen />
              {lessons.length} lessons
            </span>
            <i />
            <span>
              <FlaskConical />
              {labData.length} labs
            </span>
          </div>
          <div className="hero-actions">
            <a className="primary" href={link(next.id)}>
              {complete
                ? 'Revisit course'
                : p.last || p.done.length
                  ? 'Continue learning'
                  : 'Start learning'}
              <ArrowRight size={19} />
            </a>
            <a href="#/start/0" className="zero">
              New to coding? <b>Start here ↗</b>
            </a>
          </div>
        </div>
        <button
          className="icon swap"
          title="Switch illustration"
          onClick={() => swap(!alternate)}
        >
          <Layers size={15} />
        </button>
        {motion && (
          <button
            title={pause ? 'Play animation' : 'Pause animation'}
            className="icon pause"
            onClick={() => setPause(!pause)}
          >
            {pause ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </section>
      <section className="portals">
        {[
          ['matrix', 'grid-alt', 'Universal 46', '545 topics'],
          ['playground', 'blueprint', 'Playground', 'Draw & simulate'],
          [
            'interviews',
            'comments',
            'Interviews',
            questions.length + ' questions',
          ],
          ['glossary', 'books', 'Glossary', 'Look up a term'],
        ].map(([path, icon, name, description]) => (
          <a className="panel" key={path} href={'#/' + path}>
            <i aria-hidden className={'fi-rr-' + icon} />
            <span>
              <strong>{name}</strong>
              <small>{description}</small>
            </span>
            <ArrowUpRight size={18} />
          </a>
        ))}
      </section>
      <div className="dashboard">
        <div className="path">
          <div className="flex between path-head">
            <h2>Learning path</h2>
            <div className="seg">
              {[List, MapIcon].map((I, i) => (
                <button
                  key={i}
                  aria-pressed={map === !!i}
                  onClick={() => setMap(!!i)}
                >
                  <I size={16} />
                  {i ? 'Map' : 'List'}
                </button>
              ))}
            </div>
          </div>
          {map ? (
            <div className="map panel">
              {chapters.map((c, i) => (
                <div key={i}>
                  {(i === 0 ||
                    i === 4 ||
                    i === 8 ||
                    i === 13 ||
                    i === 15 ||
                    i === 17) && (
                    <h4 className="eyebrow">
                      <Route size={16} />
                      {
                        (
                          {
                            0: 'First principles',
                            4: 'Data systems',
                            8: 'Distributed systems',
                            13: 'Infrastructure & AI',
                            15: 'Design studios',
                            17: 'Leadership',
                          } as Record<number, string>
                        )[i]
                      }
                    </h4>
                  )}
                  <button
                    className={'map-node ' + (next.unit === i ? 'focus' : '')}
                    onClick={() => {
                      setOpen([i])
                      setMap(false)
                      requestAnimationFrame(() =>
                        document
                          .getElementById('module-' + i)
                          ?.scrollIntoView({ block: 'center' }),
                      )
                    }}
                  >
                    <span>
                      {c.lessons.every((l) => p.done.includes(l.id)) ? (
                        <Check size={15} />
                      ) : (
                        pad(i + 1)
                      )}
                    </span>
                    <strong>{c.title}</strong> <ChevronRight size={17} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            chapters.map((c, i) => {
              const open = opened.includes(i)
              const count = c.lessons.filter((l) =>
                p.done.includes(l.id),
              ).length
              return (
                <section
                  key={i}
                  id={'module-' + i}
                  className={'panel module ' + (open ? 'open' : '')}
                >
                  <button
                    className="module-top"
                    aria-expanded={open}
                    onClick={() =>
                      setOpen(
                        open ? opened.filter((u) => u !== i) : [...opened, i],
                      )
                    }
                  >
                    <span className="gem">
                      {p.dark ? (
                        <Gem index={i} />
                      ) : (
                        <i
                          className={
                            'fi-rr-' +
                            [
                              'cubes',
                              'cube',
                              'code-branch',
                              'diagram-project',
                              'books',
                              'diploma',
                              'grid-alt',
                              'cubes',
                              'flask',
                              'paper-plane',
                              'blueprint',
                              'diagram-project',
                              'book-bookmark',
                              'cube',
                              'grid-alt',
                              'edit-alt',
                              'blueprint',
                              'graduation-cap',
                            ][i]
                          }
                          aria-hidden
                        />
                      )}
                    </span>
                    <span className="module-name">
                      <small>Module {pad(i + 1)}</small>
                      <strong>{c.title}</strong>
                    </span>
                    <span className="fraction">
                      {count} / {c.lessons.length}
                    </span>
                    <span className="meter">
                      <i
                        style={{
                          width: (100 * count) / c.lessons.length + '%',
                        }}
                      />
                    </span>
                    <ChevronDown className="chev" size={19} />
                  </button>
                  {open && (
                    <div className="rows">
                      {c.lessons.map((l) => (
                        <Row
                          key={l.id}
                          l={l}
                          current={l.id === next.id && !complete}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )
            })
          )}
        </div>
        <Side />
      </div>
    </>
  )
}
