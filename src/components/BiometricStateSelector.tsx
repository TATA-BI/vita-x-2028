import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import {
  BIOMETRIC_STATES,
  BIOMETRIC_STATE_ORDER,
  type BiometricState,
  type BiometricStateId,
} from "../data/protocols";
import { SpatialGlassCard } from "./SpatialGlassCard";

interface BiometricStateSelectorProps {
  activeState: BiometricState;
  onSelectState: (stateId: BiometricStateId) => void;
  onOpenReserve: () => void;
  onJumpToConfigurator: () => void;
}

export function BiometricStateSelector({
  activeState,
  onSelectState,
  onOpenReserve,
  onJumpToConfigurator,
}: BiometricStateSelectorProps) {
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  return (
    <section
      id="sanctuary"
      className="relative mx-auto max-w-[1280px] px-6 pt-28 pb-16 lg:pt-36 lg:pb-24"
    >
      {/* Main 2-column balanced Hero Split */}
      <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Headline, value prop, interactive biometric state selector */}
        <div className="flex flex-col justify-between gap-8 lg:col-span-6">
          <div className="space-y-5">
            <p className="font-mono text-xs tracking-[0.14em] text-slate-300/80 uppercase">
              Zurich &middot; Tokyo &middot; San Francisco &middot; Longevity Medicine 2028
            </p>
            <h1
              className="font-display text-4xl font-semibold tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]"
              style={{ textWrap: "balance" }}
            >
              Cellular clarity for the decade ahead
            </h1>
            <p className="max-w-[54ch] text-base leading-relaxed text-slate-300/90">
              A quiet neuro-aesthetic sanctuary uniting precision optical diagnostics,
              photobiomodulation, and personalized longevity protocols shaped to your
              live biological state.
            </p>
          </div>

          {/* Interactive Biometric State Selector */}
          <div id="biometrics" className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Select active biological state</span>
              <span className="font-mono tabular-nums text-slate-300">
                {activeState.wavelengthNm} &middot; {activeState.frequencyLabel}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Biometric state presets"
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              {BIOMETRIC_STATE_ORDER.map((stateId) => {
                const state = BIOMETRIC_STATES[stateId];
                const isActive = stateId === activeState.id;
                return (
                  <button
                    key={state.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectState(state.id)}
                    className={`group flex min-h-[44px] flex-col items-start rounded-2xl border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      isActive
                        ? "bg-white/[0.11] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                        : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.06]"
                    }`}
                    style={
                      isActive
                        ? {
                            borderColor: state.accentBorder,
                          }
                        : undefined
                    }
                  >
                    <span className="w-full truncate font-display text-sm font-semibold whitespace-nowrap">
                      {state.shortLabel}
                    </span>
                    <span
                      className="mt-1 font-mono text-[11px] tabular-nums transition-colors"
                      style={{ color: isActive ? state.accentHex : "rgba(148,163,184,0.85)" }}
                    >
                      {state.protocolDuration} &middot; {state.chamberTemp}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Preset Detail Summary */}
            <div className="spatial-glass rounded-2xl p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-white">
                  {activeState.label}
                </h2>
                <span className="text-xs text-slate-400">{activeState.tagline}</span>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300/90">
                {activeState.summary}
              </p>
              <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-3.5 text-xs text-slate-300">
                {activeState.interventions.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      style={{ color: activeState.accentHex }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Primary CTA row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onJumpToConfigurator}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#06090d] transition-transform duration-150 hover:bg-slate-100 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                Configure Protocol
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenReserve}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/18 bg-white/[0.05] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.10] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                Reserve Suite
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Floating 3D Bioluminescent Centerpiece */}
        <div className="lg:col-span-6">
          <SpatialGlassCard
            tiltStrength={6}
            elevated
            accentGlow={activeState.accentSoft}
            className="flex min-h-[420px] flex-col justify-between p-6 lg:min-h-full lg:p-8"
          >
            {/* Quiet top optical calibration row */}
            <div className="flex items-center justify-between text-xs text-slate-300/80">
              <span>{activeState.label}</span>
              <span className="font-mono tabular-nums text-slate-400">
                {activeState.wavelengthNm} &middot; {activeState.frequencyLabel}
              </span>
            </div>

            {/* Layered 3D centerpiece imagery with smooth crossfade */}
            <div className="relative my-6 flex flex-1 items-center justify-center">
              {/* Soft internal radial light bloom behind sculpture */}
              <div
                aria-hidden="true"
                className="absolute h-64 w-64 rounded-full blur-[70px] transition-colors duration-700 sm:h-80 sm:w-80"
                style={{ backgroundColor: activeState.orbPrimary }}
              />

              {/* Subtle orbital hairline rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[78%] aspect-square rounded-full border border-white/[0.07]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[96%] aspect-square rounded-full border border-dashed border-white/[0.06]"
              />

              <div className="float-centerpiece relative aspect-[4/3] w-full max-w-[520px] overflow-hidden rounded-2xl">
                {BIOMETRIC_STATE_ORDER.map((id) => {
                  const state = BIOMETRIC_STATES[id];
                  const isCurrent = id === activeState.id;
                  const failed = imageErrors[id];
                  return (
                    <div
                      key={id}
                      className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ease-out ${
                        isCurrent
                          ? "opacity-100 scale-100"
                          : "pointer-events-none opacity-0 scale-95"
                      }`}
                    >
                      {failed ? (
                        <div
                          className="flex h-full w-full items-center justify-center rounded-2xl border border-white/10"
                          style={{
                            background: `radial-gradient(circle at 50% 45%, ${state.orbPrimary}, rgba(6,9,13,0.92) 72%)`,
                          }}
                        >
                          <span className="font-display text-sm text-slate-200">
                            {state.label}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={state.imageSrc}
                          alt={state.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImageErrors((prev) => ({ ...prev, [id]: true }))
                          }
                          className="radial-vignette-mask h-full w-full object-cover mix-blend-lighten"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quiet bottom caption */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4 text-xs text-slate-400">
              <span>Move cursor across frame for optical parallax</span>
              <span
                className="font-mono tabular-nums"
                style={{ color: activeState.accentHex }}
              >
                {activeState.chamberTemp} &middot; {activeState.protocolDuration}
              </span>
            </div>
          </SpatialGlassCard>
        </div>
      </div>

      {/* Full-width 4-column telemetry metrics strip */}
      <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
        {activeState.metrics.map((metric) => (
          <div
            key={metric.label}
            className="flex flex-col justify-between bg-[#0a0f16]/85 px-6 py-5 backdrop-blur-xl"
          >
            <span className="text-xs text-slate-400">{metric.label}</span>
            <div className="mt-2 flex items-baseline">
              <span className="font-mono text-2xl font-semibold tracking-tight text-white tabular-nums sm:text-3xl">
                {metric.value}
              </span>
              <span className="ml-2 font-mono text-xs text-slate-400">
                {metric.unit}
              </span>
            </div>
            <span
              className="mt-2 font-mono text-xs tabular-nums"
              style={{ color: activeState.accentHex }}
            >
              {metric.delta}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
