import { describe, expect, it, vi } from "vitest";
import { asset, responsiveSrcSet } from "./asset";
import { canUseWebGL, matchesMedia, resetWebGLProbe } from "./environment";
import { fitDistance, horizontalFov, normalizeScale } from "./fit";
import { createSeededRandom, lerp, scrollFraction } from "./math";
import { decideThreeD, describeReason, readDeviceProfile, type DeviceProfile } from "./network";
import { countByCategory, filterProjects, isCategoryFilter, isSafeExternalUrl } from "./projects";
import { readString, writeString } from "./storage";
import { createThreeConsole, SUPPRESSED_THREE_MESSAGES } from "./threeConsole";
import { setMediaMatches } from "../test/browser";
import type { Project } from "../content/types";

describe("asset", () => {
  it("prefixes the Vite base URL and strips leading slashes", () => {
    expect(asset("/models/room.glb", "/portfolio/")).toBe("/portfolio/models/room.glb");
    expect(asset("images/a.webp", "/portfolio")).toBe("/portfolio/images/a.webp");
    expect(asset()).toBe(import.meta.env.BASE_URL);
  });

  it("builds responsive srcsets", () => {
    expect(responsiveSrcSet("images/p", [640, 1280])).toBe(
      `${asset("images/p-640.webp")} 640w, ${asset("images/p-1280.webp")} 1280w`
    );
  });
});

describe("environment", () => {
  it("evaluates media queries safely", () => {
    setMediaMatches({ "(x)": true });
    expect(matchesMedia("(x)")).toBe(true);
    expect(matchesMedia("(y)")).toBe(false);
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => {
        throw new Error("boom");
      },
    });
    expect(matchesMedia("(x)")).toBe(false);
  });

  it("detects WebGL once and releases the probe context", () => {
    const loseContext = vi.fn();
    const getContext = vi.fn(() => ({ getExtension: () => ({ loseContext }) }));
    HTMLCanvasElement.prototype.getContext = getContext as never;
    expect(canUseWebGL()).toBe(true);
    expect(canUseWebGL()).toBe(true);
    expect(getContext).toHaveBeenCalledTimes(1);
    expect(loseContext).toHaveBeenCalledTimes(1);
  });

  it("reports no WebGL when context creation fails or throws", () => {
    expect(canUseWebGL()).toBe(false);
    resetWebGLProbe();
    HTMLCanvasElement.prototype.getContext = (() => {
      throw new Error("blocked");
    }) as never;
    expect(canUseWebGL()).toBe(false);
  });
});

