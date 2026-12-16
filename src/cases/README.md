# Writing and checking Matrix lessons

The [catalog](../matrix/) supplies the navigation order, priorities, short recall prompts and optional domain challenges. Each numbered text file here supplies the teaching material for one domain. An ID such as `m17-10` means the tenth topic in domain 17. The [topic index](../../docs/handoff/topics.md) preserves the original mapping. Identical titles can have different goals in different domains.

## Lesson format

Use UTF-8 and one record per line. Keep 13 fields in the following order. Use a vertical bar between fields and a tilde between a stage label and its explanation. See [the first domain](01.txt) for complete examples.

| Fields | What to write |
| --- | --- |
| 1 | Stable topic ID |
| 2–3 | A definition and learning goal in plain language, followed by a concrete problem |
| 4–6 | Three stages, each written as `label~explanation`. Trace causes and consequences, including assumptions, units and a result. |
| 7–9 | A question that changes a condition, the best choice under the stated assumptions and a credible alternative |
| 10–11 | Why the best choice works and what would happen with the alternative |
| 12–13 | A new problem and its worked answer. Explain what evidence would change the decision when several answers are possible. |

The [reader](../MatrixLesson.tsx) animates each example, offers a transcript, asks learners to rebuild the sequence and explains the consequences of each decision. The final prompt is open-ended. Learners compare their own saved answer with the worked reasoning. The app does not send their draft to a grading service.

The [background map](../matrixModel.ts) follows the catalog order within each domain. Each entry after the first lesson points to an earlier topic. The reader shows that example and its own prerequisite when available. For instance, `m18-9` on recovery points to `m17-10` on queue growth, then to `m17-3` on throughput.

For an interactive numerical comparison, add the model under the lesson ID in [comparisons.ts](../comparisons.ts). Give both quantities the same units, state what stays fixed and test a value where the decision changes. The queue, percentile and break-even simulations have their own controls in the reader.

## Review

Read each record with its title, related concepts and existing summary. Check that a beginner can follow the example, that the alternatives actually change the outcome and that the final answer explains how to solve the new problem. Check calculations independently. Classroom security and compliance scenarios use illustrative circumstances. Engage qualified specialists before making decisions about a real deployment.

Run `npm run verify` to check exact catalog coverage, prerequisite order, duplicated sections, structure, feedback, the production build and offline budget. Run `npm run test:browser` on that same build to check the rendered steps, ordering, hints, both choices, retries and worked answers. Rebuild whenever changing the source text.

## Further reading by domain

- **01** · [IBM on the development lifecycle](https://www.ibm.com/think/topics/devops-lifecycle) provides context for the enrollment pilot. The pricing and pilot figures are teaching examples.
- **02–15** · [Requirements, architecture, engineering and security](references-02.md)
- **16 and 18–30** · [Testing, reliability, operations and service management](references-16.md)
- **17** · [Google on monitoring](https://sre.google/sre-book/monitoring-distributed-systems/) and [overload](https://sre.google/sre-book/handling-overload/), [Reactive Streams on backpressure](https://www.reactive-streams.org/) and [PostgreSQL on indexes](https://www.postgresql.org/docs/current/indexes-intro.html) explain the mechanisms behind the examples. The queue experiment assumes constant arrivals, a fixed service rate and storage for work held upstream.
- **31–45** · [Documentation, organizational decisions and product lifecycles](references-31.md)
- **46** · [NIST Risk Management Framework](https://csrc.nist.gov/projects/risk-management/about-rmf) and [AWS Well-Architected](https://aws.amazon.com/architecture/well-architected/) give context for evaluating decisions and revisiting assumptions.
