export type BiometricStateId = "recovery" | "cognitive" | "circadian";

export interface BiometricState {
  id: BiometricStateId;
  label: string;
  shortLabel: string;
  tagline: string;
  summary: string;
  imageSrc: string;
  imageAlt: string;
  accentHex: string;
  accentSoft: string;
  accentBorder: string;
  orbPrimary: string;
  orbSecondary: string;
  orbHighlight: string;
  frequencyLabel: string;
  wavelengthNm: string;
  chamberTemp: string;
  protocolDuration: string;
  metrics: Array<{
    label: string;
    value: string;
    unit: string;
    delta: string;
  }>;
  interventions: string[];
  recommendedSuiteId: string;
  defaultSliders: {
    sleepQuality: number;
    stressLoad: number;
    energyTarget: number;
  };
}

export const BIOMETRIC_STATES: Record<BiometricStateId, BiometricState> = {
  recovery: {
    id: "recovery",
    label: "Deep Cellular Recovery",
    shortLabel: "Recovery",
    tagline: "Mitochondrial restoration & parasympathetic reset",
    summary:
      "Pairs near-infrared photobiomodulation with mild hyperbaric oxygenation to accelerate ATP synthesis, quiet systemic inflammation, and restore tissue resilience.",
    imageSrc: "/src/assets/images/centerpiece_cellular_recovery_1797925902049.jpg",
    imageAlt: "Translucent obsidian cellular sphere with emerald-teal mitochondrial ribbons",
    accentHex: "#2dd4bf",
    accentSoft: "rgba(45, 212, 191, 0.14)",
    accentBorder: "rgba(45, 212, 191, 0.36)",
    orbPrimary: "rgba(16, 185, 129, 0.34)",
    orbSecondary: "rgba(45, 212, 191, 0.22)",
    orbHighlight: "rgba(217, 179, 108, 0.16)",
    frequencyLabel: "4.5 Hz Theta",
    wavelengthNm: "810 nm",
    chamberTemp: "14.5 °C",
    protocolDuration: "75 min",
    metrics: [
      { label: "ATP Output", value: "142.8", unit: "% base", delta: "+18.4% post-session" },
      { label: "HRV Balance", value: "84.2", unit: "ms", delta: "+14.6 ms overnight" },
      { label: "Dermal Elasticity", value: "91.6", unit: "idx", delta: "+6.2% in 6 weeks" },
      { label: "Inflammatory Index", value: "0.42", unit: "mg/L", delta: "-0.31 mg/L trend" },
    ],
    interventions: [
      "Full-body 810 nm near-infrared cellular canopy",
      "1.5 ATA mild hyperbaric oxygen sanctuary session",
      "Vibro-acoustic 4.5 Hz parasympathetic down-regulation",
    ],
    recommendedSuiteId: "hyperbaric-pearl",
    defaultSliders: {
      sleepQuality: 76,
      stressLoad: 34,
      energyTarget: 72,
    },
  },
  cognitive: {
    id: "cognitive",
    label: "Cognitive Peak Flow",
    shortLabel: "Cognitive",
    tagline: "Synaptic clarity & calm executive focus",
    summary:
      "Harmonizes dual-band 40 Hz gamma neuro-acoustic entrainment with targeted oxygenation and cold-contrast exposure to sharpen recall and sustain effortless attention.",
    imageSrc: "/src/assets/images/centerpiece_cognitive_flow_1797925903118.jpg",
    imageAlt: "Crystalline frosted quartz neural prism with ice-cyan synaptic filament pathways",
    accentHex: "#38bdf8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    accentBorder: "rgba(56, 189, 248, 0.36)",
    orbPrimary: "rgba(56, 189, 248, 0.32)",
    orbSecondary: "rgba(34, 211, 238, 0.22)",
    orbHighlight: "rgba(226, 232, 240, 0.15)",
    frequencyLabel: "40.0 Hz Gamma",
    wavelengthNm: "670 nm",
    chamberTemp: "11.0 °C",
    protocolDuration: "60 min",
    metrics: [
      { label: "Neural Coherence", value: "88.4", unit: "% sync", delta: "+12.1% frontal" },
      { label: "Reaction Window", value: "194", unit: "ms", delta: "-23 ms baseline" },
      { label: "Cortisol Slope", value: "0.78", unit: "ratio", delta: "Balanced AM curve" },
      { label: "Cerebral O₂", value: "98.6", unit: "% SpO₂", delta: "+1.4% peak load" },
    ],
    interventions: [
      "40 Hz gamma binaural neuro-entrainment array",
      "Precision cranial red-light (670 nm) stimulation",
      "Controlled breath-paced cold contrast recovery",
    ],
    recommendedSuiteId: "cryo-acoustic",
    defaultSliders: {
      sleepQuality: 81,
      stressLoad: 28,
      energyTarget: 92,
    },
  },
  circadian: {
    id: "circadian",
    label: "Circadian Glow",
    shortLabel: "Circadian",
    tagline: "Hormonal cadence & dermal luminosity",
    summary:
      "Aligns melanopsin light cues with amber-spectrum collagen phototherapy and restorative botanical hydration to synchronize sleep architecture and refine skin radiance.",
    imageSrc: "/src/assets/images/centerpiece_circadian_glow_1797925900964.jpg",
    imageAlt: "Luminous pearl-gold concentric bio-glass torus and botanical helix",
    accentHex: "#e5be67",
    accentSoft: "rgba(229, 190, 103, 0.14)",
    accentBorder: "rgba(229, 190, 103, 0.36)",
    orbPrimary: "rgba(217, 168, 78, 0.30)",
    orbSecondary: "rgba(180, 140, 82, 0.20)",
    orbHighlight: "rgba(45, 212, 191, 0.14)",
    frequencyLabel: "8.2 Hz Alpha",
    wavelengthNm: "590 nm",
    chamberTemp: "22.0 °C",
    protocolDuration: "65 min",
    metrics: [
      { label: "Melatonin Onset", value: "21:40", unit: "DLMO", delta: "-38 min drift" },
      { label: "Collagen Density", value: "94.1", unit: "% ref", delta: "+9.4% dermis" },
      { label: "REM Continuity", value: "92.3", unit: "min", delta: "+22 min nightly" },
      { label: "Barrier Hydration", value: "87.5", unit: "% vol", delta: "+15.2% TEWL" },
    ],
    interventions: [
      "590 nm amber dermal luminosity & micro-current veil",
      "Dynamic circadian sky canopy phase-shift sequence",
      "Warm travertine lymphatic compression lounge",
    ],
    recommendedSuiteId: "neuro-photonic",
    defaultSliders: {
      sleepQuality: 88,
      stressLoad: 22,
      energyTarget: 78,
    },
  },
};

