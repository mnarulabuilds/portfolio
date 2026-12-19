import { describe, expect, it } from "vitest";
import { CSP_DIRECTIVES, resolveBase, resolveSiteUrl } from "./vite.config";

describe("build configuration", () => {
  it("serves from /portfolio/ in production and / in development", () => {
    expect(resolveBase("production", {})).toBe("/portfolio/");
    expect(resolveBase("development", {})).toBe("/");
  });

  it("normalises a custom base path", () => {
    expect(resolveBase("production", { VITE_BASE: "my-site" })).toBe("/my-site/");
    expect(resolveBase("production", { VITE_BASE: "/" })).toBe("/");
  });

  it("validates and normalises the canonical site URL", () => {
    expect(resolveSiteUrl({})).toBe("https://mnarulabuilds.github.io/portfolio/");
    expect(resolveSiteUrl({ VITE_SITE_URL: "https://example.com/me" })).toBe(
      "https://example.com/me/"
    );
    expect(() => resolveSiteUrl({ VITE_SITE_URL: "javascript:alert(1)" })).toThrow(/http/);
  });

  it("ships a strict CSP that is valid inside a <meta> tag", () => {
    const policy = CSP_DIRECTIVES.join("; ");
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toMatch(/frame-ancestors|[^-]unsafe-eval|fonts\.googleapis/);
    expect(policy).not.toMatch(/script-src[^;]*'unsafe-inline'/);
  });
});
