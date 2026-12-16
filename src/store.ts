import { useSyncExternalStore } from 'react'
import course from './course.txt?raw'
import { day, empty, parseCourse, validate, type Progress } from './core.ts'
export const { lessons, chapters } = parseCourse(course)
export const byId = (id: string) => lessons.find((l) => l.id === id)
export const pad = (x: number) => String(x).padStart(2, '0')
const key = 'stacktrail/v1'
let state = empty()
let warning = false
try {
  const raw = localStorage.getItem(key)
  if (raw) state = validate(JSON.parse(raw))
  else state.motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
} catch {
  warning = true
}
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
export function useProgress() {
  return useSyncExternalStore(subscribe, () => state)
}
export const storageWarning = () => warning
export function update(change: Partial<Progress>, study = false) {
  state = { ...state, ...change }
  if (study && !state.days.includes(day()))
    state = { ...state, days: [...state.days, day()] }
  try {
    localStorage.setItem(key, JSON.stringify(state))
    warning = false
  } catch {
    warning = true
  }
  listeners.forEach((fn) => fn())
}
export function saveNote(id: string, text: string) {
  update({ notes: { ...state.notes, [id]: text } })
}
export function toggleSave(id: string) {
  update({
    saved: state.saved.includes(id)
      ? state.saved.filter((s) => s !== id)
      : [...state.saved, id],
  })
}
export function markDone(id: string) {
  const cards = state.cards[id]
    ? state.cards
    : { ...state.cards, [id]: { level: 0, due: Date.now() } }
  update({ cards, done: [...new Set([...state.done, id])] }, true)
}
export function nextLesson(p: Progress) {
  const last = byId(p.last)
  if (last && !p.done.includes(last.id)) return last
  return lessons.find((l) => !p.done.includes(l.id)) ?? lessons[0]
}
export const sponsors = 'https://github.com/sponsors/anubhav-n-mishra'
export const coffee = 'https://buymeacoffee.com/anubhav_mishra'
export const link = (id: string) => '#/lesson/' + id
export const go = (path: string) => {
  location.hash = '/' + path
}

const media = window.matchMedia('(prefers-reduced-motion: reduce)')
function watchMotion(listener: () => void) {
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}
export function useMotion() {
  const reduced = useSyncExternalStore(watchMotion, () => media.matches)
  return useProgress().motion && !reduced
}
