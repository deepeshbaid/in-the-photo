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
  Plus,
  ArrowUpRight,
  ArrowLeft,
} from "lucide-react";
import { Help, exampleState } from "./Guide";
import { example, blank, encode, decode, parsePlan } from "./plan";
import { matrix, count, issues, inspect, type Plan } from "./engine";
import { VenueMap } from "./Map";
import { Panel, labels } from "./Panel";
import { Editor } from "./Editor";
import "./style.css";
import "./onboarding.css";
import { Comparison } from "./Comparison";
import { Outages } from "./Outages";
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
type Modal =
  | "Edit venue"
  | "Plan my event"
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
        Download a JSON file to keep editing later. Unsaved edits disappear on
        refresh. Links and files contain the whole plan. Use aliases and share
        only with people you trust. Changes made later won’t update a copy.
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
  const [plans, setPlans] = useState([{ plan: initial, who: 0, stop: 0 }]),
    [pos, jump] = useState(0);
  const p = plans[pos].plan;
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
    const next = [
      ...plans.slice(0, pos),
      { plan: p, who, stop },
      { plan: q, who: 0, stop: 0 },
    ].slice(-41);
    setPlans(next);
    jump(next.length - 1);
    close();
    say(msg);
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
  }
  function restore(target: number) {
    const snapshot = plans[target];
    setPlans(
      plans.map((entry, i) => (i === pos ? { plan: p, who, stop } : entry)),
    );
    jump(target);
    choose(snapshot.who);
    select(snapshot.stop);
    say(target < pos ? "Change undone" : "Change restored");
  }
  function edit(i = 0, e?: number) {
    go(i);
    pick(e);
    open("Edit venue");
  }
  function start() {
    open("Plan my event");
  }
  function visit(i: number, j: number) {
    choose(i);
    select(j);
    view(false);
    if (window.innerWidth <= 950)
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(".detail")
          ?.scrollIntoView({ block: "nearest" }),
      );
  }
  function begin(q: Plan, msg: string) {
    const row = matrix(q)[0],
      index = q.moments.findIndex((m) => row[m.at].status !== "open");
    change(q, msg);
    visit(0, exampleState(q) ? 1 : Math.max(index, 0));
    scrollTo(0, 0);
  }
  function replay() {
    begin(example, "Example restarted");
  }
  function seeReport() {
    view(true);
    scrollTo(0, 0);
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
          begin(decode(location.hash.slice(6)), "Shared plan opened");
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
            <button aria-pressed={report} onClick={seeReport}>
              <ChartNoAxesColumn />
              Access report
            </button>
          </nav>
          <div className="tools">
            <button
              className="guide"
              onClick={() => open("How it works")}
              aria-label="How it works · Guide"
            >
              <CircleHelp />
              <span>How it works</span>
              <span className="shorthelp">Guide</span>
            </button>
            <button className="primary" onClick={() => open("Share & export")}>
              <Share2 />
              Share<span> plan</span>
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {report && <h1 className="srtitle">Access report</h1>}
        {!report && (
          <div className="intro">
            <div>
              <div className="eyebrow">Event accessibility planner</div>
              <h1>Plan an event everyone can join</h1>
              <p>
                Check which places each guest can reach. Spot barriers and move
                activities to a better location.
              </p>
            </div>
            <button className="secondary" onClick={start}>
              <Plus />
              Plan my event
            </button>
          </div>
        )}
        <div className="heading">
          <div>
            <div className="venueheading">
              {exampleState(p) && (
                <span className="type">Fictional example</span>
              )}
              <h2>
                {p.title}
                <button
                  className="icon"
                  onClick={() => edit()}
                  aria-label="Edit event"
                >
                  <PenLine size={17} />
                </button>
              </h2>
            </div>
          </div>
          <div className="history">
            <button
              className="icon"
              disabled={!pos}
              onClick={() => restore(pos - 1)}
              aria-label="Undo"
              title="Undo"
            >
              <Undo2 />
            </button>
            <button
              className="icon"
              disabled={pos === plans.length - 1}
              onClick={() => {
                restore(pos + 1);
              }}
              aria-label="Redo"
              title="Redo"
            >
              <Redo2 />
            </button>
            <button
              aria-label={exampleState(p) ? "Reset to sample" : "Load sample"}
              title="Reset to sample"
              onClick={() => open("Reset sample")}
            >
              <RotateCcw />
              {exampleState(p) ? "Reset" : "Load sample"}
            </button>
          </div>
        </div>
        <div className="layout" hidden={report}>
          <Panel
            {...{ p, who, stop, table }}
            select={(j) => visit(who, j)}
            choose={(i) => {
              const n = p.moments.findIndex(
                (m) => table[i][m.at].status !== "open",
              );
              visit(i, n < 0 ? 0 : n);
            }}
            edit={() => edit(4)}
            change={(q) =>
              change(
                q,
                exampleState(q) === "revised"
                  ? ""
                  : "Moved to " +
                      q.places[q.moments[stop].at].name +
                      " · Routes recalculated",
              )
            }
            visit={visit}
            report={seeReport}
            replay={replay}
            inspect={() => open("Route details")}
          />
          <div className="mapcolumn">
            <VenueMap
              key={pos + "-" + who + "-" + stop}
              {...{ p, who, stop, route }}
              select={(j) => visit(who, j)}
              edit={() => edit()}
              pathEdit={(i) => edit(2, i)}
            />
            <div className="requirements">
              <h3>{g.name}’s route preferences</h3>
              <p>
                At least <b>{g.width} cm</b> wide ·{" "}
                {g.steps === 0
                  ? "Step-free"
                  : "Up to " + g.steps + " steps per path"}{" "}
                · {g.firm ? "Firm ground only" : "Loose ground is OK"}
              </p>
              <button className="textlink" onClick={() => edit(4)}>
                Change preferences <PenLine />
              </button>
            </div>
          </div>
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
            routes match the guests’ preferences. We check each guest at each
            stop, starting at {p.places[0].name}.{" "}
            <span className="screenonly">
              Select a result to see it on the map.
            </span>
          </p>
          {report && (
            <Comparison p={p} previous={plans[pos - 1]?.plan} table={table} />
          )}
          {report && exampleState(p) === "revised" && (
            <div className="endguide screenonly">
              <div>
                <b>What would you change at your event?</b>
                <p>
                  Start a plan with your own layout, activities and guest
                  preferences.
                </p>
              </div>
              <button className="secondary" onClick={start}>
                <Plus />
                Plan my event
              </button>
            </div>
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
          <button
            className="secondary"
            onClick={() => {
              view(false);
              scrollTo(0, 0);
            }}
          >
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
          {modal === "Plan my event" && (
            <Editor
              p={blank}
              tab={0}
              guided
              save={(q) =>
                begin(q, "Your plan is ready · Download a copy to keep it")
              }
              close={close}
            />
          )}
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
            <Export p={p} save={(q) => begin(q, "Plan loaded")} print={print} />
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
                Select a path below to review or edit its measurements. Each
                path must be at least {g.width} cm wide, have at most {g.steps}{" "}
                steps and{" "}
                {g.firm ? "have a firm surface" : "have a known surface"}.
              </p>
              <p>
                {g.name} · {m.name} at {p.places[m.at].name} ·{" "}
                {labels[route.status]}
              </p>
              {route.status !== "open" && (
                <b>
                  This route shows where access breaks down. Check it before
                  using it.
                </b>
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
          {modal === "How it works" && <Help close={close} start={start} />}
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
