import { type ReactNode, useRef, useState } from "react";

interface SpatialGlassCardProps {
  children: ReactNode;
  className?: string;
  tiltStrength?: number;
  elevated?: boolean;
  accentGlow?: string;
}

export function SpatialGlassCard({
  children,
  className = "",
  tiltStrength = 4,
  elevated = false,
  accentGlow,
}: SpatialGlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      tiltStrength <= 0 ||
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * tiltStrength * 2;
    const ry = (px - 0.5) * tiltStrength * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      style={{ perspective: "1400px" }}
      className="h-full"
    >
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`relative h-full overflow-hidden rounded-3xl ${
          elevated ? "spatial-glass-elevated" : "spatial-glass"
        } transition-transform duration-300 ease-out will-change-transform ${className}`}
        style={{
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : "rotateX(0deg) rotateY(0deg)",
        }}
      >
        {/* Subtle cursor-following frosted glass specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(520px circle at ${tilt.gx}% ${tilt.gy}%, ${
              accentGlow ?? "rgba(255, 255, 255, 0.08)"
            }, transparent 62%)`,
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
}
