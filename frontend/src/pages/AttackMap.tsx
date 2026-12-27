import { useMemo, useState } from "react";
import { geoEqualEarth, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { Crosshair, Minus, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useApi } from "../services";
import { Badge, Empty, Head, Pending, Range } from "../components/ui";
import { caseId, colors, severities, type Source } from "../types";
const projection = geoEqualEarth().scale(142).translate([410, 205]),
  path = geoPath(projection),
  topo = world as unknown as Topology<{ countries: GeometryCollection }>,
  countries = feature(topo, topo.objects.countries).features.map((c) => ({
    id: c.id,
    d: path(c) ?? "",
  }));
export default function AttackMap() {
  const [hours, setHours] = useState(24),
    [sev, filter] = useState(""),
    [ip, pick] = useState(""),
    [zoom, z] = useState(1),
    [pan, move] = useState([0, 0]);
  const q = useApi<Source[]>(`/map/sources?hours=${hours}&severity=${sev}`),
    sources = useMemo(() => q.data ?? [], [q.data]),
    s = sources.find((x) => x.ip === ip) ?? sources[0];
  return (
    <>
      <Head
        index="04"
        kicker="GEOGRAPHIC INTELLIGENCE"
        title="Source"
        accent="atlas."
        desc="Explore observed sources and the incidents associated with them."
        actions={<Range hours={hours} onChange={setHours} />}
      />
      <div className="map-grid">
        <section className="panel atlas">
          <div className="panel-head">
            <div className="micro cyan">
              <Crosshair size={15} /> GEOGRAPHIC FIELD
            </div>
            <select
              aria-label="Source severity"
              value={sev}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All severities</option>
              {severities.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <svg
            viewBox="0 0 820 415"
            aria-label="World map of attributed source locations"
            onPointerDown={(e) => {
              if ((e.target as Element).closest("[role=button]")) return;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                const k = 820 / e.currentTarget.clientWidth;
                move(([x, y]) => [x + e.movementX * k, y + e.movementY * k]);
              }
            }}
          >
            <defs>
              <linearGradient
                id="land-glass"
                x1="0"
                y1="0"
                x2=".4"
                y2="1"
                gradientUnits="objectBoundingBox"
              >
                <stop stopColor="#496c88" />
                <stop offset=".53" stopColor="#314e65" />
                <stop offset="1" stopColor="#243950" />
              </linearGradient>
            </defs>
            <g
              transform={`translate(${410 + pan[0]} ${205 + pan[1]}) scale(${zoom}) translate(-410 -205)`}
            >
              <path
                d={path(geoGraticule10()) ?? ""}
                fill="none"
                stroke="#24373e"
                strokeWidth=".6"
              />
              {countries.map((c, n) => (
                <path
                  key={n}
                  d={c.d}
                  fill="url(#land-glass)"
                  stroke="#152736"
                  strokeWidth=".65"
                />
              ))}
              {sources
                .filter((x) => x.geo)
                .map((x) => {
                  const [px, py] = projection([x.geo!.lon, x.geo!.lat])!;
                  return (
                    <g
                      key={x.ip}
                      role="button"
                      tabIndex={0}
                      aria-label={`Select ${x.ip}`}
                      onClick={() => pick(x.ip)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          pick(x.ip);
                        }
                      }}
                    >
                      <title>
                        {x.ip} · {x.geo!.country}
                        {x.geo!.lab ? " (illustrative LAB)" : ""}
                      </title>
                      <circle
                        cx={px}
                        cy={py}
                        r={s?.ip === x.ip ? 10 : 7}
                        fill="none"
                        stroke={colors[x.severity]}
                      />
                      <circle cx={px} cy={py} r="4" fill={colors[x.severity]} />
                      {s?.ip === x.ip && (
                        <g
                          transform={`translate(${px},${py})`}
                          pointerEvents="none"
                          aria-hidden="true"
                        >
                          <circle
                            className="atlas-echo"
                            r="12"
                            fill="none"
                            stroke="#b5d7ff"
                          />
                          <path
                            className="atlas-reticle"
                            d="M-18 -9v-9h9m18 0h9v9m0 18v9h-9m-18 0h-9v-9"
                            fill="none"
                            stroke="#b9f4ea"
                            strokeWidth="1.2"
                          />
                          <g
                            transform={`translate(${px > 550 ? -128 : 22},-13)`}
                          >
                            <rect
                              width="106"
                              height="23"
                              fill="#10212bdd"
                              rx="3"
                              stroke="#60878b"
                            />
                            <text
                              x="7"
                              y="15"
                              fill="#c0eee9"
                              fontFamily="var(--mono)"
                              fontSize="10"
                            >
                              {x.geo!.lab ? "LAB" : "GEO"} · {x.count} cases
                            </text>
                          </g>
                        </g>
                      )}
                    </g>
                  );
                })}
            </g>
          </svg>
          <div className="map-foot">
            <span className="micro">
              EQUAL EARTH / {sources.filter((x) => x.geo).length} LOCATED
              SOURCES
            </span>
            <div>
              {[
                [Plus, () => z(Math.min(4, zoom + 0.4)), "Zoom in"],
                [Minus, () => z(Math.max(1, zoom - 0.4)), "Zoom out"],
                [
                  Crosshair,
                  () => {
                    z(1);
                    move([0, 0]);
                  },
                  "Reset map",
                ],
              ].map((v, i) => {
                const [Icon, fn, title] = v as [
                  typeof Plus,
                  () => void,
                  string,
                ];
                return (
                  <button
                    className="icon-btn"
                    key={i}
                    aria-label={title}
                    onClick={fn}
                  >
                    <Icon size={15} />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
        <section className="panel padded">
          <div className="micro violet">SOURCE INSPECTOR</div>
          {!q.data ? (
            <Pending error={q.error} retry={q.refetch} />
          ) : s ? (
            <div className="source-reading" key={s.ip}>
              <h2 className="mono">{s.ip}</h2>
              <Badge s={s.severity} />
              <h4>Location evidence</h4>
              <p>
                {s.geo
                  ? `${s.geo.country} · ${s.geo.lat}, ${s.geo.lon}`
                  : "No verified location available."}
              </p>
              {s.geo && (
                <small>
                  {s.geo.lab ? "LAB · Illustrative coordinates only. " : ""}
                  {s.geo.attribution}
                </small>
              )}
              <h4>{s.count} related incidents</h4>
              <div className="link-list">
                {s.incidents.map((i) => (
                  <Link key={i} to={`/incidents?id=${i}`}>
                    {caseId(i)} ↗
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Empty title="No observed sources" />
          )}
        </section>
      </div>
      <section className="panel padded">
        <h2>Source index</h2>
        <p className="sub">Includes private and unattributed addresses.</p>
        <div className="source-index">
          {sources.map((x) => (
            <button
              aria-pressed={s?.ip === x.ip}
              className="btn"
              key={x.ip}
              onClick={() => pick(x.ip)}
            >
              {x.ip} · {x.count}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
