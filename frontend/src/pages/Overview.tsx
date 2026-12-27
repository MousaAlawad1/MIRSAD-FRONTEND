import { useState } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CircleAlert,
  Clock3,
  Focus,
  Layers3,
  ListFilter,
  Radio,
  ScanLine,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link, useNavigate } from "react-router-dom";
import { useApi } from "../services";
import {
  caseId,
  clock,
  colors,
  severities,
  type Overview as Data,
} from "../types";
import {
  Badge,
  Empty,
  Head,
  IncidentTable,
  Pending,
  Range,
} from "../components/ui";
import { SignalField } from "../components/SignalField";
export default function Overview() {
  const [hours, set] = useState(24),
    q = useApi<Data>(`/stats/overview?hours=${hours}`),
    nav = useNavigate(),
    d = q.data,
    i = d?.spotlight?.incident,
    a = d?.spotlight?.analysis;
  return (
    <>
      <Head
        index="01"
        kicker="SITUATIONAL OVERVIEW"
        title="Security,"
        accent="decoded."
        desc="Your environment, translated into actionable intelligence."
        actions={
          <div className="overview-actions">
            <Range hours={hours} onChange={set} />
            {i && (
              <Link className="priority-shortcut" to={`/incidents?id=${i.id}`}>
                <span>Priority case</span>
                <ArrowUpRight size={14} />
              </Link>
            )}
          </div>
        }
      />
      {!d ? (
        <Pending error={q.error} retry={q.refetch} />
      ) : (
        <>
          <div className="hero-grid">
            <SignalField
              field={d.field}
              alerts={d.alerts}
              incidents={d.incidents}
              onPick={(id) => nav(`/incidents?id=${id}`)}
            />
            <section className="spotlight panel">
              <div className="spot-top">
                <div className="micro violet">
                  <Sparkles size={15} /> INTELLIGENCE SPOTLIGHT
                </div>
                <svg
                  className="analysis-seal"
                  viewBox="0 0 46 38"
                  width="46"
                  height="38"
                  fill="none"
                  aria-hidden="true"
                >
                  <g stroke="#b8a4e9">
                    <ellipse
                      cx="23"
                      cy="19"
                      rx="19"
                      ry="7"
                      transform="rotate(-28 23 19)"
                    />
                    <ellipse
                      cx="23"
                      cy="19"
                      rx="19"
                      ry="7"
                      transform="rotate(32 23 19)"
                      opacity=".65"
                    />
                    <circle
                      cx="23"
                      cy="19"
                      r="13"
                      strokeDasharray="2 4"
                      opacity=".5"
                    />
                  </g>
                  <path
                    d="m23 12 2.3 4.7L30 19l-4.7 2.3L23 26l-2.3-4.7L16 19l4.7-2.3z"
                    fill="#e3d6ff"
                  />
                </svg>
              </div>
              {i ? (
                <>
                  <div className="case-line">
                    <Badge s={i.final_severity} />
                    <span className="mono dim">{caseId(i.id)}</span>
                  </div>
                  <h2>{i.title}</h2>
                  <p>
                    {a?.summary ??
                      `${i.alert_count} related alerts on ${i.agent_name ?? "an unidentified agent"}. Structured triage is not yet available.`}
                  </p>
                  <dl className="case-context">
                    <div>
                      <dt>Observed on</dt>
                      <dd>{i.agent_name ?? "Unknown agent"}</dd>
                    </div>
                    <div>
                      <dt>AI verdict</dt>
                      <dd>{a?.verdict ?? "Pending"}</dd>
                    </div>
                  </dl>
                  <div className="spot-confidence">
                    <div className="spot-meta">
                      <span>
                        <Focus size={14} />
                        {a
                          ? `${Math.round(a.confidence * 100)}% confidence`
                          : "Awaiting analysis"}
                      </span>
                      {i.mitre[0] && <span className="mono">{i.mitre[0]}</span>}
                    </div>
                    {a && (
                      <div className="confidence-track" aria-hidden="true">
                        <i style={{ width: `${a.confidence * 100}%` }} />
                      </div>
                    )}
                  </div>
                  <Link className="investigate" to={`/incidents?id=${i.id}`}>
                    Investigate incident <ArrowUpRight size={16} />
                  </Link>
                </>
              ) : (
                <Empty title="No incident in focus">
                  The highest-priority open incident appears here.
                </Empty>
              )}
            </section>
          </div>
          <div className="metric-strip">
            {[
              {
                label: "Incidents today",
                value: d.today,
                unit: "",
                note: "Since 00:00 UTC",
                Icon: Layers3,
                color: "cyan",
              },
              {
                label: "Critical incidents",
                value: d.critical,
                unit: "",
                note: "In selected window",
                Icon: CircleAlert,
                color: "critical-text",
              },
              {
                label: "Mean analysis time",
                value:
                  d.mean_ms === null
                    ? "—"
                    : d.mean_ms < 1
                      ? "<1"
                      : d.mean_ms < 1000
                        ? Math.round(d.mean_ms)
                        : (d.mean_ms / 1000).toFixed(2),
                unit: d.mean_ms === null ? "" : d.mean_ms < 1000 ? "ms" : "s",
                note: "Completed analyses",
                Icon: Clock3,
                color: "violet",
              },
              {
                label: "Noise reduction",
                value: d.ratio === null ? "—" : Number(d.ratio.toFixed(1)),
                unit: d.ratio === null ? "" : ":1",
                note: "Raw alerts per incident",
                Icon: ListFilter,
                color: "mint",
              },
            ].map((m) => (
              <div className="metric" key={m.label}>
                <div>
                  <m.Icon size={15} className={m.color} />
                  {m.label}
                </div>
                <strong>
                  {m.value}
                  <em>{m.unit}</em>
                </strong>
                <small>{m.note}</small>
              </div>
            ))}
          </div>
          <div className="section-heading">
            <span className="eyebrow">
              <span className="short-line" /> TELEMETRY
            </span>
            <span className="micro dim">UPDATED {clock(d.updated)} UTC</span>
          </div>
          <div className="analytics-grid">
            <section className="panel chart-panel">
              <div className="panel-head">
                <h2>Incident activity</h2>
                <Activity size={18} className="cyan" />
              </div>
              <p className="sub">
                Correlated incidents by first observation · UTC
              </p>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={d.trend}
                    margin={{ left: -25, right: 8, top: 10, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#27333a"
                      vertical={false}
                      strokeDasharray="3 5"
                    />
                    <XAxis
                      dataKey="time"
                      tickFormatter={(t) =>
                        hours > 24
                          ? new Date(t).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              timeZone: "UTC",
                            })
                          : clock(t).slice(0, 5)
                      }
                      tick={{ fill: "#9baeb7", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                      minTickGap={40}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: "#9baeb7", fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(s) => new Date(s).toUTCString()}
                      contentStyle={{
                        background: "#162129",
                        border: "1px solid #37434a",
                        borderRadius: 8,
                      }}
                    />
                    {severities.map((s) => (
                      <Area
                        key={s}
                        type="linear"
                        dataKey={s}
                        stackId="counts"
                        stroke={colors[s]}
                        fill={colors[s]}
                        fillOpacity={0.12}
                        isAnimationActive={false}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="legend">
                {severities.map((s) => (
                  <span key={s}>
                    <i className="dot" style={{ background: colors[s] }} />
                    {s} <b title="Matching incidents">{d.distribution[s]}</b>
                  </span>
                ))}
              </div>
            </section>
            <section className="panel sources">
              <div className="panel-head">
                <h2>Top sources</h2>
                <Radio size={17} className="dim" />
              </div>
              <p className="sub">Ranked by correlated incidents</p>
              {d.sources.length ? (
                d.sources.slice(0, 3).map((s, n) => (
                  <Link
                    key={s.ip}
                    to={`/incidents?q=${encodeURIComponent(s.ip)}`}
                    className="rank"
                  >
                    <small className="mono dim">0{n + 1}</small>
                    <div>
                      <div>
                        <span className="mono">{s.ip}</span>
                        <small className="rank-severity">{s.severity}</small>
                        <b>{s.count}</b>
                      </div>
                      <div className="rank-track">
                        <i
                          style={{
                            width: `${(100 * s.count) / d.sources[0].count}%`,
                            background: colors[s.severity],
                          }}
                        />
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <Empty title="No attributed sources" />
              )}
              <Link className="text-link" to="/map">
                Explore attack map <ArrowRight size={14} />
              </Link>
            </section>
          </div>
          <section className="panel list-panel">
            <div className="panel-head">
              <h2>Recent incidents</h2>
              <Link className="text-link" to="/incidents">
                All incidents <ArrowRight size={14} />
              </Link>
            </div>
            <IncidentTable rows={d.recent} />
          </section>
          <div className="endnote">
            <ScanLine size={14} /> MIRSAD / NEURAL OBSERVATORY{" "}
            <BrainCircuit size={14} />
          </div>
        </>
      )}
    </>
  );
}
