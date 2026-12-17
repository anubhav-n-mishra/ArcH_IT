// category, resource model, operations/s, base service ms, illustrative USD/hour
type Model =
  'compute' | 'store' | 'buffer' | 'cache' | 'router' | 'filter' | 'breaker'
type Profile = [string, Model, number, number, number]
export const profiles = {
  Client: ['Edge', 'compute', 1000000, 0, 0],
  Gateway: ['Edge', 'router', 5000, 2, 0.12],
  Balancer: ['Edge', 'router', 10000, 1, 0.1],
  CDN: ['Edge', 'cache', 80000, 4, 0.35],
  DNS: ['Edge', 'cache', 50000, 2, 0.06],
  'Web Application Firewall': ['Security', 'filter', 20000, 3, 0.3],
  'Rate Limiter': ['Security', 'filter', 15000, 1, 0.08],
  'Identity Provider': ['Security', 'compute', 2000, 15, 0.18],
  'Authentication Service': ['Security', 'compute', 3000, 8, 0.14],
  'Reverse Proxy': ['Edge', 'router', 25000, 1, 0.13],
  'Service Discovery': ['Networking', 'cache', 12000, 2, 0.08],
  'Service Mesh': ['Networking', 'router', 8000, 2, 0.12],
  'Circuit Breaker': ['Networking', 'breaker', 20000, 1, 0.04],
  'External API': ['Networking', 'compute', 500, 90, 0.4],
  'WebSocket Server': ['Networking', 'compute', 8000, 4, 0.19],
  Service: ['Compute', 'compute', 800, 5, 0.1],
  Worker: ['Compute', 'compute', 150, 20, 0.08],
  Scheduler: ['Compute', 'buffer', 100, 10, 0.04],
  'Serverless Function': ['Compute', 'compute', 400, 18, 0.06],
  Container: ['Compute', 'compute', 1200, 6, 0.11],
  'Container Orchestrator': ['Compute', 'router', 4000, 4, 0.21],
  'Notification Service': ['Compute', 'compute', 2200, 12, 0.16],
  Database: ['Data', 'store', 400, 10, 0.32],
  'Database Read Replica': ['Data', 'store', 650, 7, 0.22],
  'Database Shard': ['Data', 'store', 500, 8, 0.24],
  'Object Storage': ['Storage', 'store', 5000, 35, 0.12],
  'File Storage': ['Storage', 'store', 1800, 15, 0.2],
  'Search Engine': ['Data', 'store', 1500, 22, 0.44],
  'Vector Database': ['Data', 'store', 300, 40, 0.62],
  'Data Warehouse': ['Data', 'store', 80, 140, 0.85],
  Cache: ['Caching', 'cache', 3000, 1, 0.09],
  'Distributed Cache': ['Caching', 'cache', 20000, 3, 0.23],
  Queue: ['Messaging', 'buffer', 600, 2, 0.07],
  'Event Streaming Platform': ['Messaging', 'buffer', 12000, 6, 0.38],
  'Message Broker': ['Messaging', 'buffer', 3500, 4, 0.18],
  'Monitoring Service': ['Operations', 'buffer', 6000, 5, 0.09],
  'Logging Service': ['Operations', 'buffer', 10000, 4, 0.14],
  Class: ['LLD', 'compute', 500, 2, 0.02],
  Interface: ['LLD', 'compute', 500, 1, 0.01],
} satisfies Record<string, Profile>
export type Kind = keyof typeof profiles
export const kinds = Object.keys(profiles) as Kind[]
export const defaults = Object.fromEntries(
  kinds.map((k) => [k, profiles[k][2]]),
) as Record<Kind, number>
export const traffic = {
  rps: 600,
  users: 0,
  requestsPerUser: 1,
  readPercent: 100,
  payloadKB: 1,
  pattern: 'constant',
  growthPerSec: 100,
  custom: '100,500,200',
  duration: 60,
  step: 1,
  seed: 42,
  fault: 'none',
  target: 1,
  startSec: 20,
  recoverySec: 15,
  region: 'west',
}
export const limits = {
  region: 'east',
  serviceMs: 5,
  threads: 1000000,
  memoryMB: 4096,
  diskMBps: 100000,
  networkMbps: 100000,
  connections: 1000000,
  timeoutMs: 5000,
  failurePercent: 0,
  repairSec: 5,
  retries: 0,
  backoffSec: 1,
  degradePercent: 0,
  scale: 'off',
  axis: 'horizontal',
  min: 1,
  max: 10,
  threshold: 80,
  upSec: 2,
  downSec: 10,
  startupSec: 2,
  cooldownSec: 5,
  routing: 'split',
  fanIn: 'merge',
}
export const specialized = {
  compute: {},
  router: { algorithm: 'round robin' },
  filter: { rejectPercent: 0 },
  breaker: { tripPercent: 50, resetSec: 5 },
  cache: {
    keys: 10000,
    entries: 10000,
    ttlSec: 60,
    eviction: 'LRU',
    initial: 'warm',
    invalidateSec: 0,
    penetrationPercent: 0,
    stampede: 'coalesce',
  },
  store: {
    writeRps: 400,
    pool: 100000,
    replicas: 0,
    shards: 1,
    hotPercent: 0,
    lagMs: 0,
    consistency: 'eventual',
    contentionPercent: 0,
    failoverSec: 3,
  },
  buffer: {
    producerRps: 1000000,
    queueSize: 6000,
    processingMs: 1,
    consumers: 1,
    groups: 1,
    partitions: 1,
    expirySec: 300,
    pressure: 'reject',
    retryPercent: 0,
    maxAttempts: 3,
  },
}
export const linkOptions = {
  protocol: 'HTTPS',
  weight: 100,
  condition: 'all',
  mode: 'sync',
  latencyMs: 1,
  regionalMs: 50,
  bandwidthMbps: 100000,
  connectionLimit: 1000000,
  lossPercent: 0,
  timeoutMs: 5000,
  bend: 'direct',
}
export const choices: Record<string, string[]> = {
  pattern: ['constant', 'ramp', 'spike', 'burst', 'random', 'custom'],
  fault: ['none', 'component', 'instance', 'primary', 'network', 'region'],
  region: ['east', 'west', 'EU', 'APAC'],
  scale: ['off', 'CPU', 'requests', 'queue'],
  axis: ['horizontal', 'vertical'],
  fanIn: ['merge', 'wait for all'],
  routing: [
    'split',
    'fan out',
    'failover',
    'local first',
    'canary',
    'blue green',
  ],
  algorithm: [
    'round robin',
    'weighted round robin',
    'least connections',
    'least response time',
    'random',
    'IP hash',
    'consistent hashing',
  ],
  eviction: ['LRU', 'LFU'],
  initial: ['warm', 'cold'],
  stampede: ['coalesce', 'duplicate'],
  consistency: ['eventual', 'strong', 'quorum'],
  pressure: ['reject', 'backpressure'],
  protocol: ['HTTPS', 'HTTP', 'gRPC', 'TCP', 'WebSocket', 'AMQP', 'Kafka'],
  mode: ['sync', 'async'],
  condition: ['all', 'reads', 'writes'],
  bend: ['direct', 'elbow'],
}
export type Settings = Record<string, string | number>
export function settings(kind: Kind) {
  const [, model, rate, serviceMs] = profiles[kind]
  return {
    ...limits,
    ...specialized[model],
    serviceMs,
    ...(model === 'store' ? { writeRps: rate } : {}),
    ...(kind === 'Web Application Firewall' ? { rejectPercent: 2 } : {}),
    ...(kind === 'Database Shard' ? { shards: 4 } : {}),
    ...(kind === 'Event Streaming Platform'
      ? { partitions: 8, consumers: 4 }
      : {}),
    ...(kind === 'Serverless Function' ? { scale: 'CPU', startupSec: 1 } : {}),
    ...(kind === 'Balancer'
      ? {}
      : { routing: model === 'router' ? 'split' : 'fan out' }),
  }
}
export function bounds(k: string) {
  if (k === 'step') return [0.1, 10]
  if (k === 'duration') return [1, 600]
  if (k.endsWith('Percent')) return [0, 100]
  if (['retries', 'maxAttempts'].includes(k)) return [0, 6]
  if (
    [
      'max',
      'min',
      'shards',
      'replicas',
      'groups',
      'consumers',
      'partitions',
    ].includes(k)
  )
    return [k === 'replicas' ? 0 : 1, 100]
  return [
    [
      'keys',
      'requestsPerUser',
      'payloadKB',
      'memoryMB',
      'processingMs',
      'ttlSec',
      'threshold',
    ].includes(k)
      ? 1
      : 0,
    10000000,
  ]
}
export function validOptions(o: Settings | undefined, base: Settings) {
  return (
    o === undefined ||
    (!!o &&
      typeof o === 'object' &&
      !Array.isArray(o) &&
      Object.entries(o).every(([k, v]) => {
        if (!Object.hasOwn(base, k)) return false
        if (typeof v === 'string')
          return (
            typeof base[k] === 'string' &&
            (k === 'custom'
              ? v.length <= 512 && /^\d{1,8}(,\d{1,8})*$/.test(v)
              : choices[k]?.includes(v))
          )
        const [lo, hi] = bounds(k)
        return (
          typeof base[k] === 'number' &&
          Number.isFinite(v) &&
          v >= lo &&
          v <= hi &&
          (k === 'step' || Number.isInteger(v))
        )
      }))
  )
}
