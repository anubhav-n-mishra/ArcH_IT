import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  Search,
  BookOpen,
  FlaskConical,
  GalleryVerticalEnd,
  NotebookPen,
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
} from './store'
import { streak } from './core'
import './style.css'
import './layout.css'
const nav = [
  { name: 'Course', path: '', icon: BookOpen },
  { name: 'Labs', path: 'labs', icon: FlaskConical },
  { name: 'Flashcards', path: 'flashcards', icon: GalleryVerticalEnd },
  { name: 'Notebook', path: 'notebook', icon: NotebookPen },
]
function Finder({ close }: { close: () => void }) {
  const [query, set] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
  }, [])
  const found = findTopics(query)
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
                location.hash = link(found[0].id)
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
              <a key={l.id} href={link(l.id)} onClick={close}>
                <span>
                  {l.title}
                  <small>{chapters[l.unit].title}</small>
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
  const [page, id] = path.replace(/^#\/?/, '').split('/')
  const p = useProgress()
  const [search, setSearch] = useState(false)
  const [offline, ready] = useState(false)
  const [online, setOnline] = useState(navigator.onLine)
  const [canInstall, enable] = useState(Boolean(promptEvent))
  useEffect(() => {
    function route() {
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
  const route =
    page === 'labs' ? (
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
            StackTrail
          </a>
          <nav>
            {nav.map(({ name, path, icon: Icon }) => (
              <a
                key={name}
                aria-current={
                  page === path ||
                  (!path && ['lesson', 'challenge'].includes(page))
                    ? 'page'
                    : undefined
                }
                href={'#/' + path}
              >
                <Icon size={18} />
                {name}
              </a>
            ))}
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
          StackTrail · Built by{' '}
          <a href="https://github.com/anubhav-n-mishra">Anubhav Mishra</a>
        </span>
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
      {search && <Finder close={() => setSearch(false)} />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
