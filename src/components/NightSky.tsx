

type Star = { x: number; y: number; r: number; delay: number; bright: number };

// Stable starfield - generated once outside the component
const STARS: Star[] = Array.from({ length: 140 }, () => ({
  x: Math.random() * 100,
  y: Math.random() * 62,
  r: 0.25 + Math.random() * 1.2,
  delay: Math.random() * 6,
  bright: 0.45 + Math.random() * 0.55,
}));

const SHOOTING_STARS = [
  { dur: "11s", begin: "0s", x1: -8, y1: 10, x2: 35, y2: 32 },
  { dur: "17s", begin: "-5s", x1: 110, y1: 5, x2: 65, y2: 28 },
  { dur: "23s", begin: "-9s", x1: -5, y1: 22, x2: 42, y2: 48 },
];

const CONSTELLATIONS = [
  // La Grande Cuillère des Fées
  [
    [12, 14], [17, 10], [23, 8], [30, 12], [28, 18], [22, 20], [18, 18], [17, 10],
  ],
  // Le Champignon céleste
  [
    [68, 6], [72, 10], [76, 8], [80, 12], [84, 8], [80, 18], [72, 18], [68, 14],
  ],
  // L'Étoile du Crépuscule
  [
    [50, 4], [55, 12], [52, 18], [58, 22], [50, 24], [42, 22], [48, 18], [45, 12], [50, 4],
  ],
];

const NEBULA_COLORS = [
  { cx: 25, cy: 20, rx: 22, ry: 10, color: "rgba(100,60,180,0.07)" },
  { cx: 65, cy: 15, rx: 18, ry: 8, color: "rgba(60,120,180,0.06)" },
  { cx: 50, cy: 35, rx: 28, ry: 12, color: "rgba(80,160,120,0.05)" },
];

