import worked from './worked.txt?raw'
export const answers = worked.trim().split(/\r?\n/)
type Domain = {
  num: string
  title: string
  lesson: string
  exercise: string
  reading: string[][]
  topics: { name: string; priority: string; body: string }[]
}
export const domains = Object.values(
  import.meta.glob<Domain[]>('./matrix/*.json', {
    eager: true,
    import: 'default',
  }),
).flat()
export const topics = domains.flatMap((domain) =>
  domain.topics.map((t, i) => ({
    ...t,
    domain,
    id: 'm' + domain.num + '-' + (i + 1),
  })),
)
type Question = {
  id: string
  question: string
  company: string
  answer: string
  kind: string
  url: string
  date: string
}
const all = Object.values(
  import.meta.glob<Question[]>('./questions/*.json', {
    eager: true,
    import: 'default',
  }),
).flat()
export const questions = [
  ...all.filter((q) => q.date),
  ...all.filter((q) => q.url && !q.date),
  ...all.filter((q) => !q.url),
]
