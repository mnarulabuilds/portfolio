import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { education, experience } from "./career";
import { capabilities, navLinks, profile, stats, yearsOfExperience } from "./profile";
import { projectCategories, projects } from "./projects";
import { skillGroups, skillModels } from "./skills";

// Vitest runs from the project root.
const ROOT = process.cwd();
const BASE = "/"; // BASE_URL in tests
const publicFile = (url: string) => resolve(ROOT, "public", url.slice(BASE.length));
const isHttps = (href: string) => new URL(href).protocol === "https:";

describe("content integrity", () => {
  it("uses unique ids", () => {
    const groups = [projects, skillModels, skillGroups, experience, education, navLinks];
    for (const group of groups) {
      const ids = group.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("only references public assets that exist", () => {
    const assets = [
      ...profile.heroWords.map((word) => word.icon),
      ...skillModels.flatMap((model) => [model.modelPath, model.fallbackImage]),
      ...experience.map((entry) => entry.logo),
      ...education.map((entry) => entry.logo),
    ];
    for (const path of assets) expect(existsSync(publicFile(path)), path).toBe(true);
    for (const project of projects) {
      if (!project.image) continue;
      for (const width of [640, 1280]) {
        expect(existsSync(resolve(ROOT, "public", `${project.image.base}-${width}.webp`))).toBe(
          true
        );
      }
    }
  });

  it("links only to https URLs", () => {
    const links = [
      ...profile.socials.map((social) => social.href),
      ...projects.flatMap((project) => project.links.map((link) => link.href)),
      ...education.flatMap((entry) => entry.links.map((link) => link.href)),
      profile.siteUrl,
    ];
    for (const href of links) expect(isHttps(href), href).toBe(true);
  });

  it("keeps project data complete and categorised", () => {
    const valid = new Set(projectCategories.map((category) => category.id));
    for (const project of projects) {
      expect(project.categories.length).toBeGreaterThan(0);
      for (const category of project.categories) expect(valid.has(category)).toBe(true);
      expect(project.stack.length).toBeGreaterThan(0);
      expect(project.links.some((link) => link.kind === "code")).toBe(true);
      if (project.featured) expect(project.image, project.id).toBeDefined();
    }
    expect(projects.filter((project) => project.featured)).toHaveLength(3);
    expect(projects.some((project) => project.categories.includes("ml"))).toBe(true);
  });

  it("has sensible profile data", () => {
    expect(profile.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(capabilities).toHaveLength(3);
    expect(stats.every((stat) => stat.value > 0)).toBe(true);
    expect(yearsOfExperience(new Date("2026-06-01"))).toBe(8);
    expect(yearsOfExperience(new Date("2017-01-01"))).toBe(1);
  });
});

describe("index.html SEO", () => {
  const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
  const jsonLd = JSON.parse(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "{}"
  ) as { "@graph": Array<Record<string, unknown>> };
  const person = jsonLd["@graph"].find((node) => node["@type"] === "Person")!;

  it("has title, description, canonical and social tags", () => {
    expect(html).toMatch(/<title>[^<]*Full Stack &amp; Machine Learning Engineer<\/title>/);
    expect(html).toMatch(/<meta\s+name="description"/);
    expect(html).toContain('rel="canonical" href="%SITE_URL%"');
    expect(html).toContain('property="og:image"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('lang="en"');
  });

  it("keeps structured data in sync with the profile content", () => {
    expect(person.name).toBe(profile.name);
    expect(person.jobTitle).toBe(profile.role);
    expect(person.email).toBe(`mailto:${profile.email}`);
    expect(person.sameAs).toEqual(profile.socials.map((social) => social.href));
  });

  it("preloads the self-hosted font that exists on disk", () => {
    const match = /href="%BASE_URL%(fonts\/[^"]+\.woff2)"/.exec(html);
    expect(match).not.toBeNull();
    expect(existsSync(resolve(ROOT, "public", match![1]!))).toBe(true);
  });
});
