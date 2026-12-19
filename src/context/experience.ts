import { createContext, useContext } from "react";
import type { ThreeDDecision } from "../lib/network";

export type ThreeDPreference = "auto" | "on" | "off";

export type ExperienceSettings = Readonly<{
  /** Whether decorative 3D scenes should render. */
  threeDEnabled: boolean;
  /** Automatic recommendation for this device / network. */
  decision: ThreeDDecision;
  preference: ThreeDPreference;
  setPreference: (preference: ThreeDPreference) => void;
  reducedMotion: boolean;
}>;

export const ExperienceContext = createContext<ExperienceSettings | null>(null);

export function useExperience(): ExperienceSettings {
  const settings = useContext(ExperienceContext);
  if (!settings) {
    throw new Error("useExperience must be used inside <ExperienceProvider>");
  }
  return settings;
}

export const PREFERENCE_STORAGE_KEY = "portfolio:3d-preference";

export function parsePreference(value: string | null): ThreeDPreference {
  return value === "on" || value === "off" ? value : "auto";
}

export function resolveThreeD(preference: ThreeDPreference, decision: ThreeDDecision): boolean {
  if (decision.reason === "no-webgl") return false;
  if (preference === "on") return true;
  if (preference === "off") return false;
  return decision.enabled;
}
