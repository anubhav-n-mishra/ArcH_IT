# Contributing to ArcH IT

Start with [open issues](https://github.com/anubhav-n-mishra/ArcH_IT/issues) or [discuss a design](https://github.com/anubhav-n-mishra/ArcH_IT/discussions). A small pull request fixing one confusing explanation is welcome. Use the [private reporting process](SECURITY.md) for security concerns.

## Local workflow

1. Fork the repository, clone your fork and create a branch.
2. Use Node 24, then run `npm ci` and `npm run dev`.
3. Add a focused check for a behavior change. Run `npm run verify` for tests, type checking, production build and the offline asset check.
4. Run `npm run preview`. Visit the affected route, wait for the offline status in the profile, disconnect and reload. Check a narrow viewport, keyboard interaction and both themes when changing UI.
5. Open a pull request describing the learning outcome, trade-offs and verification. Include before and after screenshots when useful. Maintainers review and merge changes.

## Writing and engineering conventions

- Start with a question someone could encounter. Explain unfamiliar words, trace a concrete example and include a way to check understanding. Prefer a small interactive demonstration over extra paragraphs.
- Keep lesson and matrix positions stable. IDs are used in bookmarks, scheduled cards, answers and drawings. Changing IDs requires a backup migration and regression test.
- Domain numbers correspond to lines in `src/worked.txt`. Review the explanation, exercise, answer, glossary and related lesson together.
- Matrix lessons live in [src/cases](src/cases/README.md). Keep their IDs synchronized with [the topic index](docs/handoff/topics.md). Check both choices and try the second problem before opening its solution. Run `npm run test:browser` after building to exercise all lesson routes offline.
- For interview practice, include a stable unique ID, role of the prompt, company and public source when reported, a date only if documented, and your own worked answer. Label invented exercises as ArcH IT and leave the source URL empty. Do not submit confidential interviews or subscription text.
- Keep external media optional. The core experience must work locally, including after installation. Keep simulations deterministic, bounded and purely local. Never send test traffic to an external service.
- Use existing theme tokens. Check hover, focus and touch states. Respect motion preferences. Format TypeScript and CSS using Prettier with single quotes and no semicolons.
- Submit only material you can contribute under the [project license](LICENSE). Include attribution and compatible license terms for any new external material. See [third-party notices](NOTICE.md).
- Follow the [code of conduct](CODE_OF_CONDUCT.md).
