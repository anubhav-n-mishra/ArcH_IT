import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Search,
  Sun,
  Moon,
  Flame,
  ChevronDown,
  Coffee,
  Heart,
  X,
  CloudOff,
} from 'lucide-react'
import { Home } from './Home'
import { Lesson, Challenge, findTopics } from './Lesson'
import { Labs } from './Labs'
import { Profile, Notebook, Flashcards } from './StudyTools'
import {
  chapters,
  coffee,
  sponsors,
  useProgress,
  link,
  storageWarning,
  update,
} from './store'
import { streak } from './core'
import './style.css'
import './layout.css'
import { Practice, Start } from './Practice'
import { FloatingDefinition, GlossaryPage } from './Reader'
import { questions, topics } from './catalog'
import { Playground } from './Playground'
import './arc.css'
const nav = [
  ['Learn', '', 'book-alt'],
  ['Matrix', 'matrix', 'grid-alt'],
  ['Playground', 'playground', 'blueprint'],
  ['Interviews', 'interviews', 'comments'],
  ['Labs', 'labs', 'flask'],
  ['Flashcards', 'flashcards', 'books'],
  ['Notebook', 'notebook', 'notebook'],
]
function Finder({ close }: { close: () => void }) {
  const [query, set] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const word = query.trim().toLowerCase()
  const found = [
    ...findTopics(query).map((l) => ({
      title: l.title,
      url: link(l.id),
      group: chapters[l.unit].title,
    })),
    ...topics
      .filter((t) => word && t.name.toLowerCase().includes(word))
      .slice(0, 10)
      .map((t) => ({
        title: t.name,
        url: '#/matrix/' + t.id,
        group: t.domain.title,
      })),
    ...questions
      .filter(
        (q) =>
          word && (q.question + ' ' + q.company).toLowerCase().includes(word),
      )
      .slice(0, 8)
      .map((q) => ({
        title: q.question,
        url: '#/interviews/' + q.id,
        group: q.company + ' · Interview',
      })),
    {
      title: word ? 'Search glossary for “' + query + '”' : 'Glossary',
      url: '#/glossary?' + encodeURIComponent(query),
      group: 'Technical terms',
    },
  ]
  return (
    <dialog
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <section>
        <div className="flex">
          <Search />
          <input
            placeholder="Find a concept or lesson…"
            autoFocus
            aria-label="Search course"
            value={query}
            onChange={(e) => set(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && found.length) {
                location.hash = found[0].url
                close()
              }
            }}
          />
          <button className="icon" title="Close search" onClick={close}>
            <X />
          </button>
        </div>
        <div className="results">
          {found.length === 0 ? (
            <p>No matches. Try “cache” or “consensus”.</p>
          ) : (
            found.map((l) => (
              <a key={l.url} href={l.url} onClick={close}>
                <span>
                  {l.title}
                  <small>{l.group}</small>
                </span>
                <ArrowRight size={17} />
              </a>
            ))
          )}
        </div>
      </section>
    </dialog>
  )
}
type Prompt = Event & { prompt: () => Promise<void> }
let promptEvent: Prompt | undefined
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  promptEvent = e as Prompt
  window.dispatchEvent(new Event('installready'))
})
function App() {
  const [path, navigate] = useState(location.hash)
  const [page, id] = path.split('?')[0].replace(/^#\/?/, '').split('/')
  const p = useProgress()
  const [more, expand] = useState(false)
  const [search, setSearch] = useState(false)
  const [offline, ready] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [canInstall, enable] = useState(Boolean(promptEvent))
  useEffect(() => {
    function route() {
      expand(false)
      navigate(location.hash)
      setSearch(false)
      window.scrollTo(0, 0)
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearch(true)
      }
    }
    window.addEventListener('hashchange', route)
    window.addEventListener('keydown', key)
    window.addEventListener('online', () => setOnline(true))
    window.addEventListener('offline', () => setOnline(false))
    window.addEventListener('installready', () => enable(true))
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => navigator.serviceWorker.ready)
        .then(() => ready(true))
        .catch(() => ready(false))
    }
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('still', !p.motion)
  }, [p.motion])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', p.dark)
  }, [p.dark])
  const route =
    page === 'matrix' || page === 'interviews' ? (
      <Practice key={page} id={id} interviews={page === 'interviews'} />
    ) : page === 'glossary' ? (
      <GlossaryPage key={path} id={id} />
    ) : page === 'start' ? (
      <Start key={id} id={id} />
    ) : page === 'playground' ? (
      <Playground key={id} id={id} />
    ) : page === 'labs' ? (
      <Labs key={id} id={id} />
    ) : page === 'lesson' ? (
      <Lesson key={id} id={id} />
    ) : page === 'challenge' ? (
      <Challenge />
    ) : page === 'flashcards' ? (
      <Flashcards />
    ) : page === 'notebook' ? (
      <Notebook />
    ) : page === 'progress' ? (
      <Profile
        offline={offline}
        install={
          canInstall
            ? async () => {
                await promptEvent?.prompt()
                promptEvent = undefined
                enable(false)
              }
            : undefined
        }
      />
    ) : (
      <Home />
    )
  return (
    <>
      <header className="top">
        <div className="wrap flex">
          <a className="brand" href="#/">
            <img alt="" src="/mark.svg" />
            ArcH IT
          </a>
          <nav className={more ? 'expanded' : ''}>
            {nav.map(([name, path, icon]) => (
              <a
                key={name}
                aria-current={
                  page === path ||
                  (!path && ['lesson', 'challenge', 'start'].includes(page))
                    ? 'page'
                    : undefined
                }
                href={'#/' + path}
              >
                <i aria-hidden className={'fi-rr-' + icon} />
                {name}
              </a>
            ))}
            <button
              className="more"
              aria-expanded={more}
              onClick={() => expand(!more)}
            >
              <ChevronDown size={16} />
              {more ? 'Less' : 'More'}
            </button>
          </nav>
          <div className="tools flex">
            <button
              className="search"
              aria-label="Search lessons"
              onClick={() => setSearch(true)}
            >
              <Search size={17} />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon"
              title={p.dark ? 'Light theme' : 'Dark theme'}
              onClick={() => update({ dark: !p.dark })}
            >
              {p.dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <a className="streak flex" href="#/progress" title="Study streak">
              <Flame size={21} fill="#ff8346" color="#ffad69" />
              {streak(p.days)}
            </a>
            <a
              href="#/progress"
              className="profile flex"
              title="Study settings"
            >
              <img
                alt="Your profile"
                src={p.motion ? '/avatar.gif' : '/avatar.png'}
              />
              <ChevronDown size={15} />
            </a>
          </div>
        </div>
      </header>
      {!online && (
        <div className="notice">
          <CloudOff size={15} /> Offline · Videos and external links unavailable
        </div>
      )}
      {storageWarning() && (
        <div className="notice">
          Browser storage unavailable. Export your data from study settings
          before you leave.
        </div>
      )}
      <main className="wrap">{route}</main>
      <footer className="wrap">
        <span>
          ArcH IT · Built by{' '}
          <a href="https://github.com/anubhav-n-mishra">Anubhav Mishra</a>
        </span>
        <a href="https://www.flaticon.com/uicons">Uicons by Flaticon</a>
        <a href="https://github.com/anubhav-n-mishra/ArcH_IT">Contribute ↗</a>
        <div className="flex">
          <a href={coffee} target="_blank" rel="noreferrer">
            <Coffee size={16} color="#ffc76e" />
            Buy me a coffee
          </a>
          <a href={sponsors} target="_blank" rel="noreferrer">
            <Heart color="#fa8fbc" size={16} /> GitHub Sponsors
          </a>
        </div>
      </footer>
      <FloatingDefinition />
      {search && <Finder close={() => setSearch(false)} />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
