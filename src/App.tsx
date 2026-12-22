import { ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AmbientBackdrop } from "./components/AmbientBackdrop";
import { BiometricStateSelector } from "./components/BiometricStateSelector";
import { ProtocolConfigurator } from "./components/ProtocolConfigurator";
import { SanctuaryModal } from "./components/SanctuaryModal";
import { SpatialViewer } from "./components/SpatialViewer";
import {
  BIOMETRIC_STATES,
  SANCTUARY_SUITES,
  SANCTUARY_SUITE_IMAGE,
  calculateCellularAgeIndex,
  type BiometricStateId,
  type SavedReservation,
} from "./data/protocols";

const RESERVATIONS_STORAGE_KEY = "vitax_2028_reservations";

function loadSavedReservations(): SavedReservation[] {
  try {
    const raw = window.localStorage.getItem(RESERVATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeStateId, setActiveStateId] = useState<BiometricStateId>("recovery");
  const [chronologicalAge, setChronologicalAge] = useState(36);
  const [sleepQuality, setSleepQuality] = useState(
    BIOMETRIC_STATES.recovery.defaultSliders.sleepQuality
  );
  const [stressLoad, setStressLoad] = useState(
    BIOMETRIC_STATES.recovery.defaultSliders.stressLoad
  );
  const [energyTarget, setEnergyTarget] = useState(
    BIOMETRIC_STATES.recovery.defaultSliders.energyTarget
  );
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [reservations, setReservations] = useState<SavedReservation[]>([]);
  const [suiteImageError, setSuiteImageError] = useState(false);

  const activeState = BIOMETRIC_STATES[activeStateId];

  useEffect(() => {
    setReservations(loadSavedReservations());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentAssessment = useMemo(
    () =>
      calculateCellularAgeIndex({
        chronologicalAge,
        sleepQuality,
        stressLoad,
        energyTarget,
        stateId: activeStateId,
      }),
    [chronologicalAge, sleepQuality, stressLoad, energyTarget, activeStateId]
  );

  const handleSelectState = (stateId: BiometricStateId) => {
    setActiveStateId(stateId);
    const defaults = BIOMETRIC_STATES[stateId].defaultSliders;
    setSleepQuality(defaults.sleepQuality);
    setStressLoad(defaults.stressLoad);
    setEnergyTarget(defaults.energyTarget);
  };

  const handleJumpToConfigurator = () => {
    const el = document.getElementById("protocol");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleReservationSaved = (reservation: SavedReservation) => {
    setReservations((prev) => {
      const next = [reservation, ...prev].slice(0, 3);
      try {
        window.localStorage.setItem(RESERVATIONS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in restricted browsing contexts.
      }
      return next;
    });
  };

  const latestReservation = reservations[0] ?? null;

  return (
    <div className="relative min-h-screen bg-[#06090d] text-[#eef2f5] selection:bg-white/20 selection:text-white">
      <AmbientBackdrop activeState={activeState} />

      {/* Strict 3-zone Top Navigation Bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          isScrolled
            ? "border-b border-white/[0.08] bg-[#06090d]/78 backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#sanctuary"
            className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            VITA-X 2028
          </a>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex"
          >
            <a
              href="#sanctuary"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Sanctuary
            </a>
            <a
              href="#biometrics"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Biometrics
            </a>
            <a
              href="#spatial-scan"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Spatial Scan
            </a>
            <a
              href="#protocol"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              Protocol
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setIsReserveOpen(true)}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#06090d] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              Reserve Suite
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Flow */}
      <main className="relative z-10">
        <BiometricStateSelector
          activeState={activeState}
          onSelectState={handleSelectState}
          onOpenReserve={() => setIsReserveOpen(true)}
          onJumpToConfigurator={handleJumpToConfigurator}
        />

        <SpatialViewer activeState={activeState} />

        <ProtocolConfigurator
          activeState={activeState}
          chronologicalAge={chronologicalAge}
          sleepQuality={sleepQuality}
          stressLoad={stressLoad}
          energyTarget={energyTarget}
          onChangeChronologicalAge={setChronologicalAge}
          onChangeSleepQuality={setSleepQuality}
          onChangeStressLoad={setStressLoad}
          onChangeEnergyTarget={setEnergyTarget}
          onReserveWithProtocol={() => setIsReserveOpen(true)}
        />

        {/* Private Sanctuary Architecture Section */}
        <section className="relative mx-auto max-w-[1280px] px-6 py-16 lg:py-24">
          <div className="spatial-glass-elevated overflow-hidden rounded-3xl">
            <div className="grid items-stretch lg:grid-cols-12">
              <div className="relative min-h-[300px] lg:col-span-7 lg:min-h-[440px]">
                {suiteImageError ? (
                  <div
                    className="h-full w-full"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,9,13,0.95) 68%)",
                    }}
                  />
                ) : (
                  <img
                    src={SANCTUARY_SUITE_IMAGE}
                    alt="Minimalist 2028 longevity clinic private suite with stone walls and zero-gravity recovery lounger"
                    referrerPolicy="no-referrer"
                    onError={() => setSuiteImageError(true)}
                    className="h-full w-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0b1018]/80 hidden lg:block"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1018]/80 via-transparent to-transparent lg:hidden"
                />
              </div>

              <div className="flex flex-col justify-between gap-6 p-8 lg:col-span-5 lg:p-10">
                <div className="space-y-4">
                  <p className="font-mono text-xs tracking-[0.14em] text-slate-400 uppercase">
                    03. Private Suites
                  </p>
                  <h2
                    className="font-display text-3xl font-semibold tracking-[-0.02em] text-white"
                    style={{ textWrap: "balance" }}
                  >
                    Architectural calm built for deep recovery
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-300/90">
                    Each suite pairs acoustic isolation, mineral travertine surfaces, and
                    adaptive circadian cove illumination tuned automatically to your
                    selected biological preset upon arrival.
                  </p>
                </div>

                <div className="space-y-3 border-t border-white/[0.08] pt-5">
                  {SANCTUARY_SUITES.map((suite) => (
                    <div
                      key={suite.id}
                      className="flex items-baseline justify-between gap-4 text-xs"
                    >
                      <span className="font-medium text-slate-100">{suite.name}</span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        {suite.duration} &middot; {suite.rate}
                      </span>
                    </div>
                  ))}
                </div>

                {latestReservation && (
                  <div className="rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-xs text-slate-300">
                    <span className="text-slate-400">Latest reservation: </span>
                    <span className="font-medium text-white">
                      {latestReservation.suiteName}
                    </span>{" "}
                    &middot;{" "}
                    <span className="font-mono tabular-nums text-slate-200">
                      {latestReservation.date} {latestReservation.timeSlot}
                    </span>{" "}
                    &middot;{" "}
                    <span
                      className="font-mono tabular-nums"
                      style={{ color: activeState.accentHex }}
                    >
                      {latestReservation.id}
                    </span>
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    onClick={() => setIsReserveOpen(true)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#06090d] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    Reserve Sanctuary Suite
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-white/[0.08] bg-[#06090d]/70">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 py-10 text-xs text-slate-400 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-semibold text-white">VITA-X 2028</span>
            <span aria-hidden="true">&middot;</span>
            <span>Cellular &amp; Neural Sanctuary</span>
            <span aria-hidden="true">&middot;</span>
            <span>&copy; 2028</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#biometrics" className="transition-colors hover:text-white">
              Biometrics
            </a>
            <a href="#spatial-scan" className="transition-colors hover:text-white">
              Spatial Scan
            </a>
            <a href="#protocol" className="transition-colors hover:text-white">
              Protocol
            </a>
            <button
              type="button"
              onClick={() => setIsReserveOpen(true)}
              className="transition-colors hover:text-white"
            >
              Reservations
            </button>
          </div>
        </div>
      </footer>

      <SanctuaryModal
        isOpen={isReserveOpen}
        onClose={() => setIsReserveOpen(false)}
        activeState={activeState}
        cellularAgeIndex={currentAssessment.cellularAge}
        onReservationSaved={handleReservationSaved}
      />
    </div>
  );
}
