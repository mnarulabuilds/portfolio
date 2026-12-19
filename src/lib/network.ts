/**
 * Decide whether the heavy, purely decorative 3D scenes should load by
 * default. Content never depends on 3D, so on constrained devices or networks
 * we show lightweight fallbacks instead and let the visitor opt in.
 */

type NetworkInformationLike = {
  saveData?: boolean;
  effectiveType?: string;
};

export type DeviceProfile = Readonly<{
  saveData: boolean;
  effectiveType?: string;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  webgl: boolean;
}>;

export type ThreeDDecision = Readonly<{
  enabled: boolean;
  reason: "no-webgl" | "save-data" | "slow-network" | "low-memory" | "ok";
}>;

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"]);

export function readDeviceProfile(
  nav: Navigator | undefined = typeof navigator === "undefined" ? undefined : navigator,
  extras: { webgl: boolean }
): DeviceProfile {
  const connection = (nav as (Navigator & { connection?: NetworkInformationLike }) | undefined)
    ?.connection;
  const memory = (nav as (Navigator & { deviceMemory?: number }) | undefined)?.deviceMemory;
  return {
    saveData: Boolean(connection?.saveData),
    effectiveType: connection?.effectiveType,
    deviceMemory: typeof memory === "number" ? memory : undefined,
    hardwareConcurrency: nav?.hardwareConcurrency,
    webgl: extras.webgl,
  };
}

export function decideThreeD(profile: DeviceProfile): ThreeDDecision {
  if (!profile.webgl) return { enabled: false, reason: "no-webgl" };
  if (profile.saveData) return { enabled: false, reason: "save-data" };
  if (profile.effectiveType && SLOW_CONNECTIONS.has(profile.effectiveType)) {
    return { enabled: false, reason: "slow-network" };
  }
  if (profile.deviceMemory !== undefined && profile.deviceMemory <= 2) {
    return { enabled: false, reason: "low-memory" };
  }
  return { enabled: true, reason: "ok" };
}

export function describeReason(reason: ThreeDDecision["reason"]): string {
  switch (reason) {
    case "no-webgl":
      return "3D is unavailable because this browser does not support WebGL.";
    case "save-data":
      return "3D scenes are paused because Data Saver is on.";
    case "slow-network":
      return "3D scenes are paused to keep the page fast on this connection.";
    case "low-memory":
      return "3D scenes are paused to save memory on this device.";
    case "ok":
      return "3D scenes are on.";
  }
}
