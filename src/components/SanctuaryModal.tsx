import { CheckCircle2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  SANCTUARY_SUITES,
  SANCTUARY_SUITE_IMAGE,
  type BiometricState,
  type SavedReservation,
} from "../data/protocols";

interface SanctuaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeState: BiometricState;
  cellularAgeIndex: number;
  onReservationSaved: (reservation: SavedReservation) => void;
}

const TIME_SLOTS = ["09:00", "11:30", "14:00", "16:30", "19:00"];

export function SanctuaryModal({
  isOpen,
  onClose,
  activeState,
  cellularAgeIndex,
  onReservationSaved,
}: SanctuaryModalProps) {
  const [selectedSuiteId, setSelectedSuiteId] = useState(
    activeState.recommendedSuiteId
  );
  const [date, setDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("11:30");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<SavedReservation | null>(null);
  const [suiteImageError, setSuiteImageError] = useState(false);

  useEffect(() => {
    setSelectedSuiteId(activeState.recommendedSuiteId);
  }, [activeState.recommendedSuiteId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedSuite =
    SANCTUARY_SUITES.find((s) => s.id === selectedSuiteId) ?? SANCTUARY_SUITES[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();

    if (trimmedName.length < 2) {
      setFormError("Please enter your full name to reserve a suite.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("Please provide a valid email address for your confirmation.");
      return;
    }
    setFormError(null);

    const reservation: SavedReservation = {
      id: `VX-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      suiteName: selectedSuite.name,
      stateLabel: activeState.label,
      date,
      timeSlot,
      guestName: trimmedName,
      guestEmail: trimmedEmail,
      cellularAgeIndex,
      createdAt: new Date().toISOString(),
    };

    onReservationSaved(reservation);
    setConfirmed(reservation);
  };

  const handleClose = () => {
    setConfirmed(null);
    setFormError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sanctuary-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Dimmed obsidian backdrop */}
      <button
        type="button"
        aria-label="Close reservation dialog"
        onClick={handleClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
      />

      {/* Elevated glass modal panel */}
      <div className="spatial-glass-elevated relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl">
        {/* Top Suite Photography Header */}
        <div className="relative h-44 w-full overflow-hidden sm:h-52">
          {suiteImageError ? (
            <div
              className="h-full w-full"
              style={{
                background:
                  "linear-gradient(135deg, rgba(16,185,129,0.22), rgba(6,9,13,0.95) 65%)",
              }}
            />
          ) : (
            <img
              src={SANCTUARY_SUITE_IMAGE}
              alt="Private VITA-X 2028 sanctuary suite interior with curved stone walls and zero-gravity lounger"
              referrerPolicy="no-referrer"
              onError={() => setSuiteImageError(true)}
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b1018] via-[#0b1018]/45 to-transparent"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <p className="font-mono text-[11px] text-slate-300">
              {activeState.label} &middot; Cellular Age Index {cellularAgeIndex.toFixed(1)} yrs
            </p>
            <h2
              id="sanctuary-modal-title"
              className="mt-1 font-display text-2xl font-semibold text-white"
            >
              Reserve Sanctuary Suite
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {confirmed ? (
            <div className="space-y-6 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.06]">
                <CheckCircle2
                  className="h-6 w-6"
                  style={{ color: activeState.accentHex }}
                  aria-hidden="true"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-semibold text-white">
                  Reservation Confirmed
                </h3>
                <p className="mx-auto max-w-md text-sm text-slate-300">
                  We have prepared the {confirmed.suiteName} for {confirmed.guestName} on{" "}
                  {confirmed.date} at {confirmed.timeSlot}.
                </p>
              </div>
              <div className="mx-auto grid max-w-md grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left text-xs">
                <div>
                  <p className="text-slate-400">Reference</p>
                  <p className="mt-1 font-mono font-medium text-white tabular-nums">
                    {confirmed.id}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Linked preset</p>
                  <p className="mt-1 font-medium text-white">{confirmed.stateLabel}</p>
                </div>
                <div>
                  <p className="text-slate-400">Email</p>
                  <p className="mt-1 truncate text-slate-200">{confirmed.guestEmail}</p>
                </div>
                <div>
                  <p className="text-slate-400">Cellular Age Index</p>
                  <p
                    className="mt-1 font-mono font-medium tabular-nums"
                    style={{ color: activeState.accentHex }}
                  >
                    {confirmed.cellularAgeIndex.toFixed(1)} yrs
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-8 py-2.5 text-sm font-semibold text-[#06090d] transition-colors hover:bg-slate-100"
              >
                Return to Sanctuary
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Suite selection */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-300">Select sanctuary suite</p>
                <div className="grid gap-2.5">
                  {SANCTUARY_SUITES.map((suite) => {
                    const isSelected = suite.id === selectedSuiteId;
                    return (
                      <button
                        key={suite.id}
                        type="button"
                        onClick={() => setSelectedSuiteId(suite.id)}
                        className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                          isSelected
                            ? "bg-white/[0.09]"
                            : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
                        }`}
                        style={
                          isSelected ? { borderColor: activeState.accentBorder } : undefined
                        }
                      >
                        <div>
                          <p className="font-display text-sm font-semibold text-white">
                            {suite.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {suite.modality} &middot; {suite.duration}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-semibold text-white tabular-nums">
                          {suite.rate}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="reserve-date"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Preferred date
                  </label>
                  <input
                    id="reserve-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-2.5 font-mono text-sm text-white focus:border-white/30 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-300">Arrival window</p>
                  <div className="flex flex-wrap gap-1.5">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`min-h-[38px] rounded-xl border px-3 py-1.5 font-mono text-xs tabular-nums transition-colors ${
                          timeSlot === slot
                            ? "border-white bg-white text-[#06090d] font-medium"
                            : "border-white/12 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Guest details */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label
                    htmlFor="guest-name"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Full name
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Claire Laurent"
                    className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="guest-email"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Email address
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="claire@example.com"
                    className="w-full rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-amber-300">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <div className="text-xs text-slate-400">
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {selectedSuite.rate}
                  </span>{" "}
                  &middot; {selectedSuite.duration} private session
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-white px-7 py-2.5 text-sm font-semibold text-[#06090d] transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Confirm Reservation
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
