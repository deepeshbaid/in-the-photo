# In the Photo

**Can Nani join the family photo?** She can get into the wedding venue, but three steps separate her from the stage. The host can change where the picture happens.

[Open the planner](https://deepeshbaid.github.io/in-the-photo/) · [Codex evidence pack](./CODEX-EVIDENCE.md) · [Test and deployment runs](https://github.com/deepeshbaid/in-the-photo/actions) · [Sample PDF](./docs/screens/report.pdf)

![A green route turns red before the three steps to the wedding photo stage. Nani can reach three of four destinations.](./docs/screens/before.png)

## Try it in one minute

1. Read **Can Nani join the family photo?** on the opening screen. Nani needs a step-free path and the stage has three steps.
2. Select **Move photo to Garden**. She can reach four of four stops. Choose **Check Maya’s route** and then **See all guest routes**. Two people gained a photo route. The plan went from 9 to 11 confirmed guest–stop pairs out of 12.
3. Find Maya's unresolved restroom route. Her example requires 100 cm. One approach has 90 cm of clearance and the other has a loose surface. Moving the picture didn't change either.
4. Under **What if a path closes?**, try the entrance closure and undo it. Each result in the report opens the corresponding guest and stop.

For more detail, open **How it works** (Guide on mobile). Use **Replay example** to start again.

[See the revised map](./docs/screens/after.png) · [Phone layout](./docs/screens/mobile.png) · [Report](./docs/screens/report.png)

## Plan another event

Select **Plan my event** on the opening screen. The five steps cover Event, Places, Paths, Moments and Guests. Finish with **Show my routes**. Reopen **Edit venue** whenever measurements change. See the [setup example](./docs/screens/setup.png). Position places on the grid or use coordinates. Add two-way connections in Paths and set distances, clear widths, steps and surfaces from your own observations. Choose eligible locations for each moment. Enter each guest’s preferences under an alias. Save and use the guest selector to review the results.

A missing width is 0. Use **Unchecked** whenever a segment still needs verification. Only paths between the same two places connect. Crossing lines alone don't create a junction. Use a separate place at a junction.

**Share plan** offers JSON download and import, a snapshot link and a print view. A link contains readable plan data in the URL fragment. It is not encrypted. Use fictional details or aliases. Short links are more portable. Use JSON for large plans. Editing or resetting doesn't change previously exported copies.

The app works without a login, paid APIs, remote fonts, a database or analytics. Production builds cache the application after a successful initial load in a supported browser. Save a JSON copy before leaving. The working plan and its undo history are in memory.

## Run locally

Use Node 24 or 26 and npm. Start in a fresh directory.

```sh
git clone https://github.com/deepeshbaid/in-the-photo.git
cd in-the-photo
npm ci
npm run dev
```

Open the URL printed by Vite. For the production build, including the offline cache, run the following.

```sh
npm test
npm run build
npm run e2e
npm run preview
```

Local browser tests and the screenshot script use installed Google Chrome. On a machine without Chrome, run `npx playwright install chromium` and set the environment variable `CI=true` for browser commands. GitHub's workflow installs Chromium on Linux. Run `node scripts/capture.mjs` after building to regenerate the example screens.

## Engineering

- [Routing and suggestions](./src/engine.ts) use lexicographic shortest paths. Known usable routes always beat uncertain shortcuts. A blocked trace explains a barrier.
- [Closure analysis](./src/resilience.ts) takes out every path in turn, counting lost guest–stop pairs and the extra distance on confirmed detours.
- [Validation](./src/plan.ts) checks graph references, duplicate edges, ranges, sizes and eligible alternatives on both link and file import.
- [Verification](./tests) includes an independent all-pairs reference calculation, browser journeys, accessibility scans and offline reload.
- [GitHub Actions](./.github/workflows/check-and-publish.yml) tests pull requests and publishes the tested build on main to GitHub Pages. Vercel can serve the same Vite build from `dist` with no environment variables.

## Limits

This is a planning aid. All sample people, measurements and outcomes are fictional. A green route only meets the entered constraints. Confirm conditions with the people attending and walk the venue. Width, surface and step count cannot describe slopes, crowds, transport, staffing, facilities inside a room, evacuation or total fatigue. Each journey starts at the entrance. The tool does not certify accessibility or recommend construction work.

See the [research brief](./docs/brief.md), [review and limitations](./docs/review.md) and [third-party notices](./public/third-party.txt).
