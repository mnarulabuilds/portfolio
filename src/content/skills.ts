import { asset } from "../lib/asset";
import type { SkillGroup, SkillModel } from "./types";

/** Interactive 3D cards. Models are auto-fitted, so no per-model scale is needed. */
export const skillModels: ReadonlyArray<SkillModel> = [
  {
    id: "frontend",
    title: "Frontend Engineering",
    caption: "React · Next.js · TypeScript",
    modelPath: asset("models/react_logo-transformed.glb"),
    fallbackImage: asset("images/logos/react.webp"),
    rotation: [0, 0, 0],
  },
  {
    id: "backend",
    title: "Backend & APIs",
    caption: "Node.js · NestJS · FastAPI",
    modelPath: asset("models/node-transformed.glb"),
    fallbackImage: asset("images/logos/node.webp"),
    rotation: [0, -Math.PI / 2, 0],
  },
  {
    id: "ml",
    title: "Machine Learning",
    caption: "Python · NLP · Computer Vision",
    modelPath: asset("models/python-transformed.glb"),
    fallbackImage: asset("images/logos/python.svg"),
    rotation: [0, 0, 0],
  },
  {
    id: "interactive",
    title: "Interactive 3D",
    caption: "Three.js · R3F · WebGL",
    modelPath: asset("models/three.js-transformed.glb"),
    fallbackImage: asset("images/logos/three.webp"),
    rotation: [0, 0, 0],
    tint: "#ffffff",
  },
  {
    id: "devops",
    title: "DevOps & Delivery",
    caption: "Git · Docker · CI/CD",
    modelPath: asset("models/git-svg-transformed.glb"),
    fallbackImage: asset("images/logos/git.svg"),
    rotation: [0, 0, 0],
  },
];

export const skillGroups: ReadonlyArray<SkillGroup> = [
  {
    id: "languages",
    title: "Languages",
    skills: ["TypeScript", "JavaScript", "Python", "C++", "SQL", "HTML & CSS"],
  },
  {
    id: "frontend",
    title: "Frontend & Mobile",
    skills: [
      "React",
      "Next.js",
      "React Native / Expo",
      "Tailwind CSS",
      "Three.js / R3F",
      "PWAs",
      "Zustand",
    ],
  },
  {
    id: "backend",
    title: "Backend & Services",
    skills: ["Node.js", "Express", "NestJS", "FastAPI", "REST", "WebSockets", "Prisma", "Zod"],
  },
  {
    id: "ml",
    title: "Machine Learning & AI",
    skills: [
      "Neural Networks",
      "NLP",
      "Sentiment Analysis",
      "Computer Vision",
      "Time-series Forecasting",
      "LLM Integration",
      "Speech Recognition",
      "NumPy",
    ],
  },
  {
    id: "data",
    title: "Data & Storage",
    skills: ["PostgreSQL", "MongoDB", "Redis", "SQLite"],
  },
  {
    id: "devops",
    title: "DevOps & Quality",
    skills: [
      "Docker",
      "GitHub Actions",
      "Nginx / Caddy",
      "Vitest & Jest",
      "Playwright",
      "pytest",
      "Prometheus",
    ],
  },
  {
    id: "practices",
    title: "Security & Performance",
    skills: [
      "OAuth & JWT",
      "CSP & Security Headers",
      "Rate Limiting",
      "Core Web Vitals",
      "Accessibility (WCAG)",
      "Data Structures & Algorithms",
    ],
  },
];
