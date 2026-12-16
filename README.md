# StackTrail · System Design

[Buy me a coffee](https://buymeacoffee.com/anubhav_mishra) · [GitHub Sponsors](https://github.com/sponsors/anubhav-n-mishra)

An installable system design course by [Anubhav Mishra](https://github.com/anubhav-n-mishra). Start with two people trying to buy the last ticket. End by making a rollout decision for a two-region product with limited staff and a fixed reliability budget.

## How to study

1. Start a lesson and answer the opening question aloud. Select unfamiliar terms to see short definitions.
2. Predict the result before changing a lab control. Run the test and explain why the result changed.
3. Save your reasoning in the notebook. A correct lesson quiz puts the question into spaced review.
4. Use **Flashcards → Due** before new lessons. A miss returns in ten minutes. Correct recalls are spaced over 1, 3, 7, 14, 30 and 60 days.
5. In a design studio, draw a system before revealing the reference. Connect a source to a destination and simulate an outage. Compare the broken paths, the data you might lose and the behavior users would see.

The 118 lessons include 16 design studio briefs and a CTO capstone. The 14 labs use deterministic teaching models. The diagram editor checks directed connectivity from the entry cell. It does not predict runtime behavior, capacity, recovery or consensus. Study chat matches terms and retrieves explanations from the bundled course. It uses no remote model or API key.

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
npm test
npm run build
npm run preview
```

Open the localhost URL printed by Vite. The development server intentionally skips service worker registration. Serve the built site over HTTPS or localhost. Opening index.html from disk does not install the worker.

## Deploy to Vercel

Import this directory as a Vite project. Use the repository root, Node 24, the build command `npm run build` and output directory `dist`. No environment variables, API routes, database or functions are needed. The app uses hash routes so a lesson URL opens the same static shell. See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite).

## Offline behavior

The build hashes the release and lists every static file in its service worker. The first online visit caches the shell, course, fonts, GIF, icons and scripts. Wait for **Study settings → Available offline** before disconnecting. To verify, stop the preview server, reload the same address and open an unvisited lesson. The browser keeps the current release while it has open tabs. Close those tabs and reopen after a successful update to use the next release.

[Offline operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation) and [installation](https://web.dev/articles/install-criteria) depend on browser support and available storage. Optional YouTube players load only after a click. Videos, support links and external references require a connection. No lesson completion depends on an external site.

## Project structure

- `src/course.txt` holds the original course. A chapter starts with a hash, title and objective. Pipe-separated lesson fields are title, opening problem, principle, example, quiz, correct answer, distractor, feedback and optional lab ID. Lesson IDs are one-based chapter and row positions. Preserve IDs or migrate saved progress before reordering.
- `src/models.ts` contains the lab math. `src/boards.ts` contains reference paths and fault scenarios. `src/terms.ts` contains the glossary.
- `src/core.ts` and `src/store.ts` manage progress, validation and review schedules.
- `src/Art.tsx` draws the animated isometric illustration. Run `node scripts/icons.mjs` to regenerate the icons and pixel-art avatar.
- `scripts/precache.mjs` and `scripts/worker.js` build the cache manifest and worker. The site is designed for the root of a dedicated origin.

## Reading and references

The curriculum uses the accessible [Educative fundamentals outline](https://www.educative.io/courses/grokking-system-design-fundamentals), [modern course structure](https://www.educative.io/courses/grokking-the-system-design-interview/course-structure-for-modern-system-design) and [design problem list](https://www.educative.io/courses/grokking-the-system-design-interview/wrapping-up-the-building-blocks-discussion) as topic checks. Explanations, examples, quizzes and diagrams were written for StackTrail. No locked course pages or paid assets are bundled.

For deeper work, read the [PostgreSQL isolation guide](https://www.postgresql.org/docs/current/transaction-iso.html), [Dynamo paper](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf) and [Raft paper](https://raft.github.io/raft.pdf). For production decisions, consult the [Google SRE book](https://sre.google/sre-book/table-of-contents/), [AWS Builders’ Library on timeouts and retries](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) and [Google’s recommendation systems material](https://developers.google.com/machine-learning/recommendation/overview/types).

The optional players link to [ByteByteGo on browser requests](https://www.youtube.com/watch?v=AlkDbnbv7dk), [Bloom filters](https://www.youtube.com/watch?v=vz0QUa4CS3o), [Martin Kleppmann on replication](https://www.youtube.com/watch?v=mBUCF1WGI_I), [Google engineers on reliability](https://www.youtube.com/watch?v=do17HkyvGSc) and [IBM Technology on RAG](https://www.youtube.com/watch?v=T-D1OfcDW1M).
