import { useState, useCallback, useEffect, useRef } from "react";
import ToadstoolHouse from "./components/ToadstoolHouse";
import {
  PineTree, OakTree, Fern, Acorn, MushroomCluster,
  Flower, Stone, TinyFairy, GrassTuft, MushroomLamp,
  FallenLog, Butterfly,
} from "./components/ForestScene";
import { NightSky } from "./components/NightSky";
import { audio } from "./audio/AudioEngine";

// ─── Types ───────────────────────────────────────────────────────────────────
type Firefly = {
  id: number; left: number; top: number; size: number;
  dur: number; delay: number; dx: number; dy: number; peak: number;
};
type Spore = { id: number; left: number; delay: number; dur: number; sx: number; color: string };
type Particle = { id: number; x: number; y: number; color: string; angle: number; dist: number };
type FairyHop = { id: number; x: number; y: number; color: string };
type HiddenFairy = { id: number; left: string; top: string; scale: number; glow: string; found: boolean; name: string; poem: string };

// ─── Sauvegarde locale ───────────────────────────────────────────────────────
const SAVE_KEY = "val-susurrant:v1";

type SaveState = {
  found: number[];
  lucioles: number;
  night: boolean;
  victory: boolean;
};

function readSave(): SaveState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SaveState>;
    return {
      found: Array.isArray(data.found)
        ? data.found.filter((id): id is number => Number.isInteger(id) && id >= 1 && id <= HIDDEN_FAIRIES.length)
        : [],
      lucioles: typeof data.lucioles === "number" && data.lucioles >= 0 ? Math.floor(data.lucioles) : 0,
      night: typeof data.night === "boolean" ? data.night : true,
      victory: data.victory === true,
    };
  } catch { return null; }
}

// ─── Static data ─────────────────────────────────────────────────────────────
const SPORE_COLORS = ["#fff7b8","#d8f5b8","#b8e8ff","#f5b8e8","#ffe0b8"];

const HIDDEN_FAIRIES: HiddenFairy[] = [
  { id:1, left:"14%",  top:"54%", scale:0.65, glow:"#fcd34d", found:false, name:"Lumière",
    poem:"Lumière tisse des fils d'or entre les branches, guidant les rêves perdus vers l'aube." },
  { id:2, left:"81%",  top:"48%", scale:0.6,  glow:"#c084fc", found:false, name:"Étoile",
    poem:"Étoile sème des poussières de nuit sur les pétales endormis, murmurant des secrets aux pierres." },
  { id:3, left:"47%",  top:"52%", scale:0.55, glow:"#67e8f9", found:false, name:"Brume",
    poem:"Brume enveloppe le val de voiles oubliés, là où le silence a une couleur." },
  { id:4, left:"63%",  top:"60%", scale:0.6,  glow:"#fda4af", found:false, name:"Rose",
    poem:"Rose cueille les soupirs du crépuscule et les transforme en parfum de magie douce." },
  { id:5, left:"30%",  top:"56%", scale:0.65, glow:"#86efac", found:false, name:"Mousse",
    poem:"Mousse garde la mémoire des pluies anciennes, là où chaque goutte est une histoire." },
];

const SAVED = readSave();

const HOUSES = [
  { cap:"#e8394a", dark:"#7a1a2a", stem:"#fff0d0", win:"#ffe066", size:220, spots:7, hopper:true,
    name:"Manoir Roux",   family:"Famille Escarlate",
    lore:"Bâtie lors de la grande pluie de spores, il y a trois lunes et un souffle de vent du nord." },
  { cap:"#22c55e", dark:"#145a28", stem:"#dcfce7", win:"#a8f2c0", size:245, spots:8, hopper:false,
    name:"Chalet Sylvain", family:"Famille Verdaine",
    lore:"On dit qu'une dryade y dorme encore, rêvant de forêts que personne n'a jamais vues." },
  { cap:"#8b5cf6", dark:"#3b0764", stem:"#ede9fe", win:"#c4b5fd", size:230, spots:6, hopper:true,
    name:"Tour Violette",  family:"Famille Aurorée",
    lore:"Chaque nuit de pleine lune, ses fenêtres s'illuminent d'une teinte que les mots ne peuvent décrire." },
  { cap:"#f97316", dark:"#7c2d12", stem:"#fff7ed", win:"#fdba74", size:215, spots:5, hopper:false,
    name:"Foyer Ambre",    family:"Famille Flambeaux",
    lore:"Un lutin musicien y joue chaque crépuscule une mélodie connue des seules cigales enchantées." },
];

const LORE_TEXTS = [
  "Dans le Val Susurrant, le temps coule comme du miel entre les champignons…",
  "Les spores sont les lettres d'un alphabet oublié par les étoiles.",
  "Chaque porte close cache un monde aussi vaste qu'un rêve d'enfant.",
  "Les lucioles sont des âmes de poètes qui n'ont pas fini leurs vers.",
  "La lune connaît tous les noms des fées, mais elle les garde pour elle.",
  "Il suffit d'écouter le vent pour entendre la forêt raconter ses secrets.",
];

function makeFireflies(n: number): Firefly[] {
  return Array.from({ length: n }, (_, i) => ({
    id: Date.now() + i,
    left: Math.random() * 100, top: 30 + Math.random() * 60,
    size: 4 + Math.random() * 7,
    dur: 8 + Math.random() * 14, delay: -Math.random() * 18,
    dx: (Math.random() - 0.5) * 160, dy: -20 - Math.random() * 80,
    peak: 0.45 + Math.random() * 0.55,
  }));
}

function makeSpores(n: number): Spore[] {
  return Array.from({ length: n }, (_, i) => ({
    id: i, left: 5 + Math.random() * 90,
    delay: -Math.random() * 10, dur: 5 + Math.random() * 5,
    sx: (Math.random() - 0.5) * 110,
    color: SPORE_COLORS[i % SPORE_COLORS.length],
  }));
}

// ─── Hooks ───────────────────────────────────────────────────────────────────
function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia("(max-width: 639px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return narrow;
}

function useParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const pid = useRef(0);
  const burst = useCallback((x: number, y: number, color: string, count = 16) => {
    const id = ++pid.current * 1000;
    const ps: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: id + i,
      x: x + (Math.random() - 0.5) * 12,
      y: y + (Math.random() - 0.5) * 12,
      color,
      angle: (i / count) * Math.PI * 2 + Math.random() * 0.5,
      dist: 28 + Math.random() * 60,
    }));
    setParticles(prev => [...prev, ...ps]);
    setTimeout(() => setParticles(prev => prev.filter(p => p.id < id || p.id >= id + count)), 1100);
  }, []);
  return { particles, burst };
}

// ─── Particle component ───────────────────────────────────────────────────────
function ParticleStar({ x, y, color, angle, dist }: Particle) {
  const px = Math.cos(angle) * dist;
  const py = Math.sin(angle) * dist;
  return (
    <div
      className="pointer-events-none absolute"
      style={{
        left: x, top: y, width: 10, height: 10,
        marginLeft: -5, marginTop: -5,
        background: `radial-gradient(circle, ${color}, ${color}88 50%, transparent 80%)`,
        borderRadius: "50%",
        animation: "particle-fly 1s ease-out forwards",
        ["--px" as string]: `${px}px`,
        ["--py" as string]: `${py}px`,
      } as React.CSSProperties}
    />
  );
}

// ─── Day sky ─────────────────────────────────────────────────────────────────
function DaySky() {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 70"
      preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="day-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"  stopColor="#7ecef5" />
          <stop offset="45%" stopColor="#b8e4f9" />
          <stop offset="100%" stopColor="#ddf2d8" />
        </linearGradient>
        <radialGradient id="sun-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#fffde0" />
          <stop offset="60%"  stopColor="#ffe566" />
          <stop offset="100%" stopColor="#ffa820" />
        </radialGradient>
        <radialGradient id="sun-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="rgba(255,230,120,0.45)" />
          <stop offset="100%" stopColor="rgba(255,210,80,0)" />
        </radialGradient>
        <filter id="sun-glow-f">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <rect width="100" height="70" fill="url(#day-sky)" />
      {/* Sun */}
      <g filter="url(#sun-glow-f)" transform="translate(82,14)">
        <circle cx="0" cy="0" r="16" fill="url(#sun-halo)" />
        <circle cx="0" cy="0" r="6.5" fill="url(#sun-core)" />
        {/* Rays */}
        {Array.from({length:12},(_,i)=>{
          const a=(i/12)*Math.PI*2;
          const r1=9, r2=12+((i%3)*1.5);
          return <line key={i}
            x1={Math.cos(a)*r1} y1={Math.sin(a)*r1}
            x2={Math.cos(a)*r2} y2={Math.sin(a)*r2}
            stroke="rgba(255,220,100,0.75)" strokeWidth="0.5" strokeLinecap="round">
            <animate attributeName="opacity" values="0.75;0.4;0.75" dur={`${1.5+i*0.1}s`} repeatCount="indefinite" />
          </line>;
        })}
      </g>
      {/* Sparkle dust */}
      {Array.from({length:25},(_,i)=>(
        <circle key={i} cx={(i*47+13)%98} cy={(i*31+7)%38}
          r={0.25+(i%4)*0.15} fill="white" opacity={0.35+(i%3)*0.12}>
          <animate attributeName="opacity" values={`${0.35+((i%3))*0.12};${0.8+((i%3))*0.1};0.2`}
            dur={`${2+i%4}s`} begin={`${i*0.25}s`} repeatCount="indefinite"/>
        </circle>
      ))}
    </svg>
  );
}

// ─── Ground / floor SVG ──────────────────────────────────────────────────────
function GroundLayer({ isNight }: { isNight: boolean }) {
  const groundTop = isNight ? "#2c4a1e" : "#4a7a32";
  const groundMid = isNight ? "#1e3414" : "#365a24";
  const groundBot = isNight ? "#0e1c0a" : "#1a3010";
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1200 400"
      preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="gnd-g" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%"   stopColor={groundTop} />
          <stop offset="55%"  stopColor={groundMid} />
          <stop offset="100%" stopColor={groundBot} />
        </linearGradient>
        <radialGradient id="gnd-path" cx="50%" cy="0%" r="60%">
          <stop offset="0%"   stopColor="rgba(255,220,120,0.18)" />
          <stop offset="100%" stopColor="rgba(255,220,120,0)" />
        </radialGradient>
        <filter id="gnd-blur">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
      </defs>
      <rect width="1200" height="400" fill="url(#gnd-g)" />

      {/* Hilly terrain bumps */}
      <path d="M0 180 Q 120 120 240 160 T 480 140 T 720 150 T 960 135 T 1200 155 L 1200 400 L 0 400 Z"
        fill={isNight ? "rgba(30,52,20,0.8)" : "rgba(58,90,40,0.7)"} />
      <path d="M0 240 Q 200 195 400 215 T 800 200 T 1200 210 L 1200 400 L 0 400 Z"
        fill={isNight ? "rgba(20,36,14,0.85)" : "rgba(40,68,28,0.8)"} />

      {/* Fairy path glow */}
      <ellipse cx="600" cy="320" rx="220" ry="60" fill="url(#gnd-path)" filter="url(#gnd-blur)" />

      {/* Worn path stones */}
      {[480,530,570,620,660,700,750].map((x,i)=>(
        <ellipse key={i} cx={x} cy={340+i%3*8} rx={18+i%3*6} ry={7+i%2*4}
          fill={isNight ? "rgba(100,90,70,0.55)" : "rgba(140,125,95,0.6)"}
          stroke="rgba(60,50,40,0.4)" strokeWidth="0.5" />
      ))}

      {/* Scattered pebbles */}
      {Array.from({length:30},(_,i)=>(
        <ellipse key={i} cx={(i*137+80)%1160+20} cy={250+(i*73)%130}
          rx={3+(i%5)} ry={2+(i%3)}
          fill={isNight ? "rgba(80,75,65,0.5)" : "rgba(130,120,100,0.55)"} />
      ))}

      {/* Moss patches */}
      {[150,350,550,750,950].map((x,i)=>(
        <ellipse key={i} cx={x} cy={300+i*8}
          rx={40+i*8} ry={12+i*2}
          fill={isNight ? "rgba(34,68,22,0.5)" : "rgba(60,110,38,0.45)"} />
      ))}

      {/* Root arches at sides */}
      <path d="M0 300 Q 80 240 160 290 Q 80 260 0 300 Z" fill={isNight?"#1a2e12":"#2e4e20"} opacity="0.8"/>
      <path d="M1200 310 Q 1120 250 1040 300 Q 1120 270 1200 310 Z" fill={isNight?"#1a2e12":"#2e4e20"} opacity="0.8"/>
    </svg>
  );
}

