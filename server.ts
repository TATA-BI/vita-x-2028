import dotenv from "dotenv";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface PrescriptionRequestBody {
  stateLabel?: string;
  stateSummary?: string;
  chronologicalAge?: number;
  sleepQuality?: number;
  stressLoad?: number;
  energyTarget?: number;
  cellularAgeIndex?: number;
  focusGoal?: string;
}

const VALID_STATE_LABELS = new Set([
  "Deep Cellular Recovery",
  "Cognitive Peak Flow",
  "Circadian Glow",
]);

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

const PRESCRIPTION_SCHEMA = {
  type: "object",
  properties: {
    protocolTitle: {
      type: "string",
      description: "A refined, clinical title for this personalized longevity protocol.",
    },
    executiveSummary: {
      type: "string",
      description: "2 crisp sentences explaining the biological rationale and expected trajectory.",
    },
    primaryModality: {
      type: "string",
      description: "The recommended sanctuary suite treatment and duration.",
    },
    dailyCadence: {
      type: "array",
      description: "3 ordered daily windows (Morning, Midday, Evening) with concrete practices.",
      items: {
        type: "object",
        properties: {
          window: { type: "string" },
          action: { type: "string" },
          biomarkerTarget: { type: "string" },
        },
        required: ["window", "action", "biomarkerTarget"],
      },
    },
    molecularStack: {
      type: "array",
      description: "3 concise nutrient, peptide, or botanical recommendations with timing notes.",
      items: {
        type: "object",
        properties: {
          compound: { type: "string" },
          dosageWindow: { type: "string" },
          purpose: { type: "string" },
        },
        required: ["compound", "dosageWindow", "purpose"],
      },
    },
    expectedOutcome90d: {
      type: "string",
      description: "1 measurable, grounded 90-day outcome estimate framed as wellness guidance.",
    },
  },
  required: [
    "protocolTitle",
    "executiveSummary",
    "primaryModality",
    "dailyCadence",
    "molecularStack",
    "expectedOutcome90d",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/prescription", async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          "AI prescription generation is currently unavailable because GEMINI_API_KEY is not configured. Please check Settings > Secrets.",
      });
      return;
    }

    const body = (req.body ?? {}) as PrescriptionRequestBody;
    const stateLabel =
      typeof body.stateLabel === "string" && VALID_STATE_LABELS.has(body.stateLabel)
        ? body.stateLabel
        : "Deep Cellular Recovery";
    const stateSummary =
      typeof body.stateSummary === "string" ? body.stateSummary.slice(0, 240) : "";
    const chronologicalAge = clampNumber(body.chronologicalAge, 18, 95, 36);
    const sleepQuality = clampNumber(body.sleepQuality, 0, 100, 74);
    const stressLoad = clampNumber(body.stressLoad, 0, 100, 38);
    const energyTarget = clampNumber(body.energyTarget, 0, 100, 82);
    const rawIndex = Number(body.cellularAgeIndex);
    const cellularAgeIndex = Number.isFinite(rawIndex)
      ? Number(Math.min(110, Math.max(16, rawIndex)).toFixed(1))
      : chronologicalAge;
    const focusGoal =
      typeof body.focusGoal === "string" ? body.focusGoal.trim().slice(0, 180) : "";

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const userPrompt = [
      `Active biological preset: ${stateLabel}${stateSummary ? ` (${stateSummary})` : ""}`,
      `Chronological age: ${chronologicalAge} years`,
      `Calculated Cellular Age Index: ${cellularAgeIndex} years`,
      `Sleep Quality score: ${sleepQuality}/100`,
      `Stress Load score: ${stressLoad}/100`,
      `Energy Target score: ${energyTarget}/100`,
      focusGoal ? `Client priority note: ${focusGoal}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        store: false,
        system_instruction:
          "You are a senior longevity physician and neuro-aesthetics director at VITA-X 2028 — Cellular & Neural Sanctuary. Produce calm, medically grounded, refined wellness prescriptions tailored precisely to the user's biometric inputs. Avoid hype, sci-fi jargon, or fake medical guarantees; frame outcomes as preventive wellness guidance. Keep every field concise and scannable.",
        input: userPrompt,
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: PRESCRIPTION_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "The prescription generator returned an empty response. Please try again.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        prescription: parsed,
        generatedAt: new Date().toISOString(),
        stateLabel,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const message = errObj?.message || "Unable to generate your wellness prescription right now.";
      const status = typeof errObj?.status === "number" ? errObj.status : 500;

      if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
        res.status(403).json({
          error: "Gemini API key was rejected. Please verify your key in Settings > Secrets.",
        });
        return;
      }
      if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(message)) {
        res.status(429).json({
          error: "API quota exceeded. Please check your Gemini API tier in Settings > Secrets.",
        });
        return;
      }

      console.error("Prescription generation failed:", error);
      res.status(502).json({
        error: "Unable to generate prescription right now. Please try again in a moment.",
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VITA-X 2028 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
