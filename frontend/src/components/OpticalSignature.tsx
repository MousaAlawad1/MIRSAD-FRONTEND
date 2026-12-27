import { memo, useId } from "react";
import type { Scene } from "../navigation";

// Decorative optical studies for the five workspaces, independent of telemetry.
export const OpticalSignature = memo(function OpticalSignature({
  scene,
}: {
  scene: Scene;
}) {
  const id = useId().replace(/:/g, ""),
    rim = `url(#rim${id})`,
    sheet = `url(#sheet${id})`;
  return (
    <svg
      className="optical-signature"
      viewBox="0 0 340 122"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`rim${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="currentColor" stopOpacity=".2" />
          <stop offset=".29" stopColor="#e8ffff" />
          <stop offset=".49" stopColor="currentColor" stopOpacity=".77" />
          <stop offset=".75" stopColor="#b3a6fd" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".19" />
        </linearGradient>
        <linearGradient id={`sheet${id}`} x1="0" y1="0" x2=".93" y2="1">
          <stop stopColor="#dfffff" stopOpacity=".33" />
          <stop offset=".24" stopColor="currentColor" stopOpacity=".09" />
          <stop offset=".67" stopColor="currentColor" stopOpacity=".02" />
          <stop offset="1" stopColor="#a2a6ff" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id={`bloom${id}`}>
          <stop stopColor="currentColor" stopOpacity=".21" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="173" cy="68" rx="158" ry="50" fill={`url(#bloom${id})`} />
      <g
        className="signature-object"
        stroke={rim}
        fill={sheet}
        strokeWidth="1.25"
        strokeLinejoin="round"
      >
        {Array.from({ length: scene === "map" ? 11 : 18 }, (_, i) => {
          const t = i / 17,
            s = Math.sin(t * Math.PI * 2);
          switch (scene) {
            case "overview":
              return (
                <rect
                  key={i}
                  x="-24"
                  y="-37"
                  width="48"
                  height="74"
                  rx="11"
                  transform={`translate(${67 + i * 11.5} ${61 - s * 8}) rotate(${-62 + t * 121}) skewX(-16)`}
                />
              );
            case "feed":
              return (
                <rect
                  key={i}
                  x="-5"
                  y={-13 - Math.sin(t * Math.PI * 2.5) ** 2 * 28}
                  width="10"
                  height={26 + Math.sin(t * Math.PI * 2.5) ** 2 * 56}
                  rx="4.5"
                  transform={`translate(${52 + i * 13.7} ${65 - s * 5}) rotate(20)`}
                />
              );
            case "incidents":
              return (
                <path
                  key={i}
                  d="m-69 0 57-23q6-2 12 0l68 19q6 2 0 5L8 24q-5 2-11 0l-65-20q-6-2-1-4z"
                  transform={`translate(${144 + i * 3.2} ${88 - i * 3.35}) rotate(-9)`}
                />
              );
            case "map":
              return (
                <ellipse
                  key={i}
                  cx="170"
                  cy="61"
                  rx={Math.max(5, Math.sin((i * Math.PI) / 10) * 61)}
                  ry="45"
                  transform={`rotate(${(i - 5) * 7 - 17} 170 61)`}
                />
              );
            case "compare": {
              const side = i < 9 ? -1 : 1,
                n = i % 9;
              return (
                <rect
                  key={i}
                  x="-23"
                  y="-32"
                  width="46"
                  height="64"
                  rx="8"
                  transform={`translate(${170 + side * (32 + n * 8.3)} ${61 + side * (n - 4) * 2}) skewY(${side * -18}) rotate(${side * 14})`}
                />
              );
            }
          }
        })}
      </g>
    </svg>
  );
});
