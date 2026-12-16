# Matrix verification

[Implementation branch](https://github.com/anubhav-n-mishra/ArcH_IT/tree/codex/matrix-lessons) · [Original brief and annotated screenshots](README.md) · [Topic checklist](topics.md)

## Try the changes

1. Open `#/matrix/m01-1`. Step through Mira’s application, try a different ordering and decide why the pilot rejected an eligible student. Enter your own explanation and compare it with the worked answer.
2. Open `#/matrix/m17-10` offline. Start with 20 spaces and advance five seconds. Change admission to eight jobs per second, then six. Ten more seconds at six empty the local queue. Watch how much work the producer still holds.
3. Open `#/matrix/m18-9` and decide when the phones can send photos again. Adjust the upload permissions, then open **Background for this topic** to return to the first Backpressure lesson.
4. Scroll to the end of a lesson on desktop. The catalog and filters keep their position. On a phone, use **Topics** to switch lessons and **More** to reach the notebook.

| Desktop | Phone |
| --- | --- |
| [Home and new mark](../preview.png) | [Lesson and bottom navigation](../mobile.png) |
| [Catalog and lesson](../matrix.png) | [Dark theme](../mobile-dark.png) |
| [Feedback and worked solution](../feedback.png) | [Capacity comparison](../comparison.png) |

## Content review

The authoring agents reviewed 545 lessons in 46 domains for the introductory explanation, worked case, three causal steps, changed condition, feedback on each choice and a second problem with a worked answer. The batches below cover each ID once. This was an AI-assisted editorial review. Independent subject experts and a learner panel have not evaluated the course.

| Domains | Lessons reviewed | Source notes |
| --- | ---: | --- |
| 01, 17 and 46 | 35 | [Product, performance and decisions](../../src/cases/README.md) |
| 02–15 | 178 | [Requirements through configuration](../../src/cases/references-02.md) |
| 16 and 18–30 | 172 | [Testing, reliability, operations and support](../../src/cases/references-16.md) |
| 31–45 | 160 | [Documentation, governance, products and integrations](../../src/cases/references-31.md) |

Each topic uses a shared animated timeline with its own labeled stages and explanations. All have sequence practice and a decision with immediate feedback, hints and reset. Learners compare their written responses with a model answer. The app saves the responses locally and leaves assessment of open-ended reasoning to the learner. Twenty-four topics also have adjustable numerical models.

## Reproduce the checks

Use Node 24, npm and Microsoft Edge. Run the following from the repository root. The browser commands use Vite’s preview server, disposable profiles and the same production build.

```sh
npm ci
npm run verify
npm run test:browser
npm run test:browser -- --narrow
```

| Check | Result |
| --- | --- |
| [Tests](../../tests/matrix.test.mjs), TypeScript and Vite | 24 tests passed across both suites. Type checking and the production build passed. |
| Inventory | 545 original IDs, 529 distinct titles and all 46 domains. The order and priorities match the starting revision, including 368 Must, 97 Should, 77 Conditional and 3 Optional. |
| Teaching material | 1,635 labeled steps. The tests reject missing fields, common placeholder strings and repeated normalized explanations. Each of the 544 topics after the first links back through earlier topics. |
| Calculations | Checked example and changed inputs for all 21 comparisons. Ran all 9,808 slider positions for finite, nonnegative results. Checked the queue, percentile and break-even controls separately. |
| Offline release | 61 precached assets, 1.94 MB uncompressed on the Windows build. The 2,500,000-byte limit remains in force. |
| [Browser tests](../../scripts/browser-check.mjs) | Waited for offline availability, disconnected and reloaded. Opened a previously unvisited domain, played the example, tried the queue, saved an answer and verified it after another reload. |
| Offline lesson sweep | All 545 IDs passed at both 1,440 and 320 CSS pixels. The browser compared the introduction, example, prerequisite links, three rendered steps, ordering task, hint, both feedback paths, retry, reset, worked solutions and second answers against the lesson records. |
| Responsive layouts | 204 combinations of 17 routes, two themes and six viewports from 320 to 1,440 CSS pixels. Also checked breakpoint widths, landscape, touch input, keyboard navigation, reduced motion, a shortened viewport and a 200% zoom equivalent. |

The browser tests also cover independent scrolling, filtered selection, zero results, the last topic, history, interviews, practice and undo, saved drafts, export and restore, search, mobile navigation, the support destination, glossary and Playground controls. The [existing backup tests](../../tests/arc.test.mjs) check earlier data and round trips. Browser testing used headless Edge on Windows. Physical mobile keyboards, device safe areas and other browser engines still need device testing.