describe("fit", () => {
  it("computes the horizontal field of view from aspect ratio", () => {
    expect(horizontalFov(90, 1)).toBeCloseTo(Math.PI / 2);
    expect(horizontalFov(60, 2)).toBeGreaterThan(horizontalFov(60, 1));
  });

  it("fits a sphere using the narrower field of view", () => {
    const square = fitDistance(1, 60, 1, 1);
    expect(square).toBeCloseTo(1 / Math.sin(Math.PI / 6));
    // A tall, narrow canvas is limited horizontally, so the camera moves back.
    expect(fitDistance(1, 60, 0.5, 1)).toBeGreaterThan(square);
    // A wide canvas is limited vertically: same distance as square.
    expect(fitDistance(1, 60, 2, 1)).toBeCloseTo(square);
    expect(fitDistance(1, 60, 1, 1.5)).toBeCloseTo(square * 1.5);
  });

  it("guards against invalid input", () => {
    expect(fitDistance(0, 60, 1)).toBe(0);
    expect(fitDistance(1, 0, 1)).toBe(0);
    expect(fitDistance(1, 60, 0)).toBe(0);
    expect(normalizeScale(4)).toBe(0.25);
    expect(normalizeScale(4, 2)).toBe(0.5);
    expect(normalizeScale(0)).toBe(1);
    expect(normalizeScale(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe("math", () => {
  it("interpolates and clamps scroll progress", () => {
    expect(lerp(0, 10, 0.25)).toBe(2.5);
    expect(scrollFraction(50, 200, 100)).toBe(0.5);
    expect(scrollFraction(500, 200, 100)).toBe(1);
    expect(scrollFraction(-5, 200, 100)).toBe(0);
    expect(scrollFraction(10, 100, 200)).toBe(0);
  });

  it("produces a deterministic pseudo-random sequence in [0, 1)", () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    const values = Array.from({ length: 100 }, () => a());
    expect(values).toEqual(Array.from({ length: 100 }, () => b()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(createSeededRandom(0)()).toBeGreaterThanOrEqual(0);
  });
});

describe("network", () => {
  const base: DeviceProfile = { saveData: false, webgl: true };

  it("reads connection hints from navigator", () => {
    const nav = {
      connection: { saveData: true, effectiveType: "3g" },
      deviceMemory: 4,
      hardwareConcurrency: 8,
    } as unknown as Navigator;
    expect(readDeviceProfile(nav, { webgl: true })).toEqual({
      saveData: true,
      effectiveType: "3g",
      deviceMemory: 4,
      hardwareConcurrency: 8,
      webgl: true,
    });
    expect(readDeviceProfile(undefined, { webgl: false })).toMatchObject({
      saveData: false,
      webgl: false,
    });
  });

  it.each([
    [{ webgl: false }, "no-webgl"],
    [{ saveData: true }, "save-data"],
    [{ effectiveType: "2g" }, "slow-network"],
    [{ effectiveType: "3g" }, "slow-network"],
    [{ deviceMemory: 2 }, "low-memory"],
    [{ effectiveType: "4g", deviceMemory: 8 }, "ok"],
  ] as const)("decides 3D for %o → %s", (overrides, reason) => {
    const decision = decideThreeD({ ...base, ...overrides });
    expect(decision.reason).toBe(reason);
    expect(decision.enabled).toBe(reason === "ok");
    expect(describeReason(reason)).toMatch(/3D/);
  });
});

describe("projects", () => {
  const sample = [
    { id: "a", categories: ["ml"] },
    { id: "b", categories: ["ml", "fullstack"] },
    { id: "c", categories: ["tools"] },
  ] as unknown as ReadonlyArray<Project>;

  it("filters and counts by category", () => {
    expect(filterProjects(sample, "all")).toHaveLength(3);
    expect(filterProjects(sample, "ml").map((p) => p.id)).toEqual(["a", "b"]);
    expect(countByCategory(sample, ["all", "ml", "backend"])).toEqual({
      all: 3,
      ml: 2,
      backend: 0,
    });
  });

  it("validates filters and external URLs", () => {
    expect(isCategoryFilter("ml", ["all", "ml"])).toBe(true);
    expect(isCategoryFilter("nope", ["all", "ml"])).toBe(false);
    expect(isSafeExternalUrl("https://github.com/x")).toBe(true);
    expect(isSafeExternalUrl("http://example.com")).toBe(true);
    expect(isSafeExternalUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeExternalUrl("not a url")).toBe(false);
  });
});

describe("storage", () => {
  it("reads, writes and removes values", () => {
    writeString("k", "v");
    expect(readString("k")).toBe("v");
    writeString("k", null);
    expect(readString("k")).toBeNull();
  });

  it("never throws when storage is unavailable", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(readString("k", broken)).toBeNull();
    expect(() => writeString("k", "v", broken)).not.toThrow();
    expect(readString("k", undefined)).toBeNull();
  });
});

describe("threeConsole", () => {
  it("drops only known upstream notices and forwards everything else", () => {
    const sink = vi.fn();
    const log = createThreeConsole(sink);
    log("warn", `${SUPPRESSED_THREE_MESSAGES[0]}. Please use THREE.Timer instead.`);
    expect(sink).not.toHaveBeenCalled();
    log("warn", "THREE.WebGLRenderer: something real", 1);
    log("error", `${SUPPRESSED_THREE_MESSAGES[0]}`);
    log("warn", { not: "a string" });
    expect(sink).toHaveBeenCalledTimes(3);
    expect(sink).toHaveBeenCalledWith("warn", "THREE.WebGLRenderer: something real", 1);
  });

  it("uses the console by default", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    createThreeConsole()("warn", "THREE.Other");
    expect(warn).toHaveBeenCalledWith("THREE.Other");
  });
});
