import { asset } from "../lib/asset";
import type { Capability, NavLink, Profile, Stat } from "./types";

export const profile: Profile = {
  name: "Mayank Narula",
  role: "Full Stack & Machine Learning Engineer",
  shortRole: "Full Stack & ML Engineer",
  location: "New Delhi, India",
  email: "mayankn07.work@gmail.com",
  siteUrl: "https://mnarulabuilds.github.io/portfolio/",
  summary:
    "Full Stack & Machine Learning Engineer with 8+ years building production web platforms. I design end-to-end systems with React, TypeScript, Node.js and Python, and ship applied ML (NLP, computer vision, forecasting) as reliable product features.",
  heroIntro:
    "Hi, I’m Mayank Narula, a Full Stack & Machine Learning Engineer in New Delhi. I build fast, secure web platforms with React, Node.js and Python, and take ML features from model to production UI.",
  heroWords: [
    { text: "Ideas", icon: asset("images/ideas.svg") },
    { text: "Models", icon: asset("images/concepts.svg") },
    { text: "APIs", icon: asset("images/code.svg") },
    { text: "Interfaces", icon: asset("images/designs.svg") },
  ],
  careerStartYear: 2018,
  socials: [
    { platform: "github", label: "GitHub", href: "https://github.com/mnarulabuilds" },
    {
      platform: "linkedin",
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mayanknarula96",
    },
    { platform: "x", label: "X (Twitter)", href: "https://x.com/drizzlyDots" },
    { platform: "facebook", label: "Facebook", href: "https://www.facebook.com/Mayank96/" },
  ],
};

export const navLinks: ReadonlyArray<NavLink> = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export function yearsOfExperience(now: Date = new Date(), start = profile.careerStartYear): number {
  return Math.max(1, now.getFullYear() - start);
}

export const stats: ReadonlyArray<Stat> = [
  { value: yearsOfExperience(), suffix: "+", label: "Years of experience" },
  { value: 25, suffix: "+", label: "GitHub projects" },
  { value: 1, suffix: "K+", label: "LinkedIn followers" },
];

export const capabilities: ReadonlyArray<Capability> = [
  {
    icon: "layers",
    title: "Full Stack Engineering",
    description:
      "End-to-end product delivery, from data model and API design to accessible, fast interfaces.",
    points: [
      "React, Next.js & TypeScript front ends",
      "Node.js, NestJS & FastAPI services",
      "PostgreSQL, MongoDB, Redis, Prisma",
    ],
  },
  {
    icon: "brain",
    title: "Machine Learning & AI",
    description:
      "Applied ML that solves a real user problem: trained, evaluated honestly, and integrated into the product.",
    points: [
      "Neural networks, NLP & sentiment analysis",
      "Computer vision for image classification",
      "LLM features with safe heuristic fallbacks",
    ],
  },
  {
    icon: "gauge",
    title: "Performance & Reliability",
    description:
      "Production-grade engineering: secure by default, observable, tested and quick on slow networks.",
    points: [
      "Core Web Vitals, PWAs & offline support",
      "Auth, rate limiting, CSP & OWASP hygiene",
      "Automated tests, Docker & CI/CD",
    ],
  },
];
