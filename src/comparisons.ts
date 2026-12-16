// Compare quantities with the same units. Each experiment starts with the
// assumptions in its worked example and lets a learner vary one of them.
type Experiment = {
  prompt: string
  control: string
  range: [min: number, start: number, max: number]
  unit: string
  labels: [string, string]
  measure: (value: number) => [number, number]
  explain: (value: number, a: number, b: number) => string
}

export const experiments: Record<string, Experiment> = {
  'm01-4': {
    prompt:
      'With 18 active students, at what volume do the two pricing plans cost the same?',
    control: 'Completed sessions',
    range: [18, 60, 500],
    unit: 'rupees',
    labels: ['18 students × ₹100', 'Sessions × ₹5'],
    measure: (n) => [1800, n * 5],
    explain: (_, a, b) =>
      a === b
        ? 'At 360 sessions both bills are ₹1,800.'
        : (a < b ? 'Paying per student' : 'Paying per session') +
          ' saves ₹' +
          Math.abs(a - b) +
          '. Another session changes only the second bill.',
  },
  'm02-2': {
    prompt:
      'How many late or failed requests can the registrar tolerate in 6,000 submissions?',
    control: 'Late or failed',
    range: [0, 70, 150],
    unit: 'submissions',
    labels: ['Outside the deadline', 'Allowed by a 99% target'],
    measure: (n) => [n, 60],
    explain: (n, a, b) =>
      6000 -
      n +
      ' were on time. ' +
      (a <= b
        ? 'At least 5,940 qualified, so this run passes.'
        : 'Improve at least ' + (a - b) + ' outcomes to pass.'),
  },
  'm06-6': {
    prompt:
      'A fixed window admits 60 reads per minute. Split calls across the minute boundary. How big a burst can pass?',
    control: 'Reads just before the boundary',
    range: [0, 60, 90],
    unit: 'reads',
    labels: ['Accepted across both minutes', 'Accepted in a rolling minute'],
    measure: (n) => [Math.min(n, 60) + 60, 60],
    explain: (n) =>
      'Send another 60 immediately after the boundary. The fixed counter starts over. A rolling count still sees ' +
      Math.min(60, n) +
      ' earlier admissions and allows ' +
      Math.max(0, 60 - n) +
      ' more.',
  },
  'm14-1': {
    prompt:
      'How much transfer space does removing build tools save across a fleet? Assume independent full downloads.',
    control: 'Machines',
    range: [1, 1, 100],
    unit: 'MB',
    labels: ['Original image', 'Runtime image'],
    measure: (n) => [500 * n, 150 * n],
    explain: (n, a, b) =>
      'Each machine saves 500 − 150 = 350 megabytes. Across the fleet, ' +
      n +
      ' × 350 = ' +
      (a - b) +
      ' megabytes. Shared downloads would change this estimate.',
  },
  'm17-1': {
    prompt:
      'Can you keep 150 milliseconds in reserve by changing only preview time?',
    control: 'Sequential preview time in milliseconds',
    range: [0, 130, 300],
    unit: 'ms',
    labels: ['780 ms plus preview', 'Planned limit'],
    measure: (n) => [780 + n, 850],
    explain: (_, a, b) =>
      a <= b
        ? b - a + ' ms remain before using the reserve.'
        : a <= 1000
          ? 'The ticket meets the deadline but uses ' +
            (a - b) +
            ' ms of the reserve.'
          : 'The ticket is late by ' +
            (a - 1000) +
            ' ms even after using all the reserve.',
  },
  'm17-3': {
    prompt:
      'The room prints 120 copies in 30 seconds. How do duplicate copies change useful throughput?',
    control: 'Duplicate copies',
    range: [0, 0, 120],
    unit: 'orders',
    labels: ['New orders', 'Distinct completions'],
    measure: (n) => [150, 120 - n],
    explain: (_, a, b) =>
      b +
      ' ÷ 30 ≈ ' +
      Number((b / 30).toFixed(2)) +
      ' useful orders per second. ' +
      (a - b) +
      ' new orders remain unfinished.',
  },
  'm17-4': {
    prompt:
      'Ten orders arrive each second. Fast orders take two seconds and slow ones take ten. How many slots keep mean occupancy at or below 80%?',
    control: 'Slow orders out of every ten',
    range: [0, 0, 10],
    unit: 'slots',
    labels: ['Mean occupied', 'Planned capacity'],
    measure: (n) => [20 + 8 * n, 25 + 10 * n],
    explain: (n, a, b) =>
      10 -
      n +
      ' × 2 + ' +
      n +
      ' × 10 = ' +
      a +
      ' occupied slots on average. Divide by 0.8 to get ' +
      b +
      ' slots. These steady rates leave out bursts.',
  },
  'm17-5': {
    prompt:
      'How big a project fits when the operating system also needs two gigabytes?',
    control: 'Project size in gigabytes',
    range: [1, 12, 40],
    unit: 'GB',
    labels: ['Project plus system', 'Working memory'],
    measure: (n) => [n + 2, 16],
    explain: (_, a, b) =>
      a > b
        ? a -
          b +
          ' GB do not fit. Try dividing the work into tiles or increasing memory.'
        : b -
          a +
          ' GB remain for other work. Check for temporary copies while editing.',
  },
  'm17-6': {
    prompt:
      'One machine fails. How many machines must you start with to keep resizing 100 images a second?',
    control: 'Machines before failure',
    range: [1, 3, 8],
    unit: 'images/s',
    labels: ['After losing one machine', 'Demand'],
    measure: (n) => [Math.min(110, 40 * (n - 1)), 100],
    explain: (n, a, b) =>
      n -
      1 +
      ' × 40 = ' +
      (n - 1) * 40 +
      ' images/s before storage. ' +
      (a < b
        ? 'The queue grows by ' + (b - a) + ' images each second.'
        : 'The store caps the path at 110 writes/s. Additional workers cannot raise that limit.'),
  },
  'm17-8': {
    prompt:
      'Can you avoid unbounded growth by keeping only the latest five previews? Assume each one uses ten megabytes.',
    control: 'Completed reports',
    range: [0, 2, 50],
    unit: 'MB',
    labels: ['Retain every report', 'Keep up to five previews'],
    measure: (n) => [100 + n * 10, 100 + Math.min(n, 5) * 10],
    explain: (n, a, b) =>
      'After each export the original service keeps ten more megabytes. ' +
      (n <= 5
        ? 'Run more than five to see the policies diverge.'
        : 'The bounded history releases older previews and saves ' +
          (a - b) +
          ' MB at rest.'),
  },
  'm17-9': {
    prompt:
      'There are 100 slots and 80 recommendation requests per second. Reserve slots for checkout first.',
    control: 'Checkout requests per second',
    range: [0, 70, 140],
    unit: 'slots/s',
    labels: ['Used for checkout', 'Used for recommendations'],
    measure: (n) => [Math.min(n, 100), Math.min(80, Math.max(0, 100 - n))],
    explain: (n, a, b) =>
      80 -
      b +
      ' suggestions skipped each second. ' +
      (n - a) +
      ' checkout requests still need deferral. Spare capacity is ' +
      (100 - a - b) +
      ' slots/s.',
  },
  'm18-9': {
    prompt:
      'Twelve images are waiting. The printer finishes four each second. How quickly can phones resume without adding to the backlog?',
    control: 'New upload permissions each second',
    range: [0, 0, 10],
    unit: 'images',
    labels: ['At the pause signal', 'After three seconds'],
    measure: (n) => [12, 12 + 3 * (n - 4)],
    explain: (n, _, b) =>
      b === 0
        ? 'The queue is empty. Restore four slots per second while the printer remains slow.'
        : n < 4
          ? 'Each second frees ' +
            (4 - n) +
            ' places. The original line clears after ' +
            12 / (4 - n) +
            ' seconds.'
          : n === 4
            ? 'Each completion admits one replacement. Existing delay remains.'
            : 'The line grows by ' +
              (n - 4) +
              ' images per second. Hold more photos on the phones.',
  },
  'm20-1': {
    prompt:
      'Of 500 valid attempts, 490 succeed. What happens if the monitor misses some failed attempts?',
    control: 'Failed attempts hidden from the monitor',
    range: [0, 0, 10],
    unit: 'attempts',
    labels: ['Actual failures', 'Recorded failures'],
    measure: (n) => [10, 10 - n],
    explain: (n) =>
      'The monitor reports 490 ÷ ' +
      (500 - n) +
      ' ≈ ' +
      Number((49000 / (500 - n)).toFixed(2)) +
      '%. The real success rate stays at 98%. Start counting before work can fail.',
  },
  'm20-2': {
    prompt:
      'Can the library reach its 99% objective for 20,000 searches by repairing slow responses?',
    control: 'Additional searches completed on time',
    range: [0, 0, 250],
    unit: 'searches',
    labels: ['Still outside the deadline', 'Allowed misses'],
    measure: (n) => [250 - n, 200],
    explain: (_, a, b) =>
      20000 -
      a +
      ' searches qualify. ' +
      (a > b
        ? 'Another ' + (a - b) + ' must improve.'
        : 'The objective is met with ' + (b - a) + ' misses to spare.'),
  },
  'm20-3': {
    prompt:
      'Compare a 200-minute internal limit with the 99% agreement for this 30-day month.',
    control: 'Minutes unavailable',
    range: [0, 450, 600],
    unit: 'minutes',
    labels: ['Unavailable time', 'Contractual allowance'],
    measure: (n) => [n, 432],
    explain: (_, a, b) =>
      a > b
        ? 'Both limits are exceeded. Document ' +
          (a - b) +
          ' minutes beyond the agreed allowance.'
        : a > 200
          ? 'Only the internal target was missed. ' +
            (b - a) +
            ' minutes of the external allowance remain.'
          : 'Both commitments hold. The internal allowance has ' +
            (200 - a) +
            ' minutes left.',
  },
  'm20-4': {
    prompt:
      'Two incidents have consumed 800 of 1,000 allowed failures. Can the rollout stay inside the fixed budget?',
    control: 'Additional failures in the rollout',
    range: [0, 300, 600],
    unit: 'failures',
    labels: ['Projected total', 'Budget'],
    measure: (n) => [800 + n, 1000],
    explain: (_, a, b) =>
      a > b
        ? 'Prevent at least ' + (a - b) + ' failures or postpone the rollout.'
        : 'The remaining budget is ' +
          (b - a) +
          '. That would last ' +
          (b - a) / 20 +
          ' minutes at 20 more failures per minute.',
  },
  'm21-2': {
    prompt:
      'Move the last usable recovery point toward noon. How many orders could be missing at four orders per minute?',
    control: 'Minutes before noon',
    range: [0, 18, 60],
    unit: 'minutes',
    labels: ['Potential data loss', 'Maximum allowed gap'],
    measure: (n) => [n, 15],
    explain: (_, a, b) =>
      (a <= b
        ? 'Within the target. '
        : 'The gap exceeds the target by ' + (a - b) + ' minutes. ') +
      a +
      ' × 4 = ' +
      a * 4 +
      ' orders may need reconciliation.',
  },
  'm21-3': {
    prompt:
      'Keep detection, approval and verification fixed. How fast must the restore finish?',
    control: 'Restore time in minutes',
    range: [0, 50, 90],
    unit: 'minutes',
    labels: ['Total recovery', 'Recovery deadline'],
    measure: (n) => [45 + n, 90],
    explain: (n, a, b) =>
      '10 + 15 + ' +
      n +
      ' + 20 = ' +
      a +
      ' minutes. ' +
      (a > b
        ? 'Save at least ' + (a - b) + ' minutes before relying on this plan.'
        : 'Checkout is verified with ' + (b - a) + ' minutes to spare.'),
  },
  'm37-1': {
    prompt:
      'How much resale value must the cinema recover for ownership to beat rental over two years?',
    control: 'Resale value in dollars',
    range: [0, 0, 1500],
    unit: 'USD',
    labels: ['Own and resell', 'Rent and exit'],
    measure: (n) => [5700 - n, 5200],
    explain: (_, a, b) =>
      a === b
        ? 'At $500 resale value the plans tie.'
        : (a < b ? 'Ownership' : 'Rental') +
          ' saves $' +
          Math.abs(a - b) +
          ' after accounting for retirement or exit charges.',
  },
  'm37-2': {
    prompt:
      'The monthly bill stays at $900. How many active cinemas would keep the average at or below the original $6?',
    control: 'Active cinemas',
    range: [60, 180, 240],
    unit: 'USD per cinema',
    labels: ['Original average', 'Current average'],
    measure: (n) => [6, 900 / n],
    explain: (n, a, b) =>
      '$900 ÷ ' +
      n +
      (a === b
        ? ' matches the original average.'
        : b < a
          ? ' beats the original average. The total bill is still higher.'
          : ' exceeds the original average. Check whether demand fell or resources are idle.'),
  },
  'm37-3': {
    prompt:
      'How many tickets must service A confirm for $100 to beat service B at $110 for 10,000 tickets?',
    control: 'Tickets confirmed by service A',
    range: [5000, 8000, 10000],
    unit: 'cents per ticket',
    labels: ['Service A', 'Service B'],
    measure: (n) => [10000 / n, 1.1],
    explain: (n, a, b) =>
      '10,000 cents ÷ ' +
      n +
      ' ≈ ' +
      Number(a.toFixed(5)) +
      ' cents per ticket. ' +
      (a < b ? 'A' : 'B') +
      ' costs less per successful outcome. Compare before rounding.',
  },
}