export const BIOMETRIC_STATE_ORDER: BiometricStateId[] = [
  "recovery",
  "cognitive",
  "circadian",
];

export interface SpatialLayerInfo {
  id: string;
  label: string;
  depthUm: string;
  markerX: string;
  markerY: string;
  zOffset: number;
  summary: string;
  metricLabel: string;
  metricValue: string;
  metricUnit: string;
  statusNote: string;
  accentHex: string;
}

export const SPATIAL_LAYERS: SpatialLayerInfo[] = [
  {
    id: "epidermal",
    label: "Epidermal Barrier",
    depthUm: "0 – 120 μm",
    markerX: "50%",
    markerY: "24%",
    zOffset: 68,
    summary:
      "Refractive stratum corneum hydration and lipid bilayer cohesion measured via non-contact optical coherence tomography.",
    metricLabel: "Lipid Cohesion",
    metricValue: "96.4",
    metricUnit: "% intact",
    statusNote: "Optimal hydration retention",
    accentHex: "#93c5fd",
  },
  {
    id: "vascular",
    label: "Vascular Micro-Channels",
    depthUm: "180 – 640 μm",
    markerX: "29%",
    markerY: "52%",
    zOffset: 24,
    summary:
      "Capillary perfusion pathways supporting nutrient diffusion and dermal oxygenation during photobiomodulation sessions.",
    metricLabel: "Perfusion Flux",
    metricValue: "41.8",
    metricUnit: "mL/min",
    statusNote: "+14% vs. baseline scan",
    accentHex: "#2dd4bf",
  },
  {
    id: "collagen",
    label: "Type-I Collagen Matrix",
    depthUm: "680 – 1,450 μm",
    markerX: "72%",
    markerY: "56%",
    zOffset: -18,
    summary:
      "Cross-linked extracellular scaffolding providing tensile firmness, smooth surface refraction, and long-term structural elasticity.",
    metricLabel: "Fiber Density",
    metricValue: "89.2",
    metricUnit: "mg/cm³",
    statusNote: "Elevated synthesis rate",
    accentHex: "#e5be67",
  },
  {
    id: "stem-nodes",
    label: "Stem & Mitochondrial Nodes",
    depthUm: "1,500 – 2,200 μm",
    markerX: "51%",
    markerY: "76%",
    zOffset: -54,
    summary:
      "Deep regenerative progenitor clusters governing tissue turnover, cellular repair signaling, and antioxidant defense.",
    metricLabel: "ATP Reserve",
    metricValue: "93.7",
    metricUnit: "% cap",
    statusNote: "Active regenerative signaling",
    accentHex: "#f59e0b",
  },
];

