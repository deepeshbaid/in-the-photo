export type Guest = {
  name: string;
  aid: string;
  width: number;
  steps: number;
  firm: boolean;
};
export type Place = { name: string; x: number; y: number };
export type Path = {
  a: number;
  b: number;
  metres: number;
  width: number;
  steps: number;
  surface: "firm" | "loose" | "unknown" | "closed";
};
export type Moment = { name: string; at: number; alternatives: number[] };
export type Plan = {
  title: string;
  garden: boolean;
  places: Place[];
  paths: Path[];
  moments: Moment[];
  guests: Guest[];
};
export type Status = "open" | "unknown" | "blocked";
export type Route = {
  status: Status;
  points: number[];
  edges: number[];
  metres: number;
  blocks: number;
  unknown: number;
};
export function inspect(p: Path, g: Guest) {
  const reasons: string[] = [];
  if (p.surface === "closed") reasons.push("Path closed");
  if (p.steps > g.steps)
    reasons.push(
      p.steps + " step" + (p.steps === 1 ? "" : "s") + " on this path",
    );
  if (p.width && p.width < g.width)
    reasons.push(p.width + " cm wide, needs " + g.width + " cm");
  if (g.firm && p.surface === "loose") reasons.push("Loose surface");
  if (reasons.length) return { status: "blocked" as const, reasons };
  if (!p.width) reasons.push("Width unmeasured");
  if (p.surface === "unknown") reasons.push("Surface unchecked");
  return {
    status: reasons.length ? ("unknown" as const) : ("open" as const),
    reasons,
  };
}
function compare(a: Route, b: Route) {
  return a.blocks - b.blocks || a.unknown - b.unknown || a.metres - b.metres;
}
// Lexicographic Dijkstra. A short, uncertain path can never displace a known one.
// Blocked paths are retained only as explanations of where access breaks down.
export function routes(plan: Plan, guest: Guest, start = 0) {
  const best: (Route | undefined)[] = Array(plan.places.length).fill(undefined);
  best[start] = {
    points: [start],
    edges: [],
    status: "open",
    metres: 0,
    blocks: 0,
    unknown: 0,
  };
  const done = new Set<number>();
  const checks = plan.paths.map((p) => inspect(p, guest).status);
  while (true) {
    let u = -1;
    best.forEach((r, i) => {
      if (r && !done.has(i) && (u === -1 || compare(r, best[u]!) < 0)) u = i;
    });
    if (u < 0) break;
    done.add(u);
    const base = best[u]!;
    plan.paths.forEach((p, i) => {
      const v = p.a === u ? p.b : p.b === u ? p.a : -1;
      if (v < 0 || done.has(v)) return;
      const blocks = base.blocks + Number(checks[i] === "blocked");
      const unknown = base.unknown + Number(checks[i] === "unknown");
      const alt: Route = {
        points: [...base.points, v],
        edges: [...base.edges, i],
        blocks,
        unknown,
        metres: base.metres + p.metres,
        status: blocks ? "blocked" : unknown ? "unknown" : "open",
      };
      if (!best[v] || compare(alt, best[v]) < 0) best[v] = alt;
    });
  }
  return best.map(
    (r) =>
      r ??
      ({
        points: [],
        edges: [],
        status: "blocked",
        blocks: 1,
        metres: 0,
        unknown: 0,
      } as Route),
  );
}
export const matrix = (p: Plan) => p.guests.map((g) => routes(p, g));
export const count = (p: Plan, row: Route[]) =>
  p.moments.filter((m) => row[m.at].status === "open").length;
export function issues(p: Plan, g: Guest, r: Route) {
  if (!r.points.length) return ["No connecting path"];
  return r.edges.flatMap((i) => inspect(p.paths[i], g).reasons);
}
export function proposals(
  p: Plan,
  table: Route[][],
  moment: number,
  who: number,
) {
  const m = p.moments[moment];
  // Only suggest moves with a strict benefit and no worse status for anyone.
  const rank = { blocked: 0, unknown: 1, open: 2 };
  return m.alternatives
    .filter(
      (id) =>
        id !== m.at &&
        table[who][id].status === "open" &&
        table[who][m.at].status !== "open" &&
        table.every((row) => rank[row[id].status] >= rank[row[m.at].status]),
    )
    .map((id) => ({
      id,
      gain: table.filter(
        (row) => row[id].status === "open" && row[m.at].status !== "open",
      ).length,
      distance: Math.max(...table.map((row) => row[id].metres)),
    }))
    .sort((a, b) => b.gain - a.gain || a.distance - b.distance || a.id - b.id);
}
export function relocate(plan: Plan, index: number, id: number) {
  const p = structuredClone(plan),
    m = p.moments[index];
  if (!m.alternatives.includes(id)) throw Error("Choose an eligible location");
  m.at = id;
  return p;
}
