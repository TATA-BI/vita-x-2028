import { Layers, Move3d, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import {
  SPATIAL_LAYERS,
  type BiometricState,
  type SpatialLayerInfo,
} from "../data/protocols";

interface SpatialViewerProps {
  activeState: BiometricState;
}

const DEFAULT_ROTATION = { rx: 14, ry: -18 };

export function SpatialViewer({ activeState }: SpatialViewerProps) {
  const [rotation, setRotation] = useState(DEFAULT_ROTATION);
  const [isDragging, setIsDragging] = useState(false);
  const [exploded, setExploded] = useState(true);
  const [activeLayerId, setActiveLayerId] = useState<string>(SPATIAL_LAYERS[1].id);
  const [imageError, setImageError] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; rx: number; ry: number } | null>(
    null
  );

  const activeLayer: SpatialLayerInfo =
    SPATIAL_LAYERS.find((l) => l.id === activeLayerId) ?? SPATIAL_LAYERS[0];

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest("button")) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      rx: rotation.rx,
      ry: rotation.ry,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    const nextRy = Math.max(-42, Math.min(42, dragStartRef.current.ry + dx * 0.28));
    const nextRx = Math.max(-28, Math.min(34, dragStartRef.current.rx - dy * 0.24));
    setRotation({ rx: nextRx, ry: nextRy });
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleResetView = () => {
    setRotation(DEFAULT_ROTATION);
  };

  return (
    <section
      id="spatial-scan"
      className="relative mx-auto max-w-[1280px] px-6 py-16 lg:py-24"
    >
      {/* Section Header */}
      <div className="mb-10 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-xs tracking-[0.14em] text-slate-400 uppercase">
            01. Optical Coherence Tomography
          </p>
          <h2
            className="font-display text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl"
            style={{ textWrap: "balance" }}
          >
            Interactive 3D Cellular Depth Inspector
          </h2>
          <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
            Drag anywhere across the diagnostic viewport to tilt and orbit the dermal
            strata stack. Select any marker to examine cellular density, hydration, and
            vascular perfusion across depths.
          </p>
        </div>

        {/* View Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] p-1">
            <button
              type="button"
              onClick={() => setExploded(false)}
              className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                !exploded
                  ? "bg-white text-[#06090d]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Assembled
            </button>
            <button
              type="button"
              onClick={() => setExploded(true)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                exploded
                  ? "bg-white text-[#06090d]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Exploded Stack
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 hover:bg-white/[0.08] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Angle
          </button>
        </div>
      </div>

      {/* Main Inspector Grid */}
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        {/* Left / Center Interactive 3D Viewport Stage */}
        <div className="lg:col-span-7">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            role="region"
            aria-label="Interactive 3D dermal cross-section viewport. Drag to rotate."
            className={`spatial-glass-elevated relative flex min-h-[460px] select-none flex-col justify-between overflow-hidden rounded-3xl p-6 sm:min-h-[520px] sm:p-8 ${
              isDragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            style={{ touchAction: "none" }}
          >
            {/* Top Viewport HUD */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300/80">
              <span className="inline-flex items-center gap-2">
                <Move3d className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                Drag to inspect 3D layers
              </span>
              <span className="font-mono tabular-nums text-slate-400">
                Pitch {rotation.rx.toFixed(0)}&deg; &middot; Yaw {rotation.ry.toFixed(0)}&deg;
              </span>
            </div>

            {/* 3D Perspective Stage */}
            <div
              className="relative flex flex-1 items-center justify-center py-8"
              style={{ perspective: "1200px" }}
            >
              {/* Soft background calibration halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-72 w-72 rounded-full blur-[90px] transition-colors duration-700"
                style={{ backgroundColor: activeLayer.accentHex, opacity: 0.22 }}
              />

              {/* Rotating 3D Object Container */}
              <div
                className={`relative h-[300px] w-[300px] sm:h-[340px] sm:w-[340px] ${
                  isDragging
                    ? "transition-none"
                    : "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                }`}
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateX(${rotation.rx}deg) rotateY(${rotation.ry}deg)`,
                }}
              >
                {/* Back Optical Glass Reference Frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[28px] border border-white/10 bg-white/[0.02] transition-transform duration-500"
                  style={{
                    transform: exploded ? "translateZ(-72px)" : "translateZ(-14px)",
                    backgroundImage:
                      "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
                    backgroundSize: "34px 34px",
                  }}
                />

                {/* Core Dermal Cross-Section 3D Layer */}
                <div
                  className="absolute inset-0 overflow-hidden rounded-[26px] border border-white/15 bg-[#090d14]/85 shadow-2xl transition-transform duration-500"
                  style={{
                    transform: exploded ? "translateZ(-6px)" : "translateZ(0px)",
                  }}
                >
                  {imageError ? (
                    <div
                      className="flex h-full w-full items-center justify-center p-6 text-center"
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(147,197,253,0.16), rgba(45,212,191,0.12), rgba(229,190,103,0.14))",
                      }}
                    >
                      <span className="font-display text-sm text-slate-200">
                        3D Cellular & Dermal Cross-Section
                      </span>
                    </div>
                  ) : (
                    <img
                      src="/src/assets/images/spatial_dermal_cross_section_1797925902654.jpg"
                      alt="Isometric 3D visualization of layered translucent cellular and dermal skin architecture"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover opacity-95"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06090d]/45 via-transparent to-white/[0.06]"
                  />
                </div>

                {/* Translucent Upper Optical Glass Slice (visible when exploded) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[22px] border border-white/18 bg-gradient-to-br from-white/[0.08] via-transparent to-transparent transition-all duration-500"
                  style={{
                    transform: exploded ? "translateZ(42px)" : "translateZ(6px)",
                    opacity: exploded ? 0.9 : 0.25,
                  }}
                />

                {/* Interactive Floating Telemetry Markers mapped to 3D Z-depth */}
                {SPATIAL_LAYERS.map((layer) => {
                  const isSelected = layer.id === activeLayer.id;
                  const zTranslate = exploded ? layer.zOffset + 12 : 24;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayerId(layer.id)}
                      aria-label={`Inspect ${layer.label}: ${layer.metricValue} ${layer.metricUnit}`}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                      style={{
                        left: layer.markerX,
                        top: layer.markerY,
                        transform: `translate(-50%, -50%) translateZ(${zTranslate}px)`,
                      }}
                    >
                      <span
                        className={`relative flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-transform duration-200 ${
                          isSelected
                            ? "scale-110 bg-[#0b1018]/90"
                            : "bg-[#0b1018]/70 group-hover:scale-105"
                        }`}
                        style={{
                          borderColor: isSelected
                            ? layer.accentHex
                            : "rgba(255,255,255,0.28)",
                          boxShadow: isSelected
                            ? `0 0 24px ${layer.accentHex}88, inset 0 0 0 1px ${layer.accentHex}44`
                            : "0 4px 14px rgba(0,0,0,0.45)",
                        }}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: layer.accentHex }}
                        />
                      </span>
                      <span
                        className={`pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-[#080d14]/90 px-2.5 py-1 font-mono text-[10px] text-white shadow-lg backdrop-blur-md transition-opacity ${
                          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {layer.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Viewport Coordinate Readout */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 text-xs text-slate-400">
              <span>Scan depth range: 0 – 2,200 &mu;m</span>
              <span
                className="font-mono tabular-nums"
                style={{ color: activeState.accentHex }}
              >
                Active layer: {activeLayer.depthUm}
              </span>
            </div>
          </div>
        </div>

        {/* Right Layer Selection & Telemetry Inspector Panel */}
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          {/* Active Layer Spotlight Readout */}
          <div className="spatial-glass rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <span>Selected tissue layer</span>
              <span className="font-mono tabular-nums text-slate-300">
                {activeLayer.depthUm}
              </span>
            </div>
            <h3 className="mt-2 font-display text-2xl font-semibold text-white">
              {activeLayer.label}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300/90">
              {activeLayer.summary}
            </p>

            <div className="mt-6 flex items-end justify-between border-t border-white/[0.08] pt-5">
              <div>
                <p className="text-xs text-slate-400">{activeLayer.metricLabel}</p>
                <div className="mt-1 flex items-baseline">
                  <span className="font-mono text-3xl font-semibold text-white tabular-nums">
                    {activeLayer.metricValue}
                  </span>
                  <span className="ml-2 font-mono text-xs text-slate-400">
                    {activeLayer.metricUnit}
                  </span>
                </div>
              </div>
              <p
                className="text-right font-mono text-xs"
                style={{ color: activeLayer.accentHex }}
              >
                {activeLayer.statusNote}
              </p>
            </div>
          </div>

          {/* Clickable Layer Stack Index */}
          <div className="spatial-glass flex-1 rounded-3xl p-4 sm:p-5">
            <p className="px-2 pb-3 text-xs text-slate-400">
              Dermal depth strata (select to inspect)
            </p>
            <div className="space-y-1.5">
              {SPATIAL_LAYERS.map((layer) => {
                const isSelected = layer.id === activeLayer.id;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayerId(layer.id)}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      isSelected
                        ? "border-white/22 bg-white/[0.10]"
                        : "border-transparent bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-medium text-white">
                        {layer.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                        {layer.depthUm}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p
                        className="font-mono text-sm font-medium tabular-nums"
                        style={{ color: isSelected ? layer.accentHex : "#cbd5e1" }}
                      >
                        {layer.metricValue}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400">
                        {layer.metricUnit}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
