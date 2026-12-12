import { ArrowRight, MapPinned, UsersRound, Camera } from "lucide-react";
import { example } from "./plan";
import { relocate, type Plan } from "./engine";

// Restrict the scripted example to the original fixture and its exact photo move.
// Custom venues, even when named after the sample, get computed advice instead.
const same = (a: Plan, b: Plan) =>
  a === b || JSON.stringify(a) === JSON.stringify(b);
const revised = relocate(example, 1, 5);
export function exampleState(p: Plan) {
  return same(p, example) ? "original" : same(p, revised) ? "revised" : null;
}

export function Help({
  close,
  start,
}: {
  close: () => void;
  start: () => void;
}) {
  return (
    <div className="stack help">
      <p>
        In the Photo helps event organisers check whether guests can reach each
        activity from the entrance. If a route fails, you can change the venue
        plan before the event.
      </p>
      <ol className="howsteps">
        <li>
          <UsersRound />
          <div>
            <b>Choose a guest</b>
            <p>
              Use the guest selector to switch people. Edit their preferences
              for clear width, steps and surface.
            </p>
          </div>
        </li>
        <li>
          <MapPinned />
          <div>
            <b>Select a stop</b>
            <p>
              Follow the highlighted route from the entrance. Select a path on
              the map to check its measurements.
            </p>
          </div>
        </li>
        <li>
          <Camera />
          <div>
            <b>Try a change</b>
            <p>
              In the wedding example, move the family photo to the garden. Open
              Access report to compare who can take part before and after the
              move.
            </p>
          </div>
        </li>
      </ol>
      <details>
        <summary>What the lines and colours mean</summary>
        <p>
          <b>Green · Reachable.</b> The path meets this guest’s preferences. A
          red dashed section marks a barrier, such as steps or a narrow gate.
          Amber means a width or surface still needs checking. A blocked trace
          shows where the problem is, not a route to follow.
        </p>
        <p>
          Zoom with + and −, then drag the map. Fit map restores the full view.
          The map is a sketch. Distances come from the measurements entered in
          Paths.
        </p>
      </details>
      <details>
        <summary>Build a plan for your venue</summary>
        <p>
          Choose <b>Plan my event</b>. Name the event, add places to the grid
          and connect them with paths. Add the activities guests will attend
          under Moments. Tick alternative locations only where you could
          actually hold each activity. Finish with guest preferences.
        </p>
        <p>
          Use aliases and ask guests what works for them. Choose Edit venue to
          revise a plan. Use Undo to reverse a change, including replacing the
          plan.
        </p>
      </details>
      <details>
        <summary>How we calculate routes and suggest moves</summary>
        <p>
          Each stop is a separate trip from the entrance. We prefer routes where
          every path meets the guest’s requirements, then choose the shortest of
          those. A width of zero means unmeasured. We check the step limit per
          path.
        </p>
        <p>
          A suggested location must work for the selected guest and preserve or
          improve every other guest’s access status. We favour helping more
          people, then a shorter maximum route. If no alternative qualifies,
          check the path data or add a suitable location under Moments.
        </p>
      </details>
      <details>
        <summary>Read the report and test a closure</summary>
        <p>
          The report checks every guest at every stop. Three guests and four
          stops make 12 routes. Select any result to return to that route on the
          map.
        </p>
        <p>
          Try a closure to find out who loses access if one path becomes
          unavailable. The simulation changes your current plan. Undo it before
          saving if you want to keep the original paths.
        </p>
      </details>
      <details>
        <summary>Save, share and reopen a plan</summary>
        <p>
          Edits stay in this tab. Before refreshing or leaving, use{" "}
          <b>Share plan → Download plan</b> to keep a JSON file. Reopen it with{" "}
          <b>Share plan → Open a saved plan</b>. You can also print the report
          or save it as a PDF.
        </p>
        <p>
          Anyone with a copied link can read that snapshot. Later changes don’t
          update earlier links. The app works offline after it finishes caching,
          but reloading discards unsaved edits.
        </p>
      </details>
      <details>
        <summary>What to verify in person</summary>
        <p>
          Walk each route with your guests. Check slopes, hazards, crowds, rest
          breaks and the interiors of facilities. This planner does not assess
          those conditions or certify that a venue is accessible.
        </p>
      </details>
      <div className="actions">
        <button className="secondary" onClick={close}>
          Close guide
        </button>
        <button className="primary" onClick={start}>
          Plan my event <ArrowRight />
        </button>
      </div>
    </div>
  );
}
