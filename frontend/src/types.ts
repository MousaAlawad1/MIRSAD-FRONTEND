export type Severity = "Low" | "Medium" | "High" | "Critical";
export const severities: Severity[] = ["Low", "Medium", "High", "Critical"];
export const colors: Record<Severity, string> = {
  Low: "#61d3b4",
  Medium: "#ebc270",
  High: "#f5996d",
  Critical: "#f17889",
};
export const statuses = ["New", "Investigating", "Resolved", "False Positive"];
export interface Incident {
  id: number;
  title: string;
  first_seen: string;
  last_seen: string;
  status: string;
  category: string;
  agent_name: string | null;
  src_ip: string | null;
  alert_count: number;
  final_severity: Severity;
  wazuh_severity: Severity;
  max_level: number;
  is_demo: boolean;
  verdict: string | null;
  mitre: string[];
}
export interface Alert {
  id: number;
  incident_id: number;
  ts: string;
  agent_name: string | null;
  src_ip: string | null;
  rule_id: string;
  rule_level: number;
  severity: Severity;
  category: string;
  rule_description: string;
  raw: Record<string, unknown>;
  is_demo: boolean;
}
export interface Analysis {
  verdict: string;
  severity: Severity;
  summary: string;
  confidence: number;
  explanation: string;
  actions: string[];
  mitre: string[];
  evidence: { field: string; value: string; verified: boolean }[];
  model: string;
  prompt_version: string;
  created_at: string;
  suggests_downgrade: boolean;
  latency_ms: number;
  is_demo: boolean;
}
export interface Detail {
  incident: Incident;
  alerts: Alert[];
  analysis: Analysis | null;
}
export interface Source {
  ip: string;
  count: number;
  severity: Severity;
  geo: null | {
    country: string;
    lat: number;
    lon: number;
    lab: boolean;
    attribution: string;
  };
  incidents: number[];
}
export interface Overview {
  alerts: number;
  incidents: number;
  today: number;
  critical: number;
  mean_ms: number | null;
  ratio: number | null;
  field: Incident[];
  spotlight: Detail | null;
  recent: Incident[];
  trend: ({ time: string } & Record<Severity, number>)[];
  distribution: Record<Severity, number>;
  sources: Source[];
  updated: string;
}
export const caseId = (n: number) => `INC-${String(n).padStart(4, "0")}`;
export const clock = (s: string) =>
  new Date(s).toLocaleTimeString("en-GB", { timeZone: "UTC", hour12: false });
export const stamp = (s: string) =>
  new Date(s).toLocaleString("en-GB", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
