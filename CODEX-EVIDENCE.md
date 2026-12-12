# In the Photo · Codex evidence pack

**Build with Codex · Individual entry · December 2026**

[Run the live project](https://deepeshbaid.github.io/in-the-photo/) · [Source and setup](./README.md) · [Commit history](https://github.com/deepeshbaid/in-the-photo/commits/main/) · [Successful build and release](https://github.com/deepeshbaid/in-the-photo/actions/runs/49016142183)

## Reproduce the result

The question is whether Nani can join the family photo. Start on the sample wedding. The stage has three steps and her profile requires a step-free path. Choose **Move photo to Garden**, then open **Access report**.

| Synthetic result | At the stage | In the garden |
| --- | ---: | ---: |
| Nani's reachable stops | 3 / 4 | 4 / 4 |
| Kabir's reachable stops | 4 / 4 | 4 / 4 |
| Maya's reachable stops | 2 / 4 | 3 / 4 |
| Confirmed guest–stop pairs | 9 / 12 | 11 / 12 |

The count is computed from the graph. Maya's restroom route remains unresolved. Try a closure in the report to test whether the event depends on one path.

| Before | After |
| --- | --- |
| ![Three steps block the family photo](./docs/screens/before.png) | ![All four stops meet Nani's preferences after moving the photo](./docs/screens/after.png) |

[Full comparison](./docs/screens/report.png) · [Phone view](./docs/screens/mobile.png) · [Printable report](./docs/screens/report.pdf) · [Capture script](./scripts/capture.mjs)

## Eight lifecycle stages

| Stage | How Codex was used | Inspect the output |
| --- | --- | --- |
| Understand | Researched real accounts of inaccessible weddings and checked for similar products. Narrowed the problem to the host's choice of location. | [Research, sources and acceptance checks](./docs/brief.md) · [bf0d88d](https://github.com/deepeshbaid/in-the-photo/commit/bf0d88d) |
| Plan | Turned the free-resource and solo-testing constraints into a local-first design with independent route checks, synthetic fixtures and explicit uncertainty. | [Repository instructions](./AGENTS.md) · [Plan](./docs/brief.md) |
| Build | Implemented the graph solver, alternative ranking, original SVG venue, editable plans, PDF print view and offline production cache. | [Engine commit](https://github.com/deepeshbaid/in-the-photo/commit/66417c1) · [Planner commit](https://github.com/deepeshbaid/in-the-photo/commit/a665398) · [Closure simulation](https://github.com/deepeshbaid/in-the-photo/commit/6722d13) |
| Test | Compared the solver with an independent reference across 500 generated graphs. Drove Chrome at multiple widths, disabled network access, reloaded, exported and reimported plans, generated PDFs and scanned with axe. | [Engine tests](./tests/engine.test.ts) · [Outages](./tests/outages.test.ts) · [Browser suite](./tests/planner.spec.ts) |
| Review | Inspected screenshots and failures. Fixed the guest selector name and a brittle browser locator. Added a regression check for the unresolved stop and enabled stricter TypeScript checks. | [Review log](./docs/review.md) · [d106558](https://github.com/deepeshbaid/in-the-photo/commit/d106558) · [376fb2f](https://github.com/deepeshbaid/in-the-photo/commit/376fb2f) |
| Document | Wrote a one-minute walkthrough, setup instructions, assumptions, algorithm limits and reproducible screenshot capture. | [README](./README.md) · [Capture commit](https://github.com/deepeshbaid/in-the-photo/commit/f759279) |
| Ship | Published a public repository and a static GitHub Pages build. A clean browser loaded the public URL with HTTP 200 and reproduced the change from 3 to 4 stops for Nani. | [Live app](https://deepeshbaid.github.io/in-the-photo/) · [First deployment](https://github.com/deepeshbaid/in-the-photo/actions/runs/49015786105) |
| Automate | Configured CI for pushes and pull requests. Only a passing main build can reach the deployment job. The deploy job receives Pages permissions independently. | [Workflow](./.github/workflows/check-and-publish.yml) · [Verified run with revised report](https://github.com/deepeshbaid/in-the-photo/actions/runs/49016142183) |

## Model and effort record

One Codex coding session, GPT-6 family. The precise model variant and reasoning-effort selector were unavailable in the recorded session metadata. No model switches, effort settings or token counts are claimed. The following describes task allocation and verification, not model settings.

| Work | Decision | Evidence |
| --- | --- | --- |
| Problem selection | Use research for real accounts and comparable tools. Preserve only public references. | [Brief](./docs/brief.md) |
| Route design | Spend verification effort on uncertainty, ranking, regression risks and independent solver comparison. Avoid model-generated access verdicts. | [Engine](./src/engine.ts) and [reference checks](./tests/engine.test.ts) |
| UI iteration | Use rendered browser output and accessibility reports to catch issues invisible in a type check. | [Review](./docs/review.md) |
| Repeated checks | Hand off repeatable work to deterministic commands, Playwright and Actions. The shipped app makes no AI or paid API calls. | [Scripts](./package.json) and [CI history](https://github.com/deepeshbaid/in-the-photo/actions) |

## How the brief changed the build

These are summaries of the requests and decisions, not a chat transcript.

- **Find a social problem with a human consequence.** The family photo provided a specific outcome that an evaluator could reproduce.
- **Keep resources free and allow evaluation without recruiting people.** The project uses hand-authored vector graphics, bundled fonts, synthetic people, a bounded graph and static hosting. All computation happens in the browser.
- **Make the engineering inspectable.** A judge can close a path, change a threshold, move a destination or build a venue from scratch. Status changes are reversible.
- **Ship quickly.** The live version covers the full workflow. Version control records implementation order. No dates were backfilled.

## First-visit review

The project owner opened the original version and could not tell what to do. The old phone layout placed the move button below the first screen and hid a blank plan inside the editor. In [7bd982e](https://github.com/deepeshbaid/in-the-photo/commit/7bd982e) Codex added a visible purpose statement, a three-step wedding example, guest requirements alongside the map and a separate five-step setup for another event.

[Phone opening screen](./docs/screens/mobile.png) · [Maya's remaining barrier](./docs/screens/maya.png) · [New event setup](./docs/screens/setup.png) · [Browser checks](./tests/guide.spec.ts)

The first new test failed against the old build. Further testing showed that Undo restored the plan without the original guest and stop. History now restores the selection as well. The tests check the first action at 360 and 1366 pixels, the sequence through the report and back, custom setup, keyboard dismissal and the phone layout. These are automated checks of behaviour. They do not establish comprehension by independent users.

## Verification boundary

The initial release passed eight Node tests and eight Playwright cases locally and on GitHub Actions. The onboarding revision added five browser cases. All 21 checks passed locally. See the [latest workflow runs](https://github.com/deepeshbaid/in-the-photo/actions/workflows/check-and-publish.yml) for Linux results. The generated graphs exercise 32,000 ordered-pair costs. The accessibility automation covers the initial, revised and report views. None of these counts measures real-world impact.

No interviews, physical venue assessment, external reviews or real guest data were used. This release demonstrates a planning method. Field evaluation is necessary before relying on it for an actual event.
