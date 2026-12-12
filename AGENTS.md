# Working on In the Photo

Run npm ci with Node 24 or 26. Use npm test, npm run build and npm run e2e before shipping. Install Chromium with npx playwright install chromium if you do not have Chrome.

- Keep the routing engine pure and independent of React. A confirmed route may contain only known segments that meet the selected profile. Treat a missing measurement as unknown.
- Never imply that a route assessment certifies accessibility. Label examples as fictional. Do not collect personal information, store real guest details, or call external services.
- Use a single source of truth for map, report and export. Any proposed change must be reversible. Keep keyboard alternatives to map interactions.
- Update tests alongside behavior. Reproduce defects with a failing case. Document real evidence in docs, including limitations. Never fabricate interviews, model settings or test outcomes.
- Keep deployable files under dist. Commit source and lockfile only. Avoid credentials, analytics, remote fonts and paid APIs.
