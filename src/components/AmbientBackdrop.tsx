import { useEffect, useState } from "react";
import type { BiometricState } from "../data/protocols";

interface AmbientBackdropProps {
  activeState: BiometricState;
}

export function AmbientBackdrop({ activeState }: AmbientBackdropProps) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    const handleMove = (event: PointerEvent) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const nx = (event.clientX / window.innerWidth - 0.5) * 2;
        const ny = (event.clientY / window.innerHeight - 0.5) * 2;
        setPointer({ x: nx, y: ny });
      });
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#06090d]"
    >
      {/* Subtle architectural pearl zenith light */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background:
            "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(235, 244, 250, 0.08), transparent 68%)",
        }}
      />

      {/* Primary bioluminescent ambient orb (shifts with biological state) */}
      <div
        className="absolute -top-40 right-[-8%] h-[680px] w-[680px] rounded-full blur-[130px] transition-[background-color,transform] duration-1000 ease-out orb-drift-a"
        style={{
          backgroundColor: activeState.orbPrimary,
          transform: `translate3d(${pointer.x * -28}px, ${pointer.y * -22}px, 0)`,
        }}
      />

      {/* Secondary ambient orb (left mid-field) */}
      <div
        className="absolute top-[28%] -left-[12%] h-[620px] w-[620px] rounded-full blur-[140px] transition-[background-color,transform] duration-1000 ease-out orb-drift-b"
        style={{
          backgroundColor: activeState.orbSecondary,
          transform: `translate3d(${pointer.x * 24}px, ${pointer.y * 18}px, 0)`,
        }}
      />

      {/* Tertiary warm gold / pearl balancing orb */}
      <div
        className="absolute bottom-[-16%] left-[32%] h-[580px] w-[760px] rounded-full blur-[150px] transition-[background-color,transform] duration-1000 ease-out"
        style={{
          backgroundColor: activeState.orbHighlight,
          transform: `translate3d(${pointer.x * -16}px, ${pointer.y * -14}px, 0)`,
        }}
      />

      {/* Ultra-fine calibrated dot lattice for spatial depth */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(226, 232, 240, 0.35) 0.75px, transparent 0.75px)",
          backgroundSize: "32px 32px",
        }}
      />
    </div>
  );
}
