# Engineering review

Self-review with Codex, static inspection, generated fixtures and browser automation. No external reviewer, participant study or specialist audit took place.

## Changes following review

| Observation | Action | Check |
| --- | --- | --- |
| The guest selector had an accessible name that differed from its displayed content. Adding the description to the label still failed an axe scan. | Removed the redundant ARIA label and let the button text supply its name. Kept the switch hint in the title. | The browser test selects Nani using visible text. Axe scans the initial state, revised map and report. |
| A test looking for an exact text label on a nested select timed out. | Switched to the visible combobox role and its accessible name. | Start with an unverified venue, enter a width and a firm surface and verify that the route becomes reachable. |
| A count alone concealed the remaining problem for Maya. | Added a previous-plan comparison only when event name, guest definitions and ordered moment names are the same. | Desktop and phone tests check the 9 to 11 change and Maya's unresolved stop. |
| A move that helps one person could block somebody else. | Disallow any proposal that lowers another profile's status, including unchecked to blocked. | A synthetic competing-width case rejects the move. |
| A route with no measured width could look deceptively short. | Compare blocked segment count, then unknown count, then distance. | A 470 m verified route beats a one-metre unknown shortcut. |
| Closing a path might only force a detour. | Distinguish additional metres on confirmed paths from lost access. | A synthetic bypass adds 81 m across three guests. Marking its width unmeasured removes that fallback. |

## What the tests establish

- The reference test generates 500 seeded eight-place graphs and compares every ordered pair, including the diagonal. That is 32,000 cost checks. The bounded test costs let an independent Floyd–Warshall implementation encode unknown and blocked penalties as 1,000 and 100,000. The production engine compares tuples directly. Agreement checks the optimization, not every possible input or the suitability of personal thresholds.
- A guest–stop pair counts once. Two moments at one place count twice. A single-edge outage compares each pair against the same baseline. It does not simulate cascading or simultaneous failures.
- Each automatic move requires an open route for the selected guest. Alternatives rank by new confirmed pairs and then maximum trace length, with location index breaking ties. A blocked trace may participate in the distance tie-break. The status check prevents that trace from being counted as access.
- The editor caps the graph at 18 places, 54 undirected paths, 12 moments and eight profiles. A simple array scan is sufficient at this size. With V places, E paths and G profiles, one matrix costs O(G × V × (V + E)) search work plus copying short route traces. Closure testing runs that matrix once per path.
- Example screenshots are outputs of a browser run. The phone view is a resized Chromium viewport. No physical phone or screen-reader user was involved.

## Open issues before real-world promotion

1. Ask disabled participants to evaluate the planner, language and actual route choices with informed consent. Automated checks cannot establish that people can use the app independently.
2. Check route inputs on site. A labelled destination says nothing about interior layout. The diagram is schematic. Close or overlapping custom labels can be difficult to read. The editor and text report are alternate views.
3. The printable report describes one snapshot. It cannot recall old links or prints. Browser history and anyone with a shared URL can read its data. Avoid sensitive details.
4. Offline availability depends on browser storage, HTTPS or localhost, and completion of the initial service worker installation. Close existing tabs and reopen online to pick up a new release. Changes in memory are lost on reload unless exported.
