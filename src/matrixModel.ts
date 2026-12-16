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

// Each row follows that domain's catalog order. Start at the most useful
// earlier example for each topic. Only the first lesson starts from zero.
// prettier-ignore
export const background: Record<string, string[]> = {
  '01': ['', 'm01-1', 'm01-2', 'm01-3', 'm01-4', 'm01-1', 'm01-6', 'm01-7', 'm01-4', 'm01-6'],
  '02': ['m01-6', 'm01-7', 'm02-1', 'm02-1', 'm02-4', 'm02-3', 'm01-8', 'm02-6', 'm02-2', 'm01-6'],
  '03': ['m02-2', 'm03-1', 'm03-2', 'm03-2', 'm03-4', 'm03-5', 'm03-4', 'm03-7', 'm01-8', 'm03-9', 'm02-2', 'm02-3'],
  '04': ['m03-5', 'm04-1', 'm04-2', 'm04-1', 'm04-2', 'm04-2', 'm03-8', 'm04-2', 'm04-1', 'm04-9', 'm04-6', 'm02-10', 'm04-12', 'm04-1', 'm04-11'],
  '05': ['m03-2', 'm03-8', 'm02-3', 'm05-3', 'm05-1', 'm05-5', 'm05-2', 'm04-6', 'm05-7', 'm05-3', 'm04-1', 'm05-11', 'm02-4', 'm02-9'],
  '06': ['m03-2', 'm06-1', 'm03-6', 'm06-3', 'm05-14', 'm03-11', 'm06-2', 'm05-7', 'm05-2', 'm06-9', 'm06-3', 'm06-10', 'm06-2', 'm06-12'],
  '07': ['m03-6', 'm07-1', 'm06-4', 'm07-3', 'm07-1', 'm07-5', 'm05-2', 'm07-3', 'm03-6', 'm07-1', 'm07-10', 'm07-1'],
  '08': ['m05-3', 'm05-4', 'm06-3', 'm07-9', 'm05-10', 'm05-10', 'm05-3', 'm06-3', 'm06-4', 'm07-4', 'm08-2', 'm06-6', 'm07-10'],
  '09': ['m06-3', 'm09-1', 'm09-2', 'm09-1', 'm06-4', 'm09-5', 'm09-1', 'm09-1', 'm09-8', 'm07-3', 'm09-10', 'm06-4', 'm09-1', 'm09-1', 'm07-11', 'm09-10'],
  '10': ['m07-9', 'm10-1', 'm10-2', 'm10-3', 'm10-1', 'm10-2', 'm03-6', 'm04-11', 'm10-8', 'm10-9', 'm10-3', 'm10-11', 'm10-11'],
  '11': ['m05-1', 'm11-1', 'm11-2', 'm10-9', 'm02-8', 'm02-6', 'm09-3', 'm07-3', 'm04-15', 'm03-9', 'm01-8'],
  '12': ['m11-2', 'm07-9', 'm12-2', 'm12-3', 'm12-1', 'm10-9', 'm12-6', 'm12-4', 'm12-1', 'm12-9', 'm10-5', 'm08-13', 'm12-8', 'm07-3', 'm11-2'],
  '13': ['m12-4', 'm13-1', 'm13-1', 'm12-7', 'm12-5', 'm12-7', 'm13-5', 'm12-8', 'm07-1', 'm12-2'],
  '14': ['m03-7', 'm07-3', 'm14-1', 'm03-11', 'm07-9', 'm12-6', 'm14-2', 'm14-5', 'm07-6', 'm05-5', 'm14-10', 'm09-10', 'm14-5'],
  '15': ['m05-5', 'm07-9', 'm05-5', 'm14-10', 'm15-1', 'm15-5', 'm15-1', 'm04-9', 'm11-6', 'm10-2'],
  '16': ['m02-3', 'm16-1', 'm06-13', 'm02-4', 'm16-1', 'm02-5', 'm02-2', 'm16-7', 'm16-8', 'm16-8', 'm03-8', 'm04-10', 'm05-14', 'm16-13', 'm15-1', 'm04-15', 'm02-9', 'm05-13'],
  '17': ['m03-11', 'm16-7', 'm16-8', 'm17-3', 'm17-4', 'm17-5', 'm04-2', 'm16-10', 'm06-6', 'm17-3', 'm16-5'],
  '18': ['m06-9', 'm06-10', 'm18-1', 'm03-8', 'm06-12', 'm05-7', 'm05-9', 'm18-7', 'm17-10', 'm05-8', 'm05-11', 'm04-7', 'm18-12', 'm18-2'],
  '19': ['m07-12', 'm16-7', 'm03-5', 'm19-3', 'm03-8', 'm19-2', 'm19-2', 'm07-12', 'm04-12', 'm10-1', 'm19-3', 'm19-7'],
  '20': ['m19-2', 'm20-1', 'm20-2', 'm20-2', 'm19-7', 'm20-1', 'm20-6', 'm20-7', 'm19-3', 'm20-9', 'm19-12'],
  '21': ['m04-15', 'm21-1', 'm21-2', 'm16-16', 'm03-8', 'm21-1', 'm10-6', 'm19-12', 'm04-7', 'm21-8', 'm21-9'],
  '22': ['m05-14', 'm11-1', 'm11-6', 'm06-5', 'm22-4', 'm05-6', 'm19-2', 'm03-7', 'm05-14', 'm12-15', 'm22-10'],
  '23': ['m22-1', 'm12-6', 'm23-2', 'm10-8', 'm22-7', 'm17-10', 'm22-10', 'm23-7', 'm04-10', 'm19-5', 'm16-14', 'm23-2', 'm10-4', 'm23-3', 'm18-2', 'm19-8'],
  '24': ['m01-4', 'm24-1', 'm24-2', 'm24-2', 'm10-9', 'm24-4', 'm24-5', 'm24-7', 'm10-4', 'm24-2', 'm18-5', 'm18-11', 'm19-8'],
  '25': ['m24-1', 'm25-1', 'm12-6', 'm25-2', 'm03-6', 'm25-3', 'm25-2', 'm25-1', 'm25-8', 'm07-1'],
  '26': ['m03-5', 'm26-1', 'm26-2', 'm26-3', 'm04-12', 'm04-13', 'm04-14', 'm03-7', 'm26-1', 'm26-3', 'm20-8'],
  '27': ['m02-10', 'm27-1', 'm27-1', 'm07-5', 'm14-9', 'm07-10', 'm03-5', 'm26-2', 'm26-4', 'm26-9', 'm07-9', 'm19-8', 'm07-11'],
  '28': ['m09-10', 'm09-10', 'm09-9', 'm09-12', 'm19-8', 'm19-10', 'm19-5', 'm15-1', 'm21-1', 'm23-7', 'm24-2', 'm19-10'],
  '29': ['m28-4', 'm09-12', 'm04-5', 'm18-7', 'm04-8', 'm29-2', 'm28-3', 'm26-6', 'm04-10', 'm14-4'],
  '30': ['m20-3', 'm20-6', 'm20-3', 'm30-2', 'm23-8', 'm19-12', 'm30-6', 'm09-15', 'm20-8', 'm28-12'],
  '31': ['m02-4', 'm31-1', 'm03-4', 'm06-2', 'm03-7', 'm19-12', 'm07-1', 'm21-8', 'm16-13', 'm28-1', 'm02-4', 'm03-9', 'm06-14'],
  '32': ['m06-14', 'm32-1', 'm22-10', 'm32-3', 'm22-10', 'm07-11', 'm32-1', 'm27-13', 'm19-8'],
  '33': ['m28-3', 'm33-1', 'm07-3', 'm09-3', 'm10-2', 'm14-9', 'm14-12', 'm09-16', 'm06-14', 'm07-1'],
  '34': ['m20-7', 'm20-6', 'm19-7', 'm34-2', 'm34-4', 'm34-5', 'm21-8', 'm19-8', 'm20-8', 'm20-10', 'm34-1'],
  '35': ['m16-6', 'm12-9', 'm12-10', 'm13-3', 'm12-12', 'm16-6', 'm35-6', 'm32-8', 'm20-3', 'm27-13', 'm34-11'],
  '36': ['m24-1', 'm24-2', 'm36-2', 'm20-3', 'm26-9', 'm26-4', 'm25-9', 'm26-2', 'm36-1', 'm36-9', 'm30-1', 'm24-10', 'm26-6'],
  '37': ['m01-4', 'm37-1', 'm01-4', 'm17-4', 'm01-5', 'm11-11', 'm30-1', 'm37-1'],
  '38': ['m11-11', 'm38-1', 'm16-5', 'm38-2', 'm03-2', 'm05-14', 'm37-6', 'm13-1', 'm38-4'],
  '39': ['m04-14', 'm39-1', 'm04-10', 'm03-7', 'm37-1', 'm39-5', 'm16-12', 'm16-14', 'm39-7', 'm04-11'],
  '40': ['m22-5', 'm13-1', 'm40-1', 'm39-7', 'm39-1', 'm26-6', 'm36-13', 'm26-5', 'm40-4'],
  '41': ['m07-1', 'm41-1', 'm26-3', 'm06-4', 'm32-3', 'm09-12', 'm22-1', 'm02-3', 'm19-10', 'm06-12', 'm37-3', 'm12-2', 'm13-1'],
  '42': ['m23-2', 'm23-1', 'm10-6', 'm07-3', 'm10-2', 'm18-5', 'm05-14', 'm19-10', 'm12-6', 'm25-6'],
  '43': ['m07-1', 'm10-9', 'm12-6', 'm23-2', 'm18-5', 'm17-8', 'm43-1', 'm07-7', 'm18-7'],
  '44': ['m09-1', 'm09-8', 'm09-9', 'm07-12', 'm06-12', 'm07-9', 'm13-5', 'm06-11', 'm06-6', 'm10-10'],
  '45': ['m07-4', 'm06-4', 'm10-2', 'm10-5', 'm07-6', 'm18-2', 'm18-1', 'm22-11', 'm19-8', 'm13-2', 'm21-4', 'm04-11', 'm23-2', 'm10-10', 'm03-3'],
  '46': ['m03-9', 'm32-8', 'm02-7', 'm07-1', 'm02-6', 'm27-1', 'm07-4', 'm03-8', 'm18-14', 'm37-1', 'm39-8', 'm27-12', 'm32-2', 'm32-7'],
}

function prior(id: string) {
  const [domain, position] = id.slice(1).split('-')
  return background[domain]?.[Number(position) - 1]
}

export function buildingBlocks(id: string) {
  const first = prior(id)
  return first ? [first, prior(first)].filter(Boolean) : []
}
