import { Calendar, Loader2, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import {
  calculateCellularAgeIndex,
  type BiometricState,
  type GeneratedPrescription,
} from "../data/protocols";

interface ProtocolConfiguratorProps {
  activeState: BiometricState;
  chronologicalAge: number;
  sleepQuality: number;
  stressLoad: number;
  energyTarget: number;
  onChangeChronologicalAge: (val: number) => void;
  onChangeSleepQuality: (val: number) => void;
  onChangeStressLoad: (val: number) => void;
  onChangeEnergyTarget: (val: number) => void;
  onReserveWithProtocol: (cellularAge: number) => void;
}

export function ProtocolConfigurator({
  activeState,
  chronologicalAge,
  sleepQuality,
  stressLoad,
  energyTarget,
  onChangeChronologicalAge,
  onChangeSleepQuality,
  onChangeStressLoad,
  onChangeEnergyTarget,
  onReserveWithProtocol,
}: ProtocolConfiguratorProps) {
  const [focusGoal, setFocusGoal] = useState("");
  const [prescription, setPrescription] = useState<GeneratedPrescription | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const assessment = useMemo(
    () =>
      calculateCellularAgeIndex({
        chronologicalAge,
        sleepQuality,
        stressLoad,
        energyTarget,
        stateId: activeState.id,
      }),
    [chronologicalAge, sleepQuality, stressLoad, energyTarget, activeState.id]
  );

  // Build responsive SVG polyline coordinates for the 12-month trajectory chart
  const chartGeometry = useMemo(() => {
    const width = 460;
    const height = 170;
    const padX = 28;
    const padY = 18;
    const allValues = assessment.longevityCurve.flatMap((p) => [p.baseline, p.protocol]);
    const minVal = Math.floor(Math.min(...allValues) - 1);
    const maxVal = Math.ceil(Math.max(...allValues) + 1);
    const span = Math.max(2, maxVal - minVal);

    const toX = (month: number) => padX + (month / 12) * (width - padX * 2);
    const toY = (val: number) =>
      height - padY - ((val - minVal) / span) * (height - padY * 2);

    const baselinePath = assessment.longevityCurve
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${toX(p.month).toFixed(1)},${toY(p.baseline).toFixed(1)}`)
      .join(" ");

    const protocolPath = assessment.longevityCurve
      .map((p, idx) => `${idx === 0 ? "M" : "L"}${toX(p.month).toFixed(1)},${toY(p.protocol).toFixed(1)}`)
      .join(" ");

    const last = assessment.longevityCurve[assessment.longevityCurve.length - 1];
    const areaPath = `${protocolPath} L${toX(12).toFixed(1)},${(height - padY).toFixed(1)} L${toX(0).toFixed(1)},${(height - padY).toFixed(1)} Z`;

    return {
      width,
      height,
      padX,
      padY,
      minVal,
      maxVal,
      baselinePath,
      protocolPath,
      areaPath,
      endBaselineY: toY(last.baseline),
      endProtocolY: toY(last.protocol),
      endProtocolVal: last.protocol,
      endBaselineVal: last.baseline,
      endX: toX(12),
    };
  }, [assessment.longevityCurve]);

  const handleGeneratePrescription = async () => {
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/prescription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stateLabel: activeState.label,
          stateSummary: activeState.tagline,
          chronologicalAge,
          sleepQuality,
          stressLoad,
          energyTarget,
          cellularAgeIndex: assessment.cellularAge,
          focusGoal,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(
          typeof data?.error === "string"
            ? data.error
            : "Unable to generate your prescription right now."
        );
        return;
      }

      setPrescription(data.prescription);
      setGeneratedAt(data.generatedAt ?? new Date().toISOString());
    } catch {
      setErrorMessage(
        "Network error while contacting the prescription service. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const sliderAccentStyle = {
    ["--slider-accent" as string]: activeState.accentHex,
  };

  const deltaPrefix = assessment.deltaYears > 0 ? "+" : "";
  const formattedTime = generatedAt
    ? new Date(generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <section
      id="protocol"
      className="relative mx-auto max-w-[1280px] px-6 py-16 lg:py-24"
    >
      {/* Header */}
      <div className="mb-10 max-w-2xl space-y-3 border-b border-white/[0.08] pb-8">
        <p className="font-mono text-xs tracking-[0.14em] text-slate-400 uppercase">
          02. Personalized Longevity Engineering
        </p>
        <h2
          className="font-display text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl"
          style={{ textWrap: "balance" }}
        >
          2028 Longevity Protocol Configurator
        </h2>
        <p className="text-sm leading-relaxed text-slate-300/90 sm:text-base">
          Tune your sleep architecture, stress load, and daily energy target to calculate
          your live Cellular Age Index and synthesize a tailored AI wellness prescription.
        </p>
      </div>

      {/* Main Configurator 2-column Layout */}
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        {/* Left: Glass Sliders & Chronological Input */}
        <div
          className="spatial-glass flex flex-col justify-between gap-7 rounded-3xl p-6 sm:p-8 lg:col-span-5"
          style={sliderAccentStyle}
        >
          <div className="space-y-6">
            {/* Chronological Age */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="slider-age"
                  className="text-sm font-medium text-slate-100"
                >
                  Chronological Age
                </label>
                <span className="font-mono text-sm font-semibold text-white tabular-nums">
                  {chronologicalAge} yrs
                </span>
              </div>
              <input
                id="slider-age"
                type="range"
                min={22}
                max={80}
                step={1}
                value={chronologicalAge}
                onChange={(e) => onChangeChronologicalAge(Number(e.target.value))}
                className="spatial-slider"
              />
              <div className="flex justify-between font-mono text-[11px] text-slate-400">
                <span>22</span>
                <span>50</span>
                <span>80</span>
              </div>
            </div>

            {/* Sleep Quality */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="slider-sleep"
                  className="text-sm font-medium text-slate-100"
                >
                  Sleep Quality
                </label>
                <span
                  className="font-mono text-sm font-semibold tabular-nums"
                  style={{ color: activeState.accentHex }}
                >
                  {sleepQuality} / 100
                </span>
              </div>
              <input
                id="slider-sleep"
                type="range"
                min={10}
                max={100}
                step={1}
                value={sleepQuality}
                onChange={(e) => onChangeSleepQuality(Number(e.target.value))}
                className="spatial-slider"
              />
              <p className="text-xs text-slate-400">
                Deep slow-wave continuity and overnight HRV recovery.
              </p>
            </div>

            {/* Stress Load */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="slider-stress"
                  className="text-sm font-medium text-slate-100"
                >
                  Stress Load
                </label>
                <span className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {stressLoad} / 100
                </span>
              </div>
              <input
                id="slider-stress"
                type="range"
                min={5}
                max={95}
                step={1}
                value={stressLoad}
                onChange={(e) => onChangeStressLoad(Number(e.target.value))}
                className="spatial-slider"
              />
              <p className="text-xs text-slate-400">
                Allostatic demand, sympathetic strain, and mental fatigue.
              </p>
            </div>

            {/* Energy Target */}
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="slider-energy"
                  className="text-sm font-medium text-slate-100"
                >
                  Energy Target
                </label>
                <span
                  className="font-mono text-sm font-semibold tabular-nums"
                  style={{ color: activeState.accentHex }}
                >
                  {energyTarget} / 100
                </span>
              </div>
              <input
                id="slider-energy"
                type="range"
                min={20}
                max={100}
                step={1}
                value={energyTarget}
                onChange={(e) => onChangeEnergyTarget(Number(e.target.value))}
                className="spatial-slider"
              />
              <p className="text-xs text-slate-400">
                Desired daytime metabolic output and executive stamina.
              </p>
            </div>

            {/* Optional Priority Note */}
            <div className="space-y-2 pt-1">
              <label
                htmlFor="focus-goal"
                className="block text-xs font-medium text-slate-300"
              >
                Optional priority focus for AI prescription
              </label>
              <input
                id="focus-goal"
                type="text"
                maxLength={160}
                value={focusGoal}
                onChange={(e) => setFocusGoal(e.target.value)}
                placeholder="e.g., Recover after international travel and sharpen morning focus"
                className="w-full rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGeneratePrescription}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#06090d] transition-transform duration-150 hover:bg-slate-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Synthesizing prescription...
                </>
              ) : prescription ? (
                <>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Regenerate AI Prescription
                </>
              ) : (
                "Generate AI Prescription"
              )}
            </button>
            <p className="text-center text-[11px] text-slate-400">
              Guided wellness modeling based on {activeState.label}.
            </p>
          </div>
        </div>

        {/* Right: Live Cellular Age Index + Trajectory Curve + AI Prescription Output */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Live Cellular Age Index Readout Card */}
          <div className="spatial-glass-elevated rounded-3xl p-6 sm:p-8">
            <div className="grid gap-6 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7">
                <p className="text-xs text-slate-400">
                  Live Cellular Age Index
                </p>
                <div className="mt-2 flex items-baseline">
                  <span className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums sm:text-6xl">
                    {assessment.cellularAge.toFixed(1)}
                  </span>
                  <span className="ml-2.5 font-mono text-sm text-slate-400">
                    years
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-300">
                  <span
                    className="font-mono font-medium tabular-nums"
                    style={{
                      color:
                        assessment.deltaYears <= 0 ? activeState.accentHex : "#f59e0b",
                    }}
                  >
                    {deltaPrefix}
                    {assessment.deltaYears.toFixed(1)} yrs
                  </span>{" "}
                  vs. chronological age &middot; {assessment.classification}
                </p>
              </div>

              <div className="flex flex-col items-start justify-end border-t border-white/[0.08] pt-4 sm:col-span-5 sm:items-end sm:border-t-0 sm:pt-0">
                <p className="text-xs text-slate-400">Recovery Readiness</p>
                <div className="mt-1 flex items-baseline">
                  <span className="font-mono text-3xl font-semibold text-white tabular-nums">
                    {assessment.recoveryReadiness}
                  </span>
                  <span className="ml-1 font-mono text-xs text-slate-400">%</span>
                </div>
                <button
                  type="button"
                  onClick={() => onReserveWithProtocol(assessment.cellularAge)}
                  className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/18 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.12] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Reserve Sanctuary Suite
                </button>
              </div>
            </div>

            {/* 12-Month Longevity Trajectory SVG Chart */}
            <div className="mt-7 border-t border-white/[0.08] pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-300">
                  12-month projected Cellular Age trajectory
                </span>
                <div className="flex items-center gap-4 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-0.5 w-4"
                      style={{ backgroundColor: "rgba(148,163,184,0.65)" }}
                    />
                    Baseline drift
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-200">
                    <span
                      className="inline-block h-0.5 w-4"
                      style={{ backgroundColor: activeState.accentHex }}
                    />
                    Sanctuary protocol
                  </span>
                </div>
              </div>

              <svg
                viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                className="h-44 w-full overflow-visible"
                role="img"
                aria-label="Projected 12-month Cellular Age curve comparing baseline drift against the active sanctuary protocol"
              >
                <defs>
                  <linearGradient id="protocolAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={activeState.accentHex}
                      stopOpacity="0.28"
                    />
                    <stop
                      offset="100%"
                      stopColor={activeState.accentHex}
                      stopOpacity="0.0"
                    />
                  </linearGradient>
                </defs>

                {/* Subtle horizontal gridlines */}
                {[0.2, 0.5, 0.8].map((ratio) => {
                  const y =
                    chartGeometry.padY +
                    ratio * (chartGeometry.height - chartGeometry.padY * 2);
                  return (
                    <line
                      key={ratio}
                      x1={chartGeometry.padX}
                      x2={chartGeometry.width - chartGeometry.padX}
                      y1={y}
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeWidth="1"
                    />
                  );
                })}

                <path d={chartGeometry.areaPath} fill="url(#protocolAreaGrad)" />
                <path
                  d={chartGeometry.baselinePath}
                  fill="none"
                  stroke="rgba(148,163,184,0.65)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <path
                  d={chartGeometry.protocolPath}
                  fill="none"
                  stroke={activeState.accentHex}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* End points */}
                <circle
                  cx={chartGeometry.endX}
                  cy={chartGeometry.endBaselineY}
                  r="3.5"
                  fill="#94a3b8"
                />
                <circle
                  cx={chartGeometry.endX}
                  cy={chartGeometry.endProtocolY}
                  r="4.5"
                  fill={activeState.accentHex}
                />

                {/* X-axis month markers */}
                {[0, 4, 8, 12].map((month) => {
                  const x =
                    chartGeometry.padX +
                    (month / 12) * (chartGeometry.width - chartGeometry.padX * 2);
                  return (
                    <text
                      key={month}
                      x={x}
                      y={chartGeometry.height - 2}
                      textAnchor="middle"
                      fill="rgba(148,163,184,0.8)"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {month === 0 ? "Now" : `${month}m`}
                    </text>
                  );
                })}
              </svg>

              <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
                <span>12m baseline: {chartGeometry.endBaselineVal.toFixed(1)} yrs</span>
                <span style={{ color: activeState.accentHex }}>
                  12m target: {chartGeometry.endProtocolVal.toFixed(1)} yrs
                </span>
              </div>
            </div>
          </div>

          {/* AI Wellness Prescription Display */}
          <div className="spatial-glass flex-1 rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
              <h3 className="font-display text-lg font-semibold text-white">
                Custom AI Wellness Prescription
              </h3>
              <span className="font-mono text-xs text-slate-400">
                {formattedTime ? `Generated ${formattedTime}` : "Awaiting generation"}
              </span>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100"
              >
                {errorMessage}
              </div>
            )}

            {isGenerating ? (
              <div className="flex min-h-[190px] flex-col items-center justify-center gap-3 text-center">
                <Loader2
                  className="h-6 w-6 animate-spin"
                  style={{ color: activeState.accentHex }}
                  aria-hidden="true"
                />
                <p className="text-sm text-slate-200">
                  Drafting your personalized protocol from live inputs...
                </p>
                <p className="text-xs text-slate-400">
                  Analyzing sleep, stress load, and {activeState.label.toLowerCase()} synergy.
                </p>
              </div>
            ) : prescription ? (
              <div className="mt-5 space-y-5">
                <div>
                  <p className="font-display text-xl font-semibold text-white">
                    {prescription.protocolTitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300/90">
                    {prescription.executiveSummary}
                  </p>
                  <p className="mt-2.5 font-mono text-xs text-slate-300">
                    Recommended modality:{" "}
                    <span style={{ color: activeState.accentHex }}>
                      {prescription.primaryModality}
                    </span>
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Daily Cadence */}
                  <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                    <p className="text-xs font-medium text-slate-300">Daily cadence</p>
                    <div className="space-y-3">
                      {prescription.dailyCadence.map((item) => (
                        <div key={item.window} className="space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-mono text-xs font-medium text-white">
                              {item.window}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {item.biomarkerTarget}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-300/85">
                            {item.action}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Molecular Stack */}
                  <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                    <p className="text-xs font-medium text-slate-300">
                      Targeted nutrient stack
                    </p>
                    <div className="space-y-3">
                      {prescription.molecularStack.map((item) => (
                        <div key={item.compound} className="space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-semibold text-white">
                              {item.compound}
                            </span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {item.dosageWindow}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-slate-300/85">
                            {item.purpose}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-slate-300">
                  <span className="font-medium text-white">90-day outlook: </span>
                  {prescription.expectedOutcome90d}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[190px] flex-col items-start justify-center gap-3 py-4">
                <p className="max-w-[52ch] text-sm leading-relaxed text-slate-300/90">
                  Adjust the sliders on the left to match your current recovery rhythm,
                  then select{" "}
                  <span className="font-medium text-white">Generate AI Prescription</span>{" "}
                  to create a custom daily cadence, nutrient stack, and sanctuary session
                  recommendation.
                </p>
                <p className="text-xs text-slate-400">
                  Powered by server-side Gemini synthesis &middot; Non-diagnostic wellness guidance
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
