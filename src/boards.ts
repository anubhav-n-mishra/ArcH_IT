export type Board = { nodes: string[]; edges: number[][] }
export const blank = (): Board => ({
  nodes: ['', '', '', 'Client', '', '', '', '', ''],
  edges: [],
})
export function validBoard(b: Board) {
  return (
    Array.isArray(b?.nodes) &&
    b.nodes.length === 9 &&
    b.nodes.every((n) => typeof n === 'string' && n.length <= 28) &&
    Array.isArray(b.edges) &&
    b.edges.length <= 72 &&
    b.edges.every(
      (edge) =>
        Array.isArray(edge) &&
        edge.length === 2 &&
        edge[0] !== edge[1] &&
        edge.every((i) => Number.isInteger(i) && b.nodes[i]),
    )
  )
}
export function reachable({ nodes, edges }: Board, failed: number) {
  const reached = new Set<number>()
  if (failed !== 3 && nodes[3]) reached.add(3)
  for (let i = 0; i < nodes.length; i++)
    for (const [from, to] of edges)
      if (to !== failed && reached.has(from)) reached.add(to)
  return reached
}
export function reference(id: string): Board {
  const [labels, arcs] = layouts[id]
  return {
    nodes: labels.split('|'),
    edges: arcs.split(' ').map((s) => s.split('').map(Number)),
  }
}
// Row-major 3 × 3 with the source at cell 3. Directed edges show requests or handoffs.
export const layouts: Record<string, [string, string, string]> = {
  '16-1': [
    '|Analytics|Workers|Browser|Redirect API|Cache||Code table|',
    '34 45 47 41 12',
    'Take analytics offline. A redirect can still succeed if the event handoff has a bounded wait. What would you count as acceptable event loss?',
  ],
  '16-2': [
    '|Inbox|Push jobs|Reader|Feed API|Ranker||Authors|Post store',
    '34 41 21 47 78 45 58',
    'Take the inbox offline. Pull recent posts from followed authors with a strict fan-out limit. Which readers lose the most coverage?',
  ],
  '16-3': [
    '|Presence|Push|Sender|Gateway|Room owner|Recipient|Delivery|Log',
    '34 41 45 58 87 76 72',
    'Disconnect delivery after the log commits. Tell the sender the difference between accepted, delivered and read. Identify the replay cursor.',
  ],
  '16-4': [
    '|Upload API|Metadata|Creator|Object store|Transcoder|Player|Edge cache|Segments',
    '31 12 34 45 58 87 76',
    'A transcoder exits after writing half a rendition. Keep the old manifest until a complete rendition passes verification. Which object keys can safely be retried?',
  ],
  '16-5': [
    '|Chunks|Thumbnails|Laptop|Sync API|Manifest|Phone|Change log|',
    '34 41 12 45 57 76',
    'Stop thumbnail generation. A file should still sync. How will a device detect that an older preview refers to another version?',
  ],
  '16-6': [
    '|Presence||Editor|Relay|Operation log|Peer|Sync|Snapshot',
    '34 41 45 58 57 87 76',
    'Drop the relay during a local edit. Keep a pending operation ID and merge against changes since the last confirmed version.',
  ],
  '16-7': [
    '|Geo index|Positions|Rider|Matcher|Routing||Driver state|Trip log',
    '34 41 21 45 47 78',
    'Pause position updates. Assignments may remain correct even when estimated arrival times degrade. Set a freshness limit for new offers.',
  ],
  '16-8': [
    'Crawler|Parser|Index build|Browser|Suggest API|Prefix trie||Trend cache|',
    '01 12 25 34 45 47',
    'Make the index build unavailable. Serve the last good trie while reporting its age. Can removed suggestions still be suppressed?',
  ],
  '17-1': [
    '|Outbox|Processor|Buyer|Payment API|Intent||Ledger|Reconciler',
    '34 45 51 12 47 28 85 87',
    'Lose a callback between processor and reconciler. What stable identifier lets the reconciler find a charge without creating a second one?',
  ],
  '17-2': [
    '|Seat map||Buyer|Waiting room|Hold API||Payment|Inventory',
    '34 41 45 58 57 78',
    'If inventory becomes unreachable, stop issuing new confirmations. Which waiting-room tokens should be extended and for how long?',
  ],
  '17-3': [
    '|Urgent|Fast pool|Publisher|Preferences|Provider||Bulk|Bulk pool',
    '34 41 12 25 47 78 85',
    'Disable the bulk pool. The urgent path stays connected, but what if both streams share one provider quota? Reserve capacity there too.',
  ],
  '17-4': [
    '|Submissions|Tests|Student|Judge API|Queue||Verdicts|Sandbox',
    '34 41 45 58 28 87 47',
    'An execution lease expires. Separate the attempt ID from the submission ID so a stale worker cannot replace a newer verdict.',
  ],
  '17-5': [
    '|Alert rules|Pager|Agents|Ingress log|Time series||Analytics|',
    '34 45 51 12 57',
    'Drop analytics queries. Alerts must continue under a dedicated resource budget. What happens if the time-series writer itself falls behind?',
  ],
  '17-6': [
    '|Routing map|Voter B|Client|Router|Leader A|||Voter C',
    '34 41 45 52 58',
    'Disconnect one follower. Two voters can still form a majority. A lost leader needs an election and refreshed routing, which this static diagram cannot perform.',
  ],
  '17-7': [
    '|Access policy|Reranker|Developer|Assistant|Search|Citations|Model|Context',
    '34 41 45 52 28 87 76',
    'Lose access checks. Search is still reachable in the graph, but the action must be denied. Connectivity never proves authorization.',
  ],
  '17-8': [
    '|Availability|Room holds|Organizer|Calendar API|Event store|Guest|Delivery|Reminders',
    '34 41 12 45 58 87 76',
    'Pause reminder processing and edit a series. Workers must compare the scheduled version against current exceptions before delivery.',
  ],
  '18-7': [
    '|Read region|Cache|Customer|Router|Home writes||Fallback|Primary',
    '34 41 12 45 58 47 78',
    'Disconnect home writes. Can users still browse? Explain the limits of the fallback and name the person who can authorize a write-region switch.',
  ],
}
