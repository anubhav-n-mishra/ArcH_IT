import { validBoard, type Board } from './boards.ts'
import { validDrawing, type Drawing } from './simulator.ts'
export interface Lesson {
  id: string
  unit: number
  index: number
  title: string
  hook: string
  idea: string
  example: string
  question: string
  answer: string
  other: string
  why: string
  lab?: string
  minutes: number
  studio: boolean
}
export interface Chapter {
  title: string
  objective: string
  lessons: Lesson[]
}
export function parseCourse(text: string) {
  const chapters: Chapter[] = []
  const lessons: Lesson[] = []
  for (const line of text.trim().split(/\r?\n/)) {
    if (line.startsWith('#')) {
      const [title, objective] = line.slice(1).split('|')
      chapters.push({ title, objective, lessons: [] })
      continue
    }
    const [title, hook, idea, example, question, answer, other, why, lab] =
      line.split('|')
    if (!why || !chapters.length) throw Error('Incomplete lesson ' + title)
    const chapter = chapters.at(-1)!
    const unit = chapters.length - 1
    const studio =
      chapter.title.startsWith('Design Studio') ||
      title.startsWith('CTO capstone')
    const id = unit + 1 + '-' + (chapter.lessons.length + 1)
    const lesson = {
      id,
      unit,
      index: lessons.length,
      title,
      hook,
      idea,
      example,
      question,
      answer,
      other,
      why,
      lab,
      minutes: studio ? 15 : lab ? 5 : 3,
      studio,
    }
    lessons.push(lesson)
    chapter.lessons.push(lesson)
  }
  return { chapters, lessons }
}
export type Card = { level: number; due: number }
export function grade(
  card: Card | undefined,
  known: boolean,
  now: number,
): Card {
  const level = known ? Math.min(6, (card?.level ?? 0) + 1) : 0
  return {
    level,
    due: now + (level ? [0, 1, 3, 7, 14, 30, 60][level] * 86400000 : 600000),
  }
}
export function day(at = new Date(), offset = 0) {
  const date = new Date(
    at.getFullYear(),
    at.getMonth(),
    at.getDate() + offset,
    12,
  )
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}
export function streak(days: string[], now = new Date()) {
  let count = 0
  const start = days.includes(day(now)) ? 0 : -1
  while (days.includes(day(now, start - count))) count++
  return count
}
export const empty = () => ({
  version: 1,
  done: [] as string[],
  saved: [] as string[],
  days: [] as string[],
  challenges: [] as string[],
  notes: {} as Record<string, string>,
  cards: {} as Record<string, Card>,
  last: '',
  motion: true,
  labWins: [] as string[],
  boards: {} as Record<string, Board>,
  projects: {} as Record<string, Drawing>,
  practice: {} as Record<string, string>,
  mastered: [] as string[],
  dark: false,
})
export type Progress = ReturnType<typeof empty>
export function validate(value: unknown): Progress {
  const state = value as Progress
  if (
    state?.version !== 1 ||
    typeof state.last !== 'string' ||
    typeof state.motion !== 'boolean'
  )
    throw Error()
  for (const list of [
    state.done,
    state.saved,
    state.days,
    state.challenges,
    state.labWins,
  ]) {
    if (
      !Array.isArray(list) ||
      list.some((v) => typeof v !== 'string') ||
      new Set(list).size !== list.length
    )
      throw Error()
  }
  if (
    !state.cards ||
    !state.notes ||
    typeof state.cards !== 'object' ||
    typeof state.notes !== 'object' ||
    Array.isArray(state.cards) ||
    Array.isArray(state.notes)
  )
    throw Error()
  if (
    Object.values(state.notes).some((v) => typeof v !== 'string') ||
    Object.values(state.cards).some(
      (v) =>
        !Number.isFinite(v.due) ||
        !Number.isInteger(v.level) ||
        v.level < 0 ||
        v.level > 6,
    )
  )
    throw Error()
  const {
    done,
    saved,
    days,
    challenges,
    notes,
    cards,
    last,
    motion,
    labWins,
    boards = {},
    projects = {},
    practice = {},
    mastered = [],
    dark = false,
  } = state
  if (
    !Array.isArray(mastered) ||
    mastered.some((v) => typeof v !== 'string') ||
    new Set(mastered).size !== mastered.length ||
    typeof dark !== 'boolean' ||
    !projects ||
    typeof projects !== 'object' ||
    Array.isArray(projects) ||
    Object.values(projects).some((d) => !validDrawing(d)) ||
    !practice ||
    typeof practice !== 'object' ||
    Array.isArray(practice) ||
    Object.values(practice).some((v) => typeof v !== 'string')
  )
    throw Error()
  if (
    !boards ||
    typeof boards !== 'object' ||
    Array.isArray(boards) ||
    Object.values(boards).some((b) => !validBoard(b))
  )
    throw Error()
  return {
    version: 1,
    done,
    saved,
    days,
    challenges,
    notes,
    cards,
    last,
    motion,
    labWins,
    boards,
    projects,
    practice,
    mastered,
    dark,
  }
}
