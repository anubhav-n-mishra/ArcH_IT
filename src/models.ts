type Param = [
  name: string,
  min: number,
  max: number,
  start: number,
  step?: number,
]
type Result = [
  value: string,
  label: string,
  solved: boolean,
  explanation: string,
]
export interface Model {
  id: string
  title: string
  goal: string
  controls: Param[]
  flow: string[]
  calc: (a: number, b: number, c: number) => Result
}
const fmt = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const labData: Model[] = [
  {
    id: 'seat',
    title: 'The last seat',
    goal: 'Try both booking rules. Sell one seat exactly once even when the checks overlap.',
    flow: ['Buyers', 'Booking API', 'Seat A7'],
    controls: [
      ['Buyers', 2, 10, 2],
      ['Gap between arrivals (ms)', 0, 100, 10],
      ['Time to write (ms)', 5, 100, 40, 5],
    ],
    calc: (a, b, c) => {
      const wins = b ? Math.min(a, Math.ceil(c / b)) : a
      return [
        String(wins),
        'confirmations',
        wins === 1,
        'All buyers who read before the first write at ' +
          c +
          ' ms see an empty seat. The first write wins ties with arrivals.',
      ]
    },
  },
  {
    id: 'trip',
    title: 'A request’s journey',
    goal: 'Get a response within 150 ms over a connection with at least 50 ms of round-trip delay.',
    flow: ['Browser', 'Network', 'Web server'],
    controls: [
      ['Round trip (ms)', 10, 160, 60, 5],
      ['Server work (ms)', 10, 200, 70, 5],
      ['Setup trips', 0, 3, 3],
    ],
    calc: (a, b, c) => [
      fmt(a * (1 + c) + b) + ' ms',
      'response time',
      a >= 50 && a * (1 + c) + b <= 150,
      'One request trip plus ' +
        c +
        ' setup trips at ' +
        a +
        ' ms each, then ' +
        b +
        ' ms on the server. Model DNS, TCP and TLS as one setup trip each. Reuse removes setup.',
    ],
  },
  {
    id: 'capacity',
    title: 'Scale the server pool',
    goal: 'Handle at least 1,000 requests/s at 60–80% utilization.',
    flow: ['Clients', 'Balancer', 'Workers'],
    controls: [
      ['Requests/s', 100, 3000, 1200, 50],
      ['Workers', 1, 20, 3],
      ['Requests/s per worker', 50, 500, 250, 25],
    ],
    calc: (a, b, c) => {
      const use = (100 * a) / (b * c)
      return [
        fmt(use) + '%',
        'offered load',
        a >= 1000 && use >= 60 && use <= 80,
        fmt(b * c) +
          ' requests/s of capacity. ' +
          (use > 100
            ? fmt(a - b * c) + ' requests/s must wait or be rejected.'
            : fmt(b * c - a) + ' requests/s of spare capacity.') +
          ' Assumes identical workers and even routing.',
      ]
    },
  },
  {
    id: 'budget',
    title: 'Error budget',
    goal: 'Meet at least 99.95% availability over 30 days with three or more outages.',
    flow: ['30 days', 'Downtime', 'Budget'],
    controls: [
      ['Target (%)', 99, 99.99, 99.95, 0.01],
      ['Outages', 1, 10, 4],
      ['Minutes per outage', 1, 60, 10],
    ],
    calc: (a, b, c) => {
      const m = 43200 * (1 - a / 100) - b * c
      return [
        fmt(m) + ' min',
        'budget left',
        a >= 99.95 && b >= 3 && m >= 0,
        '43,200 minutes × the allowed outage fraction, minus ' +
          b * c +
          ' minutes offline. Negative means the time budget is exhausted.',
      ]
    },
  },
  {
    id: 'volume',
    title: 'Size the data store',
    goal: 'Keep 30 days of 1,000 writes/s under 10 TB with at least two copies.',
    flow: ['Writes', 'Copies', 'Storage'],
    controls: [
      ['Writes/s', 100, 5000, 1000, 100],
      ['Payload (kB)', 1, 30, 6],
      ['Copies', 1, 5, 3],
    ],
    calc: (a, b, c) => {
      const x = (a * b * c * 86400 * 30) / 1e9
      return [
        fmt(x) + ' TB',
        '30-day storage',
        a >= 1000 && c >= 2 && x <= 10,
        fmt((a * b) / 1000) +
          ' MB/s of raw data × ' +
          c +
          ' copies × 2,592,000 seconds. Decimal units, before compression, indexes or metadata.',
      ]
    },
  },
  {
    id: 'queue',
    title: 'Drain a backlog',
    goal: 'Drain 6,000 queued jobs in a minute while accepting at least 300 new jobs/s.',
    flow: ['Producer', 'Queue', 'Workers'],
    controls: [
      ['Jobs arriving/s', 100, 800, 300, 25],
      ['Workers', 1, 12, 4],
      ['Jobs/s per worker', 10, 100, 60, 10],
    ],
    calc: (a, b, c) => {
      const x = b * c - a
      return [
        x > 0 ? fmt(6000 / x) + ' s' : '∞',
        'time to empty',
        a >= 300 && x >= 100,
        'Processing ' +
          b * c +
          ' jobs/s against ' +
          a +
          ' arriving. ' +
          (x > 0
            ? 'Each second removes ' + x + ' from the backlog.'
            : 'The queue grows by ' + -x + ' jobs/s.'),
      ]
    },
  },
  {
    id: 'tokens',
    title: 'Token bucket',
    goal: 'Admit exactly 60 requests in 10 seconds while capping the opening burst at 10.',
    flow: ['Requests', 'Bucket', 'Accepted'],
    controls: [
      ['Bucket size', 1, 50, 20],
      ['Refill/s', 1, 20, 8],
      ['Demand/s', 1, 50, 25],
    ],
    calc: (a, b, c) => {
      const n = Math.min(a + 10 * b, 10 * c)
      return [
        fmt(n),
        'requests admitted',
        a === 10 && n === 60 && c > 6,
        'Start full. Up to ' +
          a +
          ' credits now plus ' +
          10 * b +
          ' refilled over 10 seconds. Demand is ' +
          10 * c +
          ' requests at a steady rate. Keep demand above 6/s to test the limit.',
      ]
    },
  },
  {
    id: 'tail',
    title: 'Fan-out risk',
    goal: 'Run at least 20 independent parallel calls with less than a 10% chance of any slow call.',
    flow: ['Page', 'Parallel calls', 'Response'],
    controls: [
      ['Calls', 1, 150, 100],
      ['Slow calls (%)', 0.1, 5, 1, 0.1],
    ],
    calc: (a, b) => {
      const x = 100 * (1 - (1 - b / 100) ** a)
      return [
        fmt(x) + '%',
        'slow pages',
        a >= 20 && x < 10,
        'The chance that all ' +
          a +
          ' calls are fast is ' +
          fmt(100 - x) +
          '%. Subtract from 100%. Correlated failures change this model.',
      ]
    },
  },
  {
    id: 'cache',
    title: 'Cache under load',
    goal: 'Serve 10,000 reads/s while keeping origin reads at or below 500/s.',
    flow: ['Clients', 'Cache', 'Origin'],
    controls: [
      ['Reads/s', 1000, 30000, 10000, 500],
      ['Hit ratio (%)', 0, 100, 80],
    ],
    calc: (a, b) => [
      fmt((a * (100 - b)) / 100) + '/s',
      'origin reads',
      a >= 10000 && a * (100 - b) <= 50000,
      fmt((a * b) / 100) +
        ' reads/s hit the cache. Each miss makes one origin request. Ignore refreshes and simultaneous duplicate loads.',
    ],
  },
  {
    id: 'ring',
    title: 'Consistent hashing',
    goal: 'Insert node D between A and B so that 15 of 100 keys move.',
    flow: ['A · 0', 'B · 40', 'C · 75'],
    controls: [['Position of D', 1, 39, 10]],
    calc: (a) => [
      a + '%',
      'keys reassigned',
      a === 15,
      'Keys 0–99 wrap in a ring. Each goes to the first node at or after its position. Keys 1 to ' +
        a +
        ' now stop at D instead of B. All other owners stay the same.',
    ],
  },
  {
    id: 'quorum',
    title: 'Quorum overlap',
    goal: 'Use five replicas. Guarantee read/write overlap while allowing both operations during two outages.',
    flow: ['Write set', 'Replicas', 'Read set'],
    controls: [
      ['Replicas', 3, 7, 5],
      ['Write acknowledgments', 1, 7, 2],
      ['Read responses', 1, 7, 2],
    ],
    calc: (a, b, c) => {
      const n = Math.max(0, b + c - a)
      return b > a || c > a
        ? [
            'Invalid',
            'too few replicas',
            false,
            'A set cannot contain more replicas than exist.',
          ]
        : [
            String(n),
            'guaranteed overlap',
            a === 5 && n > 0 && Math.max(b, c) <= a - 2,
            'Minimum intersection is max(0, W + R − N). Both paths can tolerate ' +
              (a - Math.max(b, c)) +
              ' missing replicas. Overlap alone does not settle concurrent writes.',
          ]
    },
  },
  {
    id: 'retry',
    title: 'Retry amplification',
    goal: 'Keep three dependent layers and at least one retry, but cap leaf calls at four per request.',
    flow: ['Gateway', 'Service', 'Database'],
    controls: [
      ['Layers', 1, 5, 3],
      ['Attempts per retrying layer', 2, 5, 3],
      ['Layers that retry', 1, 5, 3],
    ],
    calc: (a, b, c) =>
      c > a
        ? [
            'Invalid',
            'layer count',
            false,
            'Reduce retrying layers to match the call depth.',
          ]
        : [
            fmt(b ** c),
            'worst-case calls',
            a === 3 && b ** c <= 4,
            'Each of ' +
              c +
              ' retrying layers can call its dependency ' +
              b +
              ' times. Other layers forward once. This assumes all attempts fail and no deadline stops them.',
          ],
  },
  {
    id: 'cost',
    title: 'Cost per order',
    goal: 'Keep a minimum of two engineers and serve 100,000 orders/month or more at $0.30 per order or less.',
    flow: ['Hosting', 'People', 'Unit cost'],
    controls: [
      ['Orders/month', 50000, 500000, 100000, 10000],
      ['Infrastructure ($)', 2000, 30000, 10000, 1000],
      ['Engineers', 1, 5, 2],
    ],
    calc: (a, b, c) => [
      '$' + ((b + 16000 * c) / a).toFixed(3),
      'per order',
      c >= 2 && a >= 100000 && (b + 16000 * c) / a <= 0.3,
      '$' +
        fmt(b + 16000 * c) +
        ' total monthly cost divided by completed orders. Assume $16,000 per engineer per month and fixed hosting within the tested range.',
    ],
  },
  {
    id: 'model',
    title: 'Inference budget',
    goal: 'Include at least 2,000 input tokens and 300 output tokens for 10,000 requests within $60.',
    flow: ['Context', 'Model', 'Output'],
    controls: [
      ['Input tokens', 500, 8000, 4000, 100],
      ['Output tokens', 100, 1500, 500, 50],
      ['Requests', 1000, 30000, 10000, 1000],
    ],
    calc: (a, b, c) => [
      '$' + fmt(((a + 6 * b) * c) / 1e6),
      'inference cost',
      a >= 2000 && b >= 300 && c >= 10000 && (a + 6 * b) * c <= 60e6,
      'Example prices of $1 per million input tokens and $6 per million output tokens. Count history and retrieved passages in the input.',
    ],
  },
]
