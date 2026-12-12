import { exampleState } from "./Guide";
import { useState } from "react";
import {
  type Plan,
  type Route,
  count,
  issues,
  proposals,
  relocate,
} from "./engine";
import {
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  Flower2,
  MapPin,
  Utensils,
  Accessibility,
  SlidersHorizontal,
  TriangleAlert,
  CircleHelp,
  MoveRight,
  MapPinCheck,
  RotateCcw,
  UserRound,
} from "lucide-react";
export const labels = {
  open: "Reachable",
  unknown: "Unchecked",
  blocked: "Blocked",
};
function Portrait({ id }: { id: number }) {
  if (id > 2)
    return (
      <div className="avatar">
        <UserRound aria-hidden="true" />
      </div>
    );
  return (
    <svg className="avatar" viewBox="0 0 64 64" aria-hidden="true">
      <circle
        r="32"
        cx="32"
        cy="32"
        fill={["#ffe0bf", "#d2ebdf", "#eadcf2"][id]}
      />
      {id === 0 && <circle cx="33" cy="14" r="12" fill="#6d635b" />}
      <path
        d="M8 64Q9 46 32 45T56 64"
        fill={["#a83b47", "#3b775b", "#734989"][id]}
      />
      <path d="M17 51L44 64H31L12 57" fill="#ed9866" />
      <path d="M26 40v10q6 9 12 0V40" fill="#bf704b" />
      <path
        d="M13 30Q11 10 31 9Q55 9 51 31L48 39H16Z"
        fill={id ? "#42322d" : "#77706a"}
      />
      <ellipse cx="32" cy="31" rx="16.5" ry="17" fill="#d98b5e" />
      <path
        d="M14 27Q17 10 32 11Q50 10 50 27Q39 26 32 17Q26 24 14 27"
        fill={id ? "#42322d" : "#aaa29a"}
      />
      {[16, 48].map((x) => (
        <g key={x}>
          <circle cx={x} cy="34" r="3" fill="#dd9064" />
          {id !== 1 && <circle cx={x} cy="40" r="2" fill="#ffd679" />}
        </g>
      ))}
      {id === 0 && (
        <g stroke="#5c4034" fill="none" strokeWidth="1.5">
          <circle cx="25" cy="32" r="6" />
          <circle cx="39" cy="32" r="6" />
          <path d="M31 32H33" />
        </g>
      )}
      {id === 0 && <circle cx="32" cy="24" r="2.2" fill="#9e2032" />}
      <circle cx="25" cy="32" r="1.3" />
      <circle cx="39" cy="32" r="1.3" />
      <path
        d="M28 41Q32 45 36 41"
        fill="none"
        stroke="#743126"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
type Props = {
  p: Plan;
  who: number;
  stop: number;
  table: Route[][];
  choose: (i: number) => void;
  select: (i: number) => void;
  edit: () => void;
  change: (p: Plan) => void;
  visit: (who: number, stop: number) => void;
  report: () => void;
  replay: () => void;
  inspect: () => void;
};
export function Panel({
  p,
  who,
  stop,
  table,
  choose,
  select,
  edit,
  change,
  visit,
  report,
  replay,
  inspect,
}: Props) {
  const [menu, show] = useState(false);
  const g = p.guests[who],
    row = table[who],
    m = p.moments[stop],
    r = row[m.at],
    n = count(p, row);
  const fix = proposals(p, table, stop, who)[0];
  const scenario = exampleState(p);
  const step =
    scenario === "original" && who === 0 && stop === 1 && fix?.id === 5
      ? 1
      : scenario === "revised" && who === 0 && stop === 1
        ? 2
        : scenario === "revised" && who === 2 && stop === 3
          ? 3
          : 0;
  const move = () => change(relocate(p, stop, fix.id));
  return (
    <>
      <section
        aria-label="Selected route"
        className={"detail " + r.status}
        aria-live="polite"
      >
        {step > 0 ? (
          <div className="example">
            <div className="between flex">
              <span className="eyebrow">Try the example · {step} of 3</span>
              {step > 1 && (
                <button className="textlink" onClick={replay}>
                  <RotateCcw />
                  Replay example
                </button>
              )}
            </div>
            <div className="storyline">
              <Portrait id={who} />
              <h2>
                {step === 1
                  ? "Can Nani join the family photo?"
                  : step === 2
                    ? "Nani can join the photo!"
                    : "Why is Maya still blocked?"}
              </h2>
            </div>
            {step === 1 ? (
              <p>
                Meera’s grandmother uses a wheelchair. There are{" "}
                <strong>{p.paths[4].steps} steps</strong> up to the photo stage.
                Try the garden instead. It has a step-free route.
              </p>
            ) : step === 2 ? (
              <p>
                The garden works for all {p.guests.length} guests. Nani and Maya
                can both join the photo. Maya still can’t reach the restrooms.
              </p>
            ) : (
              <p>
                One path is <strong>{p.paths[6].width} cm wide</strong>. Maya
                needs {g.width} cm for her power chair. The other path has loose
                ground. Check the report to see what changed and what still
                needs work.
              </p>
            )}
            <button
              className="primary wide"
              onClick={
                step === 1 ? move : step === 2 ? () => visit(2, 3) : report
              }
            >
              {step === 1
                ? "Move photo to Garden"
                : step === 2
                  ? "Check Maya’s route"
                  : "See all guest routes"}{" "}
              <ArrowRight />
            </button>
          </div>
        ) : (
          <>
            <div className="flex between">
              <span className="eyebrow">
                {g.name} · {m.name}
              </span>
              {scenario && (
                <button className="textlink" onClick={() => visit(0, 1)}>
                  Resume example
                </button>
              )}
            </div>
            <h3>
              {r.status === "open" ? (
                <MapPinCheck />
              ) : r.status === "unknown" ? (
                <CircleHelp />
              ) : (
                <TriangleAlert />
              )}
              {r.status === "open"
                ? p.places[m.at].name + " · " + r.metres + " m"
                : issues(p, g, r).join(" · ")}
            </h3>
            <p>
              {r.status === "open"
                ? r.points.map((i) => p.places[i].name).join(" → ")
                : r.status === "unknown"
                  ? "Check the missing measurements before relying on this route to " +
                    p.places[m.at].name +
                    "."
                  : !r.points.length
                    ? "Connect the entrance to " +
                      p.places[m.at].name +
                      " under Edit venue → Paths."
                    : p.places[m.at].name +
                      " has no route that meets " +
                      g.name +
                      "’s preferences."}{" "}
              {fix
                ? "Moving this stop helps " +
                  fix.gain +
                  (fix.gain === 1 ? " guest." : " guests.")
                : ""}
            </p>
            {fix && (
              <button className="primary wide" onClick={move}>
                Move {m.name === "Family photo" ? "photo" : m.name} to{" "}
                {p.places[fix.id].name}
                <ArrowRight />
              </button>
            )}
          </>
        )}
        <button
          className={fix || step ? "textlink inspect" : "secondary wide"}
          onClick={inspect}
        >
          {r.status === "open" ? "View route details" : "Review paths"}
          <MoveRight />
        </button>
      </section>
      <aside className="panel">
        <div className="paneltop">
          <div className="flex between">
            <h2>Explore guest routes</h2>
            <button
              className="textlink"
              aria-label="Edit guest preferences"
              title="Edit guest preferences"
              onClick={edit}
            >
              <SlidersHorizontal size={18} />
              Edit
            </button>
          </div>
          <p className="switchhint">
            Choose a guest, then select a stop to see their route from the
            entrance.
          </p>
          <div
            className="guestbox"
            onKeyDown={(e) => {
              if (e.key === "Escape") show(false);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) show(false);
            }}
          >
            <button
              className="guest"
              onClick={() => show(!menu)}
              aria-expanded={menu}
              title="Switch guest"
            >
              <Portrait id={who} />
              <span>
                <b>{g.name}</b>
                <small>{g.aid}</small>
              </span>
              <small className="switchlabel">
                {p.guests.length > 1 ? "Switch" : "Guest"}
              </small>
              <ChevronDown size={18} />
            </button>
            {menu && (
              <div className="choices">
                {p.guests.map((v, i) => (
                  <button
                    key={i}
                    className="guest"
                    onClick={() => {
                      choose(i);
                      show(false);
                    }}
                  >
                    <Portrait id={scenario ? i : 3} />
                    <span>
                      <b>{v.name}</b>
                      <small>{v.aid}</small>
                    </span>
                    {who === i && <Check size={18} />}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="summary" aria-live="polite">
            <b>
              {n} of {p.moments.length}
            </b>{" "}
            {p.moments.length === 1 ? "stop" : "stops"} reachable
          </div>
          <div className="meter" aria-hidden>
            {p.moments.map((s, i) => (
              <i key={i} className={row[s.at].status} />
            ))}
          </div>
        </div>
        <div className="stops">
          {p.moments.map((s, i) => {
            const path = row[s.at],
              active = i === stop;
            const Icon = p.garden
              ? [Flower2, Camera, Utensils, Accessibility][i] || MapPin
              : MapPin;
            return (
              <button
                className={"stop " + path.status}
                aria-pressed={active}
                onClick={() => select(i)}
                key={i}
              >
                <Icon size={19} />
                <span>{s.name}</span>
                <span className="badge">
                  {path.status === "open" ? (
                    <Check />
                  ) : path.status === "blocked" ? (
                    <TriangleAlert />
                  ) : (
                    <CircleHelp />
                  )}
                  {labels[path.status]}
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
