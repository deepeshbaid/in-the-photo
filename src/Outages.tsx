import { useState } from "react";
import { Route as Branch, ArrowRight } from "lucide-react";
import { outages, closePath } from "./resilience";
import type { Plan, Route } from "./engine";
export function Outages({
  p,
  table,
  simulate,
}: {
  p: Plan;
  table: Route[][];
  simulate: (p: Plan, guest: number, moment: number) => void;
}) {
  const risks = outages(p, table);
  const [active, pick] = useState(0);
  const scenario = risks[active] ?? risks[0];
  if (!scenario) return null;
  const { lost, detours, extra, id } = scenario;
  return (
    <section className="outages">
      <h3>
        <Branch size={20} />
        What if a path closes?
      </h3>
      <p>
        We closed each of {risks.length} paths separately and recalculated every
        guest route. The largest loss of access appears first.
      </p>
      <div className="riskcontrols">
        <label>
          Simulate a closure
          <select value={active} onChange={(e) => pick(+e.target.value)}>
            {risks.map(({ id }, i) => (
              <option key={id} value={i}>
                {p.places[p.paths[id].a].name} ↔ {p.places[p.paths[id].b].name}
              </option>
            ))}
          </select>
        </label>
        <div aria-live="polite">
          <b>{lost.length} routes lose access</b>
          <small>
            {detours} detours · {extra} m extra across all detours
          </small>
        </div>
        <button
          className="primary"
          onClick={() =>
            simulate(
              closePath(p, id),
              lost[0]?.guest ?? 0,
              lost[0]?.moment ?? 0,
            )
          }
        >
          Try closure on map
          <ArrowRight />
        </button>
      </div>
      {lost.length > 0 && (
        <details>
          <summary>See affected guests</summary>
          {p.guests.map((g, i) => {
            const list = lost
              .filter((l) => l.guest === i)
              .map((l) => p.moments[l.moment].name);
            return list.length ? (
              <p key={i}>
                <b>{g.name}</b> · {list.join(", ")}
              </p>
            ) : null;
          })}
        </details>
      )}
    </section>
  );
}
