import type { Plan, Path } from "./engine.ts";
export function path(
  a: number,
  b: number,
  metres = 10,
  width = 150,
  steps = 0,
  surface: Path["surface"] = "firm",
): Path {
  return { a, b, metres, width, steps, surface };
}
export const example: Plan = {
  title: "Meera & Aarav’s wedding",
  garden: true,
  places: [
    { name: "Entrance", x: 110, y: 458 },
    { name: "Mandap", x: 229, y: 155 },
    { name: "Photo stage", x: 664, y: 145 },
    { name: "Dining", x: 675, y: 444 },
    { name: "Restrooms", x: 377, y: 491 },
    { name: "Garden", x: 424, y: 307 },
    { name: "West path", x: 229, y: 307 },
    { name: "East path", x: 664, y: 307 },
  ],
  paths: [
    path(0, 6, 18),
    path(6, 1, 23),
    path(6, 5, 21),
    path(5, 7, 25),
    path(7, 2, 17, 155, 3),
    path(7, 3, 15),
    path(5, 4, 19, 90),
    path(3, 4, 31, 120, 0, "loose"),
  ],
  moments: [
    { name: "Ceremony", at: 1, alternatives: [1, 5] },
    { name: "Family photo", at: 2, alternatives: [2, 5, 1] },
    { name: "Dinner", at: 3, alternatives: [3, 5] },
    { name: "Restroom visit", at: 4, alternatives: [4] },
  ],
  guests: [
    { name: "Nani", aid: "Wheelchair user", width: 85, steps: 0, firm: true },
    {
      name: "Kabir",
      aid: "Walking stick user",
      width: 70,
      steps: 3,
      firm: false,
    },
    { name: "Maya", aid: "Power chair user", width: 100, steps: 0, firm: true },
  ],
};
export const blank: Plan = {
  title: "My event",
  garden: false,
  places: [
    { name: "Entrance", x: 133, y: 300 },
    { name: "Hall", x: 590, y: 300 },
  ],
  paths: [path(0, 1, 30, 0, 0, "unknown")],
  moments: [{ name: "Gathering", at: 1, alternatives: [1] }],
  guests: [{ ...example.guests[0], name: "Guest 1" }],
};
const number = (x: unknown, lo: number, hi: number) =>
  Number.isInteger(x) && Number(x) >= lo && Number(x) <= hi;
const name = (s: unknown) =>
  typeof s === "string" &&
  s.trim().length > 0 &&
  s.length <= 48 &&
  !/[\u0000-\u001f]/.test(s);
const list = (a: unknown, min: number, max: number) =>
  Array.isArray(a) && a.length >= min && a.length <= max;
// Both URL fragments and local JSON are untrusted. Whitelist the keys we retain.
export function parsePlan(raw: string): Plan {
  if (raw.length > 32000) throw Error("Plan too large");
  const p: Plan = JSON.parse(raw);
  if (
    !p ||
    !name(p.title) ||
    typeof p.garden !== "boolean" ||
    !list(p.places, 2, 18) ||
    !list(p.paths, 0, 54) ||
    !list(p.moments, 1, 12) ||
    !list(p.guests, 1, 8)
  )
    throw Error("Invalid plan");
  const valid = (id: number) => number(id, 0, p.places.length - 1);
  const places = p.places.map(({ name: n, x, y }) => {
    if (!name(n) || !number(x, 55, 785) || !number(y, 60, 527))
      throw Error("Invalid location");
    return { name: n, x, y };
  });
  if (p.garden && JSON.stringify(places) !== JSON.stringify(example.places))
    throw Error("Invalid garden layout");
  const seen = new Set();
  const paths = p.paths.map(({ a, b, metres, width, steps, surface }) => {
    const key = [a, b].sort().join("/");
    if (
      !valid(a) ||
      !valid(b) ||
      a === b ||
      seen.has(key) ||
      !number(metres, 1, 9999) ||
      !number(width, 0, 9999) ||
      !number(steps, 0, 999) ||
      !["firm", "loose", "unknown", "closed"].includes(surface)
    )
      throw Error("Check paths for duplicates or missing values");
    seen.add(key);
    return { a, b, metres, width, steps, surface };
  });
  const moments = p.moments.map(({ name: n, at, alternatives }) => {
    if (
      !name(n) ||
      !valid(at) ||
      at === 0 ||
      !list(alternatives, 1, 18) ||
      !alternatives.every((i) => valid(i) && i !== 0) ||
      !alternatives.includes(at) ||
      new Set(alternatives).size !== alternatives.length
    )
      throw Error("Check moment locations");
    return { name: n, at, alternatives };
  });
  const guests = p.guests.map(({ name: n, aid, width, steps, firm }) => {
    if (
      !name(n) ||
      !name(aid) ||
      !number(width, 1, 9999) ||
      !number(steps, 0, 999) ||
      typeof firm !== "boolean"
    )
      throw Error("Check guest preferences");
    return { name: n, aid, width, steps, firm };
  });
  return { title: p.title, garden: p.garden, places, paths, moments, guests };
}
export const encode = (p: Plan) =>
  btoa(
    Array.from(new TextEncoder().encode(JSON.stringify(p)), (n) =>
      String.fromCharCode(n),
    ).join(""),
  );
export function decode(s: string) {
  if (s.length > 60000) throw Error("Link too long");
  return parsePlan(
    new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))),
  );
}
