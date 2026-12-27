import { memo, useEffect, useId, useMemo, useRef, useState } from "react";
import { caseId, colors, type Incident } from "../types";

// Orthographic graticule for the abstract processing core (not a geographic map).
const CX = 345,
  CY = 122,
  R = 48;
function project(lat: number, lon: number) {
  const phi = (lat * Math.PI) / 180,
    theta = (lon * Math.PI) / 180,
    tilt = 0.3,
    roll = -0.27;
  const x = Math.cos(phi) * Math.sin(theta),
    y = Math.sin(phi),
    z = Math.cos(phi) * Math.cos(theta);
  const yp = y * Math.cos(tilt) - z * Math.sin(tilt);
  return [
    CX + R * (x * Math.cos(roll) - yp * Math.sin(roll)),
    CY - R * (x * Math.sin(roll) + yp * Math.cos(roll)),
    y * Math.sin(tilt) + z * Math.cos(tilt),
  ];
}
function surface(sample: (n: number) => number[]) {
  let d = "",
    drawing = false;
  for (let n = 0; n <= 120; n++) {
    const [x, y, z] = sample(n / 120);
    if (z < 0) {
      drawing = false;
      continue;
    }
    d += `${drawing ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)} `;
    drawing = true;
  }
  return d;
}
const mesh = [
  ...Array.from({ length: 12 }, (_, n) =>
    surface((t) => project(-90 + t * 180, n * 30 + 13)),
  ),
  ...Array.from({ length: 11 }, (_, n) =>
    surface((t) => project(-75 + n * 15, t * 360 - 180)),
  ),
];
function strands(incident: Incident, k: number, count: number) {
  const n = Math.min(incident.alert_count, 48),
    y = CY + (k - (count - 1) / 2) * 42;
  return {
    y,
    id: incident.id,
    output: `M ${CX + 40} ${CY + (k - (count - 1) / 2) * 7} C 466 ${CY}, 480 ${y}, 562 ${y} H 582`,
    inputs: Array.from({ length: n }, (_, j) => {
      const f = (j + 0.5) / n,
        a = f * 2 * Math.PI + k * 1.7,
        x = 20 + (52 * (1 + Math.cos(a * 1.5))) / 2,
        sy = y + 18 * Math.sin(a) + 6 * Math.cos(3 * a);
      return {
        x,
        sy,
        d: `M ${x.toFixed(1)} ${sy.toFixed(1)} C 135 ${(sy + Math.sin(a + k) * 34).toFixed(1)}, 164 ${(CY + 78 * Math.sin(a + 1.2)).toFixed(1)}, 216 ${(CY + 39 * Math.sin(a + k * 0.3)).toFixed(1)} S 273 ${CY + 14 * Math.cos(a)}, ${CX - 30} ${CY + 10 * Math.sin(a)}`,
      };
    }),
  };
}

