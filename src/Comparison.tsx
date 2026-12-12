import { matrix, type Plan, type Route } from "./engine";
export function Comparison({
  p,
  previous,
  table,
}: {
  p: Plan;
  previous?: Plan;
  table: Route[][];
}) {
  if (!previous) return null;
  // Compare only where guest identities, requirements and the itinerary match.
  if (
    JSON.stringify(previous.guests) !== JSON.stringify(p.guests) ||
    previous.title !== p.title ||
    previous.moments.length !== p.moments.length ||
    previous.moments.some((m, i) => m.name !== p.moments[i].name)
  )
    return null;
  const prior = matrix(previous);
  const gained: string[] = [],
    lost: string[] = [],
    remaining: string[] = [];
  let before = 0,
    now = 0;
  for (const [i, guest] of p.guests.entries())
    for (const [j, m] of p.moments.entries()) {
      const a = prior[i][previous.moments[j].at].status === "open",
        b = table[i][m.at].status === "open";
      before += Number(a);
      now += Number(b);
      const item = guest.name + " · " + m.name;
      if (b && !a) gained.push(item);
      if (a && !b) lost.push(item);
      if (!a && !b) remaining.push(item);
    }
  if (!gained.length && !lost.length) return null;
  return (
    <div className="comparison">
      <h3>
        Last change · {before} → {now} reachable routes
      </h3>
      {gained.length > 0 && (
        <p>
          <b>Now reachable</b> &nbsp;{gained.join(" / ")}
        </p>
      )}
      {lost.length > 0 && (
        <p>
          <b>Access lost</b> &nbsp;{lost.join(" / ")}
        </p>
      )}
      {remaining.length > 0 && (
        <p>
          <b>Still unresolved</b> &nbsp;{remaining.join(" / ")}
        </p>
      )}
    </div>
  );
}
