// A transfer problem for each non-studio module. Solve on paper or in the lesson notebook.
export const reviews: Record<number, [string, string, string]> = {
  1: [
    'A café launches delivery',
    'Expect 8,640 orders per day. Lunch is twenty times the daily average. Each order causes three sequential writes of 20 ms each. Estimate peak writes per second, the minimum write delay per order and a rule that must hold if a customer retries.',
    '8,640 ÷ 86,400 gives 0.1 orders/s. A twentyfold peak makes 2 orders/s, so budget at least 6 writes/s before retries. Three sequential writes take at least 60 ms even with no waiting. Give an order one stable identity and accept at most one charge. A faster machine can reduce delay, but it cannot enforce that rule on its own.',
  ],
  2: [
    'The slow photo worker',
    'Image processing uses 80 ms of CPU and 120 ms of waiting per request. The target is 30 images/s. Estimate average operations in flight and the absolute minimum whole CPU cores. Would six threads on two cores suffice?',
    'Little’s law gives 30 × 0.2 = 6 average operations in flight at the target rate and stated latency. CPU demand is 30 × 0.08 = 2.4 core-seconds per second. At least three cores are needed even with perfect balancing. Two can sustain at most 25 images/s before overhead, so the queue would grow. Measure variability before choosing a pool size.',
  ],
  3: [
    'Export a large report',
    'Design an HTTP contract for a report taking three minutes. A client may lose the first reply, close the tab, then return tomorrow. How can it avoid two expensive reports and still discover the result?',
    'Accept POST /exports with an account-scoped intent key and filter fingerprint. Persist a job before returning 202 and a status URL. A repeated intent returns the existing job. GET /exports/{id} reports pending, failed or ready. Allow the owner to list prior jobs. Generate a short-lived authorized download link on demand, with a stated retention period.',
  ],
  4: [
    'A flash sale outgrows one zone',
    'Three zones each have four workers. A worker sustains 100 requests/s. During a zone outage you still need 720 requests/s at no more than 80% load. How many workers per zone are needed if you distribute capacity evenly?',
    'Two surviving zones currently serve 800 requests/s, giving 90% utilization. Divide 720 by 0.8 to get 900 of required capacity. Nine workers across two zones suffice in total, so provision five per zone for symmetric failure tolerance. Verify that shared storage and network capacity also survive the outage.',
  ],
  5: [
    'Find the latest messages',
    'A message row holds room, author, creation time, unique ID and body. Most reads fetch the last 50 messages of one room. Choose an index and cursor. What changes if one room accounts for half of all writes?',
    'Index room first, then time and ID descending. Seek past the previous page’s final pair, which avoids skipping ties. Avoid copying the whole body into every secondary index without measuring the cost. For a hot room, splitting old history by time bounds partition size but does little for today’s write spike. Striping across keys buys throughput at the cost of merging several ordered reads.',
  ],
  6: [
    'A discount can be used once',
    'A user checks out on two devices. Both see an unused coupon and an external payment may time out. Account for races, payment retries and a payment that actually failed.',
    'Store a unique redemption for the coupon and user, linked to a pending order in one transaction. A second claim encounters the existing redemption. Use the same payment intent for retries. Query ambiguous outcomes before release. A verified failure can release the reservation with a conditional state transition so a late callback cannot silently reuse it.',
  ],
  7: [
    'A warm cache goes cold',
    'At 40,000 reads/s a product page normally hits cache 99% of the time. Storage supports 2,000 reads/s. Find the minimum hit ratio for steady traffic and predict what happens after a full cache purge.',
    'At 99% only 400 reads/s reach storage. To stay within 2,000, misses must be at most 5%, so hits must be at least 95%. At zero hits the demand is twenty times capacity before coalescing. Prewarm a new namespace, stagger traffic, combine duplicate misses and enforce an origin budget. Check whether stale responses are permitted for these fields.',
  ],
  8: [
    'Five copies, two broken links',
    'A key lives on five fixed replicas. Require three responses for a write and two for a read. Draw disjoint sets. Now make reads overlap writes and explain whether both sides of a 3–2 split can continue.',
    'One write can reach A, B and C while a read asks only D and E. Raise reads to three. Any three intersect every other three in a five-member set. Only the three-node side can now meet either threshold. This establishes overlap, while a protocol still has to order versions and handle concurrent updates.',
  ],
  9: [
    'A lease expires mid-job',
    'Worker A receives token 17 and pauses. B obtains 18 and commits. A wakes and submits an update. What should the resource remember? What if the operation also sends an email?',
    'Persist the maximum accepted generation together with each protected update. Reject A because 17 is behind 18. Distinct writes in the same generation may need sequence numbers. A token cannot retract a message already sent to an external system. Put a stable email intent in the successful transaction and use a deduplicating sender.',
  ],
  10: [
    'Recover an event pipeline',
    'A producer sends 500 events/s. Consumers are down for eight minutes. After restart they can handle 700/s. How long until the backlog clears? Account for duplicates and a poison event.',
    'Eight minutes creates 240,000 queued events. New arrivals consume 500 of the 700/s capacity. At 200/s of surplus, catch-up takes 1,200 seconds or 20 minutes. Deduplicate before applying effects, bound retries and park bad input with enough context to replay. If order is mandatory, quarantine that key until the gap is repaired.',
  ],
  11: [
    'Extract an invoice module',
    'A monolith has three payment integrations. A fourth vendor is planned. Design a port and migration path without forcing an immediate service split.',
    'Define a narrow authorize operation taking an amount, currency and intent ID. Return an explicit outcome including unknown, which requires reconciliation. Run the same contract tests against each adapter. Keep the module in process until deployment or scaling needs justify separation. Compare old and new decisions on recorded inputs without issuing duplicate live payments.',
  ],
  12: [
    'Choose a rollout policy',
    'The objective is 99.95% success over two million requests. A bad release already caused 650 failures. Estimate remaining budget and the time to exhaust it at 35 further failures per minute. Decide what to do.',
    'The window permits 1,000 failures. That leaves 350, or ten minutes at the current rate if the denominator stays fixed and no failures age out. Stop expansion, check rollback safety, restore service and measure recovery. Review the canary threshold and how long it took to detect the regression.',
  ],
  13: [
    'A tenant leaves the product',
    'An organization requests deletion. Its files have generated thumbnails, cached signed links, search vectors and analytics records. Explain the order of operations and how to handle a future backup restore.',
    'First revoke access and prevent new processing. Inventory derived data and delete or appropriately de-identify each copy under the retention policy. Expire or revoke outstanding grants. Track completion by store and preserve minimal audit evidence. Keep a protected deletion record so restored data can be reconciled before clients regain access. Verify obligations with the responsible specialists.',
  ],
  14: [
    'Migrate an enum without downtime',
    'An old app recognizes pending and paid. A new deployment adds refunded. Some old clients fail when they encounter an unknown value. Design a safe rollout and a rollback point.',
    'First ship tolerant readers or versioned responses with a documented backward-compatible mapping. Verify consumer compatibility with fixtures. Expand storage and keep new writes disabled until compatibility is measured. Enable the new state for a small cohort. Rolling back a writer does not erase values already written, so retain the reader compatibility layer until the old contract expires.',
  ],
  15: [
    'A support bot cites the wrong policy',
    'For 100 questions, the correct policy appears among the retrieved passages 80 times. Of those, 60 answers cite it correctly. Separate retrieval failures from generation failures. Where would you invest?',
    'Retrieval recall on this set is 80%. Conditional citation success is 60 ÷ 80 = 75%. End-to-end grounded success is 60%. Twenty misses occur at retrieval and twenty after retrieval. Inspect failures by language, permission and revision. Test retrieval and generation changes separately while holding latency and spend constant.',
  ],
  18: [
    'The board asks for a second provider',
    'A provider outage would cost an estimated $300,000 in lost business. A second provider costs $90,000 each year. What annual incident probability breaks even if it prevents 75% of that loss? What does the estimate omit?',
    'Under a one-incident annual model, avoided loss is $225,000 times incident probability. Dividing $90,000 by $225,000 gives 40%. This is a sensitivity threshold. Shared identity services, engineering time and infrequent drills can shrink the benefit. Catastrophic exposure may still exceed the organization’s tolerance even if expected cost is low. Record the assumption and the next drill date.',
  ],
}
