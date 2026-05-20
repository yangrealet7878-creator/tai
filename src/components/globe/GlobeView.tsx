"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import * as THREE from "three";
import { useApp } from "@/context/AppContext";
import { findNearestCity } from "@/lib/utils";
import { GLOBE_MARKERS, type GlobeMarker } from "@/config/globeData";
import type { Marker } from "@/types";

/* ── Disney / anime watercolor globe texture ──────── */
function generateDisneyEarthTexture(): HTMLCanvasElement {
  const W = 256;
  const H = 128;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Soft ocean gradient (top lighter → bottom richer)
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#9ad8ec");
  grad.addColorStop(0.3, "#7ec8e3");
  grad.addColorStop(0.55, "#6dbcd8");
  grad.addColorStop(0.75, "#7ec8e3");
  grad.addColorStop(1, "#9ad8ec");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Watercolor bloom patches (soft large circles)
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 3 + Math.random() * 10;
    const alpha = 0.04 + Math.random() * 0.08;
    ctx.fillStyle = `rgba(${180 + Math.random() * 60},${210 + Math.random() * 40},${225 + Math.random() * 30},${alpha})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Helper: soft rounded rect for Disney-style continents
  function softRoundRect(x: number, y: number, w: number, h: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    ctx.fill();
  }

  // Magic sparkle (golden/white bokeh)
  function magicSparkle(cx: number, cy: number, size: number, alpha: number) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, size);
    g.addColorStop(0, `rgba(255,253,240,${alpha})`);
    g.addColorStop(0.3, `rgba(255,248,225,${alpha * 0.6})`);
    g.addColorStop(1, "rgba(255,240,210,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, size, 0, Math.PI * 2); ctx.fill();
  }

  const LAND_SOFT = "#8ecf82";
  const LAND_WARM = "#a3d897";
  const DESERT_SOFT = "#eed480";
  const DESERT_WARM = "#f2dd90";

  // Disney-style soft continent blobs
  function disneyBlob(x: number, y: number, w: number, h: number, color: string, highlightColor: string) {
    const sx = x * 2, sy = y * 2, sw = w * 2, sh = h * 2;
    const r = Math.min(5, Math.min(sw, sh) * 0.3);
    softRoundRect(sx, sy, sw, sh, r, color);
    // Painterly highlight (inner glow)
    const hg = ctx.createRadialGradient(sx + sw * 0.35, sy + sh * 0.3, sw * 0.05, sx + sw * 0.35, sy + sh * 0.3, Math.max(sw, sh) * 0.6);
    hg.addColorStop(0, highlightColor);
    hg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(sx + sw * 0.35, sy + sh * 0.3, Math.max(sw, sh) * 0.55, 0, Math.PI * 2); ctx.fill();
    // Soft edge shadow
    ctx.strokeStyle = "rgba(0,0,0,0.06)";
    ctx.lineWidth = 1.5;
    softRoundRect(sx, sy, sw, sh, r, "transparent");
    ctx.stroke();
  }

  const continents: [number, number, number, number][] = [
    [8, 8, 30, 20], [10, 6, 26, 4], [6, 10, 6, 14], [28, 14, 8, 12],
    [12, 28, 10, 6], [18, 26, 12, 8], [10, 20, 10, 8], [6, 18, 6, 4],
    [22, 20, 12, 6], [26, 12, 8, 6], [20, 8, 12, 4],
    [30, 4, 8, 6], [32, 3, 5, 2],
    [14, 36, 8, 4], [12, 40, 10, 6], [10, 46, 8, 10], [14, 52, 6, 8],
    [8, 44, 4, 4], [16, 38, 4, 6], [12, 34, 8, 4],
    [58, 10, 12, 8], [60, 8, 10, 4], [56, 14, 14, 10], [54, 18, 10, 8],
    [58, 22, 8, 6], [64, 14, 6, 4], [52, 12, 4, 4],
    [48, 10, 5, 8],
    [62, 4, 8, 6], [64, 2, 5, 3],
    [60, 28, 14, 6], [58, 34, 16, 8], [56, 42, 14, 10], [54, 50, 10, 8],
    [58, 30, 10, 4], [60, 38, 12, 6], [62, 46, 8, 6], [52, 48, 4, 4],
    [58, 26, 8, 4], [60, 24, 6, 3],
    [70, 46, 4, 8],
    [68, 8, 40, 10], [66, 16, 44, 8], [64, 24, 42, 6], [72, 18, 30, 8],
    [70, 10, 30, 8], [74, 6, 32, 6], [80, 4, 24, 4], [68, 28, 20, 10],
    [76, 14, 28, 8], [82, 8, 20, 10], [70, 22, 28, 8],
    [72, 30, 10, 10], [74, 32, 8, 8],
    [88, 28, 8, 10], [90, 32, 6, 6],
    [108, 16, 4, 10], [106, 18, 3, 6],
    [100, 40, 16, 8], [102, 42, 12, 6], [98, 44, 14, 6],
    [116, 52, 3, 7],
  ];

  continents.forEach(([x, y, w, h]) => {
    const isDesert = (x >= 54 && x <= 72 && y >= 24 && y <= 56) || (x >= 98 && x <= 116 && y >= 40 && y <= 52);
    const c1 = isDesert ? DESERT_SOFT : LAND_SOFT;
    const c2 = isDesert ? DESERT_WARM : LAND_WARM;
    disneyBlob(x, y, w, h, c1, c2);
  });

  // Soft painterly clouds
  for (let i = 0; i < 25; i++) {
    const cx = 10 + Math.random() * (W - 20);
    const cy = 10 + Math.random() * (H - 20);
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 8 + Math.random() * 6);
    g.addColorStop(0, "rgba(255,255,255,0.35)");
    g.addColorStop(0.5, "rgba(255,255,255,0.15)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx + 3, cy - 1, 7 + Math.random() * 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - 3, cy + 2, 5 + Math.random() * 4, 0, Math.PI * 2); ctx.fill();
  }

  // Disney magic dust sparkles
  for (let i = 0; i < 40; i++) {
    const sx = 5 + Math.random() * (W - 10);
    const sy = 5 + Math.random() * (H - 10);
    magicSparkle(sx, sy, 2 + Math.random() * 3, 0.35 + Math.random() * 0.4);
  }

  // Ice caps: soft creamy white with warmth
  for (let col = 0; col < W; col += 6) {
    softRoundRect(col, 0, 7, 5, 3, "#f5f2ed");
    softRoundRect(col + 3, 2, 7, 4, 2.5, "#faf8f4");
  }
  for (let col = 0; col < W; col += 6) {
    softRoundRect(col, H - 5, 7, 5, 3, "#f5f2ed");
    softRoundRect(col + 3, H - 4, 7, 4, 2.5, "#faf8f4");
  }

  return canvas;
}

/* ── Globe pin marker ────────────────────────────────── */
function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function GlobePin({
  marker,
  globeRadius,
  isBouncing,
  onClick,
}: {
  marker: GlobeMarker;
  globeRadius: number;
  isBouncing: boolean;
  onClick: (m: GlobeMarker) => void;
}) {
  const pos = latLngToVec3(marker.lat, marker.lng, globeRadius);

  return (
    <Html position={pos} center style={{ pointerEvents: "auto" }}>
      <motion.button
        className="flex flex-col items-center cursor-pointer"
        animate={isBouncing ? { y: [0, -8, 0, -4, 0], scale: [1, 1.25, 1, 1.15, 1] } : {}}
        transition={{ duration: 0.6, ease: "easeOut" }}
        onClick={(e) => {
          e.stopPropagation();
          onClick(marker);
        }}
        style={{ pointerEvents: "auto" }}
      >
        {/* Glowing white location pin */}
        <div className="relative flex flex-col items-center">
          {/* Outer glow ring */}
          <div
            className="absolute rounded-full"
            style={{
              width: 16,
              height: 16,
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              background: "radial-gradient(circle, rgba(255,255,255,0.5), rgba(255,255,255,0) 70%)",
              boxShadow: "0 0 8px 2px rgba(255,255,255,0.45), 0 0 18px 4px rgba(255,255,255,0.2)",
            }}
          />
          {/* Drop pin body */}
          <div
            style={{
              width: 8,
              height: 10,
              borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%",
              background: "rgba(255,255,255,0.92)",
              boxShadow: "0 0 4px rgba(255,255,255,0.7), inset 0 1px 2px rgba(255,255,255,0.6)",
              position: "relative",
            }}
          >
            {/* Pin point */}
            <div
              style={{
                position: "absolute",
                bottom: -3,
                left: "50%",
                transform: "translateX(-50%)",
                width: 0,
                height: 0,
                borderLeft: "3px solid transparent",
                borderRight: "3px solid transparent",
                borderTop: "4px solid rgba(255,255,255,0.92)",
              }}
            />
          </div>
        </div>
        {/* Label */}
        <span
          className="text-[7px] font-medium mt-1 whitespace-nowrap px-1.5 py-0.5 rounded-full"
          style={{
            background: "rgba(0,0,0,0.55)",
            color: "rgba(255,255,255,0.9)",
            fontFamily: "'Huiwen-mincho', serif",
          }}
        >
          {marker.name}
        </span>
      </motion.button>
    </Html>
  );
}

/* ── Globe scene ─────────────────────────────────────── */
function PixelGlobeScene({
  onGlobeClick,
  onMarkerClick,
  bouncingMarkerId,
  globeMarkers,
}: {
  onGlobeClick: (lat: number, lng: number) => void;
  onMarkerClick: (m: GlobeMarker) => void;
  bouncingMarkerId: string | null;
  globeMarkers: GlobeMarker[];
}) {
  const globeRef = useRef<THREE.Mesh>(null);
  const { camera, gl } = useThree();
  const GLOBE_R = 3;

  // Generate Disney-style earth texture
  const earthTex = useMemo(() => {
    const canvas = generateDisneyEarthTexture();
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  // Camera setup
  useEffect(() => {
    camera.position.set(0, 0.8, 16);
  }, [camera]);

  // Click handler via raycasting
  const handleCanvasClick = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      // Stop if clicking on Html markers
      if ((e.nativeEvent.target as HTMLElement)?.closest("button")) return;

      const mouse = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);

      if (globeRef.current) {
        const intersects = raycaster.intersectObject(globeRef.current);
        if (intersects.length > 0) {
          const point = intersects[0].point.clone().normalize();
          const lat = Math.asin(point.y) * (180 / Math.PI);
          const lng = Math.atan2(-point.x, -point.z) * (180 / Math.PI);
          onGlobeClick(lat, lng);
        }
      }
    },
    [camera, onGlobeClick]
  );

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.8} />
      <directionalLight position={[5, 3, 5]} intensity={2.5} />
      <directionalLight position={[-3, -1, -3]} intensity={0.6} color="#8899cc" />

      {/* Disney-style earth sphere */}
      <mesh
        ref={globeRef}
        onClick={handleCanvasClick}
        rotation={[0.2, 0, 0]}
      >
        <sphereGeometry args={[GLOBE_R, 48, 48]} />
        <meshStandardMaterial
          map={earthTex}
          roughness={0.65}
          metalness={0}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Mandatory markers */}
      {globeMarkers.map((m) => (
        <GlobePin
          key={m.id}
          marker={m}
          globeRadius={GLOBE_R}
          isBouncing={bouncingMarkerId === m.id}
          onClick={onMarkerClick}
        />
      ))}

      {/* OrbitControls with inertia */}
      <OrbitControls
        enableZoom={true}
        enablePan={false}
        zoomSpeed={1.0}
        rotateSpeed={0.6}
        minDistance={9}
        maxDistance={30}
        enableDamping={true}
        dampingFactor={0.12}
        autoRotate={false}
      />
    </>
  );
}

/* ── Main component ──────────────────────────────────── */
export default function GlobeView() {
  const { state, addMarker, generateLocationResponse } = useApp();
  const [clickedLocation, setClickedLocation] = useState<{
    lat: number;
    lng: number;
    name: string;
    country: string;
    marker?: GlobeMarker;
  } | null>(null);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [bouncingMarkerId, setBouncingMarkerId] = useState<string | null>(null);
  const [showMarkerForm, setShowMarkerForm] = useState(false);
  const [markerLabel, setMarkerLabel] = useState("");
  const [markerDesc, setMarkerDesc] = useState("");
  const [pendingMarker, setPendingMarker] = useState<{ lat: number; lng: number } | null>(null);
  const clickTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Handle globe background click → nearest city
  const handleGlobeClick = useCallback(
    async (lat: number, lng: number) => {
      if (clickTimeoutRef.current) return;
      clickTimeoutRef.current = setTimeout(() => { clickTimeoutRef.current = null; }, 300);

      const locationInfo = findNearestCity(lat, lng);
      if (!locationInfo) return;

      setClickedLocation({ lat, lng, ...locationInfo });
      setAiResponse(null);
      setIsLoadingLocation(true);

      const response = await generateLocationResponse(locationInfo.name, locationInfo.country);
      setAiResponse(response);
      setIsLoadingLocation(false);
    },
    [generateLocationResponse]
  );

  // Handle mandatory marker click → globeData content
  const handleMarkerClick = useCallback(
    async (marker: GlobeMarker) => {
      // Trigger bounce
      setBouncingMarkerId(marker.id);
      setTimeout(() => setBouncingMarkerId(null), 600);

      setClickedLocation({
        lat: marker.lat,
        lng: marker.lng,
        name: marker.name,
        country: marker.englishName,
        marker,
      });

      // Use globeData content directly (no AI call needed)
      const guide = marker.guide;
      const quote = marker.quotes[0];
      const secondQuote = marker.quotes[1];

      setAiResponse(
        `**${guide.title}**\n\n${guide.description}\n\n> "${quote.text}"\n> ——${quote.source}${
          secondQuote ? `\n\n> "${secondQuote.text}"\n> ——${secondQuote.source}` : ""
        }`
      );

      // Trigger DM from 星尘 about this location
      // (DM functionality removed — diary panel replaces it)
    },
    []
  );

  const handleAddMarker = () => {
    if (clickedLocation) {
      setPendingMarker({ lat: clickedLocation.lat, lng: clickedLocation.lng });
      setMarkerLabel(clickedLocation.name);
      setMarkerDesc("");
      setShowMarkerForm(true);
    }
  };

  const handleSaveMarker = () => {
    if (pendingMarker) {
      addMarker({ lat: pendingMarker.lat, lng: pendingMarker.lng, label: markerLabel, description: markerDesc });
    }
    setShowMarkerForm(false);
    setMarkerLabel("");
    setMarkerDesc("");
    setPendingMarker(null);
  };

  return (
    <div className="relative w-full h-full">
      {/* 3D Canvas — bottom-20 reserves space for the bookmark */}
      <div className="absolute inset-0 bottom-20 z-0">
        <Canvas
          camera={{ position: [0, 0.8, 16], fov: 38 }}
          style={{ background: "transparent" }}
          gl={{ antialias: true }}
        >
          <PixelGlobeScene
            onGlobeClick={handleGlobeClick}
            onMarkerClick={handleMarkerClick}
            bouncingMarkerId={bouncingMarkerId}
            globeMarkers={GLOBE_MARKERS}
          />
        </Canvas>
      </div>

      {/* Right-side info card */}
      <AnimatePresence mode="wait">
        {clickedLocation && (
          <motion.div
            key={clickedLocation.name + (clickedLocation.marker?.id || "city")}
            className="absolute right-4 top-20 w-[280px] md:w-[320px] max-h-[58vh] overflow-y-auto p-5 z-20 rounded-2xl"
            style={{
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.15)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              color: "#ffffff",
            }}
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            {/* Close button */}
            <button
              className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              style={{ color: "rgba(255,255,255,0.8)" }}
              onClick={() => { setClickedLocation(null); setAiResponse(null); }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>

            {/* Location header */}
            <h3 className="text-xl font-bold mb-1 pr-6" style={{ color: "#ffffff" }}>
              {clickedLocation.marker?.emoji} {clickedLocation.name}
            </h3>
            <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.6)" }}>
              {clickedLocation.marker?.englishName || clickedLocation.country}
            </p>

            {/* Content */}
            {isLoadingLocation ? (
              <div className="flex gap-1.5 py-4">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full"
                    style={{ background: "var(--color-pearl-400)" }}
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            ) : (
              aiResponse && (
                <div className="text-sm leading-relaxed mb-4 whitespace-pre-wrap" style={{ color: "rgba(255,255,255,0.92)" }}>
                  {aiResponse.split("\n").map((line, idx) => {
                    if (line.startsWith('> "')) {
                      return (
                        <blockquote key={idx} className="border-l-2 pl-3 my-2 italic" style={{
                          borderColor: "rgba(255,255,255,0.4)",
                          color: "rgba(255,255,255,0.75)",
                        }}>
                          {line.replace("> ", "")}
                        </blockquote>
                      );
                    }
                    if (line.startsWith("> ——")) {
                      return (
                        <p key={idx} className="text-xs mb-2 ml-3" style={{ color: "rgba(255,255,255,0.5)" }}>
                          {line.replace("> ——", "——")}
                        </p>
                      );
                    }
                    if (line.trim() === "") return <br key={idx} />;
                    if (line.startsWith("**") && line.endsWith("**")) {
                      return (
                        <p key={idx} className="font-bold text-base mt-1 mb-2" style={{ color: "#ffd700" }}>
                          {line.replace(/\*\*/g, "")}
                        </p>
                      );
                    }
                    if (line.startsWith("✨")) {
                      return <p key={idx} className="text-xs mt-3" style={{ color: "rgba(255,255,255,0.5)" }}>{line}</p>;
                    }
                    const cleanLine = line.replace(/\*\*/g, "");
                    if (cleanLine.trim() === "") return null;
                    return <p key={idx}>{cleanLine}</p>;
                  })}
                </div>
              )
            )}

            {/* Add marker button */}
            {aiResponse && (
              <button
                className="text-xs px-4 py-2 rounded-full cursor-pointer w-full transition-colors"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "rgba(255,255,255,0.85)",
                }}
                onClick={handleAddMarker}
              >
                + 标注此地
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Marker form modal */}
      <AnimatePresence>
        {showMarkerForm && (
          <motion.div
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowMarkerForm(false)}
          >
            <motion.div
              className="glass-card-heavy p-6 w-[85%] max-w-sm"
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold mb-4">添加标注</h3>
              <label className="block text-xs opacity-60 mb-1">名称</label>
              <input
                type="text"
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 mb-3 text-sm outline-none focus:border-pearl-400"
                value={markerLabel}
                onChange={(e) => setMarkerLabel(e.target.value)}
              />
              <label className="block text-xs opacity-60 mb-1">描述</label>
              <textarea
                className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 mb-4 text-sm outline-none focus:border-pearl-400 resize-none h-24"
                value={markerDesc}
                onChange={(e) => setMarkerDesc(e.target.value)}
              />
              <div className="flex gap-3 justify-end">
                <button className="px-4 py-2 text-sm rounded-full glass-card hover:bg-white/10 cursor-pointer" onClick={() => setShowMarkerForm(false)}>
                  取消
                </button>
                <button
                  className="px-4 py-2 text-sm rounded-full text-white cursor-pointer"
                  style={{ background: "linear-gradient(135deg, var(--color-pearl-400), var(--color-pearl-500))" }}
                  onClick={handleSaveMarker}
                >
                  保存
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
