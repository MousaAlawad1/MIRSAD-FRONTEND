import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCheck,
  GitCompareArrows,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { api, useApi } from "../services";
import { CaseProfile } from "../components/RecordProfiles";
import {
  Badge,
  Empty,
  Head,
  IncidentTable,
  Modal,
  Pending,
  Range,
} from "../components/ui";
import {
  caseId,
  clock,
  severities,
  stamp,
  statuses,
  type Analysis,
  type Alert,
  type Incident,
  type Detail,
} from "../types";
export function Timeline({
  alerts,
  activeId,
}: {
  alerts: Alert[];
  activeId?: number;
}) {
  return (
    <div className="timeline">
      {alerts.map((a) => (
        <details key={a.id} data-playhead={a.id === activeId || undefined}>
          <summary>
            <time>{clock(a.ts)}</time>
            <span>
              {a.rule_description}
              <small>
                Rule {a.rule_id} · Level {a.rule_level}
                {a.id === activeId ? " · At playhead" : ""}
              </small>
            </span>
          </summary>
          <pre>{JSON.stringify(a.raw, null, 2)}</pre>
        </details>
      ))}
    </div>
  );
}
export function Assessment({ analysis: a }: { analysis: Analysis | null }) {
  if (!a)
    return (
      <Empty title="No analysis yet">
        The original Wazuh evidence is available below.
      </Empty>
    );
  return (
    <div className="assessment">
      <div className="micro violet">
        <Sparkles size={15} /> ADVISORY ASSESSMENT
      </div>
      <h3>{a.verdict}</h3>
      <p>{a.summary}</p>
      <p>{a.explanation}</p>
      <div className="meta-tags">
        <Badge s={a.severity} />
        <span>{Math.round(a.confidence * 100)}% confidence</span>
        <span>{a.model}</span>
        <span>{a.prompt_version}</span>
        <span>{stamp(a.created_at)} UTC</span>
      </div>
      {a.suggests_downgrade && (
        <p>Suggested downgrade only. The recorded severity is retained.</p>
      )}
      <h4>Evidence checks</h4>
      {a.evidence.map((e, n) => (
        <div className="evidence" key={n}>
          <span className="mono">
            {e.field}: {e.value}
          </span>
          <span>{e.verified ? "✓ Verified" : "Unverified"}</span>
        </div>
      ))}
      {a.mitre.length > 0 && <p>MITRE · {a.mitre.join(", ")}</p>}
      <h4>Recommended actions</h4>
      <ul>
        {a.actions.map((x, n) => (
          <li key={n}>{x}</li>
        ))}
      </ul>
    </div>
  );
}
function Inspector({ id, onClose }: { id: number; onClose: () => void }) {
  const q = useApi<Detail>(`/incidents/${id}`),
    qc = useQueryClient();
  const m = useMutation({
    mutationFn: ({ status }: { status?: string }) =>
      status
        ? api(`/incidents/${id}`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
          })
        : api(`/incidents/${id}/analyze`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const i = q.data?.incident;
  return (
    <Modal title={caseId(id)} onClose={onClose}>
      {!q.data || !i ? (
        <Pending retry={q.refetch} error={q.error} />
      ) : (
        <>
          <div className="case-line">
            <Badge s={i.final_severity} />
            <span className="micro">{i.category}</span>
          </div>
          <h2>{i.title}</h2>
          <div className="facts">
            {[
              ["Source", i.src_ip],
              ["Agent", i.agent_name],
              ["First seen · UTC", stamp(i.first_seen)],
              ["Last seen · UTC", stamp(i.last_seen)],
              ["Related alerts", i.alert_count],
              ["MITRE", i.mitre.join(", ")],
            ].map(([k, v]) => (
              <div key={k}>
                <small>{k}</small>
                <b>{v || "—"}</b>
              </div>
            ))}
          </div>
          <div className="toolbar">
            <label>
              Status{" "}
              <select
                aria-label="Incident status"
                value={i.status}
                disabled={m.isPending}
                onChange={(e) => m.mutate({ status: e.target.value })}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <button
              className="btn"
              disabled={m.isPending}
              onClick={() => m.mutate({})}
            >
              <Sparkles size={14} />
              {m.isPending ? "Processing…" : "Analyze incident"}
            </button>
            <Link className="text-link" to={`/compare?id=${id}`}>
              <GitCompareArrows size={14} />
              Compare
            </Link>
          </div>
          {m.error && <p role="alert">{m.error.message}</p>}
          {m.isSuccess && (
            <p className="success" role="status">
              <CheckCheck size={15} /> Incident updated
            </p>
          )}
          <Assessment analysis={q.data.analysis} />
          <h3 className="block-title">
            Raw alert timeline <small>UTC</small>
          </h3>
          <Timeline alerts={q.data.alerts} />
        </>
      )}
    </Modal>
  );
}
export default function Incidents() {
  const [p, setP] = useSearchParams(),
    [hours, setHours] = useState(168),
    [sev, setSev] = useState(""),
    [status, setStatus] = useState(""),
    [cat, setCat] = useState(""),
    [cursors, page] = useState<number[]>([]);
  const text = p.get("q") ?? "",
    id = Number(p.get("id"));
  const args = new URLSearchParams({
    q: text,
    severity: sev,
    status,
    category: cat,
    hours: String(hours),
    limit: "15",
  });
  if (cursors.length) args.set("cursor", String(cursors.at(-1)));
  const q = useApi<{
    items: Incident[];
    next_cursor: number | null;
    categories: string[];
  }>(`/incidents?${args}`);
  function reset() {
    setSev("");
    setStatus("");
    setCat("");
    setHours(168);
    setP({});
    page([]);
  }
  return (
    <>
      <Head
        index="03"
        kicker="INVESTIGATION DESK"
        title="Incident"
        accent="register."
        desc="Follow a correlated case from its first signal to an analyst decision."
        actions={
          <Range
            hours={hours}
            onChange={(v) => {
              setHours(v);
              page([]);
            }}
          />
        }
      />
      <section className="panel list-panel">
        <div className="toolbar">
          <label className="search">
            <Search size={15} />
            <input
              aria-label="Search incidents"
              placeholder="Search ID, source, agent…"
              value={text}
              onChange={(e) => {
                setP(e.target.value ? { q: e.target.value } : {}, {
                  replace: true,
                });
                page([]);
              }}
            />
          </label>
          {[
            [sev, setSev, "Severity", severities],
            [status, setStatus, "Status", statuses],
            [cat, setCat, "Category", q.data?.categories ?? []],
          ].map((v, n) => {
            const [value, set, label, opts] = v as [
              string,
              (x: string) => void,
              string,
              string[],
            ];
            return (
              <select
                key={n}
                aria-label={label}
                value={value}
                onChange={(e) => {
                  set(e.target.value);
                  page([]);
                }}
              >
                <option value="">All {label.toLowerCase()}</option>
                {opts.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            );
          })}
          <button
            className="icon-btn"
            aria-label="Reset filters"
            onClick={reset}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        {q.data ? (
          <>
            <CaseProfile rows={q.data.items} />
            <IncidentTable rows={q.data.items} extended />
            <div className="pagination">
              <span>
                Page {cursors.length + 1} · {q.data.items.length} records
              </span>
              <button
                className="btn"
                disabled={!cursors.length}
                onClick={() => page((c) => c.slice(0, -1))}
              >
                Previous
              </button>
              <button
                className="btn"
                disabled={!q.data.next_cursor}
                onClick={() => page((c) => [...c, q.data!.next_cursor!])}
              >
                Next <ArrowRight size={13} />
              </button>
            </div>
          </>
        ) : (
          <Pending error={q.error} retry={q.refetch} />
        )}
      </section>
      {id > 0 && (
        <Inspector
          id={id}
          onClose={() => {
            const next = new URLSearchParams(p);
            next.delete("id");
            setP(next);
          }}
        />
      )}
    </>
  );
}
