# The moment we want to protect

A guest can enter a wedding and still miss the only group photograph. A host can change the plan before printing the invitations. The first test is whether a stranger can discover a blocked photo location, find a better one and explain the difference in under a minute.

## What informed the choice

- [Virali Modi's Mumbai experience](https://www.ndtv.com/feature/mumbai-woman-on-wheelchair-had-to-be-carried-up-stairs-at-registrar-office-devendra-fadnavis-reacts-4493934) illustrates how steps can interrupt a wedding day.
- [Nurani's first-person account](https://www.hitched.co.uk/wedding-planning/organising-and-planning/bride-in-wheelchair-wedding/) describes the gap between facility listings and actual needs.
- [AccessNow](https://accessnow.com/verified/events/) assesses events. [GoodMaps](https://connect.goodmaps.com/docs/route-preview/) previews paths. Our experiment asks which moment a host could move to include more guests, even when the building stays the same.

This is desk research. Nobody was interviewed or recruited as a tester. Fictional profile limits are input preferences, never standards or a proxy for everyone who uses a particular aid.

## Plan and acceptance checks

1. Run a graph search for each profile and destination from a common entrance. Separate confirmed, uncertain and blocked results. Display the reason in text and on the map.
2. Simulate moving a moment. Evaluate every profile before suggesting a move. Prefer changes that avoid losing confirmed access. Keep the old plan recoverable.
3. Let a host replace sample data, check path measurements and transfer a plan without a backend. Reject invalid imports. Print an understandable report.
4. Test graph invariants against a second independent algorithm. Exercise the judge flow at desktop and phone sizes and check keyboard access, bad data and offline operation.
5. Build and publish from a clean checkout. Keep an evidence index, review notes and a repeatable CI run.

## Scope

This is a planning aid for a small static venue. Walk the paths, confirm details with guests and check facilities on site. No medical advice, construction guidance or accessibility certification. A route to a restroom does not evaluate its interior. A separate visit to each destination does not model fatigue across the whole day.
