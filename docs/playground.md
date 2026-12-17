# Playground audit and implementation roadmap

## Baseline

ArcH IT is a static React/Vite application. main.tsx mounts a fresh Playground per hash ID. Home, Lesson, Reader, StudyTools and Practice share study state and curriculum IDs through store/core. Art, City and Board illustrate lessons. The catalog loads the matrix, questions and text locally. Board sketches convert through fromBoard. Labs/models and the lesson challenge are separate exercises. Keep their calculations and links stable. The service worker precaches all built files under a 2.5 MB release budget.

Playground owns an 850 × 540 SVG, pointer drag, a single inspector, 30 undo states, project selection, HLD/LLD seeds, JSON and SVG. Projects in stacktrail/v1 also travel through progress backups. One invalid drawing can invalidate a backup. Keep unversioned diagrams readable and validate extensions before persistence.

simulator.ts uses one caller, DFS ordering, six 60-second scenarios, uniform balancing, fixed cache hits, bounded queues and one outage. It rejects disconnected and cyclic graphs unless the user extracts a forward path. Its totals count leaf operations, including copies. There is no elapsed-time controller, resource or network state, historical comparison or scored design exercise.

## Sequence and acceptance criteria

1. Extend the drawing contract with optional validated settings and migrate on edit. Register component profiles and reuse shared resource models. Keep the original exercise intact.
2. Implement a pure fixed-step engine. A discrete event per request would allocate 60 million events per minute at 1M/s before fan-out. Instead pass aggregate rates as counts over a time interval, retain queue, cache, breaker, retry and scaling state across intervals and advance a seeded generator only on simulated steps. Test the 800/400 bottleneck, conservation, faults and reproducibility before UI integration.
3. Add scenarios, local diagnostics and bounded challenge evaluation. Calculate latency from weighted paths and document approximation limits. Separate successful user work from downstream tasks.
4. Connect playback, fault injection and inspection to the SVG. Keep simulation time independent of rendering speed. Record scalar history for charts, comparison and export. Avoid synchronous full-run loops in React.
5. Extend drawing controls, layout, portable exports and responsive styling. Exercise old and new projects through Node tests, production offline checks and browser smoke tests. Keep the model local and avoid external runtime dependencies.

## Canvas controls

Use **Expand** to fill the window and **Exit** or Escape to return. Drag the background to pan. Scroll or pinch over a point to zoom there. The plus and minus buttons zoom around the center. Tap the percentage for actual size, or **Fit** to bring every block back into view. With the canvas focused, use +, −, 0 and F for zoom, fit and expansion.

**Add** opens the searchable component library. **Tools** contains templates, layout, grouping, import and export. On a phone, tap a block to inspect it and close the sheet to keep drawing. Use **Tools → Select multiple**, tap additional blocks and choose **Done**. Drag a selected block to move the selection. New portrait phone diagrams start with a narrower layout. Existing saved positions are preserved.

Zoom and pan only affect the view. Version 2 block coordinates can range from −4096 to 4096 on each axis. Saved diagrams that use the extended area require the updated playground. SVG and PNG exports frame the complete diagram regardless of zoom.

## Running an experiment

- Search, tap or drag a block onto the board. Select a source, choose a destination and expand Link settings. Shift-click adds blocks to a selection. Drag the primary selection to move them. Group paths such as Production/West/Zone A/Private network create nested visual boundaries. The region setting independently controls regional faults and delay.
- Enter requests per second or concurrent users and their individual rates. Custom sequences repeat at one-second intervals. Workloads are open-loop synthetic demand. Each step samples the workload at its start, so use short steps for short spikes. Speed changes playback only. The first client or first block supplies traffic. Acyclic traversal excludes return edges and disconnected blocks, listing them on screen.
- Schedule an outage or inject and recover a block manually. Pause to inspect a step. Most settings take effect on the next step. Restart after seed changes. Topology edits clear the active run. Steps range from 0.1 to 10 seconds and duration is capped at 600 seconds. Playback batches short steps with a time budget, then yields to the browser. A worker is deferred because normal playback advances incrementally. Rendering and large JSON exports can still be slower on mobile.
- Diagrams autosave with settings in the original project store. Save JSON or Copy JSON to share a version 2 drawing. Unversioned and version 1 diagrams acquire defaults on import or export. Classic ignores advanced settings. Save run retains up to five metric histories on this device in a separate browser storage key, outside study backups. Export Results JSON for node histories and timed changes, or CSV for interval metrics. Print after stopping for an assessment.

## Interpreting the numbers

Each interval admits fractional operation counts. Integrate incoming minus successful, failed and dropped rates over time. The residual is pending request credit, including queued work and retries. Node rates count operations. Their sum can exceed incoming requests. Fan-out sends full work down each leg and divides completion credit across synchronous legs. A wait-for-all node combines the common count from each incoming branch in that interval using the slowest mean arrival time. Unmatched credit fails. This approximates correlated branches without tracking IDs across intervals. Async dispatch completes at the sender. Check background loss separately.

Round robin uses equal shares. Weighted and canary routing normalize positive link weights. Blue green selects the highest active weight. Least connections and least response time use inverse prior load or response time. Hash strategies allocate 128 synthetic client buckets, using modulo or rendezvous hashing. Random routing uses seeded interval weights. Set read/write conditions explicitly. Health detection at routers bypasses unavailable targets. Network throughput is capped by payload bandwidth and connection occupancy. Delay increases quadratically with link use. Loss and timeout apply to batches. Protocol names are annotations.

The tightest of compute, disk, network, memory, connections and threads limits throughput. Occupancy uses service time times admitted rate. Horizontal scaling adds instances. Vertical scaling adds capacity units to existing instances. Prices are illustrative hourly rates, including provisioned replicas and shards. CPU, memory and database charts average modeled nodes. Latency includes service delay, a bounded load penalty, link delay and elapsed queue or retry time. Percentiles are weighted quantiles of successful terminal batches per interval. Merged batches retain mean time, so tail detail is limited. No production measurements are implied.

Cache replacement samples up to 64 ranked key ranges with a square-root popularity distribution. TTL, warm state, invalidation, eviction, penetration and miss coalescing affect origin traffic. Warmup assumes cacheable lookups populate the cache without waiting for origin confirmation. Database service demand combines read and write costs, replica acknowledgements, contention and hot-shard limits. Strong and quorum writes wait for modeled lag. Eventual reads can be stale by the displayed lag. No actual records or transactions are simulated. Queue admission uses producer and storage limits. Processing depends on consumer slots, partitions and groups. Retries are bounded. Dead letters and expiration are counted. Request retries merged in one step share the largest attempt count.

## Checks and scoring

At 1,000,000/s, the 800/s API drops 999,200/s. The 400/s database drops another 400/s. Two database copies raise completions to 800/s. Alternatively, a warm 80% cache after the API serves 640/s and sends 160/s to the original database. These are tested in tests/engine.test.mjs.

Challenges rerun a fixed 100-second workload and a ten-second 125% stress test. Each synchronous path must include the required roles in order. Commerce permits a cache after service. Bank tests one primary with configurable internal replicas. Notification work must reach delivery. Throughput, peak interval p95, completion ratio, stress throughput, CPU efficiency and cost each contribute a capped fraction. Reliability and budget overruns also reduce the total. Unit budgets include shard and replica multipliers. Use ordinary experiments for architectures outside these grading constraints.
