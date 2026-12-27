import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  ChevronDown,
  Clock3,
  Inbox,
  RefreshCw,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { destinationFor } from "../navigation";
import { OpticalSignature } from "./OpticalSignature";
import type { ReactNode } from "react";
import { caseId, stamp, type Incident, type Severity } from "../types";
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        <Dialog.Content className="modal" aria-describedby={undefined}>
          <header>
            <div>
              <span className="eyebrow">INVESTIGATION WORKSPACE</span>
              <Dialog.Title>{title}</Dialog.Title>
            </div>
            <Dialog.Close className="icon-btn" aria-label="Close dialog">
              <X size={18} />
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Badge({ s }: { s: Severity }) {
  return (
    <span className={"badge " + s.toLowerCase()}>
      <i />
      {s}
    </span>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox size={23} />
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}
export function Pending({
  error,
  retry,
}: {
  error?: Error | null;
  retry?: () => void;
}) {
  return (
    <div role="status" className="empty">
      <RefreshCw size={22} className={error ? "" : "spin"} />
      <strong>
        {error ? "Workspace data unavailable" : "Reading observatory data…"}
      </strong>
      {error && (
        <>
          <p>{error.message}. Check that the MIRSAD backend is running.</p>
          <button className="btn" onClick={retry}>
            Try again
          </button>
        </>
      )}
    </div>
  );
}
export function Range({
  hours,
  onChange,
}: {
  hours: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="range">
      <Clock3 size={15} />
      <select
        aria-label="Time range"
        value={hours}
        onChange={(e) => onChange(+e.target.value)}
      >
        {[1, 6, 24, 168].map((n) => (
          <option key={n} value={n}>
            {n === 168 ? "Last 7 days" : `Last ${n} hour${n === 1 ? "" : "s"}`}
          </option>
        ))}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}
export function Head({
  index,
  kicker,
  title,
  accent,
  desc,
  actions,
}: {
  index: string;
  kicker: string;
  title: string;
  accent?: string;
  desc: string;
  actions?: ReactNode;
}) {
  const { pathname } = useLocation();
  const scene = destinationFor(pathname)[3];
  return (
    <div className="page-head">
      <div className="head-copy">
        <div className="eyebrow">
          <span className="head-index">{index}</span> {kicker.toLowerCase()}
        </div>
        <h1>
          {title}
          {accent && <span> {accent}</span>}
        </h1>
        <p>{desc}</p>
      </div>
      <OpticalSignature scene={scene} />
      {actions && <div className="head-actions">{actions}</div>}
    </div>
  );
}
export function IncidentTable({
  rows,
  extended = false,
}: {
  rows: Incident[];
  extended?: boolean;
}) {
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Incident / description</th>
            <th>Severity</th>
            <th>Last seen · UTC</th>
            <th>Source / agent</th>
            <th>{extended ? "Category" : "MITRE technique"}</th>
            <th>Status</th>
            {extended && (
              <>
                <th>First seen · UTC</th>
                <th>Alerts</th>
                <th>Verdict</th>
              </>
            )}
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i.id}>
              <td>
                <Link to={`/incidents?id=${i.id}`}>
                  <small className="mono cyan">{caseId(i.id)}</small>
                  <strong>{i.title}</strong>
                </Link>
              </td>
              <td>
                <Badge s={i.final_severity} />
              </td>
              <td className="mono">{stamp(i.last_seen)}</td>
              <td>
                <span className="mono">{i.src_ip ?? "—"}</span>
                <small>{i.agent_name ?? "Unknown agent"}</small>
              </td>
              <td>{extended ? i.category : i.mitre.join(", ") || "—"}</td>
              <td>{i.status}</td>
              {extended && (
                <>
                  <td className="mono">{stamp(i.first_seen)}</td>
                  <td>{i.alert_count}</td>
                  <td>{i.verdict ?? "Pending"}</td>
                </>
              )}
              <td>
                <Link
                  className="icon-btn"
                  aria-label={`Investigate ${caseId(i.id)}`}
                  to={`/incidents?id=${i.id}`}
                >
                  <ArrowUpRight size={16} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty title="No matching incidents">
      Adjust the filters or ingest a Wazuh alert.
    </Empty>
  );
}
