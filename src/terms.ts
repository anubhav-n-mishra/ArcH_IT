export const definitions: Record<string, string> = {
  invariant:
    'A rule that must hold after every valid change. One seat can have at most one confirmed owner.',
  component:
    'A part of a system with a specific job, such as storing bookings or calculating totals.',
  interface:
    'The commands a component accepts, what each command means and what replies callers should handle.',
  client:
    'The participant that asks for work. A phone is a client of a shop. The shop is a client of its database.',
  server:
    'A program that listens for requests and sends back results. One machine can run many such programs.',
  database:
    'An organized store that lets you read and update records under rules such as uniqueness.',
  transaction:
    'A group of operations with a defined commit point. Atomic transactions apply all their changes or none.',
  atomic:
    'Indivisible from the observer’s perspective. Nobody sees or acts on a halfway state.',
  API: 'Application programming interface. The operations other software can use, including their inputs, results and errors.',
  URL: 'Uniform resource locator. In https://shop.example/seats the scheme is https, the host is shop.example and the path is /seats.',
  DNS: 'Domain Name System. It translates human-friendly names into records such as network addresses.',
  IP: 'Internet Protocol. It carries addressed packets through networks. A packet is a small unit of transmitted data.',
  TCP: 'Transmission Control Protocol. Applications exchange an ordered byte stream. Lost data is retransmitted while a connection can make progress.',
  UDP: 'User Datagram Protocol. The receiver gets individual messages, with no built-in promise of delivery or ordering.',
  TLS: 'Transport Layer Security. It sets up a protected connection with encryption, integrity checks and peer authentication.',
  HTTP: 'Hypertext Transfer Protocol. A client sends a method, a target and optional data. The server returns a status and optional data.',
  HTTPS:
    'HTTP over a connection secured with TLS. It protects information while travelling between the two endpoints.',
  GET: 'An HTTP request to read a resource. For example, GET /seats asks for the current seating information.',
  POST: 'An HTTP request asking a resource to process submitted data, such as a new reservation.',
  JSON: 'JavaScript Object Notation. A text encoding for structured values like {"seat":"A7","free":true}.',
  REST: 'Representational state transfer. An architectural style based on resource representations, stateless requests and a uniform interface.',
  RPC: 'Remote procedure call. Software invokes an operation on another process, which adds network delay and partial failure.',
  CPU: 'Central processing unit. It runs program instructions. Multiple cores can run several instruction streams in parallel.',
  RAM: 'Random access memory. Fast, short-lived storage for the working data of running programs.',
  SSD: 'Solid-state drive. Persistent storage that uses flash memory. A committed write can survive a restart.',
  'I/O':
    'Input and output. Reading a disk or waiting for a network response can occupy time without occupying a CPU core.',
  cache:
    'A reusable copy of data stored where it can be retrieved more cheaply. It may trail the original.',
  queue:
    'A buffer that holds items until a worker takes them. A first-in, first-out queue serves the oldest item first.',
  latency:
    'Elapsed time for an operation, often measured in milliseconds. One second contains 1,000 milliseconds.',
  throughput:
    'How much work finishes per unit of time, such as orders per second.',
  worker:
    'A unit of execution that handles work. A worker might be a thread, a process or a separate machine.',
  bandwidth:
    'The data a link can carry per unit of time. A byte is eight bits. 1 MB/s is 8 megabits/s in decimal units.',
  SQL: 'Structured Query Language. A language used to define, query and update relational data.',
  index:
    'A second data structure that helps find specific records without examining every row.',
  replica:
    'A copy of state on another process or machine. Copies may differ while updates travel.',
  shard:
    'One independently managed part of a larger dataset, often assigned using a key such as customer ID.',
  quorum:
    'A set of participants large enough for a chosen operation under a particular coordination rule.',
  partition:
    'Either a slice of a dataset or, in networking, a communication split between groups of machines.',
  CAP: 'Consistency, availability and partition tolerance. During a communication split, strong consistency can require refusing work.',
  TTL: 'Time to live. How long a cached record is eligible for reuse before it needs refreshing or validation.',
  CDN: 'Content delivery network. Edge servers bring reusable responses closer to readers.',
  SSE: 'Server-sent events. A browser keeps an HTTP response open to receive a sequence of text events.',
  FIFO: 'First in, first out. Items are taken in the order they arrived.',
  idempotency:
    'Repeating an operation with the same intent has the same intended effect as performing it once.',
  p99: '99th percentile. A value that roughly 99 out of 100 observations meet or fall below.',
  SLI: 'Service level indicator. A measured quantity such as the fraction of requests completing successfully.',
  SLO: 'Service level objective. A target for a measured indicator over a defined period.',
  SLA: 'Service level agreement. A service commitment that can specify consequences for missed targets.',
  CRDT: 'Conflict-free replicated data type. A data structure with specific merge or operation rules for converging replicas.',
  GPU: 'Graphics processing unit. Hardware that can run many mathematical operations in parallel for tasks like model inference.',
  RAG: 'Retrieval-augmented generation. Fetch relevant material and pass it into a model as evidence to answer a question.',
  'CI/CD':
    'Continuous integration and continuous delivery or deployment. Automated checks and release steps for small changes.',
  RFC: 'Request for comments. A document proposing a design and inviting feedback before a decision.',
  RPO: 'Recovery point objective. The largest acceptable gap in recovered history, measured in time.',
  RTO: 'Recovery time objective. How quickly service should be restored after disruption.',
  CTO: 'Chief technology officer. An executive who connects engineering strategy, people and investment to business outcomes.',
}
export function matchingTerms(text: string, inLesson = false) {
  const raw = new Set(text.match(/[A-Za-z0-9/]+/g))
  const tokens = new Set(Array.from(raw, (word) => word.toLowerCase()))
  return Object.keys(definitions).filter((k) => {
    // "cap the rate" and "get a response" are ordinary prose, not acronyms.
    if (k === k.toUpperCase()) {
      return inLesson
        ? raw.has(k) || raw.has(k + 's')
        : tokens.has(k.toLowerCase())
    }
    return tokens.has(k) || tokens.has(k + 's')
  })
}
