import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  Map,
  ChartNoAxesColumn,
  Share2,
  CircleHelp,
  Undo2,
  Redo2,
  RotateCcw,
  X,
  Download,
  Upload,
  Printer,
  Link2,
  PenLine,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import { example, encode, decode, parsePlan } from "./plan";
import { matrix, count, issues, inspect, type Plan } from "./engine";
import { VenueMap } from "./Map";
import { Panel, labels } from "./Panel";
import { Editor } from "./Editor";
import "./style.css";
import { Comparison } from "./Comparison";
import { Outages } from "./Outages";
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
type Modal =
  | "Edit venue"
  | "How it works"
  | "Share & export"
  | "Route details"
  | "Reset sample";
function Dialog({
  name,
  close,
  children,
}: {
  name: Modal;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-heading"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogbody">
        <div className="between flex">
          <h2 id="modal-heading">{name}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function Export({
  p,
  save,
  print,
}: {
  p: Plan;
  save: (p: Plan) => void;
  print: () => void;
}) {
  const [notice, say] = useState(""),
    [manual, show] = useState("");
  const url = location.href.split("#")[0] + "#plan=" + encode(p);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      say("Plan link copied");
    } catch {
      show(url);
      say("Select and copy the link below.");
    }
  }
  return (
    <div className="stack">
      <p>
        Links and files contain the whole plan. Use aliases and share only with
        people you trust. Changes made later won’t update a copy.
      </p>
      <button className="primary" onClick={copy}>
        <Link2 />
        Copy plan link
      </button>
      {manual && (
        <input
          aria-label="Plan link"
          readOnly
          value={manual}
          onFocus={(e) => e.target.select()}
        />
      )}
      <button className="secondary" onClick={print}>
        <Printer />
        Print report / Save PDF
      </button>
      <a
        className="secondary"
        download="venue-plan.json"
        href={
          "data:application/json;charset=utf-8," +
          encodeURIComponent(JSON.stringify(p, null, 2))
        }
      >
        <Download />
        Download plan (.json)
      </a>
      <label className="secondary file">
        <Upload />
        Open a saved plan
        <input
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              if (f.size > 64000) throw Error();
              save(parsePlan(await f.text()));
            } catch {
              say(
                "Cannot open this file. Choose a valid venue plan under 64 KB.",
              );
            }
          }}
        />
      </label>
      <div role="status">{notice}</div>
    </div>
  );
}
let initial = example,
  problem = "";
