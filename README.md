# ArcH IT · System Design

[![Verify](https://github.com/anubhav-n-mishra/ArcH_IT/actions/workflows/ci.yml/badge.svg)](https://github.com/anubhav-n-mishra/ArcH_IT/actions/workflows/ci.yml) · [Contribute](CONTRIBUTING.md) · [Discussions](https://github.com/anubhav-n-mishra/ArcH_IT/discussions) · [Buy me a coffee](https://buymeacoffee.com/anubhav_mishra) · [GitHub Sponsors](https://github.com/sponsors/anubhav-n-mishra)

An installable system design course by [Anubhav Mishra](https://github.com/anubhav-n-mishra). Start with two people trying to buy the last ticket. End by making a rollout decision for a two-region product with limited staff and a fixed reliability budget.

![ArcH IT learning path with a layered server illustration, matrix, playground, interviews and glossary](docs/preview.png)

## What you can do

| Area | Try it |
| --- | --- |
| Start from zero | Change a greeting, order a sandwich and follow one request into a high-level design (HLD) and a low-level design (LLD). |
| Learn | Follow 118 lessons across 18 modules, including 16 design studios and a CTO capstone. Run 14 interactive labs and try a daily question. |
| Matrix · Universal 46 | Study 545 topics in 46 domains. Each lesson has a worked example, an animated sequence you can rebuild, a decision with feedback for both choices and another problem to solve. |
| Playground | Draw components or classes, label arrows, adjust capacity and play back a minute of simulated traffic. Step through individual seconds to see where work waits or gets dropped. Export SVG for sharing and JSON for editing. |
| Interviews | Filter 177 exercises by company or format. Try a 35-minute mock, save your reasoning, draw a solution and compare it with a worked approach. |
| Study tools | Hover, focus or tap underlined terms. Open a glossary entry, use offline study chat, or copy a topic-specific prompt to an AI tool of your choice. Notes and practice drafts are searchable. |

## Try a Matrix lesson

Open **Matrix** and choose **Backpressure** under **Performance, Capacity & Scalability**, or search for `m17-10` with **Ctrl K**. A printer receives 12 jobs a second and finishes eight. Predict when its 20 waiting spaces will fill. Run the example, slow admission to six and check what happens to the jobs waiting upstream.

![Matrix with a stationary topic browser and an interactive enrollment example](docs/matrix.png)

On desktop, scroll through a lesson without moving the list. On a phone, open **Topics** to search and filter. The bottom bar keeps Matrix and Playground within reach. [Phone preview](docs/mobile.png) · [Dark theme](docs/mobile-dark.png) · [Decision feedback](docs/feedback.png)

Use **Background for this topic** for prerequisites. Play the walkthrough, advance a step at a time or read all three steps together. Choose an answer and inspect its consequence. Save your own explanation under **Apply it again** before opening the worked answer. Find it later in **Notebook → Practice**. **Mark practiced** adds the topic to spaced review.

In addition to the animated examples, 24 lessons include interactive numerical models. Try the percentile distribution in `#/matrix/m17-2`, compare manual and automated work in `#/matrix/m46-10`, or explore the second Backpressure lesson in `#/matrix/m18-9` to see how signals travel between services. The [full topic index](docs/handoff/topics.md) includes every topic ID.

## How to study

1. New to coding? Choose **Start here** on the home page. Otherwise start a lesson and answer the opening question aloud. Select unfamiliar terms to see short definitions.
2. Predict the result before changing a lab control. Run the test and explain why the result changed.
3. Save your reasoning in the notebook. A correct lesson quiz puts the question into spaced review.
4. Use **Flashcards → Due** before new lessons. A miss returns in ten minutes. Correct recalls are spaced over 1, 3, 7, 14, 30 and 60 days.
5. In a design studio, draw a system before revealing the reference. Connect a source to a destination and simulate an outage. Compare the broken paths, the data you might lose and the behavior users would see.

Study chat looks up terms and retrieves explanations from the local course. It uses no remote model or API key. The prompt button only writes text to your clipboard.

## How the load model works

Open **Playground → HLD**. Run 600 units per second. The product store handles 400 per second and loses 12,000 operations over a minute. Select the store, change its copy count to two and compare the result. Now try the flash sale.

The browser computes 60 one-second steps with synthetic demand. The first client is the source. Each block processes its capacity times its copy count. A balancer splits work evenly, caches finish a share of reads and a queue can hold ten seconds of work. Every ordinary outgoing branch gets a copy. A DDoS scenario changes the simulated demand number only. No targets, probes or network traffic are involved.

A drawing with secondary producers or return arrows can run a single forward path after showing the exclusions. Terminal operations and dropped operations may include multiple branches of the same request. This is an educational capacity estimate. Network delay, actual database behavior, correctness and cost require separate evaluation. For a class diagram, draw the runtime request path separately before modeling capacity.

## Curriculum

| Modules | Topics |
| --- | --- |
| 01–04 | Requirements, clients and servers, estimation, operating systems, networks, API contracts, scaling and traffic |
| 05–08 | Databases, storage engines, spatial indexing, transactions, caching, replication, sharding and consistency |
| 09–11 | Clocks, consensus, leases, messaging, scheduling, event streams, service boundaries and low-level design |
| 12–15 | Reliability, incident response, privacy, secure design, deployment, search, analytics and AI |
| 16–17 | Consumer systems, critical infrastructure, interviews and architecture reviews |
| 18 | Decision records, build versus buy, costs, teams, migrations, vendor exposure and a regional launch |

Use **Ctrl K** or **⌘ K** to search. The profile menu contains motion controls, offline status, installation guidance and JSON backup and restore. Study data stays in local browser storage on the current origin. Export before changing devices, ports, domains or profiles. Browser data clearing and storage eviction can remove local data. Backups include your notes and diagrams in plain text.

## Run locally

Use Node.js 24 and npm. The lockfile pins the build, including the WebAssembly version of Rollup for Windows compatibility.

```sh
npm ci
npm run dev
```

For a production preview with the offline worker, run the following commands.

```sh
npm run verify
npm run preview
```

Open the localhost URL printed by Vite. The development server intentionally skips service worker registration. Serve the built site over HTTPS or localhost. Opening index.html from disk does not install the worker.

After `npm run verify`, run `npm run test:browser` to start a separate local preview on port 4196. The test uses a disposable headless Edge profile through Playwright Core. Set `BROWSER_CHANNEL=chrome` to use installed Chrome instead. It checks desktop and mobile behavior, then opens all 545 lessons offline and exercises both answer paths. Screenshots go to `test-results/`. Use `npm run test:browser -- --narrow` for the 320 px lesson sweep on port 4197 or `npm run test:browser -- --layout-only` to skip the full sweep.

## Deploy to Vercel

Import this directory as a Vite project. Use the repository root, Node 24, the build command `npm run build` and output directory `dist`. No environment variables, API routes, database or functions are needed. The app uses hash routes so a lesson URL opens the same static shell. See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite).

## Offline behavior

The build hashes the release and lists every static file in its service worker. The first online visit caches the shell, course, fonts, GIF, icons and scripts. Wait for **Study settings → Available offline** before disconnecting. To verify, stop the preview server, reload the same address and open an unvisited lesson. The browser keeps the current release while it has open tabs. Close those tabs and reopen after a successful update to use the next release.

[Offline operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation) and [installation](https://web.dev/articles/install-criteria) depend on browser support and available storage. Optional YouTube players load only after a click. Videos, support links and external references require a connection. No lesson completion depends on an external site.

## Project structure

The [original design brief](docs/handoff/README.md) includes the annotated before screenshots. See the [curriculum guide](src/cases/README.md) for lesson structure, sources and review criteria, and the [verification report](docs/handoff/verification.md) for test results and previews.

- `src/course.txt` holds the original course. A chapter starts with a hash, title and objective. Pipe-separated lesson fields are title, opening problem, principle, example, quiz, correct answer, distractor, feedback and optional lab ID. Lesson IDs are one-based chapter and row positions. Preserve IDs or migrate saved progress before reordering.
- `src/models.ts` contains the lab math. `src/boards.ts` contains reference paths and fault scenarios. `src/terms.ts` and `src/vocabulary.txt` supply glossary definitions.
- `src/matrix/` keeps the stable catalog, short review summaries and domain exercises. `src/cases/` contains one lesson file per domain. Vite loads a domain when first opened and the offline worker caches all 46 files. `src/MatrixLesson.tsx` runs the lessons, `src/matrixModel.ts` parses them and links earlier topics, and `src/comparisons.ts` defines the slider experiments.
- `src/worked.txt` supplies optional domain solutions. `src/questions/` holds the interview bank. `src/Practice.tsx` connects both libraries to saved practice, search and the review deck.
- `src/Playground.tsx` handles drawing and export. `src/simulator.ts` contains the pure load model.
- `src/core.ts` and `src/store.ts` manage progress, validation and review schedules.
- `src/City.tsx` and `src/Art.tsx` draw the two animated illustrations. Run `node scripts/icons.mjs` to regenerate the icons and pixel-art avatar.
- `scripts/precache.mjs` and `scripts/worker.js` build the cache manifest and worker. The site is designed for the root of a dedicated origin.

## Open source

See the [contribution guide](CONTRIBUTING.md), [community guidelines](CODE_OF_CONDUCT.md) and [private security reporting instructions](SECURITY.md). GitHub Actions runs tests, builds the PWA and checks the offline bundle. Dependabot checks application and workflow dependencies weekly.

Original code and teaching material use the [MIT license](LICENSE). [Uicons by Flaticon](https://www.flaticon.com/uicons). See [third-party notices](NOTICE.md) for source licenses, fonts and attribution.

## Reading and references

The bank contains 153 dated reports, 18 additional undated prompts and six original exercises. It draws on [Land the Lab’s interview dataset](https://huggingface.co/datasets/landthelab/ai-lab-interview-questions) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and three linked public candidate posts. Employer and date metadata reflect the public reports. Interview rounds vary, including coding exercises adapted for low-level design practice. Answers and follow-up discussion are independent teaching examples.

The curriculum uses the accessible [Educative fundamentals outline](https://www.educative.io/courses/grokking-system-design-fundamentals), [modern course structure](https://www.educative.io/courses/grokking-the-system-design-interview/course-structure-for-modern-system-design) and [design problem list](https://www.educative.io/courses/grokking-the-system-design-interview/wrapping-up-the-building-blocks-discussion) as topic checks. Explanations, examples, quizzes and diagrams were written for ArcH IT. No locked course pages or paid assets are bundled.

For deeper work, read the [PostgreSQL isolation guide](https://www.postgresql.org/docs/current/transaction-iso.html), [Dynamo paper](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) and [Raft paper](https://raft.github.io/raft.pdf). For production decisions, consult the [Google SRE book](https://sre.google/sre-book/table-of-contents/), [AWS Builders’ Library on timeouts and retries](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) and [Google’s recommendation systems material](https://developers.google.com/machine-learning/recommendation/overview/types).

The optional players link to [ByteByteGo on browser requests](https://www.youtube.com/watch?v=AlkDbnbv7dk), [Bloom filters](https://www.youtube.com/watch?v=vz0QUa4CS3o), [Martin Kleppmann on replication](https://www.youtube.com/watch?v=mBUCF1WGI_I), [Google engineers on reliability](https://www.youtube.com/watch?v=do17HkyvGSc) and [IBM Technology on RAG](https://www.youtube.com/watch?v=T-D1OfcDW1M).
