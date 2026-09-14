import { campusZones, statusToken } from "@/data/campus";

/**
 * Lightweight spatial visualisation used on mobile, reduced-motion, and while
 * the WebGL scene is loading. Isometric SVG — no GPU cost.
 */
export function CampusSceneFallback({ animated = true }: { animated?: boolean }) {
  const links: [string, string][] = [
    ["library", "main-mess"],
    ["main-mess", "block-32"],
    ["block-32", "block-34"],
    ["library", "student-centre"],
    ["student-centre", "main-ground"],
    ["main-ground", "block-34"],
    ["sports-complex", "student-centre"],
    ["sports-complex", "library"],
  ];
  const byId = (id: string) => campusZones.find((z) => z.id === id)!;
  const px = (v: number) => v * 100;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label="Abstract campus map showing live zone activity"
    >
      <defs>
        <radialGradient id="cp-glow" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#1d3a63" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#0b0e14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill="#0b0e14" />
      <rect width="100" height="100" fill="url(#cp-glow)" />
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={i} stroke="#2a3purple" />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <g key={`g-${i}`}>
          <line x1={i * 10} y1="0" x2={i * 10} y2="100" stroke="#16202f" strokeWidth="0.2" />
          <line x1="0" y1={i * 10} x2="100" y2={i * 10} stroke="#16202f" strokeWidth="0.2" />
        </g>
      ))}
      {links.map(([a, b], i) => {
        const za = byId(a);
        const zb = byId(b);
        return (
          <line
            key={i}
            x1={px(za.x)}
            y1={px(za.y)}
            x2={px(zb.x)}
            y2={px(zb.y)}
            stroke="#3f6fa3"
            strokeOpacity="0.4"
            strokeWidth="0.35"
          />
        );
      })}
      {campusZones.map((zone) => {
        const color = statusToken[zone.status].color;
        const w = zone.footprint[0] * 1.8;
        const h = zone.footprint[1] * 1.8;
        return (
          <g key={zone.id}>
            <rect
              x={px(zone.x) - w / 2}
              y={px(zone.y) - h / 2}
              width={w}
              height={h}
              rx="1"
              fill="#151c28"
              stroke={color}
              strokeOpacity="0.5"
              strokeWidth="0.3"
            />
            <circle cx={px(zone.x)} cy={px(zone.y)} r="0.9" fill={color}>
              {animated ? (
                <animate
                  attributeName="opacity"
                  values="1;0.35;1"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              ) : null}
            </circle>
          </g>
        );
      })}
    </svg>
  );
}
