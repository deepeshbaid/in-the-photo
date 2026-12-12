import { memo, useState, useRef } from "react";
import {
  Plus,
  Minus,
  Maximize,
  MapPinned,
  Camera,
  DoorOpen,
  Utensils,
  Flower2,
  Trees,
  Accessibility,
  PenLine,
  TriangleAlert,
  CircleHelp,
  MapPin,
} from "lucide-react";
import { Ground, Decor } from "./Garden";
import { inspect, type Plan, type Route } from "./engine";
const TreesLayer = memo(Ground),
  Buildings = memo(Decor);
const icons = [DoorOpen, Flower2, Camera, Utensils, Accessibility, Trees];
type Props = {
  p: Plan;
  who: number;
  stop: number;
  route: Route;
  edit: () => void;
  select: (s: number) => void;
  pathEdit: (i: number) => void;
};
export function VenueMap({
  p,
  who,
  stop,
  route,
  edit,
  select,
  pathEdit,
}: Props) {
  const [view, set] = useState({ x: 420, y: 295, z: 1 });
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<number[] | null>(null);
  function limit(x: number, y: number, z: number) {
    const w = 420 / z,
      h = 295 / z;
    set({
      x: Math.max(w, Math.min(x, 840 - w)),
      y: Math.max(h, Math.min(y, 590 - h)),
      z,
    });
  }
  function zoom(f: number) {
    const z = Math.min(3, Math.max(1, view.z * f));
    const dest = p.places[p.moments[stop].at];
    limit(view.z === 1 ? dest.x : view.x, view.z === 1 ? dest.y : view.y, z);
  }
  const end = p.moments[stop].at;
  const points = p.paths.map((e) => [p.places[e.a], p.places[e.b]]);
  const segments = points.map(
    ([a, b]) => "M" + a.x + " " + a.y + "L" + b.x + " " + b.y,
  );
  const color = { open: "#09795f", unknown: "#95650d", blocked: "#cb432e" };
  const move =
    p.garden && p.moments.some((m) => m.at === 5 && m.name === "Family photo");
  return (
    <section aria-label="Interactive venue map" className="map">
      <div className="scene">
        <svg
          ref={svg}
          className="canvas"
          style={{ touchAction: view.z > 1 ? "none" : "pan-y" }}
          viewBox={[
            view.x - 420 / view.z,
            view.y - 295 / view.z,
            840 / view.z,
            590 / view.z,
          ].join(" ")}
          role="img"
          aria-label={
            p.title +
            " map. " +
            p.moments[stop].name +
            " is " +
            route.status +
            ". Use stop buttons or Edit venue for keyboard access."
          }
          onPointerDown={(e) => {
            if (view.z > 1 && !(e.target as Element).closest(".clickable")) {
              drag.current = [e.clientX, e.clientY, view.x, view.y];
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onPointerMove={(e) => {
            const a = drag.current;
            if (a) {
              const ratio =
                840 / view.z / svg.current!.getBoundingClientRect().width;
              limit(
                a[2] + (a[0] - e.clientX) * ratio,
                a[3] + (a[1] - e.clientY) * ratio,
                view.z,
              );
            }
          }}
        >
          {p.garden ? (
            <TreesLayer />
          ) : (
            <>
              <rect width="840" height="590" fill="#eaf1e6" />
              <rect width="840" height="590" fill="url(#dots)" />
              <defs>
                <pattern
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                  id="dots"
                >
                  <circle cx="4" cy="4" r="1.5" fill="#c4d3c0" />
                </pattern>
              </defs>
            </>
          )}
          {[42, 37].map((w, i) => (
            <g
              key={w}
              stroke={i ? "#fff4d8" : "#d2caa5"}
              strokeWidth={w}
              strokeLinecap="round"
            >
              {segments.map((d, j) => (
                <path key={j} d={d} />
              ))}
            </g>
          ))}
          <g
            stroke="#d0bb91"
            strokeWidth="3"
            strokeDasharray="2 10"
            strokeLinecap="round"
          >
            {segments.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          {p.garden && <Buildings moved={move} />}
          {segments.map((d, i) => {
            const status = inspect(p.paths[i], p.guests[who]).status;
            const chosen = route.edges.includes(i);
            return (
              <g key={i} onClick={() => pathEdit(i)} className="clickable">
                <title>
                  Edit path from {p.places[p.paths[i].a].name} to{" "}
                  {p.places[p.paths[i].b].name}
                </title>
                {chosen && (
                  <path
                    d={d}
                    stroke="white"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                )}
                {(chosen || status !== "open") && (
                  <path
                    d={d}
                    fill="none"
                    stroke={color[status]}
                    strokeWidth={chosen ? 8 : 4}
                    strokeLinecap="round"
                    strokeDasharray={status === "open" ? undefined : "9 10"}
                  />
                )}
                {chosen && status === "open" && (
                  <path
                    className="march"
                    d={d}
                    stroke="#fff"
                    strokeOpacity=".87"
                    strokeWidth="2.6"
                    strokeDasharray="5 13"
                    strokeLinecap="round"
                  />
                )}
                <path d={d} stroke="transparent" strokeWidth="34" />
              </g>
            );
          })}
          {points.map(([a, b], i) => {
            const status = inspect(p.paths[i], p.guests[who]).status;
            if (status === "open") return null;
            const Icon = status === "blocked" ? TriangleAlert : CircleHelp;
            return (
              <g
                key={i}
                className="clickable"
                onClick={() => pathEdit(i)}
                transform={
                  "translate(" + (a.x + b.x) / 2 + " " + (a.y + b.y) / 2 + ")"
                }
              >
                <circle
                  r="21"
                  stroke="#fff"
                  strokeWidth="3.5"
                  fill={color[status]}
                />
                <Icon
                  x="-11"
                  y="-12"
                  size={22}
                  color="white"
                  strokeWidth={2.6}
                />
              </g>
            );
          })}
          {p.places.map(({ x, y, name }, i) => {
            if (p.garden && i >= 6 && !p.moments.some((m) => m.at === i))
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={route.points.includes(i) ? 7 : 4}
                  fill={route.points.includes(i) ? "#09795f" : "#bda884"}
                  stroke="#fff"
                  strokeWidth="2"
                />
              );
            const active = end === i;
            const Icon = p.garden
              ? i === 5 && move
                ? Camera
                : icons[i] || MapPin
              : i === 0
                ? DoorOpen
                : MapPin;
            const label = name.length > 17 ? name.slice(0, 15) + "…" : name;
            const w = 50 + label.length * 9.1,
              px = Math.max(w / 2 + 4, Math.min(836 - w / 2, x));
            const moment = p.moments.findIndex((m) => m.at === i);
            return (
              <g
                key={i}
                className={"pin " + (moment !== -1 ? "clickable" : "")}
                transform={"translate(" + px + " " + y + ")"}
                onClick={() => moment >= 0 && select(moment)}
              >
                <title>{name}</title>
                {active && (
                  <rect
                    x={-w / 2 - 5}
                    y="-25"
                    width={w + 10}
                    height="50"
                    rx="25"
                    fill="white"
                    opacity=".78"
                  />
                )}
                <rect
                  x={-w / 2}
                  y="-20"
                  width={w}
                  height="40"
                  rx="20"
                  fill={
                    active
                      ? color[route.status]
                      : i === 0
                        ? "#193d33"
                        : "#fffef8"
                  }
                />
                <Icon
                  x={-w / 2 + 13}
                  y="-10"
                  size={20}
                  color={i === 0 || active ? "white" : "#24644f"}
                />
                <text
                  x={-w / 2 + 40}
                  y="6"
                  fontSize="17"
                  fontWeight="750"
                  fill={i === 0 || active ? "white" : "#183e32"}
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
        <button className="edit float" onClick={edit}>
          <PenLine size={15} />
          Edit venue
        </button>
        <div className="zoom float">
          <button
            aria-label="Zoom in"
            disabled={view.z >= 3}
            onClick={() => zoom(1.5)}
          >
            <Plus />
          </button>
          <button
            aria-label="Zoom out"
            disabled={view.z === 1}
            onClick={() => zoom(1 / 1.5)}
          >
            <Minus />
          </button>
          <button aria-label="Fit map" onClick={() => limit(420, 295, 1)}>
            <Maximize />
          </button>
        </div>
      </div>
      <div className="legend">
        <span>
          <i />
          Reachable
        </span>
        <span>
          <i />
          Blocked
        </span>
        <span>
          <i />
          Unchecked
        </span>
        <small>
          <MapPinned size={14} /> {p.garden ? "Garden venue" : "Custom venue"} ·
          Not to scale
        </small>
      </div>
    </section>
  );
}
