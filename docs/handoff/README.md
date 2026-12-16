# ArcH IT implementation handoff for GPT-6 Astra

**Implementation record** · [Verification and screenshots](verification.md) · [545-topic checklist](topics.md) · [Implementation branch](https://github.com/anubhav-n-mishra/ArcH_IT/tree/codex/matrix-lessons)

The original brief below describes the starting revision and preserves both annotated screenshots. For current setup instructions, use the [project README](../../README.md).

1. Teach **all 545 Matrix topics across all 46 domains** from first principles. Give every topic its own examples, explanatory animation, interactive practice, feedback and worked solution.
2. Keep the desktop navigation visible, fix independent scrolling in the Matrix, move mobile navigation to the bottom and put **Buy Me a Coffee** in the navigation on both layouts.
3. Redesign the logo, add purposeful motion throughout the site and fix usability problems across the learning journey. Review every route, including the ones outside the screenshots.

Use the [545-topic checklist](topics.md) to track work. A polished sample, a shared domain exercise or an automated count alone cannot establish completion.

## Start here

ArcH IT is an installable, offline-first React, TypeScript and Vite app. **Learn** contains a separate course of 118 lessons. **Matrix → Universal 46** is the 545-topic library being expanded. Keep both. The [starting revision](https://github.com/anubhav-n-mishra/ArcH_IT/commit/5e61aec73da004116abd90a5a5c5af4089c2b007) explains the screenshots. Inspect the current checkout for newer work before editing.

If starting without a checkout, clone the [handoff branch](https://github.com/anubhav-n-mishra/ArcH_IT/tree/codex/arch-it-handoff) with `git clone --branch codex/arch-it-handoff https://github.com/anubhav-n-mishra/ArcH_IT.git`. In the repository root, check `git status`, preserve existing work and follow [CONTRIBUTING.md](../../CONTRIBUTING.md). Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the printed URL and append `#/matrix/m01-1`. Scroll to the worked answer, switch topics, then repeat at phone width. Check `#/interviews` too, since it shares the practice view. Read the [project README](../../README.md) for setup, offline behavior and existing features.

## What counts as a complete topic

The current [catalog](../../src/catalog.ts) gives each topic a short `body`. The [practice view](../../src/Practice.tsx) then reuses the domain’s brief and one of [46 answers](../../src/worked.txt). Keep useful summaries for search and flashcards. Keep the domain problem as optional synthesis. Build the following experience **for each individual topic**, including every Conditional and Optional entry.

| Stage | What the learner must be able to do |
| --- | --- |
| Start from zero | Understand a familiar problem and a specific learning goal. Define new terms and expand acronyms on first use. Explain required background inline and link to deeper prerequisite lessons. A learner opening a deep link should know where to begin. |
| Understand the mechanism | Follow the steps, see why each step matters and trace what changes. Explain assumptions, alternatives, costs, failure modes and when the technique is inappropriate. Show units and intermediate calculations where relevant. |
| Work through examples | Follow a fully solved realistic example from inputs to result. Change one constraint or introduce a failure in a second example. Explain why the outcome or decision changes. |
| See it happen | Run a topic-specific animated diagram, timeline, simulation or decision sequence. Label each state and its cause. Offer play, pause, step, replay and an equivalent readable sequence with motion off. |
| Practise and get feedback | Make a prediction, adjust a parameter, order events, classify evidence or choose a design. Show a consequence tied to the input. Explain correct and incorrect choices, give a hint, allow retry and reset, then reveal the reasoning behind a worked solution. For open decisions, show criteria and defensible alternatives. |
| Apply it again | Attempt a new case, check understanding, recap the key decision and continue to the next topic. Retain saved reasoning, related lessons, glossary support, drawing links, review cards and the practice toggle. |

Reuse components and simulation engines. Author the scenario, state changes, questions, explanations and feedback for the specific concept. A renamed template, generic diagram, blank text box, link to a video, AI prompt or **Mark practiced** button cannot satisfy the exercise requirement. The lesson must work offline without a model, account or external reading.

### Two examples of the expected teaching depth

**`m01-1` · Software development lifecycle.** Start with a registrar replacing a paper enrollment book. Explain how a team discovers a rule, designs a change, builds it, checks it, pilots it and learns from real use. Animate a student's application moving through the new system alongside the work the team does at each stage. Let the learner order the stages, then introduce a rejection during the pilot. If the team misunderstood who qualifies, revisit discovery with the registrar. If the rule was agreed but the code rejects eligible students, fix the implementation and add a regression test. Show why the two paths differ. Ask what evidence would justify retiring the paper book.

**`m17-10` · Backpressure.** Define a producer, a waiting line and a worker. Start empty with 12 jobs arriving and 8 finishing each second, at constant rates. Animate the four extra jobs per second. Ask when a 20-job buffer fills. After five seconds it is full. Doubling the space buys five more seconds. Return to the full 20-job buffer. Let the learner slow admission to 8 jobs/s and see growth stop, then to 6 jobs/s and watch the 20 waiting jobs drain in ten seconds. Show where delayed work waits. For **`m18-9`**, also named Backpressure, teach a different decision about how a slow service signals upstream callers and how they respond during recovery.

These are design examples. Implement the complete learning experience for these IDs and every other ID. For non-numeric topics, animate a decision and its consequences. Use original explanations, check claims against authoritative sources and label assumptions. Keep security exercises defensive and local with synthetic data.

## Navigation and reading experience

### Desktop header and Matrix controls

![The current ArcH IT header is circled in red with a request to keep it sticky above the Matrix title and filters.](sticky-navigation.png)

- Keep the primary header **sticky at the top** throughout the site. Maintain a clear active destination, visible focus, search, theme, streak and profile. Keep headings, anchor targets and keyboard focus clear of the header, even when it wraps or a status notice appears.
- Put **Buy Me a Coffee** directly in the desktop navbar. Reuse `coffee` from [store.ts](../../src/store.ts), pointing to [the existing support page](https://buymeacoffee.com/anubhav_mishra). Use a recognizable badge when space allows and an accessible compact icon when needed. Open externally with `rel="noopener noreferrer"`. Keep existing footer support and Sponsors links.
- Reduce the excessive space above the Matrix. Group progress, search, domain, priority, Unpracticed, Clear filters and Random so the first lesson content is visible quickly. Keep the filters easy to reach during long lessons. Replace the “short field notes” copy in the UI and project guide when full coverage ships.

### Stationary topic list and independent lesson scrolling

![The left topic list is marked stationary. The right pane containing the exercise, saved answer and worked solution is marked for independent scrolling.](independent-scrolling.png)

| Action on a wide screen | Required result |
| --- | --- |
| Scroll the right lesson all the way to **Next topic** | The header and left catalog stay in place. The selected row and list scroll position stay unchanged. |
| Scroll the topic list or navigate it with a keyboard | Only the list moves. The right lesson stays at the same paragraph. Both regions have accessible names and visible focus. |
| Select another topic, use Random or choose Next | Change the hash, highlight the new row, bring it into view only if needed and start the new lesson at its heading. Preserve filters, drafts and list context. Back and Forward restore the correct topic. |
| Open a solution, use a glossary term or type a response | Keep the relevant control visible. Space the reading links, group related actions and prevent content from slipping behind fixed UI. |

Size the two panes against the available viewport below the header and controls. Ensure both can shrink and scroll internally. Avoid an extra document scrollbar that moves the whole workspace. Check the existing `window.scrollTo`, `scrollIntoView` and list recentering in [main.tsx](../../src/main.tsx) and [Practice.tsx](../../src/Practice.tsx). Test Interviews after changing these shared behaviors.

### Mobile navigation like SharpTrail

Use SharpTrail’s [navigation component](https://github.com/anubhav-n-mishra/sharpTrail/blob/230b666f09b98ae8c327c361a7e992ca56f0196c/src/main.jsx#L17-L37) and [responsive styles](https://github.com/anubhav-n-mishra/sharpTrail/blob/230b666f09b98ae8c327c361a7e992ca56f0196c/src/style.css#L45-L166) as the reference. Adapt the interaction to ArcH IT’s destinations and brand.

- Move the primary navigation ribbon to a **fixed bottom bar** with icons, short labels and a clear active state. Remove the duplicate top ribbon. Keep a compact header for branding and utilities.
- Keep **Coffee** visible directly in the bottom bar with the accessible name **Buy Me a Coffee**. One possible layout is **Learn · Matrix · Playground · More · Coffee**. A keyboard-accessible More menu can hold Interviews, Labs, Flashcards and Notebook. Indicate when a nested destination is active. Return focus on dismissal.
- Reserve space for the bar and device safe areas. Keep the last button, text inputs, feedback, dialogs and Playground controls reachable when the keyboard opens or the phone rotates. Aim for 44 × 44 CSS pixel touch targets.
- Use one readable column on small screens. Offer a topic picker that preserves filters and list position. Selecting a result should open the lesson immediately. A learner should never have to scroll past the whole catalog to resume reading.

## Identity, motion and site-wide polish

- **Replace the logo.** Create a distinctive, original ArcH IT mark and matching wordmark. Consider an architectural form built from connected components. Check legibility at favicon size, in both themes, in the header and on an installed app. Update [mark.svg](../../public/mark.svg), [icon generation](../../scripts/icons.mjs), the 192 and 512 px icons and references in [index.html](../../index.html) and the [manifest](../../public/manifest.webmanifest). Keep the avatar distinct from the brand.
- **Add motion beyond the lessons.** Use short transitions for active tabs, opening the picker, revealing answers, changing progress and receiving feedback. Show flow and state changes in Labs and Playground. Build on [City](../../src/City.tsx) and [Art](../../src/Art.tsx). Respect both the system reduced-motion preference and the in-app motion setting, including JavaScript animations. Avoid layout jumps, distracting loops and delays before input works.
- **Audit the entire app.** Walk through Home, Start, Learn, Matrix, Playground, Interviews, Labs, Flashcards, Notebook, Glossary, search, daily challenge and settings. Fix inconsistent hierarchy, spacing, alignment, wrapping, contrast, ambiguous actions and empty or error states. Check touch, keyboard and both themes. Review [style.css](../../src/style.css), [layout.css](../../src/layout.css) and [arc.css](../../src/arc.css) together for competing breakpoint rules.

## Build without losing learner data

1. **Freeze the inventory.** Read [src/matrix](../../src/matrix/) and [catalog.ts](../../src/catalog.ts). The ID is `m` + the zero-padded domain number + `-` + the one-based topic position. There are **529 distinct titles and 545 IDs**. Preserve the order and ID mapping. Compare against the [checklist](topics.md) for 368 Must, 97 Should, 77 Conditional and 3 Optional entries.
2. **Build and validate a complete lesson first.** A practical approach is a typed lesson record keyed by the existing ID, with shared renderers and deterministic interactions. Keep the search index light. Use the first examples to test quantitative and judgment-based lessons. Then finish every domain in batches. Record reviewed IDs and unresolved gaps as you go so work can resume precisely.
3. **Protect existing progress.** Keep `#/matrix/<id>`, the `stacktrail/v1` storage key, saved answers, practiced states, notes, drawings, card schedules and backup compatibility. Check [core.ts](../../src/core.ts), [store.ts](../../src/store.ts) and [StudyTools.tsx](../../src/StudyTools.tsx). Test old backups and round trips for any new fields.
4. **Keep the course offline.** The [release check](../../scripts/check-release.mjs) currently requires a total below 2,500,000 uncompressed bytes. Measure growth early. Prefer small data-driven diagrams and shared code. Splitting chunks alone will not reduce [total cached bytes](../../scripts/precache.mjs). If a budget change is necessary, document the measurements, rationale and offline test results and retain an enforced limit.

## Verify and push to GitHub

- [x] Extend [the existing tests](../../tests/arc.test.mjs). Compare the exact 545 IDs and domain mappings with the baseline. Flag missing, extra or duplicated records, unresolvable prerequisites, placeholders, repeated boilerplate and missing examples, animations, exercises, feedback or solutions. Exercise correct, incorrect, retry and reset paths. Confirm the routes render the intended content.
- [x] Review every lesson for accuracy, beginner comprehension, distinct examples and a working interaction. Trace prerequisites for gaps. Report separate counts for automated checks and content review. **Completion requires 545/545 reviewed across 46/46 domains.** If interrupted, list the remaining IDs and the next action.
- [x] Run `npm run verify` for tests, type checking, production build and offline release checks. Run `npm run preview`, wait for **Available offline** in settings, disconnect, reload and complete a previously unopened topic including its animation, exercise and saved answer.
- [x] Test small phones, tablets and desktops, for example at 320, 390, 768, 1024 and 1440 px. Check landscape, zoom, reduced motion, both themes and keyboard-only use. Exercise the scrolling table above, mobile Coffee placement, filtering to zero results, the last topic, refresh, Back, undo and backup restore. Capture desktop and mobile evidence.
- [x] Update the project README and preview to match shipped behavior. Check `git status` and `git diff --check`, stage only intended changes, review the staged diff, commit and **push the implementation branch to GitHub** with `git push -u origin HEAD`. Verify the remote branch points to the local commit. Share the branch or pull request URL, commit SHA, actual coverage, test results, screenshots and any remaining issues.
