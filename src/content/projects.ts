import type { Project, ProjectCategory } from "./types";

const GITHUB = "https://github.com/mnarulabuilds";
const code = (repo: string) => ({ kind: "code", href: `${GITHUB}/${repo}` }) as const;
const demo = (href: string) => ({ kind: "demo", href }) as const;

export const projectCategories: ReadonlyArray<{ id: ProjectCategory | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "fullstack", label: "Full Stack" },
  { id: "ml", label: "AI / ML" },
  { id: "backend", label: "Backend & Infra" },
  { id: "frontend", label: "Frontend & Web" },
  { id: "tools", label: "Desktop & Tools" },
];

export const projects: ReadonlyArray<Project> = [
  {
    id: "algolens",
    title: "AlgoLens",
    tagline: "Interactive visual lab for algorithms and STEM concepts",
    description:
      "A learning platform that turns data structures, algorithms and STEM concepts into step-by-step interactive visualisations.",
    categories: ["frontend"],
    stack: ["React", "TypeScript", "Data Visualisation", "CSS"],
    highlights: ["Live on GitHub Pages", "Step-through algorithm animations"],
    links: [demo("https://mnarulabuilds.github.io/AlgoLens/"), code("AlgoLens")],
    featured: true,
    image: {
      base: "images/projects/algolens",
      alt: "AlgoLens landing page inviting learners to explore STEM visualisations",
      width: 1366,
      height: 768,
    },
  },
  {
    id: "impression",
    title: "Impression",
    tagline: "AI interview and networking coach",
    description:
      "A PWA for rehearsing networking and job-search conversations. Speech recognition transcribes practice sessions and NLP sentiment analysis scores how you come across.",
    categories: ["ml", "frontend"],
    stack: ["React", "NLP", "Sentiment Analysis", "Speech Recognition", "WebRTC"],
    highlights: ["Text, audio, video and Q&A practice modes", "Installable PWA"],
    links: [demo("https://mnarulabuilds.github.io/Impression/"), code("Impression")],
    featured: true,
    image: {
      base: "images/projects/impression",
      alt: "Impression practice-mode picker with text, audio, video and Q&A options",
      width: 1366,
      height: 768,
    },
  },
  {
    id: "plantos",
    title: "PlantOS",
    tagline: "Plant species and disease detection from a photo",
    description:
      "A PWA that identifies plant species from an image of a leaf or flower and highlights unhealthy regions, so growers can act early.",
    categories: ["ml", "frontend"],
    stack: ["Next.js", "TypeScript", "Computer Vision", "Python", "PWA"],
    highlights: ["Species identification", "Disease-region detection"],
    links: [code("PlantOS")],
    featured: true,
    image: {
      base: "images/projects/plantos",
      alt: "PlantOS home screen prompting the user to upload a plant photo",
      width: 1366,
      height: 768,
    },
  },
  {
    id: "weatherai",
    title: "WeatherAI",
    tagline: "Neural-network weather classification and forecasting",
    description:
      "Classifies daily weather into thunderstorm, rain, fog or sun and forecasts next-year feature trajectories from 19 years of historical records, with a desktop analytics studio.",
    categories: ["ml"],
    stack: ["Python", "Neural Networks", "NumPy", "CustomTkinter", "pytest"],
    highlights: ["Temporal hold-out evaluation (MAE, R², accuracy)", "≥90% test coverage"],
    links: [code("WeatherAI")],
    stars: 30,
  },
  {
    id: "sumitup",
    title: "SumItUp",
    tagline: "AI summaries for text, PDFs, audio, video and meetings",
    description:
      "Cross-platform summarisation app that condenses articles, books, images, GIFs, audio, video and meeting recordings, with quotas, exports and account controls.",
    categories: ["ml", "fullstack"],
    stack: ["React Native", "Expo", "FastAPI", "MongoDB", "LLMs", "Speech-to-text"],
    highlights: ["Magic-byte upload validation", "Expiring JWTs, rate limits, CORS allow-list"],
    links: [code("SumItUp")],
  },
  {
    id: "wellora",
    title: "Wellora",
    tagline: "Personal health companion with an NLP coach",
    description:
      "Tracks nutrition, medication, vitals, sleep and habits against personal targets, with weekly insights and an intent-aware coach that has medical-safety guardrails.",
    categories: ["ml", "fullstack"],
    stack: ["TypeScript", "React Native", "REST API", "NLP", "Docker"],
    highlights: ["Offline queue with background sync", "Data export and one-tap deletion"],
    links: [code("Wellora")],
  },
  {
    id: "legalaid",
    title: "LegalAid",
    tagline: "Legal-tech platform with AI hearing rehearsal",
    description:
      "File disputes, search constitutions and statutes by country and language, rehearse an advisory AI hearing and retain verified lawyers, built on a layered domain architecture.",
    categories: ["fullstack", "ml"],
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "OpenAI", "Stripe"],
    highlights: ["Domain / application / infrastructure layers", "Role-based authorization"],
    links: [code("LegalAid")],
  },
  {
    id: "hireup",
    title: "HireUp",
    tagline: "Resume builder, job-match scoring and interview coaching",
    description:
      "ATS-aware resume builder with PDF/DOCX import, AI job-match scoring with a deterministic fallback, and tiered subscriptions.",
    categories: ["fullstack", "ml"],
    stack: ["Next.js 15", "NestJS", "Prisma", "PostgreSQL", "OAuth", "Stripe"],
    highlights: ["Google and GitHub SSO", "Shared Zod schemas across the monorepo"],
    links: [code("HireUp")],
  },
  {
    id: "relay",
    title: "Relay",
    tagline: "Self-hostable real-time chat",
    description:
      "Group conversations, image attachments, reactions, search and moderation over WebSockets, with security decisions documented end to end.",
    categories: ["fullstack"],
    stack: ["React", "TypeScript", "Node.js", "Socket.IO", "SQLite", "Docker"],
    highlights: [
      "scrypt password hashing, hashed sessions",
      "Origin checks and per-IP rate limits",
    ],
    links: [code("relay")],
  },
  {
    id: "continuum",
    title: "Continuum CDN",
    tagline: "Multi-tenant content delivery network",
    description:
      "A self-hosted CDN with tiered caching (Redis hot layer, disk warm layer, origin fetch), WAF rules, rate limiting and Prometheus metrics.",
    categories: ["backend"],
    stack: ["Node.js", "TypeScript", "Redis", "Prometheus", "Docker"],
    highlights: ["Cluster-wide cache purge via pub/sub", "Per-tenant service plans"],
    links: [code("Continuum")],
  },
  {
    id: "cityconnect",
    title: "CityConnect",
    tagline: "Smart-city services and waste-route optimisation",
    description:
      "Citizen services and an officials’ console, plus capacitated vehicle-routing for waste collection using Clarke-Wright savings with 2-opt improvement.",
    categories: ["fullstack", "backend"],
    stack: ["Next.js", "React Native", "TypeScript", "PostgreSQL", "OpenStreetMap"],
    highlights: ["CVRP route optimisation and simulation", "Web and mobile clients"],
    links: [code("CityConnect")],
  },
  {
    id: "speedscope",
    title: "SpeedScope",
    tagline: "Website performance analyser",
    description:
      "Loads any public URL in headless Chromium and reports navigation timings and the heaviest resources, with SSRF-safe URL validation.",
    categories: ["fullstack"],
    stack: ["React", "Vite", "Express", "Playwright", "PostgreSQL", "Docker"],
    highlights: ["SSRF and abuse controls", "One-command Docker stack"],
    links: [code("SpeedScope")],
  },
  {
    id: "smart-home",
    title: "Smart Home IoT",
    tagline: "Telemetry engine with anomaly detection",
    description:
      "Ingests temperature, humidity, light, motion and accelerometer data, detects fire, intrusion and energy-waste anomalies, and tracks occupancy in a PWA dashboard.",
    categories: ["backend", "fullstack"],
    stack: ["Node.js", "Express", "Zod", "React 19", "PWA", "Vitest"],
    highlights: ["Helmet CSP and household API keys", "Multi-hazard anomaly rules"],
    links: [code("Smart-Home")],
  },
  {
    id: "bloodconnect",
    title: "BloodConnect",
    tagline: "Real-time blood donor matching",
    description:
      "Connects recipients with nearby donors in real time; one Expo codebase runs on web, iOS and Android.",
    categories: ["fullstack"],
    stack: ["React Native", "Expo", "FastAPI", "MongoDB", "Socket.IO", "Redis"],
    highlights: ["JWT access and refresh tokens", "Caddy HTTPS deployment"],
    links: [code("BloodConnect")],
  },
  {
    id: "taskflow",
    title: "TaskFlow",
    tagline: "Workspaces, projects and kanban boards",
    description: "A full-stack task manager with team workspaces, invitations and kanban boards.",
    categories: ["fullstack"],
    stack: ["NestJS", "Next.js", "Prisma", "PostgreSQL", "Tailwind CSS"],
    highlights: ["httpOnly cookie auth, hashed refresh tokens", "CI on GitHub Actions"],
    links: [code("taskflow")],
  },
  {
    id: "vridhi",
    title: "Vridhi",
    tagline: "Personal finance and wealth planning",
    description:
      "Brings income, expenses, budgets, investments, assets and liabilities into one view of net worth and financial goals.",
    categories: ["fullstack"],
    stack: ["TypeScript", "Docker"],
    highlights: ["Budgets and goal tracking", "Net-worth dashboard"],
    links: [code("Vridhi")],
  },
  {
    id: "pulsewave",
    title: "PulseWave",
    tagline: "Browser-based digital audio workstation",
    description:
      "Compose EDM in the browser with synths, drum machine, BPM sync, filters and reverb, then export the track.",
    categories: ["frontend"],
    stack: ["JavaScript", "Tone.js", "Web Audio API"],
    highlights: ["Real-time synthesis", "Local project library"],
    links: [demo("https://m-a-y-a-n-k.github.io/PulseWave/"), code("PulseWave")],
  },
  {
    id: "orbit",
    title: "Orbit",
    tagline: "Fast, private desktop web browser",
    description:
      "Tabs, private windows, per-site permission prompts, bookmarks and history, tested end to end with Playwright.",
    categories: ["tools"],
    stack: ["Electron", "TypeScript", "Playwright"],
    highlights: ["80% coverage gate", "Private windows forget site data"],
    links: [code("Orbit")],
  },
  {
    id: "ml-collection",
    title: "Machine Learning Lab",
    tagline: "Collection of ML experiments in Python",
    description: "A compilation of Python projects exploring machine learning techniques.",
    categories: ["ml"],
    stack: ["Python", "Machine Learning"],
    highlights: [],
    links: [code("awesome-machine-learning")],
  },
];