export function NightSky() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 100 70"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="ns-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor="#030810" />
          <stop offset="30%"  stopColor="#0a1628" />
          <stop offset="65%"  stopColor="#162438" />
          <stop offset="100%" stopColor="#1e3548" />
        </linearGradient>
        <radialGradient id="ns-moon-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="rgba(255,250,220,0.55)" />
          <stop offset="40%"  stopColor="rgba(220,230,200,0.18)" />
          <stop offset="100%" stopColor="rgba(220,230,200,0)" />
        </radialGradient>
        <radialGradient id="ns-moon-body" cx="38%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#fffde8" />
          <stop offset="60%"  stopColor="#f5e8a8" />
          <stop offset="100%" stopColor="#d4c070" />
        </radialGradient>
        <filter id="ns-star-blur">
          <feGaussianBlur stdDeviation="0.3" />
        </filter>
        <filter id="ns-glow-sm">
          <feGaussianBlur stdDeviation="1" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="ns-glow-lg">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <linearGradient id="ns-aurora1" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%"   stopColor="rgba(100,220,140,0)" />
          <stop offset="35%"  stopColor="rgba(80,200,160,0.14)" />
          <stop offset="65%"  stopColor="rgba(120,100,220,0.12)" />
          <stop offset="100%" stopColor="rgba(120,100,220,0)" />
        </linearGradient>
        <linearGradient id="ns-aurora2" x1="1" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor="rgba(180,80,220,0)" />
          <stop offset="35%"  stopColor="rgba(160,80,200,0.1)" />
          <stop offset="65%"  stopColor="rgba(80,160,220,0.09)" />
          <stop offset="100%" stopColor="rgba(80,160,220,0)" />
        </linearGradient>
        {SHOOTING_STARS.map((_, i) => (
          <linearGradient key={i} id={`ns-shoot-${i}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%"   stopColor="rgba(255,255,255,0)" />
            <stop offset="70%"  stopColor="rgba(255,255,220,0.9)" />
            <stop offset="100%" stopColor="white" />
          </linearGradient>
        ))}
      </defs>

      {/* Sky background */}
      <rect width="100" height="70" fill="url(#ns-sky)" />

      {/* Nebulae */}
      {NEBULA_COLORS.map((n, i) => (
        <ellipse key={i} cx={n.cx} cy={n.cy} rx={n.rx} ry={n.ry} fill={n.color} filter="url(#ns-star-blur)" />
      ))}

      {/* Aurora borealis ribbons */}
      <ellipse cx="35" cy="22" rx="38" ry="14" fill="url(#ns-aurora1)" opacity="0.9">
        <animate attributeName="ry" values="14;18;12;16;14" dur="20s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.9;0.6;0.85;0.7;0.9" dur="14s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="68" cy="28" rx="32" ry="10" fill="url(#ns-aurora2)" opacity="0.8">
        <animate attributeName="ry" values="10;14;8;12;10" dur="17s" repeatCount="indefinite" />
        <animate attributeName="cx" values="68;72;65;70;68" dur="22s" repeatCount="indefinite" />
      </ellipse>

      {/* Constellation lines */}
      {CONSTELLATIONS.map((pts, ci) =>
        pts.slice(1).map((pt, i) => (
          <line
            key={`${ci}-${i}`}
            x1={pts[i][0]} y1={pts[i][1]}
            x2={pt[0]} y2={pt[1]}
            stroke="rgba(200,220,255,0.22)"
            strokeWidth="0.12"
          />
        ))
      )}

      {/* Constellation nodes */}
      {CONSTELLATIONS.map((pts, ci) =>
        pts.map((pt, i) => (
          <circle
            key={`${ci}-${i}-n`}
            cx={pt[0]} cy={pt[1]} r="0.35"
            fill="rgba(200,220,255,0.7)"
            filter="url(#ns-star-blur)"
          />
        ))
      )}

      {/* Stars */}
      {STARS.map((s, i) => (
        <g key={i}>
          <circle
            cx={s.x} cy={s.y} r={s.r * 0.28}
            fill="white"
            opacity={s.bright * 0.85}
          />
          {s.r > 1.0 && (
            <circle
              cx={s.x} cy={s.y} r={s.r * 0.28}
              fill="white"
              opacity="0.5"
              filter="url(#ns-star-blur)"
            />
          )}
          {/* Twinkle pulse for bright stars */}
          {s.r > 0.9 && (
            <circle cx={s.x} cy={s.y} r={s.r * 0.28} fill="white" opacity={s.bright}>
              <animate
                attributeName="opacity"
                values={`${s.bright * 0.4};${s.bright};${s.bright * 0.55};${s.bright}`}
                dur={`${2.5 + s.delay * 0.6}s`}
                begin={`${s.delay}s`}
                repeatCount="indefinite"
              />
              <animate
                attributeName="r"
                values={`${s.r * 0.22};${s.r * 0.36};${s.r * 0.24}`}
                dur={`${3 + s.delay * 0.5}s`}
                begin={`${s.delay * 0.5}s`}
                repeatCount="indefinite"
              />
            </circle>
          )}
        </g>
      ))}

      {/* Cross-shaped glint on brightest stars */}
      {STARS.filter(s => s.r > 1.1).slice(0, 8).map((s, i) => (
        <g key={`glint-${i}`} opacity="0.55">
          <line x1={s.x - 1.4} y1={s.y} x2={s.x + 1.4} y2={s.y} stroke="white" strokeWidth="0.06" strokeLinecap="round">
            <animate attributeName="opacity" values="0;0.7;0" dur={`${3 + i}s`} begin={`${i * 0.8}s`} repeatCount="indefinite" />
          </line>
          <line x1={s.x} y1={s.y - 1.4} x2={s.x} y2={s.y + 1.4} stroke="white" strokeWidth="0.06" strokeLinecap="round">
            <animate attributeName="opacity" values="0;0.7;0" dur={`${3 + i}s`} begin={`${i * 0.8 + 0.4}s`} repeatCount="indefinite" />
          </line>
        </g>
      ))}

      {/* Shooting stars */}
      {SHOOTING_STARS.map((ss, i) => (
        <line
          key={i}
          x1={ss.x1} y1={ss.y1}
          x2={ss.x2} y2={ss.y2}
          stroke={`url(#ns-shoot-${i})`}
          strokeWidth="0.25"
          strokeLinecap="round"
          opacity="0"
        >
          <animate attributeName="x1" values={`${ss.x1};${ss.x1 + 120}`} dur={ss.dur} begin={ss.begin} repeatCount="indefinite" />
          <animate attributeName="x2" values={`${ss.x2};${ss.x2 + 120}`} dur={ss.dur} begin={ss.begin} repeatCount="indefinite" />
          <animate attributeName="y1" values={`${ss.y1};${ss.y1 + 40}`} dur={ss.dur} begin={ss.begin} repeatCount="indefinite" />
          <animate attributeName="y2" values={`${ss.y2};${ss.y2 + 40}`} dur={ss.dur} begin={ss.begin} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;1;0.9;0" keyTimes="0;0.2;0.45;0.55;1" dur={ss.dur} begin={ss.begin} repeatCount="indefinite" />
        </line>
      ))}

      {/* Moon */}
      <g filter="url(#ns-glow-lg)" transform="translate(78,10)">
        {/* Outer halo */}
        <circle cx="0" cy="0" r="11" fill="url(#ns-moon-halo)" />
        {/* Moon disc */}
        <circle cx="0" cy="0" r="5.2" fill="url(#ns-moon-body)" />
        {/* Craters */}
        <circle cx="-1.5" cy="-1.2" r="0.7" fill="rgba(140,120,60,0.4)" />
        <circle cx="1.2" cy="1.4" r="0.5" fill="rgba(140,120,60,0.3)" />
        <circle cx="0.8" cy="-2.2" r="0.35" fill="rgba(140,120,60,0.25)" />
        {/* Surface highlights */}
        <path d="M -2 -2 Q -1 -3.5 1 -2.5" stroke="rgba(255,250,200,0.5)" strokeWidth="0.25" fill="none" strokeLinecap="round" />
        {/* Pulse glow */}
        <circle cx="0" cy="0" r="5.2" fill="rgba(255,248,200,0)" stroke="rgba(255,248,200,0.3)" strokeWidth="0.6">
          <animate attributeName="stroke-opacity" values="0.3;0.7;0.3" dur="5s" repeatCount="indefinite" />
          <animate attributeName="stroke-width" values="0.6;1.2;0.6" dur="5s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}
