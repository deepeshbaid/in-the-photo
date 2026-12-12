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
  Undo2,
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
        <Accessibility />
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
  undo?: () => void;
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
  undo,
  inspect,
}: Props) {
  const [menu, show] = useState(false);
  const g = p.guests[who],
    row = table[who],
    m = p.moments[stop],
    r = row[m.at],
    n = count(p, row);
  const fix = proposals(p, table, stop, who)[0];
  return (
    <aside className="panel">
      <div className="paneltop">
        <div className="flex between">
          <h2>Guest journey</h2>
          <button
            className="icon"
            aria-label="Edit guest preferences"
            title="Edit guest preferences"
            onClick={edit}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>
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
            aria-label={"Switch guest, " + g.name + " " + g.aid}
          >
            <Portrait id={who} />
            <span>
              <b>{g.name}</b>
              <small>{g.aid}</small>
            </span>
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
                  <Portrait id={i} />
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
          stops reachable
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
      <div className={"detail " + r.status} aria-live="polite">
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
        {r.status === "open" ? (
          <p>
            {p.garden && m.name === "Family photo" && m.at === 5 && (
              <b>{g.name} can join the photo here. </b>
            )}
            {r.points.map((i) => p.places[i].name).join(" → ")}
          </p>
        ) : (
          <p>
            {p.places[m.at].name}{" "}
            {r.status === "unknown"
              ? "needs a path check for "
              : "is out of reach for "}
            {g.name}.
            {fix
              ? " Moving this stop helps " +
                fix.gain +
                (fix.gain === 1 ? " guest." : " guests.")
              : ""}
          </p>
        )}
        {fix ? (
          <button
            className="primary wide"
            onClick={() => change(relocate(p, stop, fix.id))}
          >
            Move {m.name === "Family photo" ? "photo" : m.name} to{" "}
            {p.places[fix.id].name}
            <ArrowRight />
          </button>
        ) : r.status === "open" && undo ? (
          <button className="secondary wide" onClick={undo}>
            <Undo2 />
            Undo last change
          </button>
        ) : (
          <button className="secondary wide" onClick={inspect}>
            {r.status === "open" ? "View route details" : "Review paths"}
            <MoveRight />
          </button>
        )}
      </div>
    </aside>
  );
}
