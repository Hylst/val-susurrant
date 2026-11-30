import type { CSSProperties } from "react";

// ─────────────────────────────────────────────────────────────────────────────
// PineTree
// ─────────────────────────────────────────────────────────────────────────────
export function PineTree({
  variant = 1, scale = 1, style,
}: { variant?: 1|2|3; scale?: number; style?: CSSProperties }) {
  const palettes = [
    { dark: "#112a14", mid: "#1e4a20", light: "#2e6a30", rim: "#3a8040" },
    { dark: "#0d2218", mid: "#1a3a2c", light: "#285a40", rim: "#346a4c" },
    { dark: "#0a1e12", mid: "#163218", light: "#245228", rim: "#2e6230" },
  ];
  const p = palettes[(variant - 1) % 3];
  const id = `pine${variant}`;

  // Layered silhouette tiers
  const tiers = [
    { w: 52, y: 198, yp: 162, h: 36 },
    { w: 64, y: 175, yp: 136, h: 39 },
    { w: 76, y: 150, yp: 110, h: 40 },
    { w: 88, y: 122, yp: 80,  h: 42 },
    { w: 80, y: 92,  yp: 55,  h: 37 },
    { w: 64, y: 62,  yp: 36,  h: 26 },
    { w: 44, y: 40,  yp: 20,  h: 20 },
  ];

  return (
    <svg viewBox="0 0 120 260" width={120 * scale} height={260 * scale} style={style} aria-hidden>
      <defs>
        <linearGradient id={`${id}-bark`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#3d2817" />
          <stop offset="100%" stopColor="#1e0e04" />
        </linearGradient>
        <linearGradient id={`${id}-tier`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%"   stopColor={p.dark} />
          <stop offset="18%"  stopColor={p.mid} />
          <stop offset="75%"  stopColor={p.mid} />
          <stop offset="100%" stopColor={p.dark} />
        </linearGradient>
        <filter id={`${id}-shad`} x="-5%" y="-5%" width="110%" height="110%">
          <feDropShadow dx="2" dy="4" stdDeviation="2" floodColor={p.dark} floodOpacity="0.5" />
        </filter>
      </defs>
      {/* Trunk */}
      <rect x="53" y="210" width="14" height="46" rx="2" fill={`url(#${id}-bark)`} />
      <line x1="60" y1="210" x2="60" y2="256" stroke={p.dark} strokeWidth="1.5" opacity="0.4" />

      {/* Tier layers (back to front) */}
      {tiers.map((t, i) => {
        const cx = 60;
        const tip = cx;
        const bl = cx - t.w / 2;
        const br = cx + t.w / 2;
        const bottom = t.y;
        const peak  = t.yp;
        return (
          <g key={i} filter={`url(#${id}-shad)`}>
            {/* Shadow triangle */}
            <path
              d={`M${tip} ${peak} L${br} ${bottom} L${cx + 6} ${bottom} Z`}
              fill={p.dark} opacity="0.45"
            />
            {/* Main tier */}
            <path
              d={`M${tip} ${peak} L${bl} ${bottom} L${br} ${bottom} Z`}
              fill={`url(#${id}-tier)`}
            />
            {/* Highlight edge */}
            <path
              d={`M${tip} ${peak} L${bl + 4} ${bottom}`}
              stroke={p.light} strokeWidth="1.5" fill="none" opacity="0.38"
            />
            {/* Rim sparkle */}
            <path
              d={`M${bl} ${bottom} L${br} ${bottom}`}
              stroke={p.rim} strokeWidth="0.8" fill="none" opacity="0.25"
            />
          </g>
        );
      })}
      {/* Snow tips (optional shimmer) */}
      <path d="M60 20 L 55 38 L 65 38 Z" fill="rgba(255,255,255,0.14)" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OakTree  (ancient twisted silhouette)
// ─────────────────────────────────────────────────────────────────────────────
export function OakTree({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 180 280" width={180 * scale} height={280 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id="oak-foliage" cx="45%" cy="35%" r="65%">
          <stop offset="0%"   stopColor="#3a6e28" />
          <stop offset="60%"  stopColor="#245020" />
          <stop offset="100%" stopColor="#142a10" />
        </radialGradient>
        <linearGradient id="oak-bark" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%"   stopColor="#1e1008" />
          <stop offset="45%"  stopColor="#3a2012" />
          <stop offset="100%" stopColor="#1a0e06" />
        </linearGradient>
        <filter id="oak-blur">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>
      {/* Roots */}
      <path d="M75 266 C 60 280 40 285 20 278" stroke="#2a1508" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M90 268 C 90 282 70 292 50 290" stroke="#2a1508" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M105 266 C 120 278 140 280 160 272" stroke="#2a1508" strokeWidth="8" fill="none" strokeLinecap="round" />
      {/* Trunk */}
      <path d="M72 268 C 68 220, 62 180, 58 140 L 78 138 L 90 120 L 102 138 L 118 140 C 116 180 112 220 108 268 Z"
        fill="url(#oak-bark)" />
      {/* Bark grooves */}
      {[145, 165, 185, 205, 225, 245].map((y, i) => (
        <path key={i} d={`M${72 + i} ${y} Q 90 ${y + 3} ${108 - i} ${y}`}
          stroke="#1a0a04" strokeWidth="1.2" fill="none" opacity="0.35" />
      ))}
      {/* Branch left */}
      <path d="M68 155 C 50 140 30 130 15 110" stroke="url(#oak-bark)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M15 110 C 8 95 12 80 20 72" stroke="url(#oak-bark)" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* Branch right */}
      <path d="M112 150 C 132 136 150 125 165 105" stroke="url(#oak-bark)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M165 105 C 172 90 168 76 160 68" stroke="url(#oak-bark)" strokeWidth="6" fill="none" strokeLinecap="round" />
      {/* Foliage blobs */}
      {[
        { cx: 62,  cy: 100, rx: 52, ry: 45 },
        { cx: 24,  cy: 85,  rx: 38, ry: 34 },
        { cx: 148, cy: 78,  rx: 40, ry: 36 },
        { cx: 90,  cy: 75,  rx: 56, ry: 50 },
        { cx: 110, cy: 104, rx: 42, ry: 38 },
        { cx: 45,  cy: 112, rx: 36, ry: 32 },
      ].map((f, i) => (
        <ellipse key={i} cx={f.cx} cy={f.cy} rx={f.rx} ry={f.ry} fill="url(#oak-foliage)" opacity={0.88 - i * 0.06} />
      ))}
      {/* Foliage highlight */}
      <ellipse cx="68" cy="82" rx="28" ry="20" fill="rgba(80,140,50,0.35)" filter="url(#oak-blur)" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Fern — with detailed frond geometry
// ─────────────────────────────────────────────────────────────────────────────
export function Fern({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 90 110" width={90 * scale} height={110 * scale} style={style} aria-hidden>
      <defs>
        <linearGradient id="fern-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor="#72c44a" />
          <stop offset="55%"  stopColor="#459830" />
          <stop offset="100%" stopColor="#1e4414" />
        </linearGradient>
        <linearGradient id="fern-vein" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor="#8adc5e" />
          <stop offset="100%" stopColor="#2e5c1c" />
        </linearGradient>
      </defs>
      {/* Main stem */}
      <path d="M45 105 C 46 82, 52 58, 62 30" stroke="url(#fern-vein)" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Frond pairs */}
      {[...Array(8)].map((_, i) => {
        const t = i / 7;
        const cx = 45 + t * 18;
        const cy = 105 - t * 78;
        const spread = 14 - i * 1.2;
        const down = 4 + i * 0.3;
        return (
          <g key={i}>
            {/* Left leaflet */}
            <path
              d={`M${cx} ${cy} Q ${cx - spread} ${cy - down} ${cx - spread * 1.8} ${cy - spread * 0.6}`}
              stroke="url(#fern-g)" strokeWidth={2.5 - i * 0.2} fill="none" strokeLinecap="round"
            />
            {/* Left sub-leaflets */}
            <path
              d={`M${cx - spread * 0.8} ${cy - down * 0.6} Q ${cx - spread * 0.8 - 5} ${cy - down * 0.6 - 5} ${cx - spread * 1.3} ${cy - down * 0.4}`}
              stroke="#5a9e3a" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7"
            />
            {/* Right leaflet */}
            <path
              d={`M${cx} ${cy} Q ${cx + spread * 0.6} ${cy - down} ${cx + spread} ${cy - spread * 0.5}`}
              stroke="url(#fern-g)" strokeWidth={2.5 - i * 0.2} fill="none" strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Acorn
// ─────────────────────────────────────────────────────────────────────────────
export function Acorn({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 44 56" width={44 * scale} height={56 * scale} style={style} aria-hidden>
      <defs>
        <linearGradient id="ac-cap" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#7a5228" />
          <stop offset="100%" stopColor="#3a2410" />
        </linearGradient>
        <radialGradient id="ac-body" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#f0d08a" />
          <stop offset="60%" stopColor="#c8962e" />
          <stop offset="100%" stopColor="#8a6420" />
        </radialGradient>
      </defs>
      {/* Cap */}
      <path d="M8 24 C 8 14, 16 8, 22 8 C 28 8, 36 14, 36 24 L 34 26 L 10 26 Z" fill="url(#ac-cap)" />
      {/* Cap texture */}
      {[...Array(6)].map((_, i) => (
        <line key={i} x1={10 + i * 3.8} y1={11 + (i % 2) * 2} x2={10 + i * 3.8 + 0.8} y2={23} stroke="#2a1607" strokeWidth="0.7" opacity="0.5" />
      ))}
      {/* Body */}
      <path d="M10 24 L 34 24 L 33 40 C 33 50, 28 53, 22 53 C 16 53, 11 50, 11 40 Z"
        fill="url(#ac-body)" stroke="#6a4818" strokeWidth="1" />
      {/* Body highlight */}
      <path d="M14 28 Q 16 34 18 40" stroke="rgba(255,240,180,0.45)" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Stem */}
      <line x1="22" y1="8" x2="24" y2="2" stroke="#3a2010" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MushroomCluster — mini toadstool trio
// ─────────────────────────────────────────────────────────────────────────────
export function MushroomCluster({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  const shrooms = [
    { x: 16, y: 60, capW: 28, capH: 22, stemH: 28, color: "#c9334a", dark: "#7a1f30" },
    { x: 52, y: 66, capW: 34, capH: 26, stemH: 32, color: "#ef5260", dark: "#8c1f33" },
    { x: 80, y: 62, capW: 24, capH: 18, stemH: 24, color: "#ff9a70", dark: "#b85030" },
  ];
  return (
    <svg viewBox="0 0 110 90" width={110 * scale} height={90 * scale} style={style} aria-hidden>
      <defs>
        {shrooms.map(s => (
          <radialGradient key={s.x} id={`mc-${s.x}`} cx="38%" cy="28%" r="68%">
            <stop offset="0%" stopColor={`${s.color}ee`} />
            <stop offset="100%" stopColor={s.dark} />
          </radialGradient>
        ))}
        <linearGradient id="mc-stem" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#f5e8c0" />
          <stop offset="100%" stopColor="#c8a060" />
        </linearGradient>
      </defs>
      <ellipse cx="55" cy="86" rx="48" ry="5" fill="rgba(0,0,0,0.25)" />
      {shrooms.map((s) => {
        const cx = s.x;
        const base = s.y;
        const capBottom = base - s.stemH;
        const capTop = capBottom - s.capH;
        return (
          <g key={s.x}>
            {/* Stem */}
            <path
              d={`M${cx - s.capW * 0.28} ${base} C ${cx - s.capW * 0.28} ${capBottom + 5}, ${cx + s.capW * 0.28} ${capBottom + 5}, ${cx + s.capW * 0.28} ${base}`}
              fill="url(#mc-stem)" stroke="#8a6228" strokeWidth="0.8"
            />
            {/* Cap underside */}
            <ellipse cx={cx} cy={capBottom} rx={s.capW / 2 + 2} ry={4} fill="#e0c070" opacity="0.85" />
            {/* Cap */}
            <path
              d={`M${cx - s.capW / 2} ${capBottom} Q ${cx - s.capW / 2 + 2} ${capTop - 4} ${cx} ${capTop - 2} Q ${cx + s.capW / 2 - 2} ${capTop - 4} ${cx + s.capW / 2} ${capBottom} Z`}
              fill={`url(#mc-${s.x})`} stroke={s.dark} strokeWidth="0.8"
            />
            {/* Highlight */}
            <ellipse cx={cx - s.capW * 0.15} cy={capTop + 6} rx={s.capW * 0.2} ry={s.capH * 0.25}
              fill="rgba(255,255,255,0.3)" />
            {/* Spots */}
            <circle cx={cx - s.capW * 0.18} cy={capTop + s.capH * 0.45} r={s.capW * 0.1} fill="rgba(255,255,255,0.85)" />
            <circle cx={cx + s.capW * 0.16} cy={capTop + s.capH * 0.3}  r={s.capW * 0.08} fill="rgba(255,255,255,0.85)" />
          </g>
        );
      })}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Flower  (multi-petal with detailed center)
// ─────────────────────────────────────────────────────────────────────────────
export function Flower({ color = "#fcd34d", scale = 1, style }: { color?: string; scale?: number; style?: CSSProperties }) {
  const petalCount = 8;
  const angles = Array.from({ length: petalCount }, (_, i) => (i / petalCount) * Math.PI * 2);
  return (
    <svg viewBox="0 0 36 58" width={36 * scale} height={58 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id={`fl-${color.replace("#","")}`} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={darken(color, 0.28)} />
        </radialGradient>
      </defs>
      {/* Stem */}
      <path d="M18 54 C 17 46 15 38 18 30" stroke="#2e5a18" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* Leaf */}
      <path d="M18 42 Q 8 36 6 28 Q 14 34 18 40" fill="#3a7220" opacity="0.85" />
      {/* Petals */}
      {angles.map((a, i) => {
        const px = 18 + Math.cos(a) * 8;
        const py = 16 + Math.sin(a) * 8;
        const cx1 = 18 + Math.cos(a - 0.4) * 14;
        const cy1 = 16 + Math.sin(a - 0.4) * 14;
        const cx2 = 18 + Math.cos(a + 0.4) * 14;
        const cy2 = 16 + Math.sin(a + 0.4) * 14;
        return (
          <path key={i}
            d={`M${px} ${py} C ${cx1} ${cy1} ${cx2} ${cy2} ${18 + Math.cos(a) * 9.5} ${16 + Math.sin(a) * 9.5}`}
            fill={`url(#fl-${color.replace("#","")})`}
            stroke={darken(color, 0.15)} strokeWidth="0.4"
          />
        );
      })}
      {/* Center */}
      <circle cx="18" cy="16" r="4.5" fill="#4a2a0a" />
      <circle cx="18" cy="16" r="3" fill="#8a5018" />
      {/* Center dots */}
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i / 6) * Math.PI * 2;
        return <circle key={i} cx={18 + Math.cos(a) * 1.6} cy={16 + Math.sin(a) * 1.6} r="0.6" fill="#d4a040" />;
      })}
    </svg>
  );
}

function darken(hex: string, amount: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const dr = Math.max(0, Math.round(r * (1 - amount)));
  const dg = Math.max(0, Math.round(g * (1 - amount)));
  const db = Math.max(0, Math.round(b * (1 - amount)));
  return `#${dr.toString(16).padStart(2,"0")}${dg.toString(16).padStart(2,"0")}${db.toString(16).padStart(2,"0")}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Stone — mossy rock
// ─────────────────────────────────────────────────────────────────────────────
export function Stone({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 72 38" width={72 * scale} height={38 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id="stone-g" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#9a9898" />
          <stop offset="60%" stopColor="#6e6c6c" />
          <stop offset="100%" stopColor="#3e3c3c" />
        </radialGradient>
      </defs>
      <ellipse cx="36" cy="32" rx="30" ry="5" fill="rgba(0,0,0,0.28)" />
      <path d="M10 28 C 8 16, 14 8, 26 6 C 38 4, 52 6, 60 14 C 66 20, 64 28, 62 30 L 10 30 Z"
        fill="url(#stone-g)" stroke="#2e2c2c" strokeWidth="0.8" />
      {/* Highlight */}
      <path d="M18 20 Q 24 14 32 12" stroke="rgba(180,180,185,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Moss patches */}
      <ellipse cx="18" cy="22" rx="7" ry="3" fill="#4a7830" opacity="0.45" />
      <ellipse cx="48" cy="20" rx="6" ry="2.5" fill="#3a6a28" opacity="0.38" />
      <ellipse cx="36" cy="26" rx="10" ry="2.5" fill="#5a8a3a" opacity="0.35" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TinyFairy — detailed sprite with animated wing shimmer
// ─────────────────────────────────────────────────────────────────────────────
export function TinyFairy({
  scale = 1, glowColor = "#fcd34d", style,
}: { scale?: number; glowColor?: string; style?: CSSProperties }) {
  const gid = glowColor.replace("#", "");
  return (
    <svg viewBox="0 0 64 88" width={64 * scale} height={88 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id={`fg-${gid}`} cx="50%" cy="42%" r="55%">
          <stop offset="0%"   stopColor={glowColor} stopOpacity="0.75" />
          <stop offset="55%"  stopColor={glowColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fw-${gid}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%"   stopColor="rgba(255,255,255,0.92)" />
          <stop offset="40%"  stopColor={glowColor} stopOpacity="0.55" />
          <stop offset="100%" stopColor="rgba(180,220,255,0.6)" />
        </linearGradient>
        <filter id={`fg-blur-${gid}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id={`fw-blur-${gid}`}>
          <feGaussianBlur stdDeviation="0.8"/>
        </filter>
      </defs>

      {/* Outer aura */}
      <ellipse cx="32" cy="40" rx="26" ry="26" fill={`url(#fg-${gid})`} />

      {/* Left wing pair */}
      <ellipse cx="18" cy="34" rx="12" ry="16" fill={`url(#fw-${gid})`}
        stroke="rgba(200,220,255,0.7)" strokeWidth="0.6" transform="rotate(-28 18 34)">
        <animate attributeName="rx" values="12;14;12" dur="0.7s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="18" cy="48" rx="8" ry="10" fill={`url(#fw-${gid})`}
        stroke="rgba(200,220,255,0.6)" strokeWidth="0.5" transform="rotate(-15 18 48)">
        <animate attributeName="rx" values="8;10;8" dur="0.7s" begin="-0.1s" repeatCount="indefinite" />
      </ellipse>
      {/* Right wing pair */}
      <ellipse cx="46" cy="34" rx="12" ry="16" fill={`url(#fw-${gid})`}
        stroke="rgba(200,220,255,0.7)" strokeWidth="0.6" transform="rotate(28 46 34)">
        <animate attributeName="rx" values="12;14;12" dur="0.7s" begin="-0.05s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="46" cy="48" rx="8" ry="10" fill={`url(#fw-${gid})`}
        stroke="rgba(200,220,255,0.6)" strokeWidth="0.5" transform="rotate(15 46 48)">
        <animate attributeName="rx" values="8;10;8" dur="0.7s" begin="-0.12s" repeatCount="indefinite" />
      </ellipse>

      {/* Wing veins */}
      <path d="M20 28 Q 14 36 18 44" stroke="rgba(160,200,255,0.5)" strokeWidth="0.5" fill="none" />
      <path d="M44 28 Q 50 36 46 44" stroke="rgba(160,200,255,0.5)" strokeWidth="0.5" fill="none" />

      {/* Dress / body */}
      <path d="M26 52 Q 24 62 22 70 Q 32 68 32 70 Q 32 68 42 70 Q 40 62 38 52 Z"
        fill={`${glowColor}cc`} stroke={`${glowColor}88`} strokeWidth="0.6" />

      {/* Head */}
      <circle cx="32" cy="42" r="7.5" fill="#ffe8c0" stroke="#d4986a" strokeWidth="0.8" />
      {/* Hair */}
      <path d="M24.5 39 Q 28 32 32 32 Q 36 32 39.5 39 Q 36 38 32 37 Q 28 38 24.5 39 Z"
        fill="#fbbf24" />
      {/* Eyes */}
      <ellipse cx="29.5" cy="42" rx="1.4" ry="1.8" fill="#3a2010">
        <animate attributeName="ry" values="1.8;0.3;1.8" dur="5s" begin="2s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="34.5" cy="42" rx="1.4" ry="1.8" fill="#3a2010">
        <animate attributeName="ry" values="1.8;0.3;1.8" dur="5s" begin="2s" repeatCount="indefinite" />
      </ellipse>
      {/* Eye sparkle */}
      <circle cx="30.2" cy="41.2" r="0.5" fill="white" />
      <circle cx="35.2" cy="41.2" r="0.5" fill="white" />
      {/* Smile */}
      <path d="M29.5 46 Q 32 48.5 34.5 46" stroke="#8a4828" strokeWidth="0.8" fill="none" strokeLinecap="round" />

      {/* Arms */}
      <path d="M26 53 Q 20 56 17 60" stroke={`${glowColor}cc`} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M38 53 Q 44 56 47 60" stroke={`${glowColor}cc`} strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* Wand */}
      <line x1="47" y1="60" x2="54" y2="52" stroke="#8a5020" strokeWidth="1.2" strokeLinecap="round" />
      {/* Wand star */}
      <g filter={`url(#fg-blur-${gid})`}>
        <circle cx="55" cy="51" r="3.5" fill={glowColor} opacity="0.9">
          <animate attributeName="r" values="3.5;5;3.5" dur="1.8s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.9;0.5;0.9" dur="1.8s" repeatCount="indefinite" />
        </circle>
      </g>
      {/* Star cross */}
      {[0, 45, 90, 135].map((ang, i) => (
        <line key={i}
          x1={55 + Math.cos(ang * Math.PI / 180) * 5}
          y1={51 + Math.sin(ang * Math.PI / 180) * 5}
          x2={55 - Math.cos(ang * Math.PI / 180) * 5}
          y2={51 - Math.sin(ang * Math.PI / 180) * 5}
          stroke={glowColor} strokeWidth="0.5" opacity="0.6"
        />
      ))}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GrassTuft — detailed grass blades
// ─────────────────────────────────────────────────────────────────────────────
export function GrassTuft({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  const blades = [
    { x: 4,  h: 24, ang: -14, c: "#2e5a18" },
    { x: 10, h: 36, ang:  -6, c: "#3a7222" },
    { x: 17, h: 44, ang:   2, c: "#285014" },
    { x: 24, h: 38, ang:  10, c: "#3a7222" },
    { x: 31, h: 28, ang:  16, c: "#2e5a18" },
    { x: 7,  h: 20, ang: -18, c: "#4a8a2a" },
    { x: 27, h: 22, ang:  20, c: "#4a8a2a" },
  ];
  return (
    <svg viewBox="0 0 40 50" width={40 * scale} height={50 * scale} style={style} aria-hidden>
      {blades.map((b, i) => (
        <g key={i} transform={`rotate(${b.ang}, ${b.x}, 46)`}>
          <path
            d={`M${b.x} 46 Q ${b.x + 1.5} ${46 - b.h * 0.55} ${b.x + 1} ${46 - b.h}`}
            stroke={b.c} strokeWidth="2.2" fill="none" strokeLinecap="round"
          />
          {/* Blade highlight */}
          <path
            d={`M${b.x + 0.4} 46 Q ${b.x + 1.8} ${46 - b.h * 0.5} ${b.x + 1.4} ${46 - b.h}`}
            stroke="rgba(160,220,100,0.3)" strokeWidth="0.7" fill="none" strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MushroomLamp — glowing path-lamp
// ─────────────────────────────────────────────────────────────────────────────
export function MushroomLamp({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 44 78" width={44 * scale} height={78 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id="ml-cap" cx="38%" cy="28%" r="66%">
          <stop offset="0%"   stopColor="#ffe066" />
          <stop offset="60%"  stopColor="#f0a820" />
          <stop offset="100%" stopColor="#8a6010" />
        </radialGradient>
        <radialGradient id="ml-glow" cx="50%" cy="60%" r="55%">
          <stop offset="0%"   stopColor="rgba(255,220,100,0.9)" />
          <stop offset="100%" stopColor="rgba(255,200,80,0)" />
        </radialGradient>
        <filter id="ml-bloom">
          <feGaussianBlur stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      <ellipse cx="22" cy="74" rx="16" ry="3.5" fill="rgba(0,0,0,0.3)" />

      {/* Stem */}
      <path d="M16 68 C 15 50, 17 38, 22 36 C 27 38, 29 50, 28 68 Z"
        fill="#e0c070" stroke="#a08030" strokeWidth="0.8" />
      {/* Stem rings */}
      <ellipse cx="22" cy="50" rx="5.5" ry="2" fill="none" stroke="#b09040" strokeWidth="0.7" opacity="0.5" />
      <ellipse cx="22" cy="60" rx="5.8" ry="2.2" fill="none" stroke="#b09040" strokeWidth="0.7" opacity="0.4" />

      {/* Cap underside */}
      <ellipse cx="22" cy="38" rx="18" ry="5" fill="#e0c060" opacity="0.85" />

      {/* Cap */}
      <path d="M5 38 C 4 20, 12 10, 22 10 C 32 10, 40 20, 39 38 Z"
        fill="url(#ml-cap)" stroke="#8a6010" strokeWidth="1" />
      {/* Cap highlight */}
      <path d="M9 32 Q 14 18 22 14" stroke="rgba(255,255,200,0.55)" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      {/* Spots */}
      <circle cx="16" cy="24" r="3.5" fill="rgba(255,255,255,0.88)" />
      <circle cx="26" cy="18" r="2.8" fill="rgba(255,255,255,0.85)" />
      <circle cx="32" cy="28" r="2.2" fill="rgba(255,255,255,0.82)" />

      {/* Ground glow bloom */}
      <ellipse cx="22" cy="70" rx="14" ry="5" fill="url(#ml-glow)" filter="url(#ml-bloom)">
        <animate attributeName="ry" values="5;7;5" dur="2.4s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="0.8;0.4;0.8" dur="2.4s" repeatCount="indefinite" />
      </ellipse>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Log — mossy fallen trunk
// ─────────────────────────────────────────────────────────────────────────────
export function FallenLog({ scale = 1, style }: { scale?: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 140 50" width={140 * scale} height={50 * scale} style={style} aria-hidden>
      <defs>
        <linearGradient id="log-top" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#5a3a1a" />
          <stop offset="100%" stopColor="#3a2010" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="44" rx="65" ry="5" fill="rgba(0,0,0,0.3)" />
      {/* Bark body */}
      <path d="M8 38 L 8 28 Q 12 22 70 20 Q 130 22 134 28 L 134 38 Q 70 42 8 38 Z"
        fill="url(#log-top)" stroke="#2a1808" strokeWidth="1" />
      {/* Top ellipse */}
      <ellipse cx="70" cy="26" rx="64" ry="8" fill="#5a3a1a" stroke="#2a1808" strokeWidth="1" />
      <ellipse cx="70" cy="26" rx="55" ry="6" fill="#6a4a22" />
      {/* Ring lines */}
      {[0, 1, 2, 3].map(i => (
        <ellipse key={i} cx="70" cy="26" rx={48 - i * 10} ry={4.5 - i} fill="none" stroke="#3a2010" strokeWidth="0.7" opacity="0.5" />
      ))}
      {/* Bark grooves */}
      {[20, 40, 60, 80, 100, 120].map((x, i) => (
        <path key={i} d={`M${x} 22 Q ${x + 2} 32 ${x + 1} 40`} stroke="#2a1808" strokeWidth="1.5" fill="none" opacity="0.35" />
      ))}
      {/* Moss top */}
      <ellipse cx="70" cy="23" rx="30" ry="3" fill="#4a7a28" opacity="0.5" />
      <ellipse cx="40" cy="24" rx="14" ry="2.5" fill="#3a6a20" opacity="0.4" />
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Butterfly — animated sprite
// ─────────────────────────────────────────────────────────────────────────────
export function Butterfly({ scale = 1, color = "#f472b6", style }: { scale?: number; color?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 50 36" width={50 * scale} height={36 * scale} style={style} aria-hidden>
      <defs>
        <radialGradient id={`bfw-${color.replace("#","")}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="0.4" />
        </radialGradient>
      </defs>
      {/* Wings flap */}
      <g>
        <ellipse cx="16" cy="16" rx="14" ry="10" fill={`url(#bfw-${color.replace("#","")})`} stroke={darken(color,0.2)} strokeWidth="0.5">
          <animate attributeName="rx" values="14;8;14" dur="0.5s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="34" cy="16" rx="14" ry="10" fill={`url(#bfw-${color.replace("#","")})`} stroke={darken(color,0.2)} strokeWidth="0.5">
          <animate attributeName="rx" values="14;8;14" dur="0.5s" begin="-0.05s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="17" cy="25" rx="9" ry="6" fill={`url(#bfw-${color.replace("#","")})`} opacity="0.7">
          <animate attributeName="rx" values="9;5;9" dur="0.5s" repeatCount="indefinite" />
        </ellipse>
        <ellipse cx="33" cy="25" rx="9" ry="6" fill={`url(#bfw-${color.replace("#","")})`} opacity="0.7">
          <animate attributeName="rx" values="9;5;9" dur="0.5s" begin="-0.05s" repeatCount="indefinite" />
        </ellipse>
      </g>
      {/* Body */}
      <ellipse cx="25" cy="18" rx="2" ry="10" fill="#2a1808" />
      {/* Antennae */}
      <path d="M24 9 Q 20 4 17 2" stroke="#2a1808" strokeWidth="0.8" fill="none" strokeLinecap="round" />
      <path d="M26 9 Q 30 4 33 2" stroke="#2a1808" strokeWidth="0.8" fill="none" strokeLinecap="round" />
      <circle cx="17" cy="2" r="1" fill="#fcd34d" />
      <circle cx="33" cy="2" r="1" fill="#fcd34d" />
    </svg>
  );
}
