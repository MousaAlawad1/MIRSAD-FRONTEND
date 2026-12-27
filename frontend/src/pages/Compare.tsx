import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { GitMerge, Layers3 } from "lucide-react";
import { EvidenceSequence } from "../components/EvidenceSequence";
import { useApi } from "../services";
import { Badge, Empty, Head, Pending } from "../components/ui";
import { caseId, type Detail, type Incident } from "../types";
import { Assessment, Timeline } from "./Incidents";
function Pair({ id }: { id: number }) {
  const [active, setActive] = useState<number>();
  const q = useApi<Detail>(`/incidents/${id}`);
  if (!q.data) return <Pending error={q.error} retry={q.refetch} />;
  const { incident: i, alerts, analysis } = q.data;
  return (
    <>
      <EvidenceSequence
        key={i.id}
        id={i.id}
        alerts={alerts}
        onRecordChange={setActive}
      />
      <div className="comparison">
        <section className="panel padded">
          <div className="micro">
            <Layers3 size={15} /> WAZUH / SOURCE RECORDS
          </div>
          <h2>Original alerts</h2>
          <p className="sub">
            {i.agent_name ?? "Unknown agent"} · {i.src_ip ?? "No source IP"} ·
            UTC
          </p>
          <Timeline alerts={alerts} activeId={active} />
        </section>
        <section className="panel padded">
          <div className="micro violet">
            <GitMerge size={15} /> MIRSAD / CORRELATED CASE
          </div>
          <h2>{i.title}</h2>
          <div className="case-line">
            <Badge s={i.final_severity} />
            <span>{i.status}</span>
            <span className="mono">{caseId(id)}</span>
          </div>
          <Assessment analysis={analysis} />
        </section>
      </div>
    </>
  );
}
export default function Compare() {
  const [p, set] = useSearchParams(),
    q = useApi<{ items: Incident[] }>("/incidents?limit=100"),
    id = Number(p.get("id")) || q.data?.items[0]?.id;
  return (
    <>
      <Head
        index="05"
        kicker="CORRELATION STUDY"
        title="From alerts"
        accent="to intelligence."
        desc="Trace a single incident back to the Wazuh evidence behind it."
      />
      {!q.data ? (
        <Pending error={q.error} retry={q.refetch} />
      ) : id ? (
        <>
          <label className="select-case">
            Selected incident{" "}
            <select value={id} onChange={(e) => set({ id: e.target.value })}>
              {!q.data.items.some((i) => i.id === id) && (
                <option value={id}>{caseId(id)}</option>
              )}
              {q.data.items.map((i) => (
                <option key={i.id} value={i.id}>
                  {caseId(i.id)} · {i.title}
                </option>
              ))}
            </select>
          </label>
          <Pair id={id} />
        </>
      ) : (
        <Empty title="No incident to compare">
          Ingest related Wazuh records to see their transformation.
        </Empty>
      )}
    </>
  );
}
