import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ListTree,
  Pause,
  Play,
} from "lucide-react";
import { caseId, clock, colors, type Alert } from "../types";

/** The horizontal axis is record order, not elapsed time. Bin only the visual
 * overview at high volumes; the scrubber always addresses individual alerts. */
export function EvidenceSequence({
  alerts,
  id,
  onRecordChange,
}: {
  alerts: Alert[];
  id: number;
  onRecordChange: (id: number) => void;
}) {
  const [cursor, seek] = useState(0),
    [playing, play] = useState(false),
    last = alerts.length - 1,
    at = Math.max(0, Math.min(cursor, last)),
    current = alerts[at];
  useEffect(() => {
    if (current) onRecordChange(current.id);
  }, [current?.id, onRecordChange]);
  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      play(false);
      return;
    }
    const timer = setTimeout(() => seek(at + 1), 900);
    return () => clearTimeout(timer);
  }, [at, last, playing]);
  useEffect(() => {
    const stop = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, []);
  const bins = useMemo(() => {
    const n = Math.min(alerts.length, 100);
    return Array.from({ length: n }, (_, j) => {
      const from = Math.floor((j * alerts.length) / n),
        to = Math.floor(((j + 1) * alerts.length) / n);
      let peak = alerts[from];
      for (let i = from + 1; i < to; i++)
        if (alerts[i].rule_level > peak.rule_level) peak = alerts[i];
      return { from, to, peak };
    });
  }, [alerts]);
  function step(i: number) {
    play(false);
    seek(i);
  }
  return (
    <section className="sequence panel" aria-label="Incident evidence playback">
      <div className="sequence-header">
        <div>
          <div className="micro cyan">
            <ListTree size={14} /> EVIDENCE SEQUENCE
          </div>
          <h2>Correlation playback</h2>
        </div>
        <div className="sequence-count transform">
          <strong>{alerts.length}</strong> alerts <ArrowRight size={15} />
          <strong>1</strong> incident
        </div>
      </div>
      {current && (
        <>
          <div className="sequence-strip">
            <svg
              viewBox="0 0 800 52"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 44H800" stroke="#425360" strokeDasharray="1 6" />
              {bins.map(({ from, to, peak }, n) => {
                const h = 8 + peak.rule_level * 2;
                return (
                  <rect
                    key={from}
                    x={(800 * (n + 0.16)) / bins.length}
                    y={44 - h}
                    width={Math.min(7, (800 * 0.7) / bins.length)}
                    height={h}
                    rx="1.5"
                    fill={colors[peak.severity]}
                    opacity={at >= from && at < to ? 1 : at >= to ? 0.65 : 0.32}
                  />
                );
              })}
              <path
                className="sequence-cursor"
                d="M0 1V49m-3-46 3 3 3-3"
                transform={`translate(${Math.max(3, Math.min(797, ((at + 0.5) * 800) / alerts.length))} 0)`}
                stroke="#b5fcf5"
                strokeWidth="1.7"
                fill="none"
              />
            </svg>
            <input
              type="range"
              min="0"
              max={last}
              disabled={last === 0}
              value={at}
              aria-label="Evidence sequence position"
              aria-valuetext={`Record ${at + 1} of ${alerts.length}, ${clock(current.ts)} UTC`}
              onChange={(e) => step(+e.target.value)}
            />
          </div>
          <div className="sequence-meta">
            <span>RECORD ORDER · {caseId(id)}</span>
            <span>
              {bins.length < alerts.length
                ? "PEAK LEVEL PER BIN"
                : "HEIGHT = RULE LEVEL"}
            </span>
          </div>
          <div className="sequence-readout">
            <div className="transport">
              <button
                className="icon-btn"
                disabled={at === 0}
                aria-label="Previous evidence record"
                onClick={() => step(at - 1)}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                className="icon-btn transport-play"
                disabled={last === 0}
                aria-label={
                  playing ? "Pause evidence playback" : "Play evidence sequence"
                }
                onClick={() => {
                  if (!playing && at === last) seek(0);
                  play(!playing);
                }}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button
                className="icon-btn"
                disabled={at === last}
                aria-label="Next evidence record"
                onClick={() => step(at + 1)}
              >
                <ChevronRight size={15} />
              </button>
            </div>
            <div>
              <small>
                Record {at + 1} / {alerts.length} · {clock(current.ts)} UTC ·
                Rule {current.rule_id}
              </small>
              <strong>{current.rule_description}</strong>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