// ─── Mist / fog ribbons ───────────────────────────────────────────────────────
function MistLayer() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {[
        { left:"-10%",  top:"48%", w:"70vw", h:"120px", color:"rgba(200,240,210,0.12)", dur:"20s", delay:"0s"   },
        { left:"40%",   top:"55%", w:"65vw", h:"100px", color:"rgba(180,220,255,0.10)", dur:"26s", delay:"-8s"  },
        { left:"-5%",   top:"62%", w:"55vw", h:"80px",  color:"rgba(220,255,220,0.09)", dur:"18s", delay:"-4s"  },
        { left:"50%",   top:"40%", w:"60vw", h:"90px",  color:"rgba(200,200,255,0.08)", dur:"22s", delay:"-12s" },
      ].map((m,i)=>(
        <div key={i} className="absolute rounded-full" style={{
          left:m.left, top:m.top, width:m.w, height:m.h,
          background:`radial-gradient(ellipse, ${m.color}, transparent 75%)`,
          filter:"blur(18px)",
          animation:`fog-drift ${m.dur} ease-in-out ${m.delay} infinite alternate`,
        }}/>
      ))}
    </div>
  );
}

// ─── Spore particles ──────────────────────────────────────────────────────────
function SporeLayer({ spores }: { spores: Spore[] }) {
  return (
    <div className="pointer-events-none absolute inset-0">
      {spores.map(s => (
        <div key={s.id} className="absolute rounded-full" style={{
          left:`${s.left}%`, bottom:"15%",
          width:5, height:5, marginLeft:-2.5,
          background:`radial-gradient(circle, ${s.color}, ${s.color}44 60%, transparent)`,
          boxShadow:`0 0 8px ${s.color}, 0 0 20px ${s.color}66`,
          animation:`spore-float ${s.dur}s linear ${s.delay}s infinite`,
          ["--sx" as never]:`${s.sx}px`,
        }}/>
      ))}
    </div>
  );
}

// ─── Firefly layer ────────────────────────────────────────────────────────────
function FireflyLayer({
  flies, onCatch,
}: { flies: Firefly[]; onCatch: (e: React.MouseEvent, id: number) => void }) {
  return (
    <div className="absolute inset-0" style={{pointerEvents:"none"}}>
      {flies.map(f => (
        <button
          key={f.id}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={e => onCatch(e, f.id)}
          className="firefly-hit absolute cursor-pointer rounded-full"
          style={{
            left:`${f.left}%`, top:`${f.top}%`,
            width:f.size, height:f.size,
            background:"radial-gradient(circle at 35% 35%, #fffde0, #fcd34d 50%, rgba(252,211,77,0))",
            boxShadow:`0 0 ${f.size*2}px ${f.size}px rgba(252,211,77,0.7), 0 0 ${f.size*5}px ${f.size*2}px rgba(252,211,77,0.3)`,
            animation:`fly-drift ${f.dur}s linear ${f.delay}s infinite`,
            ["--fdx" as never]:`${f.dx}px`,
            ["--fdy" as never]:`${f.dy}px`,
            pointerEvents:"auto",
            transition:"transform 0.15s",
          }}
        >
          <span aria-hidden="true" className="absolute inset-[-8px] rounded-full"
            style={{background:`radial-gradient(circle, rgba(252,211,77,0.18), transparent 75%)`,
              animation:`fly-pulse ${1.5+f.size*0.15}s ease-in-out infinite`}}/>
        </button>
      ))}
    </div>
  );
}

// ─── Hidden fairy ─────────────────────────────────────────────────────────────
function HiddenFairySpot({
  fairy, onFind,
}: { fairy: HiddenFairy; onFind: (id:number)=>void }) {
  return (
    <button
      onClick={() => !fairy.found && onFind(fairy.id)}
      disabled={fairy.found}
      className="fairy-hit absolute z-10 focus:outline-none group disabled:cursor-default"
      style={{ left:fairy.left, top:fairy.top }}
      aria-label={fairy.found ? `Fée trouvée : ${fairy.name}` : `Chercher la fée ${fairy.name}`}
    >
      <div className="relative">
        {/* Hint shimmer */}
        {!fairy.found && (
          <div className="absolute inset-[-16px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            style={{background:`radial-gradient(circle, ${fairy.glow}55, ${fairy.glow}00 70%)`,
              animation:`pulse-aura 2.2s ease-in-out infinite`}}/>
        )}
        <div style={{
          filter: fairy.found ? "grayscale(0.8) brightness(0.6)" : "none",
          transition:"filter 0.6s",
          animation: fairy.found ? "none" : "fairy-float 3.5s ease-in-out infinite",
        }}>
          <TinyFairy scale={fairy.scale} glowColor={fairy.glow}/>
        </div>
        {fairy.found && (
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-sm"
            style={{filter:"drop-shadow(0 0 6px white)"}}>✨</div>
        )}
      </div>
    </button>
  );
}

