"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/context/AppContext";

interface PixelIntroProps {
  onComplete: () => void;
}


/* ── Color palette ─────────────────────────────────── */
const BASE_LINE = "#FFF9E0";
const HIGHLIGHT = "#FFE68F";
const PURE_WHITE = "#FFFFFF";
const GLOW_WARM = "rgba(255,250,235,";
const GLOW_GOLD = "rgba(255,240,210,";

/* ── Detailed Magic Circle SVG ─────────────────────── */
function MagicCircleSVG() {
  const SIZE = 500;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const OUTER_R = 220;

  /* ── Gear teeth (Layer 1 outer edge) ────────────── */
  const gearPath = useMemo(() => {
    const teeth = 72; // every 5°
    let d = "";
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * Math.PI * 2 - Math.PI / 2;
      const aNext = ((i + 1) / teeth) * Math.PI * 2 - Math.PI / 2;
      const midA = (a + aNext) / 2;
      const rBase = OUTER_R;
      const rTip = OUTER_R + 6;
      const x1 = CX + rBase * Math.cos(a);
      const y1 = CY + rBase * Math.sin(a);
      const xTip = CX + rTip * Math.cos(midA);
      const yTip = CY + rTip * Math.sin(midA);
      if (i === 0) d += `M ${x1} ${y1}`;
      else d += ` L ${x1} ${y1}`;
      d += ` L ${xTip} ${yTip}`;
    }
    d += " Z";
    return d;
  }, []);

  /* ── 24 Rune symbols (Layer 1) ──────────────────── */
  const runes = useMemo(() => {
    const items = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 18;
      const x = CX + r * Math.cos(a);
      const y = CY + r * Math.sin(a);
      const variant = i % 4;
      items.push({ x, y, angle: (a * 180) / Math.PI + 90, variant, i });
    }
    return items;
  }, []);

  /* ── Light dots between runes (Layer 1) ──────────── */
  const betweenDots = useMemo(() => {
    const dots = [];
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) / 24) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 16;
      dots.push({
        x: CX + r * Math.cos(a),
        y: CY + r * Math.sin(a),
      });
    }
    return dots;
  }, []);

  /* ── V-patterns (Layer 2, every 30°) ────────────── */
  const vPatterns = useMemo(() => {
    const items = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 38;
      items.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), angle: (a * 180) / Math.PI + 90 });
    }
    return items;
  }, []);

  /* ── Inverted teardrops (Layer 2, between Vs) ───── */
  const teardrops = useMemo(() => {
    const items = [];
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 40;
      items.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), angle: (a * 180) / Math.PI - 90 });
    }
    return items;
  }, []);

  /* ── 12 Four-pointed stars (Layer 3) ─────────────── */
  const fourStars = useMemo(() => {
    const items = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 62;
      items.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a), angle: (a * 180) / Math.PI });
    }
    return items;
  }, []);

  /* ── Connecting arcs (Layer 3, 8-pointed outline) ── */
  const arcLines = useMemo(() => {
    const lines = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = OUTER_R - 62;
      lines.push({ x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) });
    }
    return lines;
  }, []);

  /* ── Sine wave ring (Layer 4) ────────────────────── */
  const sineWavePath = useMemo(() => {
    const r = OUTER_R - 88;
    const points = 360;
    const amplitude = 5;
    const frequency = 18; // 18 waves around circle
    let d = "";
    for (let i = 0; i <= points; i++) {
      const a = (i / points) * Math.PI * 2 - Math.PI / 2;
      const waveOffset = amplitude * Math.sin((i / points) * Math.PI * 2 * frequency);
      const rr = r + waveOffset;
      const x = CX + rr * Math.cos(a);
      const y = CY + rr * Math.sin(a);
      if (i === 0) d += `M ${x} ${y}`;
      else d += ` L ${x} ${y}`;
    }
    return d;
  }, []);

  /* ── Diamond points on wave (Layer 4) ────────────── */
  const waveDiamonds = useMemo(() => {
    const items = [];
    const r = OUTER_R - 88;
    const frequency = 18;
    for (let i = 0; i < frequency * 2; i++) {
      const a = (i / (frequency * 2)) * Math.PI * 2 - Math.PI / 2;
      const waveOffset = 5 * Math.sin((i / (frequency * 2)) * Math.PI * 2 * frequency);
      const rr = r + waveOffset;
      items.push({ x: CX + rr * Math.cos(a), y: CY + rr * Math.sin(a), peak: i % 2 === 0 });
    }
    return items;
  }, []);

  /* ── 12-pointed star vertices (Layer 5 core) ─────── */
  const star12Vertices = useMemo(() => {
    const pts = [];
    const outerR = 52;
    const innerR = 22;
    for (let i = 0; i < 12; i++) {
      const aOuter = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const aInner = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2;
      pts.push({
        x: CX + outerR * Math.cos(aOuter),
        y: CY + outerR * Math.sin(aOuter),
      });
      pts.push({
        x: CX + innerR * Math.cos(aInner),
        y: CY + innerR * Math.sin(aInner),
      });
    }
    return pts;
  }, []);

  const star12PointsStr = star12Vertices.map((p) => `${p.x},${p.y}`).join(" ");

  /* ── 8 Light rays ────────────────────────────────── */
  const lightRays = useMemo(() => {
    const rays = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const innerR = 10;
      const outerR = OUTER_R - 6;
      rays.push({
        x1: CX + innerR * Math.cos(a),
        y1: CY + innerR * Math.sin(a),
        x2: CX + outerR * Math.cos(a),
        y2: CY + outerR * Math.sin(a),
      });
    }
    return rays;
  }, []);

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full h-full"
      style={{ filter: "drop-shadow(0 0 20px rgba(255,245,210,0.15))" }}
    >
      <defs>
        {/* Core radial gradient */}
        <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={PURE_WHITE} stopOpacity="0.6" />
          <stop offset="10%" stopColor="#FFF9E0" stopOpacity="0.35" />
          <stop offset="30%" stopColor="#FFE68F" stopOpacity="0.08" />
          <stop offset="60%" stopColor="#FFF9E0" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFF9E0" stopOpacity="0" />
        </radialGradient>
        {/* Diamond gradient */}
        <linearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={PURE_WHITE} stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFE68F" stopOpacity="0.5" />
        </linearGradient>
        {/* Glow filter */}
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="glowStrong" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Layer 1: Gear teeth outer edge ──────────── */}
      <motion.path
        d={gearPath}
        fill={`${GLOW_WARM}0.1)`}
        stroke={BASE_LINE}
        strokeWidth="1"
        strokeOpacity="0.4"
        animate={{ opacity: [0.3, 0.65, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Layer 1: Outer ring ─────────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r={OUTER_R - 10}
        fill="none"
        stroke={BASE_LINE}
        strokeWidth="1.5"
        strokeOpacity="0.35"
        animate={{ opacity: [0.25, 0.6, 0.25] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Layer 1: 24 Rune symbols ────────────────── */}
      {runes.map((rune) => (
        <g
          key={`rune-${rune.i}`}
          transform={`translate(${rune.x}, ${rune.y}) rotate(${rune.angle})`}
          opacity="0.75"
        >
          {rune.variant === 0 && (
            <>
              <line x1={0} y1={-8} x2={0} y2={8} stroke={BASE_LINE} strokeWidth="1.5" filter="url(#glow)" />
              <line x1={-4} y1={-4} x2={4} y2={-8} stroke={BASE_LINE} strokeWidth="0.8" />
              <line x1={-3} y1={4} x2={3} y2={7} stroke={BASE_LINE} strokeWidth="0.8" />
            </>
          )}
          {rune.variant === 1 && (
            <>
              <line x1={0} y1={-9} x2={0} y2={9} stroke={BASE_LINE} strokeWidth="1.5" filter="url(#glow)" />
              <line x1={-5} y1={-2} x2={5} y2={-2} stroke={BASE_LINE} strokeWidth="0.8" />
              <line x1={-3} y1={5} x2={3} y2={1} stroke={BASE_LINE} strokeWidth="0.8" />
            </>
          )}
          {rune.variant === 2 && (
            <>
              <line x1={0} y1={-8} x2={0} y2={8} stroke={BASE_LINE} strokeWidth="1.5" filter="url(#glow)" />
              <line x1={0} y1={-8} x2={4} y2={-3} stroke={BASE_LINE} strokeWidth="0.8" />
              <line x1={0} y1={8} x2={-4} y2={3} stroke={BASE_LINE} strokeWidth="0.8" />
            </>
          )}
          {rune.variant === 3 && (
            <>
              <line x1={-3} y1={-7} x2={3} y2={7} stroke={BASE_LINE} strokeWidth="1.5" filter="url(#glow)" />
              <line x1={3} y1={-7} x2={-3} y2={7} stroke={BASE_LINE} strokeWidth="0.8" />
              <circle cx={0} cy={0} r="1.5" fill={PURE_WHITE} />
            </>
          )}
        </g>
      ))}

      {/* ── Layer 1: Light dots between runes ────────── */}
      {betweenDots.map((dot, i) => (
        <motion.circle
          key={`bdot-${i}`}
          cx={dot.x} cy={dot.y} r="2"
          fill={PURE_WHITE}
          filter="url(#glow)"
          animate={{ opacity: [0.2, 1, 0.2], r: [1.5, 2.5, 1.5] }}
          transition={{ duration: 2, delay: i * 0.08, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* ── Layer 2: V-pattern ring ─────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r={OUTER_R - 32}
        fill="none"
        stroke={BASE_LINE}
        strokeWidth="1"
        strokeOpacity="0.4"
        strokeDasharray="2 6"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {vPatterns.map((vp, i) => (
        <g key={`vp-${i}`} transform={`translate(${vp.x}, ${vp.y}) rotate(${vp.angle})`} opacity="0.65">
          <line x1={0} y1={6} x2={-8} y2={-8} stroke={BASE_LINE} strokeWidth="1.2" filter="url(#glow)" />
          <line x1={0} y1={6} x2={8} y2={-8} stroke={BASE_LINE} strokeWidth="1.2" filter="url(#glow)" />
        </g>
      ))}

      {/* ── Layer 2: Inverted teardrops ──────────────── */}
      {teardrops.map((td, i) => (
        <motion.g
          key={`td-${i}`}
          transform={`translate(${td.x}, ${td.y}) rotate(${td.angle})`}
          animate={{ opacity: [0.15, 0.55, 0.15] }}
          transition={{ duration: 3, delay: i * 0.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ellipse cx={0} cy={3} rx={4} ry={5} fill="none" stroke={BASE_LINE} strokeWidth="0.7" />
          <circle cx={0} cy={-3} r="1.2" fill={`${GLOW_WARM}0.5)`} />
        </motion.g>
      ))}

      {/* ── Layer 3: Middle ring ─────────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r={OUTER_R - 56}
        fill="none"
        stroke={BASE_LINE}
        strokeWidth="1.8"
        strokeOpacity="0.45"
        animate={{ opacity: [0.3, 0.65, 0.3] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        filter="url(#glow)"
      />
      <motion.circle
        cx={CX} cy={CY} r={OUTER_R - 68}
        fill="none"
        stroke={HIGHLIGHT}
        strokeWidth="0.8"
        strokeOpacity="0.3"
        strokeDasharray="3 8"
        filter="url(#glow)"
        animate={{ opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
      />

      {/* ── Layer 3: 12 Four-pointed stars ───────────── */}
      {fourStars.map((fs, i) => (
        <motion.g
          key={`fs-${i}`}
          transform={`translate(${fs.x}, ${fs.y}) rotate(${fs.angle})`}
          animate={{ opacity: [0.5, 0.95, 0.5], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 2.5, delay: i * 0.15, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Four-pointed star */}
          <polygon
            points="0,-8 3,-2 8,0 3,2 0,8 -3,2 -8,0 -3,-2"
            fill="none"
            stroke={HIGHLIGHT}
            strokeWidth="1"
            filter="url(#glow)"
          />
          {/* Eye center */}
          <circle cx={0} cy={0} r="3" fill="none" stroke={PURE_WHITE} strokeWidth="0.8" />
          <motion.circle
            cx={0} cy={0} r="1.2"
            fill={PURE_WHITE}
            animate={{ opacity: [0.3, 1, 0.3], r: [0.8, 1.5, 0.8] }}
            transition={{ duration: 1.8, delay: i * 0.1, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.g>
      ))}

      {/* ── Layer 3: Connecting arcs (8-pointed outline) ── */}
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        style={{ transformOrigin: `${CX}px ${CY}px` }}
      >
        {arcLines.map((al, i) => {
          const next = arcLines[(i + 3) % 8];
          return (
            <line
              key={`arc-${i}`}
              x1={al.x} y1={al.y} x2={next.x} y2={next.y}
              stroke={BASE_LINE}
              strokeWidth="0.6"
              strokeOpacity="0.25"
            />
          );
        })}
      </motion.g>

      {/* ── Layer 4: Sine wave ring ──────────────────── */}
      <motion.path
        d={sineWavePath}
        fill="none"
        stroke={BASE_LINE}
        strokeWidth="1"
        strokeOpacity="0.45"
        filter="url(#glow)"
        animate={{ opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Layer 4: Diamond points on wave ──────────── */}
      {waveDiamonds.map((wd, i) => (
        <motion.g
          key={`wd-${i}`}
          transform={`translate(${wd.x}, ${wd.y})`}
          animate={{ opacity: [0.2, 1, 0.2], scale: [0.6, 1.2, 0.6] }}
          transition={{ duration: 2, delay: i * 0.05, repeat: Infinity, ease: "easeInOut" }}
        >
          <polygon
            points="0,-3 2,0 0,3 -2,0"
            fill={wd.peak ? PURE_WHITE : `url(#diamondGrad)`}
            filter="url(#glow)"
          />
        </motion.g>
      ))}

      {/* ── Layer 4: Inner ring ──────────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r={OUTER_R - 94}
        fill="none"
        stroke={BASE_LINE}
        strokeWidth="1.5"
        strokeOpacity="0.45"
        filter="url(#glow)"
        animate={{ opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      />

      {/* ── Layer 5: 8 Light rays (beneath core) ─────── */}
      {lightRays.map((ray, i) => (
        <motion.line
          key={`ray-${i}`}
          x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2}
          stroke={PURE_WHITE}
          strokeWidth="0.7"
          strokeOpacity="0.22"
          animate={{ opacity: [0.08, 0.3, 0.08] }}
          transition={{ duration: 3, delay: i * 0.25, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* ── Layer 5: Core glow ───────────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r="55"
        fill="url(#coreGlow)"
        filter="url(#glow)"
        animate={{ scale: [1, 1.06, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* ── Layer 5: 12-pointed star ──────────────────── */}
      <motion.polygon
        points={star12PointsStr}
        fill={`${GLOW_WARM}0.14)`}
        stroke={HIGHLIGHT}
        strokeWidth="1.2"
        strokeOpacity="0.55"
        filter="url(#glowStrong)"
        animate={{ scale: [1, 1.03, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ transformOrigin: `${CX}px ${CY}px` }}
      />

      {/* ── Layer 5: Center bright dot ────────────────── */}
      <motion.circle
        cx={CX} cy={CY} r="4"
        fill={PURE_WHITE}
        filter="url(#glowStrong)"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.circle
        cx={CX} cy={CY} r="14"
        fill="none"
        stroke={PURE_WHITE}
        strokeWidth="0.6"
        strokeOpacity="0.35"
        filter="url(#glow)"
        animate={{ r: [10, 18, 10], opacity: [0.15, 0.45, 0.15] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
      />
    </svg>
  );
}

/* ── Floating particles ───────────────────────────── */
function FloatingParticles({ winHeight }: { winHeight: number }) {
  const particles = useMemo(
    () =>
      Array.from({ length: 35 }).map(() => ({
        x: Math.random() * 100,
        delay: Math.random() * 8,
        size: 1.5 + Math.random() * 3.5,
        duration: 2.5 + Math.random() * 3.5,
      })),
    []
  );

  return (
    <>
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            background: "rgba(255,248,220,0.7)",
            boxShadow: "0 0 6px rgba(255,240,200,0.5)",
          }}
          animate={{ y: [-20, winHeight + 20], opacity: [0, 1, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </>
  );
}

/* ── Main component ────────────────────────────────── */
export default function PixelIntro({ onComplete }: PixelIntroProps) {
  const { dispatch } = useApp();
  const [phase, setPhase] = useState<"circle" | "text" | "exiting">("circle");
  const [mounted, setMounted] = useState(false);
  const [winHeight, setWinHeight] = useState(800);

  useEffect(() => {
    setWinHeight(window.innerHeight);
    setMounted(true);
  }, []);

  // Phase 1 → 2: show text after magic circle materializes
  useEffect(() => {
    const timer = setTimeout(() => setPhase("text"), 3500);
    return () => clearTimeout(timer);
  }, []);

  // Auto-play music when intro appears (may be blocked until user gesture)
  useEffect(() => {
    dispatch({ type: "SET_PLAYING", payload: true });
  }, [dispatch]);

  // Exit animation → call onComplete
  useEffect(() => {
    if (phase === "exiting") {
      const exitTimer = setTimeout(() => onComplete(), 1200);
      return () => clearTimeout(exitTimer);
    }
  }, [phase, onComplete]);

  const handleYes = () => {
    // Unmute audio on user gesture (was started muted for autoplay)
    const audio = (window as any).__puppyAudio;
    if (audio) {
      audio.muted = false;
      audio.play().catch(() => {});
    }
    dispatch({ type: "SET_PLAYING", payload: true });
    setPhase("exiting");
  };

  if (!mounted) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{
          background: "url('https://img.heliar.top/file/1779175820751_Screenshot_20260519_152850.jpg') center/cover no-repeat",
        }}
      />
    );
  }

  return (
    <AnimatePresence>
      {phase !== "exiting" && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background: "url('https://img.heliar.top/file/1779175820751_Screenshot_20260519_152850.jpg') center/cover no-repeat",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            filter: "blur(12px)",
            transition: { duration: 1.2, ease: "easeInOut" },
          }}
        >
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-[rgba(10,10,30,0.55)]" />

          {/* Floating particles */}
          <FloatingParticles winHeight={winHeight} />

          {/* Ambient glow */}
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(255,245,220,0.08), transparent)" }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.9, 0.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* ── Magic Circle ───────────────────────── */}
          <motion.div
            className="relative z-10 w-[460px] h-[460px] flex-shrink-0"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: "easeOut" }}
          >
            <motion.div
              className="absolute inset-0"
              animate={{ rotate: 360 }}
              transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            >
              <MagicCircleSVG />
            </motion.div>
          </motion.div>

          {/* ── Text + Button ────────────────────────── */}
          <AnimatePresence>
            {phase === "text" && (
              <motion.div
                className="absolute bottom-12 left-0 right-0 text-center z-10 flex flex-col items-center gap-7"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              >
                <p
                  className="text-xl md:text-2xl tracking-widest leading-relaxed"
                  style={{
                    fontFamily: "'Huiwen-mincho', serif",
                    color: "#f5ead0",
                    textShadow: "0 0 24px rgba(255,240,210,0.5), 0 0 48px rgba(255,220,160,0.2)",
                  }}
                >
                  但你不一样，你是我的天才朋友
                </p>

                <motion.button
                  className="px-20 py-2 rounded-full text-base font-semibold tracking-[0.3em] cursor-pointer"
                  style={{
                    fontFamily: "'Huiwen-mincho', serif",
                    background: "linear-gradient(135deg, rgba(255,250,235,0.2), rgba(255,232,180,0.15))",
                    border: "1px solid rgba(255,240,200,0.5)",
                    color: "#f5ead0",
                    textShadow: "0 0 16px rgba(255,240,210,0.4)",
                    boxShadow: "0 0 30px rgba(255,240,200,0.15), 0 0 60px rgba(255,220,160,0.08)",
                  }}
                  onClick={handleYes}
                  whileHover={{
                    scale: 1.05,
                    background: "linear-gradient(135deg, rgba(255,250,235,0.35), rgba(255,232,180,0.25))",
                    boxShadow: "0 0 40px rgba(255,240,200,0.3), 0 0 80px rgba(255,220,160,0.15)",
                  }}
                  whileTap={{ scale: 0.96 }}
                >
                  yes
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
