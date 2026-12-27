import { useId, type CSSProperties } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { destinations, type Scene } from "../navigation";

/** Layered vector glass; specular edges stay sharp at every pixel density. */
export function GlassGlyph({ scene }: { scene: Scene }) {
  const id = useId().replace(/:/g, ""),
    face = `url(#face${id})`,
    edge = `url(#edge${id})`;
  return (
    <svg
      className="glass-glyph"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`face${id}`} x1=".12" y1="0" x2=".88" y2="1">
          <stop stopColor="white" stopOpacity=".91" />
          <stop offset=".29" stopColor="currentColor" stopOpacity=".94" />
          <stop offset=".62" stopColor="currentColor" stopOpacity=".45" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".19" />
        </linearGradient>
        <linearGradient id={`edge${id}`} x2=".23" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".56" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".46" />
        </linearGradient>
      </defs>
      <g fill={face} stroke={edge} strokeWidth="1.25" strokeLinejoin="round">
        {scene === "overview" && (
          <g transform="matrix(.88,-.12,.12,.88,0,5)">
            {[
              [5, 5],
              [25, 5],
              [5, 25],
              [25, 25],
            ].map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <rect
                  x={x + 1}
                  y={y + 2}
                  width="16"
                  height="16"
                  rx="4"
                  opacity=".42"
                />
                <rect x={x} y={y} width="16" height="16" rx="4" />
                <path
                  d={`M${x + 3} ${y + 5}q0-2 2-2h6`}
                  fill="none"
                  stroke="white"
                  strokeOpacity=".7"
                />
              </g>
            ))}
          </g>
        )}
        {scene === "feed" && (
          <>
            <path d="M6 12 36 8l6 4v23l-30 5-6-4z" opacity=".44" />
            <path d="m7 11 31-4v26l-31 5z" />
            <path
              d="m10 25 7-1 4-9 5 14 4-9 5-.6"
              stroke="#f1fffc"
              strokeWidth="2.4"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {scene === "incidents" && (
          <>
            {[11, 5, -1].map((offset, n) => (
              <path
                key={n}
                transform={`translate(0 ${offset})`}
                d="M4 19 21 9q2-1 4 0l18 9q2 1 0 3L26 31q-2 1-4 0L4 22q-2-1 0-3z"
                opacity={0.46 + n * 0.27}
              />
            ))}
            <path
              d="m11 18 11-6 10 5"
              fill="none"
              stroke="white"
              strokeOpacity=".76"
            />
          </>
        )}
        {scene === "map" && (
          <g transform="rotate(-18 24 24)">
            <circle cx="24" cy="24" r="17" />
            <ellipse cx="24" cy="24" rx="8" ry="17" fill="none" />
            <path d="M8 20q16 8 32 0M9 31q15 6 30 0" fill="none" />
            <ellipse
              cx="24"
              cy="24"
              rx="24"
              ry="6"
              fill="none"
              transform="rotate(-14 24 24)"
            />
            <circle cx="42" cy="17" r="2.3" fill="#f4fbff" />
          </g>
        )}
        {scene === "compare" && (
          <>
            <path d="m5 15 18-7v25L5 40z" />
            <path d="m25 14 18-7v25l-18 7z" />
            <path
              d="m11 23 5-2m14 0 7-3M13 30l2-1m16 0 6-3"
              stroke="white"
              strokeOpacity=".9"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </svg>
  );
}
export function GlassDock() {
  const { pathname } = useLocation();
  const index = Math.max(
    0,
    destinations.findIndex((d) => d[0] === pathname),
  );
  return (
    <nav className="glass-dock" aria-label="Workspace">
      <div className="dock-track" style={{ "--slot": index } as CSSProperties}>
        <span className="dock-lens" aria-hidden="true" />
        {destinations.map(([path, name, , scene]) => (
          <NavLink
            key={path}
            end
            to={path}
            className="dock-link"
            data-scene={scene}
            title={name}
          >
            <span className="dock-optic">
              <GlassGlyph scene={scene} />
            </span>
            <span className="dock-caption">{name}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
