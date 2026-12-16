export function parseCases(text: string) {
  return text
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      const fields = line.split('|').map((s) => s.trim())
      const [
        id,
        intro,
        problem,
        first,
        second,
        third,
        question,
        best,
        other,
        why,
        risk,
        transfer,
        answer,
      ] = fields
      if (
        fields.length !== 13 ||
        fields.some((s) => !s) ||
        !/^m\d{2}-\d+$/.test(id)
      )
        throw Error('Invalid case ' + id)
      const steps = [first, second, third].map((item) => {
        const [label, detail, ...extra] = item.split('~').map((s) => s.trim())
        if (!label || !detail || extra.length)
          throw Error('Invalid step in ' + id)
        return { label, detail }
      })
      return {
        id,
        intro,
        problem,
        steps,
        question,
        best,
        other,
        why,
        risk,
        transfer,
        answer,
      }
    })
}
export type Case = ReturnType<typeof parseCases>[number]

export function choices(c: Case) {
  const options = [
    { label: c.best, correct: true, feedback: c.why },
    { label: c.other, correct: false, feedback: c.risk },
  ]
  // Stable order within a topic, so trying again never moves the targets.
  return (c.problem.length + c.id.length) % 2 ? options.reverse() : options
}

export function orderStep(picked: number[], index: number) {
  return index === picked.length ? [...picked, index] : picked
}

export const initialQueue = { waiting: 0, held: 0, elapsed: 0 }
export function tickQueue(
  q: typeof initialQueue,
  admit: number,
  capacity: number,
) {
  // 12 jobs offered per second. The worker can finish eight in that interval.
  const available = q.held + 12
  const received = Math.min(available, admit, capacity - q.waiting + 8)
  return {
    waiting: Math.max(0, q.waiting + received - 8),
    held: available - received,
    elapsed: q.elapsed + 1,
  }
}

// Earlier topics that introduce useful vocabulary for each domain. Keep the graph acyclic.
export const foundations: Record<string, string> = {
  '02': 'm01-6',
  '03': 'm02-2',
  '04': 'm03-5',
  '05': 'm03-2',
  '06': 'm05-14',
  '07': 'm03-6',
  '08': 'm07-1',
  '09': 'm07-3',
  '10': 'm07-9',
  '11': 'm05-1',
  '12': 'm11-2',
  '13': 'm12-4',
  '14': 'm03-7',
  '15': 'm05-5',
  '16': 'm02-3',
  '17': 'm03-11',
  '18': 'm03-8',
  '19': 'm02-2',
  '20': 'm19-2',
  '21': 'm04-15',
  '22': 'm05-14',
  '23': 'm22-1',
  '24': 'm01-4',
  '25': 'm24-1',
  '26': 'm04-12',
  '27': 'm02-10',
  '28': 'm09-10',
  '29': 'm09-12',
  '30': 'm20-3',
  '31': 'm02-4',
  '32': 'm03-9',
  '33': 'm07-3',
  '34': 'm20-6',
  '35': 'm16-6',
  '36': 'm24-1',
  '37': 'm01-4',
  '38': 'm11-11',
  '39': 'm04-10',
  '40': 'm22-5',
  '41': 'm07-1',
  '42': 'm01-3',
  '43': 'm23-2',
  '44': 'm09-1',
  '45': 'm07-4',
  '46': 'm03-9',
}
export function buildingBlocks(id: string) {
  const [domain, position] = id.slice(1).split('-')
  return [
    position === '1' ? '' : 'm' + domain + '-1',
    foundations[domain],
  ].filter(Boolean)
}