if (location.hash.startsWith("#plan=")) {
  try {
    initial = decode(location.hash.slice(6));
  } catch {
    problem = "Invalid plan link. Showing the sample instead.";
  }
}
function App() {
  const [plans, setPlans] = useState<Plan[]>([initial]),
    [pos, jump] = useState(0);
  const p = plans[pos];
  const [guest, choose] = useState(0),
    [moment, select] = useState(
      Math.max(
        0,
        initial.moments.findIndex((m) => m.name === "Family photo"),
      ),
    ),
    [report, view] = useState(false);
  const [modal, open] = useState<Modal | null>(null),
    [page, go] = useState(0),
    [edge, pick] = useState<number>(),
    [notice, say] = useState(problem);
  const who = Math.min(guest, p.guests.length - 1),
    stop = Math.min(moment, p.moments.length - 1);
  const table = matrix(p),
    m = p.moments[stop],
    route = table[who][m.at],
    g = p.guests[who];
  const total = table.reduce((n, row) => n + count(p, row), 0);
  const close = () => open(null);
  function change(q: Plan, msg = "Plan saved") {
    const next = [...plans.slice(0, pos + 1), q].slice(-41);
    setPlans(next);
    jump(next.length - 1);
    close();
    say(msg);
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
  }
  const back = () => {
    jump(Math.max(0, pos - 1));
    say("Change undone");
  };
  function edit(i = 0, e?: number) {
    go(i);
    pick(e);
    open("Edit venue");
  }
  function print() {
    view(true);
    close();
    setTimeout(() => window.print(), 150);
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => say(""), 4300);
    return () => clearTimeout(timer);
  }, [notice, pos]);
  useEffect(() => {
    if (report) say("");
  }, [report]);
  useEffect(() => {
    const event = () => {
      if (location.hash.startsWith("#plan=")) {
        try {
          change(decode(location.hash.slice(6)), "Shared plan opened");
        } catch {
          say("Invalid link. Kept current plan.");
        }
      }
    };
    addEventListener("hashchange", event);
    return () => removeEventListener("hashchange", event);
  });
  return (
    <>
      <header>
        <div className="wrap top">
          <div className="brand">
            <img src="./iris.svg" width="37" height="37" alt="" />
            In the Photo
          </div>
          <nav>
            <button aria-pressed={!report} onClick={() => view(false)}>
              <Map />
              Planner
            </button>
            <button aria-pressed={report} onClick={() => view(true)}>
              <ChartNoAxesColumn />
              Access report
            </button>
          </nav>
          <div className="tools">
            <button
              className="guide"
              onClick={() => open("How it works")}
              aria-label="How it works"
            >
              <CircleHelp />
              <span>How it works</span>
            </button>
            <button className="primary" onClick={() => open("Share & export")}>
              <Share2 />
              Share<span> plan</span>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="heading">
          <div>
            <div className="eyebrow">
              {p === example
                ? "Sample wedding"
                : p.garden
                  ? "Garden wedding"
                  : "Custom event"}
            </div>
            <h1>
              {p.title}
              <button
                className="icon"
                onClick={() => edit()}
                aria-label="Edit event"
              >
                <PenLine size={17} />
              </button>
            </h1>
          </div>
          <div className="history">
            <button
              className="icon"
              disabled={!pos}
              onClick={back}
              aria-label="Undo"
              title="Undo"
            >
              <Undo2 />
            </button>
            <button
              className="icon"
              disabled={pos === plans.length - 1}
              onClick={() => {
                jump(pos + 1);
                say("Change restored");
              }}
              aria-label="Redo"
              title="Redo"
            >
              <Redo2 />
            </button>
            <button onClick={() => open("Reset sample")}>
              <RotateCcw />
              Reset
            </button>
          </div>
        </div>
        <div className="layout" hidden={report}>
          <VenueMap
            key={pos + "-" + who}
            {...{ p, who, stop, route, select }}
            edit={() => edit()}
            pathEdit={(i) => edit(2, i)}
          />
          <Panel
            {...{ p, who, stop, table, select }}
            choose={(i) => {
              choose(i);
              const n = p.moments.findIndex(
                (m) => table[i][m.at].status !== "open",
              );
              select(n < 0 ? 0 : n);
            }}
            edit={() => edit(4)}
            change={(q) =>
              change(
                q,
                "Moved to " +
                  q.places[q.moments[stop].at].name +
                  " · Routes recalculated",
              )
            }
            undo={pos ? back : undefined}
            inspect={() => open("Route details")}
          />
        </div>
        <section className="report" hidden={!report}>
          <div className="flex between">
            <h2>Access report</h2>
            <button className="secondary" onClick={print}>
              <Printer />
              Print
            </button>
          </div>
          <p>
            <b>
              {total} of {p.guests.length * p.moments.length}
            </b>{" "}
            guest routes meet the entered preferences. Distances start at{" "}
            {p.places[0].name}.{" "}
            <span className="screenonly">
              Select a result to see it on the map.
            </span>
          </p>
          {report && (
            <Comparison p={p} previous={plans[pos - 1]} table={table} />
          )}
          {report && (
            <Outages
              key={pos}
              p={p}
              table={table}
              simulate={(q, i, j) => {
                change(q, "Path closed for simulation · Undo to restore");
                choose(i);
                select(j);
                view(false);
                scrollTo(0, 0);
              }}
            />
          )}
          {p.guests.map((v, i) => (
            <article key={i}>
              <h3>
                {v.name} · {v.aid}
              </h3>
              <p>
                At least {v.width} cm clear · Up to {v.steps} steps per path ·{" "}
                {v.firm ? "Firm surface only" : "Loose surface allowed"}
              </p>
              {p.moments.map((s, j) => {
                const r = table[i][s.at];
                return (
                  <button
                    key={j}
                    className={"result " + r.status}
                    onClick={() => {
                      choose(i);
                      select(j);
                      view(false);
                      scrollTo(0, 0);
                    }}
                  >
                    <b>
                      {s.name}
                      <small>{p.places[s.at].name}</small>
                    </b>
                    <span className="badge">{labels[r.status]}</span>
                    <span>
                      {r.status === "open"
                        ? r.metres +
                          " m · " +
                          r.points.map((a) => p.places[a].name).join(" → ")
                        : issues(p, v, r).join(", ")}
                    </span>
                    <ArrowUpRight size={16} />
                  </button>
                );
              })}
            </article>
          ))}
          <button className="secondary" onClick={() => view(false)}>
            <ArrowLeft />
            Back to planner
          </button>
        </section>
        <footer>
          Routes reflect the details entered. Verify paths and facilities on
          site with your guests.
          <button onClick={() => open("How it works")}>
            How we check routes
          </button>
        </footer>
      </main>
      <div className={"toast " + (notice ? "on" : "")} role="status">
        {notice}
      </div>
      {modal && (
        <Dialog name={modal} close={close}>
          {modal === "Edit venue" && (
            <Editor
              p={p}
              tab={page}
              edge={edge}
              save={(q) => change(q)}
              close={close}
            />
          )}
          {modal === "Share & export" && (
            <Export
              p={p}
              save={(q) => change(q, "Plan loaded")}
              print={print}
            />
          )}
          {modal === "Reset sample" && (
            <div className="stack">
              <p>
                Restore the original garden wedding? You can undo this change.
              </p>
              <button
                className="primary"
                onClick={() => {
                  change(example, "Sample restored");
                  choose(0);
                  select(1);
                  view(false);
                }}
              >
                Restore sample
              </button>
            </div>
          )}
          {modal === "Route details" && (
            <div className="stack">
              <p>
                {g.name} · {m.name} at {p.places[m.at].name} ·{" "}
                {labels[route.status]}
              </p>
              {route.status !== "open" && (
                <b>This is a diagnostic path. It has no confirmed route.</b>
              )}
              {route.edges.map((i, k) => {
                const e = p.paths[i];
                return (
                  <button
                    key={i}
                    className="tile pathitem"
                    onClick={() => edit(2, i)}
                  >
                    <b>
                      {p.places[route.points[k]].name} →{" "}
                      {p.places[route.points[k + 1]].name}
                    </b>
                    <small>
                      {e.metres} m ·{" "}
                      {e.width ? e.width + " cm wide" : "Width unknown"} ·{" "}
                      {e.steps} steps · {e.surface}
                    </small>
                    {inspect(e, g).reasons.join(", ")}
                  </button>
                );
              })}
              <button className="secondary" onClick={() => edit(2)}>
                Edit paths
              </button>
            </div>
          )}
          {modal === "How it works" && (
            <div className="stack">
              <div className="tile">
                <h3>Can Nani join the family photo?</h3>
                <p>
                  In the fictional wedding, three steps block the photo stage.
                  Select Nani, open Family photo, then move it to the Garden.
                  Check the Access report to see who else benefits.
                </p>
              </div>
              <h3>Read a route</h3>
              <p>
                Each stop starts at the entrance. Green means a known route
                meets the guest’s width, steps and surface preferences. Amber
                needs a check. Red marks a barrier or a missing connection. A
                blocked line only shows where the problem lies.
              </p>
              <h3>Try a different plan</h3>
              <p>
                Select a line to edit its measurements, or open Edit venue for
                keyboard access to every path. Choose eligible alternatives in
                Moments. Suggestions prioritise more confirmed guests, then the
                shortest worst-case journey, without worsening any guest’s route
                status.
              </p>
              <p>
                We don’t check gradients, facilities, hazards or total fatigue.
                Verify on site. Changes stay in memory. Download your plan
                before leaving.
              </p>
              <button className="primary" onClick={close}>
                Got it
              </button>
            </div>
          )}
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
