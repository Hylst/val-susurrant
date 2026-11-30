import type { CSSProperties } from "react";

type Props = {
  capColor?: string;
  capDark?: string;
  capLight?: string;
  stemColor?: string;
  size?: number;
  doorOpen?: boolean;
  hasWindow?: boolean;
  doorColor?: string;
  className?: string;
  style?: CSSProperties;
  hopper?: boolean;
  windowGlow?: string;
  spots?: number;
};

export default function ToadstoolHouse({
  capColor = "#ef5260",
  capDark = "#8c1f33",
  capLight,
  stemColor = "#fef3c7",
  size = 200,
  doorOpen = true,
  hasWindow = true,
  doorColor = "#3b1f12",
  className = "",
  style,
  hopper = false,
  windowGlow = "#fff5a8",
  spots = 6,
}: Props) {
  const id = capColor.replace("#", "");
  const cl = capLight ?? lighten(capColor, 0.35);
  const stemDark = "#b8915a";

  return (
    <svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      className={className}
      style={style}
      aria-hidden
    >
      <defs>
        {/* Cap gradient */}
        <radialGradient id={`cap-${id}`} cx="38%" cy="28%" r="72%">
          <stop offset="0%"   stopColor={cl}       />
          <stop offset="55%"  stopColor={capColor} />
          <stop offset="100%" stopColor={capDark}  />
        </radialGradient>
        {/* Cap inner shadow */}
        <radialGradient id={`cap-bot-${id}`} cx="50%" cy="100%" r="70%">
          <stop offset="0%"   stopColor={capDark} stopOpacity="0.6" />
          <stop offset="100%" stopColor={capDark} stopOpacity="0"   />
        </radialGradient>
        {/* Stem gradient */}
        <linearGradient id={`stem-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%"   stopColor={stemDark} stopOpacity="0.35" />
          <stop offset="14%"  stopColor={stemColor} />
          <stop offset="80%"  stopColor={stemColor} />
          <stop offset="100%" stopColor={stemDark} stopOpacity="0.45" />
        </linearGradient>
        {/* Door gradient */}
        <radialGradient id={`door-${id}`} cx="50%" cy="30%" r="70%">
          <stop offset="0%"   stopColor="#8a4520" />
          <stop offset="100%" stopColor={doorColor} />
        </radialGradient>
        {/* Window glow */}
        <radialGradient id={`win-${id}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%"   stopColor={windowGlow} />
          <stop offset="75%"  stopColor="#e8b840" />
          <stop offset="100%" stopColor="#5a3010" />
        </radialGradient>
        {/* Door light pool */}
        <radialGradient id={`dlight-${id}`} cx="50%" cy="30%" r="60%">
          <stop offset="0%"   stopColor={windowGlow} stopOpacity="0.9" />
          <stop offset="100%" stopColor={windowGlow} stopOpacity="0"   />
        </radialGradient>
        {/* Spot specular */}
        <radialGradient id={`spot-${id}`} cx="35%" cy="30%" r="60%">
          <stop offset="0%"   stopColor="white" />
          <stop offset="100%" stopColor="rgba(240,230,200,0.85)" />
        </radialGradient>
        {/* Stem texture */}
        <linearGradient id={`sv-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor={stemColor} stopOpacity="0.1" />
          <stop offset="100%" stopColor={stemDark}  stopOpacity="0.18" />
        </linearGradient>
        {/* Glow filter */}
        <filter id={`gf-${id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id={`gf-sm-${id}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        {/* Smoke filter */}
        <filter id={`smoke-${id}`} x="-100%" y="-100%" width="300%" height="300%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="2" />
          <feDisplacementMap in="SourceGraphic" scale="12" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>

      {/* ── Ground shadow ── */}
      <ellipse cx="100" cy="232" rx="68" ry="7" fill="rgba(0,0,0,0.28)" />

      {/* ── Stem ── */}
      <path
        d={`M68 228 C 67 185, 70 158, 76 125 L 124 125 C 130 158, 133 185, 132 228 Z`}
        fill={`url(#stem-${id})`}
        stroke={stemDark}
        strokeWidth="1.5"
      />
      {/* Stem vertical texture lines */}
      {[80, 90, 100, 110, 120].map((x, i) => (
        <line key={i} x1={x} y1={125} x2={x - 2} y2={228}
          stroke={stemDark} strokeWidth="0.7" opacity={0.12 + i * 0.02} />
      ))}
      {/* Stem overlay gradient (body volume) */}
      <path
        d={`M68 228 C 67 185, 70 158, 76 125 L 124 125 C 130 158, 133 185, 132 228 Z`}
        fill={`url(#sv-${id})`}
      />
      {/* Horizontal stem rings */}
      {[145, 165, 188, 210].map((y, i) => (
        <path key={i}
          d={`M${70 + i} ${y} Q 100 ${y - 3} ${130 - i} ${y}`}
          stroke={stemDark} strokeWidth="0.8" fill="none" opacity="0.18"
        />
      ))}
      {/* Lichen patches */}
      <ellipse cx="82" cy="172" rx="7" ry="4" fill="#5a8a3a" opacity="0.32" />
      <ellipse cx="118" cy="196" rx="6" ry="3.5" fill="#4a7a2e" opacity="0.28" />
      <ellipse cx="95" cy="215" rx="9" ry="3" fill="#5a8a3a" opacity="0.2" />

      {/* ── Cap underside ── */}
      <ellipse cx="100" cy="128" rx="88" ry="16" fill="#e8c878" opacity="0.9" />
      {/* Gill lines */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI;
        const x1 = 100 + Math.cos(a) * 20; const y1 = 128 + Math.sin(a) * 5;
        const x2 = 100 + Math.cos(a) * 85; const y2 = 128 + Math.sin(a) * 14;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#c9a048" strokeWidth="0.8" opacity="0.45" />;
      })}

      {/* ── Cap body ── */}
      <path
        d={`M18 128 C 16 60, 52 14, 100 14 C 148 14, 184 60, 182 128 Z`}
        fill={`url(#cap-${id})`}
        stroke={capDark}
        strokeWidth="1.2"
      />
      {/* Inner shadow at rim */}
      <path
        d={`M18 128 C 16 60, 52 14, 100 14 C 148 14, 184 60, 182 128 Z`}
        fill={`url(#cap-bot-${id})`}
      />
      {/* Highlight arc */}
      <path
        d="M36 96 C 50 50, 85 24 120 22"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M38 90 C 52 52, 86 28 118 26"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* ── Spots ── */}
      {generateSpotPositions(spots).map((sp, i) => (
        <g key={i} filter={`url(#gf-sm-${id})`}>
          <ellipse
            cx={sp.cx} cy={sp.cy}
            rx={sp.r} ry={sp.r * 0.72}
            fill={`url(#spot-${id})`}
            opacity={sp.o}
          />
          {/* Spot inner highlight */}
          <ellipse
            cx={sp.cx - sp.r * 0.25}
            cy={sp.cy - sp.r * 0.22}
            rx={sp.r * 0.35} ry={sp.r * 0.25}
            fill="rgba(255,255,255,0.55)"
          />
        </g>
      ))}

      {/* ── Stem details: door & window ── */}

      {/* Window left */}
      {hasWindow && (
        <g filter={`url(#gf-sm-${id})`}>
          <circle cx="83" cy="165" r="11" fill={`url(#win-${id})`} stroke="#2a1508" strokeWidth="1.4" />
          {/* Cross */}
          <line x1="83" y1="154" x2="83" y2="176" stroke="#2a1508" strokeWidth="0.9" />
          <line x1="72" y1="165" x2="94" y2="165" stroke="#2a1508" strokeWidth="0.9" />
          {/* Window glow outer */}
          <circle cx="83" cy="165" r="13" fill="none" stroke={windowGlow} strokeWidth="0.5" opacity="0.5">
            <animate attributeName="opacity" values="0.5;1;0.5" dur="3.2s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* Window right */}
      {hasWindow && (
        <g filter={`url(#gf-sm-${id})`}>
          <circle cx="117" cy="168" r="9" fill={`url(#win-${id})`} stroke="#2a1508" strokeWidth="1.2" />
          <line x1="117" y1="159" x2="117" y2="177" stroke="#2a1508" strokeWidth="0.8" />
          <line x1="108" y1="168" x2="126" y2="168" stroke="#2a1508" strokeWidth="0.8" />
          <circle cx="117" cy="168" r="10.5" fill="none" stroke={windowGlow} strokeWidth="0.5" opacity="0.45">
            <animate attributeName="opacity" values="0.45;0.95;0.45" dur="2.8s" begin="-1s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* Door arch */}
      <path
        d={`M85 228 L 85 192 C 85 180, 115 180, 115 192 L 115 228 Z`}
        fill={`url(#door-${id})`}
        stroke="#160a02"
        strokeWidth="1.8"
      />
      {/* Door panels */}
      <rect x="88" y="196" width="10" height="16" rx="1" fill="none" stroke="#241107" strokeWidth="0.7" opacity="0.5" />
      <rect x="102" y="196" width="10" height="16" rx="1" fill="none" stroke="#241107" strokeWidth="0.7" opacity="0.5" />
      {/* Door knob */}
      <circle cx="112" cy="208" r="2.8" fill="#fcd34d" filter={`url(#gf-sm-${id})`} />
      <circle cx="111.5" cy="207.4" r="0.9" fill="white" opacity="0.9" />
      {/* Door top decoration */}
      <path d="M88 183 Q 100 177 112 183" stroke={cl} strokeWidth="1.5" fill="none" opacity="0.7" />
      <circle cx="100" cy="180" r="2" fill={cl} opacity="0.7" />

      {/* Door light / threshold glow */}
      {doorOpen && (
        <g filter={`url(#gf-${id})`}>
          <ellipse cx="100" cy="226" rx="18" ry="6" fill={`url(#dlight-${id})`} opacity="0.9">
            <animate attributeName="opacity" values="0.9;0.5;0.85;0.9" dur="2.8s" repeatCount="indefinite" />
          </ellipse>
        </g>
      )}

      {/* ── Chimney & smoke ── */}
      {hopper && (
        <g>
          <rect x="140" y="68" width="12" height="18" rx="2" fill="#5a3a1d" stroke="#2a1a0e" strokeWidth="1" />
          {/* Smoke puffs */}
          <circle cx="146" cy="60" r="5" fill="rgba(255,255,255,0.18)" filter={`url(#smoke-${id})`}>
            <animate attributeName="cy" values="60;48;38" dur="3s" repeatCount="indefinite" />
            <animate attributeName="r" values="5;8;12" dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.18;0.1;0" dur="3s" repeatCount="indefinite" />
          </circle>
          <circle cx="148" cy="55" r="4" fill="rgba(255,255,255,0.14)" filter={`url(#smoke-${id})`}>
            <animate attributeName="cy" values="55;43;32" dur="4s" begin="-1s" repeatCount="indefinite" />
            <animate attributeName="r" values="4;7;11" dur="4s" begin="-1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.14;0.08;0" dur="4s" begin="-1s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* ── Moss/grass at base ── */}
      <path d="M68 228 Q 75 220 80 228" fill="#4a7030" opacity="0.75" />
      <path d="M78 228 Q 85 216 90 228" fill="#5a8a3a" opacity="0.65" />
      <path d="M110 228 Q 118 218 125 228" fill="#4a7030" opacity="0.7" />
      <path d="M120 228 Q 127 222 132 228" fill="#5a8a3a" opacity="0.6" />
    </svg>
  );
}

function lighten(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.min(255, Math.round(r + (255 - r) * amount));
  const lg = Math.min(255, Math.round(g + (255 - g) * amount));
  const lb = Math.min(255, Math.round(b + (255 - b) * amount));
  return `#${lr.toString(16).padStart(2, "0")}${lg.toString(16).padStart(2, "0")}${lb.toString(16).padStart(2, "0")}`;
}

type SpotPos = { cx: number; cy: number; r: number; o: number };
function generateSpotPositions(count: number): SpotPos[] {
  // Distributed semi-randomly on the cap dome surface
  const positions: SpotPos[] = [
    { cx: 52,  cy: 82,  r: 12, o: 0.92 },
    { cx: 90,  cy: 48,  r: 11, o: 0.95 },
    { cx: 138, cy: 60,  r: 14, o: 0.9  },
    { cx: 158, cy: 96,  r: 8,  o: 0.88 },
    { cx: 68,  cy: 106, r: 7,  o: 0.85 },
    { cx: 116, cy: 90,  r: 9,  o: 0.9  },
    { cx: 105, cy: 28,  r: 7,  o: 0.82 },
    { cx: 40,  cy: 116, r: 5,  o: 0.78 },
    { cx: 152, cy: 115, r: 5,  o: 0.75 },
  ];
  return positions.slice(0, count);
}
