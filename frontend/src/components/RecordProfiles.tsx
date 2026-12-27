import { colors, severities, type Alert, type Incident } from "../types";

export function LevelProfile({ rows }: { rows: Alert[] }) {
  if (!rows.length) return null;
  const n = Math.min(rows.length, 36),
    bars = Array.from({ length: n }, (_, i) => {
      const group = rows.slice(
        Math.floor((i * rows.length) / n),
        Math.floor(((i + 1) * rows.length) / n),
      );
      return group.reduce((peak, a) =>
        a.rule_level > peak.rule_level ? a : peak,
      );
    }).reverse();
  return (
    <div className="level-profile">
      <div>
        <strong>Signal levels</strong>
        <small>Oldest → newest</small>
      </div>
      <div
        className="profile-bars"
        role="img"
        aria-label={`Peak Wazuh level per record group; maximum ${Math.max(...bars.map((a) => a.rule_level))} out of 16`}
      >
        {bars.map((a, i) => (
          <span
            key={i}
            style={{
              height: `${Math.max(3, (a.rule_level / 16) * 100)}%`,
              backgroundColor: colors[a.severity],
            }}
          />
        ))}
      </div>
    </div>
  );
}
export function CaseProfile({ rows }: { rows: Incident[] }) {
  if (!rows.length) return null;
  const counts = severities.map(
    (s) => rows.filter((r) => r.final_severity === s).length,
  );
  return (
    <div className="case-profile">
      <span className="profile-title">Severity on this page</span>
      <div className="case-spectrum" aria-hidden="true">
        {severities.map((s, i) => (
          <i
            key={s}
            style={{
              width: `${(counts[i] * 100) / rows.length}%`,
              background: colors[s],
            }}
          />
        ))}
      </div>
      <div className="profile-key">
        {severities.map(
          (s, i) =>
            counts[i] > 0 && (
              <span key={s}>
                <i style={{ background: colors[s] }} />
                {s} <b>{counts[i]}</b>
              </span>
            ),
        )}
      </div>
    </div>
  );
}