// ─── Lore tooltip ─────────────────────────────────────────────────────────────
function LoreCard({ name, family, lore, onClose }: { name:string; family:string; lore:string; onClose:()=>void }) {
  return (
    <div className="absolute -top-36 left-1/2 z-50 w-60 -translate-x-1/2 rounded-2xl border border-white/20 bg-black/75 p-4 text-center backdrop-blur-md"
      style={{fontFamily:"'Cormorant Garamond', serif"}}>
      <button onClick={onClose} className="absolute right-2 top-2 text-white/50 hover:text-white text-xs">✕</button>
      <p className="text-[10px] uppercase tracking-widest text-yellow-300/70 mb-1">{family}</p>
      <p className="text-sm font-bold text-yellow-100 mb-2">🏠 {name}</p>
      <p className="text-[11px] italic text-emerald-100/85 leading-relaxed">{lore}</p>
    </div>
  );
}

// ─── FairyPoem overlay ─────────────────────────────────────────────────────────
function FairyPoemOverlay({ fairy, onClose }: { fairy:HiddenFairy; onClose:()=>void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm"
      role="dialog" aria-modal="true" aria-label={`Fée découverte : ${fairy.name}`}
      onClick={onClose}>
      <div
        className="relative mx-4 w-full max-w-sm rounded-3xl border border-white/25 bg-gradient-to-br from-black/70 via-purple-950/60 to-black/70 p-8 text-center shadow-2xl"
        style={{fontFamily:"'Cormorant Garamond', serif"}}
        onClick={e=>e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{boxShadow:`inset 0 0 60px ${fairy.glow}44, 0 0 80px ${fairy.glow}33`}}/>
        <TinyFairy scale={0.85} glowColor={fairy.glow}/>
        <p className="mt-2 text-[11px] uppercase tracking-[0.4em] text-yellow-200/60">fée découverte</p>
        <h2 className="mt-1 text-3xl font-bold text-yellow-100">{fairy.name}</h2>
        <div className="my-4 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"/>
        <p className="text-base italic leading-7 text-emerald-100/90">{fairy.poem}</p>
        <button onClick={onClose}
          className="mt-6 rounded-full border border-white/25 bg-white/10 px-6 py-2 text-sm text-yellow-100 transition hover:bg-white/20">
          Merveilleux ✦
        </button>
      </div>
    </div>
  );
}

// ─── Victory screen ────────────────────────────────────────────────────────────
function VictoryOverlay({ count, onClose }: { count:number; onClose:()=>void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog" aria-modal="true" aria-label="Toutes les fées trouvées"
      onClick={onClose}>
      <div
        className="relative mx-4 w-full max-w-md rounded-3xl border border-yellow-200/30 bg-gradient-to-br from-black/80 via-emerald-950/70 to-black/80 p-8 text-center shadow-2xl sm:p-10"
        style={{fontFamily:"'Cormorant Garamond', serif"}}
        onClick={e=>e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{boxShadow:"inset 0 0 80px rgba(253,211,77,0.18), 0 0 100px rgba(134,239,172,0.22)"}}/>
        <p className="text-5xl mb-3">🌟</p>
        <p className="text-[11px] uppercase tracking-[0.45em] text-yellow-300/70 mb-1">Le Val Susurrant</p>
        <h2 className="text-3xl font-bold text-yellow-100 mb-4">Toutes les fées trouvées !</h2>
        <p className="italic text-emerald-100/85 leading-7 mb-2">
          Tu as éveillé les cinq gardiennes du val. La forêt entière murmure ton nom<br/>
          entre les champignons, les pierres et les étoiles.
        </p>
        <p className="text-sm text-yellow-200/60 mb-2">Lucioles attrapées : <strong className="text-yellow-300">{count}</strong></p>
        <div className="my-5 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"/>
        <p className="text-xs italic text-white/40">
          « Et la forêt sut, cette nuit-là, qu'elle ne serait plus jamais seule. »
        </p>
        <button onClick={onClose}
          className="mt-6 rounded-full bg-yellow-300/20 border border-yellow-300/35 px-8 py-3 text-sm font-semibold text-yellow-100 transition hover:bg-yellow-300/35">
          Continuer à explorer ✦
        </button>
      </div>
    </div>
  );
}

// ─── Audio panel ──────────────────────────────────────────────────────────────
function AudioPanel({ audioOn, musicOn, sfxOn, onToggleAudio, onToggleMusic, onToggleSfx, vol, onVol }:{
  audioOn:boolean; musicOn:boolean; sfxOn:boolean;
  onToggleAudio:()=>void; onToggleMusic:()=>void; onToggleSfx:()=>void;
  vol:number; onVol:(v:number)=>void;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/15 bg-black/50 p-2 backdrop-blur-md text-[11px] text-yellow-100 sm:p-3 sm:text-xs"
      style={{fontFamily:"'Cormorant Garamond', serif"}}>
      <button onClick={onToggleAudio} aria-pressed={audioOn} aria-label={audioOn ? "Couper le son" : "Activer le son"}
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/10 transition">
        <span className="text-base">{audioOn?"🔊":"🔇"}</span>
        <span className="font-semibold tracking-wide">Son</span>
        <span className={`ml-auto h-2 w-2 rounded-full ${audioOn?"bg-emerald-400":"bg-rose-500"}`}/>
      </button>
      <button onClick={onToggleMusic} disabled={!audioOn} aria-pressed={musicOn && audioOn}
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/10 transition disabled:opacity-40">
        <span className="text-base">{musicOn?"🎵":"🎶"}</span>
        <span className="tracking-wide">Musique</span>
        <span className={`ml-auto h-2 w-2 rounded-full ${musicOn&&audioOn?"bg-emerald-400":"bg-rose-500"}`}/>
      </button>
      <button onClick={onToggleSfx} disabled={!audioOn} aria-pressed={sfxOn && audioOn}
        className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/10 transition disabled:opacity-40">
        <span className="text-base">{sfxOn?"✨":"💤"}</span>
        <span className="tracking-wide">Bruitages</span>
        <span className={`ml-auto h-2 w-2 rounded-full ${sfxOn&&audioOn?"bg-emerald-400":"bg-rose-500"}`}/>
      </button>
      {audioOn && (
        <div className="flex items-center gap-2 px-2 py-1">
          <span className="opacity-60">🔉</span>
          <input type="range" min={0} max={1} step={0.02} value={vol}
            aria-label="Volume général"
            onChange={e=>onVol(parseFloat(e.target.value))}
            className="h-1 w-full accent-yellow-300 cursor-pointer"/>
        </div>
      )}
    </div>
  );
}

