import { useCallback, useMemo, useState, type ReactNode } from "react";
import { usePrefersReducedMotion } from "../hooks/useMediaQuery";
import { canUseWebGL } from "../lib/environment";
import { decideThreeD, readDeviceProfile } from "../lib/network";
import { readString, writeString } from "../lib/storage";
import {
  ExperienceContext,
  parsePreference,
  PREFERENCE_STORAGE_KEY,
  resolveThreeD,
  type ThreeDPreference,
} from "./experience";

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const [preference, setPreferenceState] = useState<ThreeDPreference>(() =>
    parsePreference(readString(PREFERENCE_STORAGE_KEY))
  );

  const [decision] = useState(() =>
    decideThreeD(readDeviceProfile(undefined, { webgl: canUseWebGL() }))
  );

  const setPreference = useCallback((next: ThreeDPreference) => {
    setPreferenceState(next);
    writeString(PREFERENCE_STORAGE_KEY, next === "auto" ? null : next);
  }, []);

  const value = useMemo(
    () => ({
      threeDEnabled: resolveThreeD(preference, decision),
      decision,
      preference,
      setPreference,
      reducedMotion,
    }),
    [decision, preference, reducedMotion, setPreference]
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}
