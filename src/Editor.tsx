import { useState } from "react";
import { Plus, Trash2, MapPin } from "lucide-react";
import type { Plan } from "./engine";
import { parsePlan, path, blank } from "./plan";
const tabs = ["Event", "Places", "Paths", "Moments", "Guests"];
type Props = {
  p: Plan;
  tab: number;
  guided?: boolean;
  edge?: number;
  save: (p: Plan) => void;
  close: () => void;
};
export function Editor({ p, tab, edge, save, close, guided = false }: Props) {
  const [draft, set] = useState(() => structuredClone(p)),
    [page, go] = useState(tab),
    [error, fail] = useState("");
  const last = page === tabs.length - 1;
  const [pin, pick] = useState(1);
  const { paths, places, guests, moments } = draft;
  function update() {
    set({ ...draft });
    fail("");
  }
  function field(title: string, value: string, write: (v: string) => void) {
    return (
      <label>
        {title}
        <input
          maxLength={48}
          required
          value={value}
          onChange={(e) => {
            write(e.target.value);
            update();
          }}
        />
      </label>
    );
  }
  function num(
    title: string,
    value: number,
    write: (v: number) => void,
    min = 0,
    max = 9999,
  ) {
    return (
      <label>
        {title}
        <input
          type="number"
          value={isNaN(value) ? "" : value}
          min={min}
          max={max}
          required
          onChange={(e) => {
            write(e.target.valueAsNumber);
            update();
          }}
        />
      </label>
    );
  }
  function place(
    title: string,
    value: number,
    write: (v: number) => void,
    skip = false,
  ) {
    return (
      <label>
        {title}
        <select
          value={value}
          onChange={(e) => {
            write(+e.target.value);
            update();
          }}
        >
          {places.map((s, i) =>
            skip && i === 0 ? null : (
              <option key={i} value={i}>
                {s.name}
              </option>
            ),
          )}
        </select>
      </label>
    );
  }
  function remove(title: string, action: () => void) {
    return (
      <button
        type="button"
        className="icon"
        aria-label={"Remove " + title}
        title={"Remove " + title}
        onClick={() => {
          action();
          update();
        }}
      >
        <Trash2 size={16} />
      </button>
    );
  }
  function add(text: string, fn: () => void) {
    return (
      <button
        type="button"
        className="secondary"
        onClick={() => {
          fn();
          update();
        }}
      >
        <Plus size={16} />
        {text}
      </button>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (guided && !last) {
          go(page + 1);
          return;
        }
        try {
          save(parsePlan(JSON.stringify(draft)));
        } catch {
          fail(
            "Check all tabs for blank names, invalid measurements, or duplicate paths.",
          );
        }
      }}
    >
      {guided && (
        <p className="progress" aria-live="polite">
          Step {page + 1} of {tabs.length} ·{" "}
          {
            [
              "Name your event",
              "Mark the places people will visit",
              "Connect the places",
              "Assign each activity to a place",
              "Set guest preferences",
            ][page]
          }
        </p>
      )}
      <div className="tabs">
        {tabs.map((s, i) => (
          <button
            type="button"
            key={s}
            aria-pressed={i === page}
            onClick={() => go(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="fields" key={page}>
        {page === 0 && (
          <>
            {field("Event name", draft.title, (v) => (draft.title = v))}
            <p>
              Use a fictional name and guest aliases. Your plan stays in this
              tab until you download or share it.
            </p>
            {guided ? (
              <div className="tile">
                <b>Start with a simple layout</b>
                <p>
                  We’ve added an entrance, a hall and one guest to get you
                  started. You can rename them, add more places and change the
                  measurements. Unknown measurements will stay flagged.
                </p>
                <p>
                  Cancel to keep your current plan. You can also undo after
                  finishing.
                </p>
              </div>
            ) : (
              <div className="tile">
                <b>Design your own venue</b>
                <p>
                  Begin with an entrance and a hall. Position places, connect
                  paths, then assign moments and guest preferences. Saving
                  replaces your current plan. You can undo it.
                </p>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    set(structuredClone(blank));
                    pick(1);
                    go(1);
                  }}
                >
                  <MapPin />
                  Start blank venue
                </button>
              </div>
            )}
          </>
        )}
        {page === 1 && (
          <>
            {draft.garden ? (
              <>
                <p>
                  The sample garden has a fixed illustration. Keep its
                  connections and switch to a simple editable map, or start
                  fresh in Event.
                </p>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    draft.garden = false;
                    update();
                  }}
                >
                  Convert to editable map
                </button>
              </>
            ) : (
              <>
                <p>
                  Select a place, then tap the grid or edit X and Y to position
                  it. Place 1 is always the entrance. Crossing lines connect
                  only at shared places.
                </p>
                {places.length < 18 &&
                  add("Add place", () => {
                    pick(places.length);
                    const free = Array.from({ length: 20 }, (_, index) => ({
                      x: 100 + (index % 5) * 157,
                      y: 105 + Math.floor(index / 5) * 126,
                    })).find((pt) =>
                      places.every(
                        (q) =>
                          Math.abs(q.x - pt.x) > 77 ||
                          Math.abs(q.y - pt.y) > 60,
                      ),
                    )!;
                    places.push({
                      name: "Place " + (places.length + 1),
                      ...free,
                    });
                  })}

                <svg
                  className="gridmap"
                  viewBox="0 0 840 590"
                  onClick={(e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    places[pin].x = Math.max(
                      55,
                      Math.min(
                        785,
                        Math.round(((e.clientX - box.left) / box.width) * 840),
                      ),
                    );
                    places[pin].y = Math.max(
                      60,
                      Math.min(
                        527,
                        Math.round(((e.clientY - box.top) / box.height) * 590),
                      ),
                    );
                    update();
                  }}
                >
                  {paths.map((s, i) => (
                    <line
                      key={i}
                      x1={places[s.a].x}
                      y1={places[s.a].y}
                      x2={places[s.b].x}
                      y2={places[s.b].y}
                      stroke="#bac8b2"
                      strokeWidth={12}
                    />
                  ))}
                  {places.map((q, i) => (
                    <g
                      key={i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pick(i);
                      }}
                    >
                      <circle
                        cx={q.x}
                        cy={q.y}
                        r={29}
                        fill={i === pin ? "#b54430" : "#165b46"}
                      />
                      <text
                        x={q.x}
                        y={q.y + 10}
                        fill="white"
                        fontSize="28"
                        textAnchor="middle"
                      >
                        {i + 1}
                      </text>
                    </g>
                  ))}
                </svg>
                <div className="numbers">
                  {places.map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      aria-pressed={pin === i}
                      onClick={() => pick(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <div className="rowfields">
                  {field(
                    "Place " + (pin + 1),
                    places[pin].name,
                    (v) => (places[pin].name = v),
                  )}
                  {num("X", places[pin].x, (v) => (places[pin].x = v), 55, 785)}
                  {num("Y", places[pin].y, (v) => (places[pin].y = v), 60, 527)}
                </div>
                <div className="flex">
                  {pin > 0 && places.length > 2 && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {
                        if (moments.some((m) => m.at === pin)) {
                          fail(
                            "Move any moments at this place before removing it.",
                          );
                          return;
                        }
                        const shift = (i: number) => (i > pin ? i - 1 : i);
                        draft.paths = paths
                          .filter((e) => e.a !== pin && e.b !== pin)
                          .map((e) => ({ ...e, a: shift(e.a), b: shift(e.b) }));
                        draft.moments = moments.map((m) => ({
                          ...m,
                          at: shift(m.at),
                          alternatives: m.alternatives
                            .filter((i) => i !== pin)
                            .map(shift),
                        }));
                        places.splice(pin, 1);
                        pick(0);
                        update();
                      }}
                    >
                      Remove & unlink
                    </button>
                  )}
                </div>
              </>
            )}
          </>
        )}
        {page === 2 && (
          <>
            <p>
              Connect two places with a path people can travel in both
              directions. Enter the length, narrowest clear width and number of
              steps. Use 0 for an unknown width. Choose Unchecked if any detail
              still needs a visit.
            </p>
            {paths.length < 54 &&
              paths.length < (places.length * (places.length - 1)) / 2 &&
              add("Add path", () => {
                for (let b = places.length - 1; b > 0; b--)
                  for (let a = 0; a < b; a++) {
                    if (
                      paths.some(
                        (p) =>
                          (p.a === a && p.b === b) || (p.a === b && p.b === a),
                      )
                    )
                      continue;
                    paths.unshift(path(a, b, 10, 0, 0, "unknown"));
                    return;
                  }
              })}
            {paths
              .map((_, i) => i)
              .sort((a, b) => Number(b === edge) - Number(a === edge))
              .map((i) => {
                const s = paths[i];
                return (
                  <div className="tile" key={i}>
                    <div className="flex between">
                      <b>Path {i + 1}</b>
                      {remove("path " + (i + 1), () => paths.splice(i, 1))}
                    </div>
                    <div className="rowfields">
                      {place("From", s.a, (v) => (s.a = v))}
                      {place("To", s.b, (v) => (s.b = v))}
                    </div>
                    <div className="rowfields">
                      {num("Length (m)", s.metres, (v) => (s.metres = v), 1)}
                      {num("Width (cm)", s.width, (v) => (s.width = v))}
                      {num("Steps", s.steps, (v) => (s.steps = v), 0, 999)}
                      <label>
                        Surface
                        <select
                          value={s.surface}
                          onChange={(e) => {
                            s.surface = e.target.value as typeof s.surface;
                            update();
                          }}
                        >
                          <option value="firm">Firm</option>
                          <option value="loose">Loose</option>
                          <option value="unknown">Unchecked</option>
                          <option value="closed">Closed</option>
                        </select>
                      </label>
                    </div>
                  </div>
                );
              })}
          </>
        )}
        {page === 3 && (
          <>
            <p>
              A moment is a stop on the schedule, like dinner. Pick its
              location, then tick other places that would also work. Only those
              alternatives can be suggested.
            </p>
            {moments.length < 12 &&
              add("Add moment", () =>
                moments.unshift({
                  name: "New moment",
                  at: 1,
                  alternatives: [1],
                }),
              )}
            {moments.map((m, i) => (
              <div className="tile" key={i}>
                <div className="rowfields">
                  {field("Moment", m.name, (v) => (m.name = v))}
                  {place(
                    "Place",
                    m.at,
                    (v) => {
                      m.at = v;
                      if (!m.alternatives.includes(v)) m.alternatives.push(v);
                    },
                    true,
                  )}
                  {moments.length > 1 &&
                    remove("moment " + (i + 1), () => moments.splice(i, 1))}
                </div>
                <div className="checks">
                  {places.map(
                    (q, j) =>
                      j > 0 &&
                      j !== m.at && (
                        <label key={j}>
                          <input
                            type="checkbox"
                            checked={m.alternatives.includes(j)}
                            onChange={(e) => {
                              m.alternatives = e.target.checked
                                ? [...m.alternatives, j]
                                : m.alternatives.filter((a) => a !== j);
                              update();
                            }}
                          />
                          {q.name}
                        </label>
                      ),
                  )}
                </div>
              </div>
            ))}
          </>
        )}
        {page === 4 && (
          <>
            <p>
              Ask each guest how much space they need, how many steps they can
              manage on a path and whether they need a firm surface. Replace the
              sample values and use aliases for privacy.
            </p>
            {guests.length < 8 &&
              add("Add guest", () =>
                guests.unshift({
                  ...blank.guests[0],
                  name: "Guest " + (guests.length + 1),
                }),
              )}
            {guests.map((g, i) => (
              <div className="tile" key={i}>
                <div className="rowfields">
                  {field("Alias", g.name, (v) => (g.name = v))}
                  {field("Short description", g.aid, (v) => (g.aid = v))}
                  {guests.length > 1 &&
                    remove("guest " + (i + 1), () => guests.splice(i, 1))}
                </div>
                <div className="rowfields">
                  {num("Min. width (cm)", g.width, (v) => (g.width = v), 1)}
                  {num(
                    "Max. steps per path",
                    g.steps,
                    (v) => (g.steps = v),
                    0,
                    999,
                  )}
                </div>
                <div className="checks">
                  <label>
                    <input
                      type="checkbox"
                      checked={g.firm}
                      onChange={(e) => {
                        g.firm = e.target.checked;
                        update();
                      }}
                    />
                    Require firm surface
                  </label>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
      {error && <div role="alert">{error}</div>}
      <div className="actions">
        <button type="button" className="secondary" onClick={close}>
          Cancel
        </button>
        {guided && page > 0 && (
          <button
            type="button"
            className="secondary"
            onClick={() => go(page - 1)}
          >
            Back
          </button>
        )}
        <button className="primary">
          {guided
            ? last
              ? "Show my routes"
              : "Next · " + tabs[page + 1]
            : "Save plan"}
        </button>
      </div>
    </form>
  );
}
