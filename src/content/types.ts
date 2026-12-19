/**
 * Content model for the portfolio. Everything rendered on the page is data
 * described by these types, so copy changes never require touching components.
 */

export type NavLink = Readonly<{
  /** Section id without the leading `#`. */
  id: string;
  label: string;
}>;

export type SocialPlatform = "github" | "linkedin" | "x" | "facebook" | "email";

export type SocialLink = Readonly<{
  platform: SocialPlatform;
  label: string;
  href: string;
}>;

export type Profile = Readonly<{
  name: string;
  role: string;
  shortRole: string;
  location: string;
  email: string;
  siteUrl: string;
  summary: string;
  heroIntro: string;
  /** Rotating words in the hero headline; each has a small decorative icon. */
  heroWords: ReadonlyArray<Readonly<{ text: string; icon: string }>>;
  careerStartYear: number;
  socials: ReadonlyArray<SocialLink>;
}>;

export type Stat = Readonly<{
  value: number;
  suffix: string;
  label: string;
}>;

export type CapabilityIcon = "layers" | "brain" | "gauge";

export type Capability = Readonly<{
  icon: CapabilityIcon;
  title: string;
  description: string;
  points: ReadonlyArray<string>;
}>;

export type ProjectCategory = "fullstack" | "ml" | "backend" | "frontend" | "tools";

export type ProjectLink = Readonly<{
  kind: "code" | "demo";
  href: string;
}>;

export type ProjectImage = Readonly<{
  /** Base path (without size suffix / extension) under `public/`. */
  base: string;
  alt: string;
  width: number;
  height: number;
}>;

export type Project = Readonly<{
  id: string;
  title: string;
  tagline: string;
  description: string;
  categories: ReadonlyArray<ProjectCategory>;
  stack: ReadonlyArray<string>;
  highlights: ReadonlyArray<string>;
  links: ReadonlyArray<ProjectLink>;
  featured?: boolean;
  image?: ProjectImage;
  stars?: number;
}>;

export type SkillModel = Readonly<{
  id: string;
  title: string;
  caption: string;
  modelPath: string;
  fallbackImage: string;
  /** Euler rotation (radians) so the logo faces the camera. */
  rotation: readonly [number, number, number];
  /** Optional colour override for meshes that ship without a usable material. */
  tint?: string;
}>;

export type SkillGroup = Readonly<{
  id: string;
  title: string;
  skills: ReadonlyArray<string>;
}>;

export type TimelineEntry = Readonly<{
  id: string;
  title: string;
  organization: string;
  period: string;
  location?: string;
  logo: string;
  logoAlt: string;
  summary: string;
  points: ReadonlyArray<string>;
  tags?: ReadonlyArray<string>;
}>;

export type Education = Readonly<{
  id: string;
  degree: string;
  institution: string;
  period: string;
  grade: string;
  logo: string;
  logoAlt: string;
  summary: string;
  coursework: ReadonlyArray<string>;
  highlights: ReadonlyArray<string>;
  links: ReadonlyArray<Readonly<{ label: string; href: string }>>;
}>;
