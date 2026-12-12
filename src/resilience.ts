import { matrix, type Plan, type Route } from "./engine.ts";
export function closePath(p: Plan, index: number) {
  const next = structuredClone(p);
  next.paths[index].surface = "closed";
  return next;
}
// Exhaustive single-edge failures. Unverified detours don't count as reachability.
export function outages(p: Plan, base: Route[][]) {
  return p.paths
    .flatMap((e, id) => {
      if (e.surface === "closed") return [];
      const after = matrix(closePath(p, id));
      const lost: { guest: number; moment: number }[] = [];
      let detours = 0,
        extra = 0;
      p.guests.forEach((_, guest) =>
        p.moments.forEach(({ at }, moment) => {
          const before = base[guest][at],
            now = after[guest][at];
          if (before.status !== "open") return;
          if (now.status !== "open") lost.push({ guest, moment });
          else if (before.edges.includes(id)) {
            detours++;
            extra += now.metres - before.metres;
          }
        }),
      );
      return [{ id, lost, detours, extra }];
    })
    .sort(
      (a, b) =>
        b.lost.length - a.lost.length || b.extra - a.extra || a.id - b.id,
    );
}
