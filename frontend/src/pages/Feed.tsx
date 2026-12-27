import { useState } from "react";
import { Link } from "react-router-dom";
import { Copy, Expand, Pause, Play, RotateCcw, Search } from "lucide-react";
import { useApi, useSystem } from "../services";
import { Badge, Empty, Head, Modal, Pending, Range } from "../components/ui";
import { caseId, clock, severities, type Alert } from "../types";
import { LevelProfile } from "../components/RecordProfiles";
function Hit({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>;
  const value = text.toLowerCase(),
    needle = term.toLowerCase(),
    parts = [];
  let from = 0;
  for (let n = 0; n < 60; n++) {
    const i = value.indexOf(needle, from);
    if (i < 0) break;
    parts.push(
      text.slice(from, i),
      <mark key={i}>{text.slice(i, i + term.length)}</mark>,
    );
    from = i + term.length;
  }
  return (
    <>
      {parts}
      {text.slice(from)}
    </>
  );
}
function Tree({
  name,
  value,
  term,
}: {
  name: string;
  value: unknown;
  term: string;
}) {
  if (value !== null && typeof value === "object")
    return (
      <details open={name === "event" || !!term}>
        <summary>
          <span className="json-key">{name}</span>{" "}
          <small>
            {Array.isArray(value) ? "array" : "object"} ·{" "}
            {Object.keys(value).length}
          </small>
        </summary>
        {Object.entries(value).map(([k, v]) => (
          <Tree key={k} name={k} value={v} term={term} />
        ))}
      </details>
    );
  const str = JSON.stringify(value);
  return (
    <div className="tree-leaf">
      <span className="json-key">{name}</span>:{" "}
      {str.length > 160 ? (
        <details>
          <summary>{str.slice(0, 100)}…</summary>
          <Hit text={str} term={term} />
        </details>
      ) : (
        <Hit text={str} term={term} />
      )}
    </div>
  );
}
export default function Feed() {
  const [hours, setHours] = useState(24),
    q = useApi<{ items: Alert[]; total: number }>(
      `/alerts?hours=${hours}&limit=250`,
    ),
    sys = useSystem(),
    [snapshot, freeze] = useState<{
      items: Alert[];
      received: number;
      total: number;
    } | null>(null),
    [filters, setFilters] = useState(["", "", ""]),
    [src, setSrc] = useState(""),
    [search, setSearch] = useState(""),
    [selected, pick] = useState<number | null>(null),
    [raw, setRaw] = useState(false),
    [numbers, nums] = useState(true),
    [times, time] = useState(true),
    [wrap, wraps] = useState(true),
    [full, expand] = useState(false),
    [copied, copy] = useState("");
  const base = snapshot?.items ?? q.data?.items ?? [],
    rows = base.filter(
      (a) =>
        (!filters[0] || a.severity === filters[0]) &&
        (!filters[1] || a.category === filters[1]) &&
        (!filters[2] || a.agent_name === filters[2]) &&
        (!src || a.src_ip?.includes(src)) &&
        (!search ||
          JSON.stringify(a).toLowerCase().includes(search.toLowerCase())),
    ),
    a = rows.find((x) => x.id === selected) ?? rows[0];
  const object = a
    ? raw
      ? a.raw
      : Object.fromEntries(Object.entries(a).filter(([k]) => k !== "raw"))
    : {};
  const waiting = snapshot
    ? Math.max(
        sys.received - snapshot.received,
        (q.data?.total ?? snapshot.total) - snapshot.total,
      )
    : 0;
  function reset() {
    setSearch("");
    setSrc("");
    setFilters(["", "", ""]);
    nums(true);
    time(true);
    wraps(true);
    setRaw(false);
    pick(null);
    copy("");
  }
  const inspector = (
    <>
      {a ? (
        <>
          <div className="panel-head">
            <h2>Event inspector</h2>
            {!full && (
              <button
                className="icon-btn"
                aria-label="Expand event inspector"
                onClick={() => expand(true)}
              >
                <Expand size={15} />
              </button>
            )}
          </div>
          <div className="case-line">
            <Badge s={a.severity} />
            <span className="mono">Rule {a.rule_id}</span>
          </div>
          <h3>{a.rule_description}</h3>
          <p className="mono dim">{a.ts} UTC</p>
          <div className="tabs">
            {["Normalized", "Raw JSON"].map((x, n) => (
              <button
                key={x}
                aria-pressed={raw === !!n}
                onClick={() => {
                  setRaw(!!n);
                  copy("");
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <div className={"json-tree " + (wrap ? "" : "nowrap")}>
            <Tree name="event" value={object} term={search} />
          </div>
          <div className="toolbar">
            <button
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    JSON.stringify(object, null, 2),
                  );
                  copy("Copied");
                } catch {
                  copy("Clipboard unavailable");
                }
              }}
            >
              <Copy size={13} />
              {copied || "Copy JSON"}
            </button>
            <Link className="text-link" to={`/incidents?id=${a.incident_id}`}>
              {caseId(a.incident_id)} ↗
            </Link>
          </div>
        </>
      ) : (
        <Empty title="Select an event" />
      )}
    </>
  );
  return (
    <>
      <Head
        index="02"
        kicker="EVENT TELEMETRY"
        title="Live"
        accent="feed."
        desc="Inspect the original signal and its normalized record side by side."
        actions={
          <Range
            hours={hours}
            onChange={(v) => {
              freeze(null);
              setHours(v);
            }}
          />
        }
      />
      <div className="panel feed-tools">
        <div className="toolbar">
          <label className="search">
            <Search size={15} />
            <input
              placeholder="Search event content…"
              aria-label="Search event content"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {[
            severities,
            [...new Set(base.map((a) => a.category))],
            [
              ...new Set(
                base.flatMap((a) => (a.agent_name ? [a.agent_name] : [])),
              ),
            ],
          ].map((opts, i) => (
            <select
              key={i}
              aria-label={["Severity", "Category", "Agent"][i]}
              value={filters[i]}
              onChange={(e) =>
                setFilters((v) =>
                  v.map((f, n) => (n === i ? e.target.value : f)),
                )
              }
            >
              <option value="">
                All {["severities", "categories", "agents"][i]}
              </option>
              {opts.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
          <input
            placeholder="Source IP"
            aria-label="Filter source IP"
            value={src}
            onChange={(e) => setSrc(e.target.value)}
          />
          <button
            className="icon-btn"
            onClick={reset}
            aria-label="Reset display filters"
          >
            <RotateCcw size={15} />
          </button>
        </div>
        <div className="stream-controls">
          <button
            className="btn"
            disabled={!q.data}
            onClick={() =>
              freeze(
                snapshot
                  ? null
                  : {
                      items: base,
                      received: sys.received,
                      total: q.data?.total ?? 0,
                    },
              )
            }
          >
            {snapshot ? <Play size={13} /> : <Pause size={13} />}{" "}
            {snapshot ? `Resume · ${waiting} waiting` : "Pause display"}
          </button>
          {[
            [numbers, nums, "Line numbers"],
            [times, time, "Timestamps"],
            [wrap, wraps, "Wrap lines"],
          ].map((v, i) => {
            const [on, set, label] = v as [
              boolean,
              (v: boolean) => void,
              string,
            ];
            return (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => set(e.target.checked)}
                />
                {label}
              </label>
            );
          })}
        </div>
      </div>
      <div className="feed-grid">
        <section className="panel padded">
          <div className="panel-head">
            <h2>Event stream</h2>
            <span className="micro">
              {snapshot ? "DISPLAY PAUSED" : sys.state.toUpperCase()}
            </span>
          </div>
          <p className="sub">
            {rows.length} matches in the latest {base.length} records · UTC
          </p>
          <LevelProfile rows={rows} />
          {!q.data ? (
            <Pending error={q.error} retry={q.refetch} />
          ) : rows.length ? (
            <div className="stream">
              {rows.map((x, n) => (
                <button
                  key={x.id}
                  className={"event-row " + (x.id === a?.id ? "chosen" : "")}
                  onClick={() => {
                    pick(x.id);
                    copy("");
                  }}
                >
                  <span className="event-meta">
                    {numbers && <small>#{n + 1}</small>}
                    {times && <time>{clock(x.ts)}</time>}
                    <Badge s={x.severity} />
                  </span>
                  <span className={wrap ? "" : "ellipsis"}>
                    <Hit text={x.rule_description} term={search} />
                  </span>
                  <small>
                    <Hit
                      text={`${x.agent_name ?? "—"} · ${x.src_ip ?? "—"} · rule ${x.rule_id}`}
                      term={search}
                    />
                  </small>
                </button>
              ))}
            </div>
          ) : (
            <Empty title="No matching events" />
          )}
        </section>
        <section className="panel padded inspector">
          <div
            key={selected ?? "latest"}
            className={selected ? "inspector-reveal" : undefined}
          >
            {inspector}
          </div>
        </section>
      </div>
      {full && (
        <Modal title="Event inspector" onClose={() => expand(false)}>
          {inspector}
        </Modal>
      )}
    </>
  );
}