type Props = {
  rows: Incident[];
  selected: number | null;
  playing: boolean;
  onPick: (id: number) => void;
};
export const CorrelationScope = memo(function CorrelationScope({
  rows,
  selected,
  playing,
  onPick,
}: Props) {
  const uid = "scope" + useId().replace(/:/g, ""),
    paint = (name: string) => `url(#${uid}-${name})`,
    ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(true),
    [tabVisible, setTabVisible] = useState(!document.hidden),
    [hovered, setHovered] = useState<number | null>(null);
  useEffect(() => {
    const stage = ref.current?.parentElement;
    if (!stage) return;
    let observing = true;
    // The HTML stage has a stable box even when the SVG or its parent animates.
    // Refresh both gates on resume, including after a browser restores the tab.
    const sync = () => {
      setTabVisible(!document.hidden);
      const r = stage.getBoundingClientRect();
      setVisible(
        r.bottom > 0 &&
          r.top < innerHeight &&
          r.right > 0 &&
          r.left < innerWidth,
      );
    };
    const io = new IntersectionObserver((entries) => {
      if (observing && entries.length)
        setVisible(entries[entries.length - 1].isIntersecting);
    });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pageshow", sync);
    sync();
    io.observe(stage);
    return () => {
      observing = false;
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [playing]);
  const geometry = useMemo(
    () => rows.map((r, k) => strands(r, k, rows.length)),
    [rows],
  );
  const focus = selected ?? hovered;
  return (
    <svg
      ref={ref}
      className="scope-svg"
      viewBox="0 0 720 242"
      role="group"
      aria-label="Correlation diagram: alert strands enter the grouping core and emerge as incidents"
      data-running={playing && visible && tabVisible}
    >
      <defs>
        <linearGradient
          id={`${uid}-in`}
          x1="0"
          x2="1"
          y1="0"
          y2="0"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#4fa6bb" stopOpacity=".29" />
          <stop offset=".43" stopColor="#48dfeb" />
          <stop offset="1" stopColor="#adfaf0" />
        </linearGradient>
        <linearGradient
          id={`${uid}-out`}
          gradientUnits="userSpaceOnUse"
          x1={CX}
          x2="582"
          y1="0"
          y2="0"
        >
          <stop stopColor="#7aeeee" />
          <stop offset=".45" stopColor="#94b5ff" />
          <stop offset="1" stopColor="#bc9bff" />
        </linearGradient>
        <radialGradient id={`${uid}-aura`}>
          <stop stopColor="#61edff" stopOpacity=".31" />
          <stop offset=".53" stopColor="#178da9" stopOpacity=".18" />
          <stop offset="1" stopColor="#102c41" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-sphere`} cx="37%" cy="29%" r="80%">
          <stop stopColor="#227c85" />
          <stop offset=".5" stopColor="#15444f" />
          <stop offset=".86" stopColor="#15293f" />
          <stop offset="1" stopColor="#5093aa" />
        </radialGradient>
        <pattern
          id={`${uid}-grid`}
          width="24"
          height="24"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M24 0H0V24"
            fill="none"
            stroke="#73a9b7"
            strokeOpacity=".075"
          />
          <circle r="1" fill="#6294a0" opacity=".38" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="718" height="240" rx="5" fill={paint("grid")} />
      <g aria-hidden="true">
        <path
          d="M18 122H701"
          stroke="#87c4c6"
          opacity=".15"
          strokeDasharray="2 6"
        />
        <circle cx={CX} cy={CY} r="115" fill={paint("aura")} />
        <path
          d="M12 28V12h16m664 0h16v16M12 214v16h16m664 0h16v-16"
          fill="none"
          stroke="#55818d"
          opacity=".65"
        />
        <path d="M345 18v17m0 172v17" stroke="#6296a0" strokeDasharray="1 3" />
      </g>
      {geometry.map(({ id, y, inputs, output }, k) => (
        <g
          key={id}
          className="scope-bundle"
          data-focus={focus === id || undefined}
          data-muted={focus !== null && focus !== id}
        >
          {inputs.map(({ x, sy, d }, j) => (
            <g key={j} aria-hidden="true">
              <path
                d={d}
                fill="none"
                stroke={paint("in")}
                opacity={0.21 + (j % 5) * 0.09}
                strokeWidth={j % 6 === 0 ? 1.35 : 0.85}
              />
              {j % 3 === 0 && (
                <circle cx={x} cy={sy} r={1.25} fill="#92f4e9" opacity=".8" />
              )}
              {j % 15 === 0 && (
                <path
                  className="scope-packet instrument-motion"
                  d={d}
                  pathLength="100"
                  style={{ animationDelay: `${-1.3 * k - j * 0.13}s` }}
                />
              )}
            </g>
          ))}
          <path
            d={output}
            fill="none"
            stroke={paint("out")}
            strokeWidth="8"
            opacity=".07"
          />
          <path
            d={output}
            fill="none"
            stroke={paint("out")}
            strokeWidth="1.7"
          />
          <path
            className="scope-packet outbound instrument-motion"
            d={output}
            pathLength="100"
            style={{ animationDelay: `${-k * 1.1}s` }}
          />
          <g
            className="node scope-endpoint"
            role="button"
            tabIndex={0}
            aria-label={`Investigate ${caseId(id)}, ${rows[k].alert_count} alerts`}
            onClick={() => onPick(id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPick(id);
              }
            }}
            onMouseEnter={() => setHovered(id)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(id)}
            onBlur={() => setHovered(null)}
          >
            <title>
              {rows[k].title} · {rows[k].final_severity} · {rows[k].alert_count}{" "}
              alerts
            </title>
            <rect
              x="575"
              y={y - 17}
              width="122"
              height="34"
              rx="5"
              fill="#121c2a"
              stroke={focus === id ? "#9da3d3" : "#344053"}
            />
            <path
              d={`M585 ${y - 4}l4 4-4 4-4-4z`}
              fill={colors[rows[k].final_severity]}
            />
            <text x="599" y={y + 4} className="scope-case-id">
              {caseId(id)}
            </text>
            <path d={`M680 ${y - 3}l3 3-3 3`} fill="none" stroke="#9babbf" />
          </g>
        </g>
      ))}
      <g aria-hidden="true" pointerEvents="none">
        <circle
          cx={CX}
          cy={CY}
          r="72"
          fill="none"
          stroke="#669ca9"
          opacity=".22"
          strokeDasharray="1 4"
        />
        <circle
          className="scope-dial instrument-motion"
          cx={CX}
          cy={CY}
          r="62"
          fill="none"
          stroke="#8acbd9"
          strokeWidth="1.5"
          strokeDasharray="46 6 2 16 4 24"
          opacity=".7"
        />
        <circle
          cx={CX}
          cy={CY}
          r="53"
          fill="none"
          stroke="#7be9e9"
          opacity=".38"
        />
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill={paint("sphere")}
          stroke="#a7f3ef"
          strokeWidth="1.2"
        />
        {mesh.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={i % 4 === 0 ? "#bcfff7" : "#66ced3"}
            opacity=".64"
            strokeWidth=".85"
            fill="none"
          />
        ))}
        <g transform={`rotate(-28 ${CX} ${CY})`}>
          <ellipse
            cx={CX}
            cy={CY}
            rx="73"
            ry="17"
            stroke="#a4e4f1"
            strokeWidth="1.3"
            opacity=".77"
            fill="none"
          />
          <circle cx={CX + 72} cy={CY - 2} r="2.7" fill="#d2ffff" />
        </g>
        <g className="scope-caption">
          <text x="25" y="27">
            01 / INPUT
          </text>
          <text x={CX} y="27" textAnchor="middle">
            02 / CORRELATE
          </text>
          <text x="691" y="27" textAnchor="end">
            03 / INCIDENTS
          </text>
        </g>
        <g className="scope-calibration" stroke="#67909f">
          {Array.from({ length: 63 }, (_, n) => (
            <path
              key={n}
              d={`M${31 + n * 10.6} 225v-${n % 5 === 0 ? 5 : 2}`}
              opacity={n % 5 === 0 ? 0.65 : 0.3}
            />
          ))}
        </g>
      </g>
    </svg>
  );
});
