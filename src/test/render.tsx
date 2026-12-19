import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { ExperienceContext, type ExperienceSettings } from "../context/experience";

export function experienceValue(overrides: Partial<ExperienceSettings> = {}): ExperienceSettings {
  return {
    threeDEnabled: false,
    decision: { enabled: false, reason: "slow-network" },
    preference: "auto",
    setPreference: () => undefined,
    reducedMotion: false,
    ...overrides,
  };
}

/** Render with an explicit (fake) experience context. */
export function renderWithExperience(
  ui: ReactElement,
  settings: Partial<ExperienceSettings> = {},
  options?: RenderOptions
) {
  const value = experienceValue(settings);
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
  );
  return { value, ...render(ui, { wrapper: Wrapper, ...options }) };
}