export interface SanctuarySuite {
  id: string;
  name: string;
  modality: string;
  duration: string;
  rate: string;
  description: string;
}

export const SANCTUARY_SUITES: SanctuarySuite[] = [
  {
    id: "hyperbaric-pearl",
    name: "Hyperbaric Pearl Suite",
    modality: "1.5 ATA Oxygen · 810 nm Canopy",
    duration: "75 min",
    rate: "$420",
    description: "Private pressurized travertine chamber engineered for systemic cellular recovery.",
  },
  {
    id: "cryo-acoustic",
    name: "Cryo-Acoustic Chamber",
    modality: "40 Hz Entrainment · Thermal Contrast",
    duration: "60 min",
    rate: "$360",
    description: "Precision cold-contrast suite with spatial audio acoustics for cognitive sharpness.",
  },
  {
    id: "neuro-photonic",
    name: "Neuro-Photonic Sanctuary",
    modality: "590 nm Amber Veil · Circadian Sky",
    duration: "65 min",
    rate: "$390",
    description: "Warm light-tuned lounge integrating dermal collagen phototherapy and sleep priming.",
  },
];

export const SANCTUARY_SUITE_IMAGE =
  "/src/assets/images/sanctuary_recovery_suite_1797925902291.jpg";

/**
 * Deterministic transparent model for estimating the live Cellular Age Index
 * relative to chronological age based on three self-reported wellness levers.
 */
export function calculateCellularAgeIndex(params: {
  chronologicalAge: number;
  sleepQuality: number;
  stressLoad: number;
  energyTarget: number;
  stateId: BiometricStateId;
}): {
  cellularAge: number;
  deltaYears: number;
  classification: string;
  recoveryReadiness: number;
  longevityCurve: Array<{ month: number; baseline: number; protocol: number }>;
} {
  const { chronologicalAge, sleepQuality, stressLoad, energyTarget, stateId } = params;

  // Center offsets around balanced targets: sleep 65, stress 40, energy 65
  const sleepEffect = -((sleepQuality - 65) / 100) * 6.8;
  const stressEffect = ((stressLoad - 40) / 100) * 7.4;
  const energyEffect = -((energyTarget - 65) / 100) * 3.2;
  const presetBonus = stateId === "recovery" ? -0.4 : stateId === "circadian" ? -0.5 : -0.2;

  const rawDelta = sleepEffect + stressEffect + energyEffect + presetBonus;
  const clampedDelta = Math.max(-9.5, Math.min(9.5, rawDelta));
  const cellularAge = Number(
    Math.max(18, Math.min(98, chronologicalAge + clampedDelta)).toFixed(1)
  );
  const deltaYears = Number((cellularAge - chronologicalAge).toFixed(1));

  let classification = "Aligned with baseline";
  if (deltaYears <= -4.5) classification = "Accelerated resilience";
  else if (deltaYears <= -1.5) classification = "Youthful trajectory";
  else if (deltaYears >= 3.5) classification = "Elevated repair load";
  else if (deltaYears >= 1.2) classification = "Moderate fatigue drift";

  const recoveryReadiness = Math.round(
    Math.max(
      18,
      Math.min(99, sleepQuality * 0.48 + (100 - stressLoad) * 0.36 + energyTarget * 0.16)
    )
  );

  // 12-month projected trajectory (months 0, 2, 4, 6, 8, 10, 12)
  const longevityCurve = [0, 2, 4, 6, 8, 10, 12].map((month) => {
    const progress = month / 12;
    const baseline = Number((cellularAge + progress * 0.9).toFixed(1));
    const protocolImprovement = Math.min(5.2, 2.2 + (stressLoad / 100) * 1.4 + ((100 - sleepQuality) / 100) * 1.6);
    const protocol = Number(
      Math.max(18, cellularAge - protocolImprovement * Math.pow(progress, 0.78)).toFixed(1)
    );
    return { month, baseline, protocol };
  });

  return {
    cellularAge,
    deltaYears,
    classification,
    recoveryReadiness,
    longevityCurve,
  };
}

export interface GeneratedPrescription {
  protocolTitle: string;
  executiveSummary: string;
  primaryModality: string;
  dailyCadence: Array<{
    window: string;
    action: string;
    biomarkerTarget: string;
  }>;
  molecularStack: Array<{
    compound: string;
    dosageWindow: string;
    purpose: string;
  }>;
  expectedOutcome90d: string;
}

export interface SavedReservation {
  id: string;
  suiteName: string;
  stateLabel: string;
  date: string;
  timeSlot: string;
  guestName: string;
  guestEmail: string;
  cellularAgeIndex: number;
  createdAt: string;
}
