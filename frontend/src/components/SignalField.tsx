import { useEffect, useId, useState } from "react";
import {
  Aperture,
  ArrowUpRight,
  ChevronDown,
  Expand,
  GitMerge,
  Pause,
  Play,
  SlidersHorizontal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { caseId, type Incident } from "../types";
import { Empty, Modal } from "./ui";
import { CorrelationScope } from "./CorrelationScope";

const preference = "mirsad.trace.paused";
function useTracePlayback() {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [paused, setPaused] = useState(() => {
    try {
      return localStorage.getItem(preference) === "yes";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const toggle = () => {
    try {
      localStorage.setItem(preference, paused ? "no" : "yes");
    } catch {
      /* Storage may be disabled in a private workspace. */
    }
    setPaused(!paused);
  };
  return { playing: !reduced && !paused, reduced, toggle };
}

export function SignalField({
  field,
  alerts,
  incidents,
  onPick,
}: {
  field: Incident[];
  alerts: number;
  incidents: number;
  onPick: (id: number) => void;
}) {
  const [full, setFull] = useState(false),
    [focus, setFocus] = useState<number | null>(null);
  const { playing, reduced, toggle } = useTracePlayback();
  const stageId = useId();
  const focused = field.find((i) => i.id === focus);
  function controls(target = stageId) {
    return (
      <div className="scope-controls">
        <span className="scope-key">
          <i /> Alert strand
        </span>
        <label className="scope-select">
          <SlidersHorizontal size={13} />
          <select
            aria-label="Isolate incident bundle"
            value={focused?.id ?? ""}
            onChange={(e) =>
              setFocus(e.target.value ? Number(e.target.value) : null)
            }
          >
            <option value="">All bundles</option>
            {field.map((i) => (
              <option key={i.id} value={i.id}>
                {caseId(i.id)} · {i.alert_count} alerts
              </option>
            ))}
          </select>
          <ChevronDown size={12} />
        </label>
        <button
          type="button"
          className="playback-control"
          disabled={reduced}
          aria-controls={target}
          onClick={() => {
            if (!playing) {
              const stage = document.getElementById(target),
                bounds = stage?.getBoundingClientRect();
              // After scroll restoration the playback control can be visible
              // while its diagram is just above the viewport.
              if (
                bounds &&
                (bounds.bottom < 24 || bounds.top > innerHeight - 24)
              )
                stage?.scrollIntoView({ block: "center", behavior: "instant" });
            }
            toggle();
          }}
          title={
            reduced
              ? "System reduced-motion preference is active"
              : "Animate recorded membership; playback does not represent new activity"
          }
          aria-label={
            reduced
              ? "Reduced motion enabled"
              : playing
                ? "Pause trace playback"
                : "Resume trace playback"
          }
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
          <span>
            {reduced ? "Static view" : playing ? "Pause trace" : "Play trace"}
          </span>
        </button>
      </div>
    );
  }
  function diagram(active: boolean) {
    return field.length ? (
      <CorrelationScope
        rows={field}
        selected={focused?.id ?? null}
        playing={playing && active}
        onPick={onPick}
      />
    ) : (
      <Empty title="The signal field is quiet">
        Correlated alerts will appear here as they arrive.
      </Empty>
    );
  }
  return (
    <section className="field panel instrument-panel">
      <div className="instrument-header">
        <div>
          <div className="micro cyan">
            <span className="instrument-index">FIG 01</span> CORRELATION ENGINE
          </div>
          <h2>Signal field</h2>
        </div>
        <button
          className="icon-btn"
          aria-label="Expand signal field"
          onClick={() => setFull(true)}
        >
          <Expand size={16} />
        </button>
      </div>
      <p className="scope-description">
        {field.length
          ? `Tracing the ${field.length} largest incident ${field.length === 1 ? "bundle" : "bundles"} in this window.`
          : "Alert membership and incident correlation."}
      </p>
      <div className="scope-stage" id={stageId}>
        {diagram(!full)}
      </div>
      {field.length > 0 && (
        <div className="compact-case-index" aria-label="Incident endpoints">
          {field.map((i) => (
            <Link key={i.id} to={`/incidents?id=${i.id}`} title={i.title}>
              {caseId(i.id)}
              <ArrowUpRight size={12} />
            </Link>
          ))}
        </div>
      )}
      {field.length > 0 && controls()}
      <div className="field-foot">
        <span>
          <GitMerge size={15} />
          {focused ? (
            <>
              <b>{caseId(focused.id)}</b> · {focused.alert_count} linked alerts
            </>
          ) : (
            <>
              <b>{alerts.toLocaleString()}</b> alerts{" "}
              <span aria-hidden="true">→</span>{" "}
              <b>{incidents.toLocaleString()}</b> incidents
            </>
          )}
        </span>
        <Link to={focused ? `/compare?id=${focused.id}` : "/compare"}>
          Compare <ArrowUpRight size={14} />
        </Link>
      </div>
      {full && (
        <Modal title="Signal field" onClose={() => setFull(false)}>
          <div className="scope-stage expanded" id={`${stageId}-expanded`}>
            {diagram(true)}
          </div>
          {!!field.length && controls(`${stageId}-expanded`)}
          <p className="scope-explainer">
            <Aperture size={17} />
            Each strand represents one recorded alert (up to 48 per bundle).
            Isolate a bundle to follow its path, or open an endpoint to inspect
            the original evidence.
          </p>
          {focused && (
            <Link className="text-link" to={`/incidents?id=${focused.id}`}>
              Investigate {caseId(focused.id)} <ArrowUpRight size={15} />
            </Link>
          )}
        </Modal>
      )}
    </section>
  );
}