// ─── Lore ticker ──────────────────────────────────────────────────────────────
function LoreTicker() {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx(i => (i+1) % LORE_TEXTS.length);
        setVisible(true);
      }, 700);
    }, 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <p className="text-center text-xs italic text-emerald-100/65 transition-opacity duration-700 max-w-lg"
      style={{opacity: visible ? 1 : 0, fontFamily:"'Cormorant Garamond', serif"}}>
      ✦ {LORE_TEXTS[idx]} ✦
    </p>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const narrow = useNarrow();
  const [isNight, setIsNight]         = useState(SAVED?.night ?? true);
  const [audioOn, setAudioOn]         = useState(false);
  const [vol, setVol]                 = useState(0.72);
  const [flies, setFlies]             = useState<Firefly[]>(() => makeFireflies(SAVED?.night === false ? 28 : 40));
  const [spores]                      = useState<Spore[]>(() => makeSpores(28));
  const [fairies, setFairies]         = useState<HiddenFairy[]>(() =>
    HIDDEN_FAIRIES.map(f => ({ ...f, found: SAVED?.found.includes(f.id) ?? false })));
  const [foundFairy, setFoundFairy]   = useState<HiddenFairy|null>(null);
  const [showVictory, setShowVictory] = useState(false);
  const [victorySeen, setVictorySeen] = useState(SAVED?.victory ?? false);
  const [fairyHops, setFairyHops]     = useState<FairyHop[]>([]);
  const [collected, setCollected]     = useState(SAVED?.lucioles ?? 0);
  const [loreHouse, setLoreHouse]     = useState<number|null>(null);
  const { particles, burst }          = useParticles();
  const hopId = useRef(0);

  // Sync audio volume
  useEffect(() => { audio.setMasterVol(vol); }, [vol]);

  // Persistance de la progression
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        found: fairies.filter(f => f.found).map(f => f.id),
        lucioles: collected,
        night: isNight,
        victory: victorySeen,
      } satisfies SaveState));
    } catch { /* stockage indisponible : la partie reste jouable */ }
  }, [fairies, collected, isNight, victorySeen]);

  // Victory check : attendre la fermeture du dernier poème
  const foundCount = fairies.filter(f=>f.found).length;
  useEffect(() => {
    if (foundCount === HIDDEN_FAIRIES.length && foundCount > 0 && !victorySeen && !foundFairy) {
      const t = setTimeout(() => {
        setVictorySeen(true);
        setShowVictory(true);
        audio.unlockSuccess();
      }, 600);
      return () => clearTimeout(t);
    }
  }, [foundCount, victorySeen, foundFairy]);

  const enableAudio = useCallback(() => {
    const ok = audio.enable();
    if (ok) {
      setAudioOn(true);
      audio.startAmbient();
      audio.startMusic();
      audio.bell(660, 0.15, 1.2);
    }
    return ok;
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!audioOn) { enableAudio(); }
    else { audio.disable(); setAudioOn(false); }
  }, [audioOn, enableAudio]);

  const handleToggleMusic = useCallback(() => { audio.toggleMusic(); }, []);
  const handleToggleSfx   = useCallback(() => { audio.toggleSfx(); if(audio.sfxOn) audio.pop(); }, []);

  const handleNightToggle = useCallback(() => {
    setIsNight(n => !n);
    audio.magicWhoosh();
    setFlies(makeFireflies(isNight ? 28 : 40));
  }, [isNight]);

  const handleCatchFly = useCallback((e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    burst(rect.left + rect.width/2, rect.top + rect.height/2, "#fcd34d");
    setFlies(prev => prev.filter(f => f.id !== id));
    setCollected(c => c+1);
    audio.collectFirefly();
    // Spawn hop
    const hid = ++hopId.current;
    setFairyHops(h => [...h, { id:hid, x:rect.left+rect.width/2, y:rect.top+rect.height/2, color:"#fcd34d" }]);
    setTimeout(() => setFairyHops(h => h.filter(f=>f.id!==hid)), 1200);
  }, [burst]);

  const handleFindFairy = useCallback((id: number) => {
    const fairy = fairies.find(f=>f.id===id);
    if (!fairy || fairy.found) return;
    setFairies(prev => prev.map(f => f.id===id ? {...f, found:true} : f));
    setFoundFairy(fairy);
    audio.fairyFound();
    const x = window.innerWidth  * parseFloat(fairy.left) / 100;
    const y = window.innerHeight * parseFloat(fairy.top)  / 100;
    burst(x, y, fairy.glow, 24);
  }, [fairies, burst]);

  const handleHouseClick = useCallback((e: React.MouseEvent, i: number) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    burst(rect.left + rect.width/2, rect.top + rect.height/2, ["#fde68a","#86efac","#c4b5fd","#fdba74"][i]);
    audio.doorCreak();
    setTimeout(() => audio.sparkle(), 250);
    setTimeout(() => audio.giggle(), 480);
    setLoreHouse(loreHouse === i ? null : i);
  }, [burst, loreHouse]);

  const resetAll = useCallback(() => {
    if ((foundCount > 0 || collected > 0) && !window.confirm("Recommencer et effacer la progression enregistrée ?")) return;
    try { localStorage.removeItem(SAVE_KEY); } catch { /* stockage indisponible */ }
    setFlies(makeFireflies(40));
    setFairies(HIDDEN_FAIRIES.map(f => ({ ...f })));
    setCollected(0);
    setVictorySeen(false);
    setShowVictory(false);
    setFoundFairy(null);
    setLoreHouse(null);
    setIsNight(true);
    audio.chimeArpeggio();
  }, [collected, foundCount]);

  return (
    <div className={`relative min-h-screen w-full overflow-hidden select-none
      ${isNight
        ? "bg-gradient-to-b from-[#020810] via-[#071428] to-[#0e1e34]"
        : "bg-gradient-to-b from-[#7ecef5] via-[#b8e4f9] to-[#ddf2d8]"
      }`}
    >
      {/* ── Sky ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[52%] transition-opacity duration-[3s]">
        {isNight ? <NightSky /> : <DaySky />}
      </div>

      {/* ── Aurora / day bloom ── */}
      <div className="pointer-events-none absolute inset-x-0 top-[28%] h-[38%]"
        style={{background: isNight
          ? "radial-gradient(ellipse at 30% 100%, rgba(100,200,140,0.18), transparent 55%), radial-gradient(ellipse at 70% 100%, rgba(140,80,200,0.14), transparent 55%)"
          : "radial-gradient(ellipse at 50% 100%, rgba(255,220,140,0.3), transparent 60%)",
          transition:"background 3s"}}>
      </div>

      {/* ── Distant mountains ── */}
      <svg className="pointer-events-none absolute inset-x-0 bottom-[30%] h-[32%] w-full"
        viewBox="0 0 1440 280" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M0 280 L0 160 L80 110 L160 155 L240 95 L320 145 L400 80 L480 130 L560 105 L640 148 L720 88 L800 134 L880 98 L960 145 L1040 75 L1120 125 L1200 100 L1280 140 L1360 110 L1440 130 L1440 280 Z"
          fill={isNight ? "#0d1e2a" : "#4a6070"} opacity="0.9"/>
        <path d="M0 280 L0 195 L100 165 L200 188 L300 150 L400 175 L500 148 L600 172 L700 155 L800 178 L900 148 L1000 172 L1100 152 L1200 176 L1300 160 L1440 175 L1440 280 Z"
          fill={isNight ? "#162436" : "#2a4050"} opacity="0.95"/>
      </svg>

      {/* ── Mid trees ── */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[22%] h-[42%]">
        {[
          {l:"0%",   s:1.05, v:1 as const}, {l:"7%",  s:0.88, v:2 as const},
          {l:"14%",  s:0.95, v:3 as const}, {l:"75%",  s:0.92, v:2 as const},
          {l:"83%",  s:1.0,  v:3 as const}, {l:"91%",  s:0.88, v:1 as const},
        ].map((t,i)=>(
          <div key={i} className="absolute bottom-0" style={{left:t.l}}>
            <PineTree variant={t.v} scale={t.s}/>
          </div>
        ))}
        {/* Oak trees further in */}
        <div className="absolute bottom-0 left-[20%]"><OakTree scale={0.82}/></div>
        <div className="absolute bottom-0 right-[18%]"><OakTree scale={0.75}/></div>
      </div>

      {/* ── Mist ── */}
      <MistLayer/>

      {/* ── Ground ── */}
      <div className="absolute inset-x-0 bottom-0 h-[38%]">
        <GroundLayer isNight={isNight}/>

        {/* Spores */}
        <SporeLayer spores={spores}/>

        {/* ── Fallen logs ── */}
        <div className="absolute bottom-[8%] left-[5%]"><FallenLog scale={0.9}/></div>
        <div className="absolute bottom-[6%] right-[5%]"><FallenLog scale={0.8}/></div>

        {/* ── Ferns ── */}
        {[{l:"1%",s:1.1,d:"-1s"},{l:"8%",s:0.75,d:"-2s"},{l:"90%",s:1.05,d:"-3s"},{l:"96%",s:0.8,d:"-0.5s"}].map((f,i)=>(
          <div key={i} className="absolute bottom-[2%]" style={{left:f.l, animation:`sway-gentle 6s ease-in-out ${f.d} infinite`}}>
            <Fern scale={f.s}/>
          </div>
        ))}

        {/* ── Stones ── */}
        {[{l:"24%",s:1.1},{l:"28%",s:0.7},{l:"68%",s:1.0},{l:"72%",s:0.65}].map((s,i)=>(
          <div key={i} className="absolute bottom-[3%]" style={{left:s.l}}><Stone scale={s.s}/></div>
        ))}

        {/* ── Flowers ── */}
        {[
          {l:"40%",c:"#fcd34d",s:0.9,d:"-0.3s"},{l:"42%",c:"#f472b6",s:0.75,d:"-1s"},
          {l:"55%",c:"#a78bfa",s:0.85,d:"-2s"}, {l:"57%",c:"#34d399",s:0.7,d:"-0.8s"},
          {l:"60%",c:"#fcd34d",s:0.8,d:"-1.5s"},{l:"63%",c:"#fb923c",s:0.9,d:"-0.5s"},
        ].map((f,i)=>(
          <div key={i} className="absolute bottom-[4%]" style={{left:f.l, animation:`sway-gentle 5s ease-in-out ${f.d} infinite`}}>
            <Flower color={f.c} scale={f.s}/>
          </div>
        ))}

        {/* ── Mushroom clusters ── */}
        <div className="absolute bottom-[5%] left-[48%]"><MushroomCluster scale={0.9}/></div>
        <div className="absolute bottom-[4%] right-[22%]"><MushroomCluster scale={0.7}/></div>
        <div className="absolute bottom-[5%] left-[18%]"><MushroomCluster scale={0.75}/></div>

        {/* ── Acorns ── */}
        <div className="absolute bottom-[4%] left-[33%]"><Acorn scale={0.8}/></div>
        <div className="absolute bottom-[3%] right-[30%]"><Acorn scale={0.7}/></div>

        {/* ── Grass tufts ── */}
        {[{l:"12%"},{l:"22%"},{l:"37%"},{l:"62%"},{l:"76%"},{l:"88%"}].map((g,i)=>(
          <div key={i} className="absolute bottom-[1%]" style={{left:g.l}}>
            <GrassTuft scale={0.9+i*0.05}/>
          </div>
        ))}

        {/* ── Mushroom lamps ── */}
        {[{l:"23%"},{l:"48%"},{l:"73%"}].map((m,i)=>(
          <div key={i} className="absolute bottom-[3%]" style={{left:m.l}}>
            <MushroomLamp scale={0.9}/>
          </div>
        ))}

        {/* ── Background toadstool houses (small) ── */}
        {[
          {l:"5%", b:"24%", cap:"#ff7eb6", dark:"#8a2a5a", stem:"#fff0f8", sz:100, delay:"-1.5s"},
          {l:"18%",b:"28%", cap:"#ffb865", dark:"#8a5020", stem:"#fff8e8", sz:85,  delay:"-2.5s"},
          {l:"78%",b:"26%", cap:"#9b8ff5", dark:"#4a2a9a", stem:"#f0eeff", sz:92,  delay:"-0.8s"},
          {l:"88%",b:"24%", cap:"#ffd060", dark:"#8a6010", stem:"#fffff0", sz:78,  delay:"-3s"},
        ].map((h,i)=>(
          <div key={i} className="absolute" style={{left:h.l, bottom:h.b}}>
            <div style={{animation:`sway 7s ease-in-out ${h.delay} infinite`, transformOrigin:"bottom center"}}>
              <ToadstoolHouse capColor={h.cap} capDark={h.dark} stemColor={h.stem} size={h.sz} hasWindow doorOpen={false}/>
            </div>
          </div>
        ))}

        {/* ── Main interactive houses ── */}
        {HOUSES.map((h,i)=>{
          const positions = narrow
            ? [
                {left:"0%",  bottom:"0%"},
                {left:"26%", bottom:"0%"},
                {left:"52%", bottom:"0%"},
                {right:"0%", bottom:"0%"},
              ]
            : [
                {left:"11%", bottom:"0%"},
                {left:"32%", bottom:"0%"},
                {left:"55%", bottom:"0%"},
                {right:"10%",bottom:"0%"},
              ];
          const pos = positions[i];
          const size = narrow ? Math.round(h.size * 0.56) : h.size;
          return (
            <div key={i} className="absolute group" style={{...pos}}>
              {/* Lore tooltip */}
              {loreHouse===i && (
                <LoreCard name={h.name} family={h.family} lore={h.lore} onClose={()=>setLoreHouse(null)}/>
              )}
              {/* House name on hover */}
              <div className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[11px] text-yellow-200/90 backdrop-blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{fontFamily:"'Cormorant Garamond', serif"}}>
                🏠 {h.name}
              </div>
              <button
                type="button"
                aria-label={`Ouvrir la fiche de ${h.name}`}
                className="block cursor-pointer transition-transform duration-200 hover:-translate-y-1 active:scale-95"
                style={{animation:`sway ${6+i*0.4}s ease-in-out ${-i*1.2}s infinite`, transformOrigin:"bottom center"}}
                onClick={(e)=>handleHouseClick(e,i)}
                onMouseEnter={()=>audio.pop()}
              >
                <ToadstoolHouse
                  capColor={h.cap} capDark={h.dark} stemColor={h.stem}
                  windowGlow={h.win} size={size} spots={h.spots} hopper={h.hopper}
                  doorOpen hasWindow
                />
              </button>
            </div>
          );
        })}

        {/* ── Welcome sign ── */}
        <div className="absolute bottom-[2%] left-1/2 -translate-x-1/2 -translate-x-1/2">
          <svg viewBox="0 0 110 80" width="88" height="64" aria-hidden>
            <rect x="50" y="12" width="10" height="64" rx="3" fill="#4a2e12" stroke="#2a1808" strokeWidth="0.8"/>
            <rect x="8" y="16" width="94" height="36" rx="6" fill="#8a5a2a" stroke="#4a2e12" strokeWidth="1.5"/>
            <rect x="10" y="18" width="90" height="32" rx="5" fill="#b87a3a"/>
            <text x="55" y="33" fontSize="8" fill="#fef3c7" textAnchor="middle"
              fontFamily="'Cormorant Garamond', serif" fontStyle="italic">✦ Bienvenue ✦</text>
            <text x="55" y="44" fontSize="6.5" fill="#fde68a" textAnchor="middle"
              fontFamily="'Cormorant Garamond', serif">Val Susurrant</text>
          </svg>
        </div>

        {/* ── Butterflies ── */}
        <div className="pointer-events-none absolute bottom-[22%] left-[35%]"
          style={{animation:"butterfly-roam 18s ease-in-out -3s infinite"}}>
          <Butterfly color="#f472b6" scale={0.6}/>
        </div>
        <div className="pointer-events-none absolute bottom-[28%] left-[62%]"
          style={{animation:"butterfly-roam 22s ease-in-out -8s infinite"}}>
          <Butterfly color="#a78bfa" scale={0.55}/>
        </div>
      </div>

      {/* ── Ambient fairies (decorative, masquees sur petit ecran) ── */}
      <div className="pointer-events-none absolute inset-0 hidden sm:block">
        {[
          {l:"15%",t:"50%",g:"#fcd34d",s:0.75,d:"-4s",dur:"16s"},
          {l:"75%",t:"44%",g:"#c084fc",s:0.7, d:"-9s",dur:"19s"},
          {l:"42%",t:"36%",g:"#67e8f9",s:0.65,d:"-2s",dur:"14s"},
          {l:"60%",t:"28%",g:"#fda4af",s:0.6, d:"-6s",dur:"17s"},
        ].map((f,i)=>(
          <div key={i} className="absolute"
            style={{left:f.l, top:f.t, animation:`fairy-roam ${f.dur} ease-in-out ${f.d} infinite`}}>
            <TinyFairy scale={f.s} glowColor={f.g}/>
          </div>
        ))}
      </div>

      {/* ── Hidden fairies ── */}
      {fairies.map(f => (
        <HiddenFairySpot key={f.id} fairy={f} onFind={handleFindFairy}/>
      ))}

      {/* ── Fireflies ── */}
      <FireflyLayer flies={flies} onCatch={handleCatchFly}/>

      {/* ── Click particles ── */}
      <div className="pointer-events-none fixed inset-0 z-30">
        {particles.map(p => <ParticleStar key={p.id} {...p}/>)}
      </div>

      {/* ── Fairy hops ── */}
      <div className="pointer-events-none fixed inset-0 z-30">
        {fairyHops.map(h => (
          <div key={h.id} className="absolute" style={{
            left:h.x, top:h.y, transform:"translate(-50%,-50%)",
            animation:"hop-up 1.2s ease-out forwards",
          }}>
            <TinyFairy scale={0.55} glowColor={h.color}/>
          </div>
        ))}
      </div>

      {/* ── Barre de jeu : compteurs et son ── */}
      <div className="pointer-events-none relative z-20 flex w-full flex-col items-center px-2 pt-2 sm:px-3 sm:pt-3">
        <div className="pointer-events-auto flex w-full items-start justify-between gap-2">
          <div className="rounded-2xl border border-white/15 bg-black/50 px-2.5 py-2 text-[11px] text-yellow-100 backdrop-blur-md sm:px-3 sm:py-2.5 sm:text-xs"
            style={{fontFamily:"'Cormorant Garamond', serif"}}>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">🧚</span>
              <span>Fées : <strong className="text-yellow-300">{foundCount}</strong> / {HIDDEN_FAIRIES.length}</span>
            </div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-base">✨</span>
              <span>Lucioles : <strong className="text-yellow-300">{collected}</strong></span>
            </div>
            <div className="mt-1.5 flex gap-1.5">
              <button onClick={resetAll}
                aria-label="Recommencer une partie et effacer la progression"
                title="Recommencer une partie"
                className="flex-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] tracking-wide hover:bg-white/20 transition">
                ⟳<span className="hidden sm:inline"> Recommencer</span>
              </button>
              <button onClick={handleNightToggle}
                aria-label={isNight ? "Passer au jour" : "Passer à la nuit"}
                className="flex-1 rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[10px] tracking-wide hover:bg-white/20 transition">
                {isNight?"☀️ Jour":"🌙 Nuit"}
              </button>
            </div>
          </div>
          <AudioPanel
            audioOn={audioOn} musicOn={audio.musicOn} sfxOn={audio.sfxOn}
            onToggleAudio={handleToggleAudio}
            onToggleMusic={handleToggleMusic}
            onToggleSfx={handleToggleSfx}
            vol={vol} onVol={v=>{ setVol(v); audio.setMasterVol(v); }}
          />
        </div>

        {/* ── Title ── */}
        <div className="mt-2 flex flex-col items-center px-1 text-center">
          <p className="mb-1 text-[10px] uppercase tracking-[0.5em] text-yellow-200/65"
            style={{fontFamily:"'Cormorant Garamond', serif"}}>
            ✦ Le Conte du ✦
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-yellow-100 drop-shadow-[0_4px_24px_rgba(252,211,77,0.45)] sm:text-5xl md:text-6xl"
            style={{
              fontFamily:"'Cormorant Garamond', serif",
              textShadow: isNight
                ? "0 0 60px rgba(252,211,77,0.2), 0 2px 4px rgba(0,0,0,0.8)"
                : "0 2px 12px rgba(80,40,10,0.35)",
            }}>
            Val Susurrant
          </h1>
          <p className="mt-1 text-xs italic text-emerald-100/70 sm:text-base"
            style={{fontFamily:"'Cormorant Garamond', serif"}}>
            Le village champignon des fées
          </p>
          <div className="mt-2 h-px w-48 bg-gradient-to-r from-transparent via-yellow-200/35 to-transparent"/>
          <div className="mt-2 hidden sm:block">
            <LoreTicker/>
          </div>
          <p className="mt-1 max-w-[19rem] text-[11px] leading-4 text-emerald-100/75 sm:max-w-lg sm:text-xs"
            style={{fontFamily:"'Cormorant Garamond', serif"}}>
            {foundCount < HIDDEN_FAIRIES.length
              ? `🔍 Touche les ${HIDDEN_FAIRIES.length - foundCount} fée${HIDDEN_FAIRIES.length - foundCount > 1 ? "s" : ""} cachée${HIDDEN_FAIRIES.length - foundCount > 1 ? "s" : ""} qui pulsent dans le ciel`
              : "🌟 Les cinq gardiennes sont réveillées, la progression est gardée"}
          </p>
        </div>
      </div>

      {/* ── Modals ── */}
      {foundFairy && (
        <FairyPoemOverlay fairy={foundFairy} onClose={()=>setFoundFairy(null)}/>
      )}
      {showVictory && <VictoryOverlay count={collected} onClose={()=>setShowVictory(false)}/>}

      {/* ── Vignette ── */}
      <div className="pointer-events-none absolute inset-0"
        style={{background: isNight
          ? "radial-gradient(ellipse at 50% 55%, transparent 25%, rgba(0,0,0,0.65) 100%)"
          : "radial-gradient(ellipse at 50% 55%, transparent 30%, rgba(30,20,10,0.3) 100%)",
          transition:"background 3s"}}>
      </div>

      {/* ── Credits ── */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pb-2 pt-10 flex flex-col items-center gap-0.5 text-center">
        <p className="flex items-center gap-1.5 text-[11px] tracking-wide text-yellow-100/85"
          style={{fontFamily:"'Cormorant Garamond', serif"}}>
          ✦ Créé par{" "}
          <span className="font-bold text-yellow-200">Geoffroy Streit (Hylst)</span>
          {" "}✦
        </p>
        <p className="text-[10px] italic text-emerald-100/60"
          style={{fontFamily:"'Cormorant Garamond', serif"}}>
          avec l'aide d'une intelligence artificielle
        </p>
        <p className="text-[10px] text-emerald-100/55"
          style={{fontFamily:"'Cormorant Garamond', serif"}}>
          Graphismes générés par IA
        </p>
      </div>
    </div>
  );
}
