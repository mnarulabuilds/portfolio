# Mayank Narula · Full Stack & Machine Learning Engineer

Personal portfolio: full stack and applied-ML projects, skills, experience and Computer Science education, with interactive 3D scenes that never get in the way of performance.

**Live:** https://mnarulabuilds.github.io/portfolio/

![Portfolio preview](docs/preview.jpg)

## Highlights

- **Content-driven**: every section renders from typed data in `src/content/`. Add a project by appending an object.
- **Fast on slow networks**: the critical path is ~95 KB of gzipped JS/CSS. three.js (~270 KB gz) and the models load only after the first interaction, near the viewport, and never on Save-Data, 2G/3G or low-memory devices. A pre-rendered image of each scene shows meanwhile, and visitors can switch 3D on or off at any time.
- **PWA**: installable, works offline, prompts when a new version is available (Workbox via `vite-plugin-pwa`).
- **SEO**: canonical URL, Open Graph/Twitter cards, JSON-LD `Person` + `WebSite`, generated `sitemap.xml` and `robots.txt`, a real 404 page.
- **Accessible**: skip link, landmarks, scroll-spy `aria-current`, keyboard menu (Esc to close), reduced-motion support, visible focus.
- **Secure**: strict CSP, no third-party requests except EmailJS, honeypot + validation + cooldown on the contact form, `noopener` on all external links.
- **Quality gates**: TypeScript 7 strict mode, ESLint (typescript-eslint strict), Prettier, 109 unit tests with a 90% coverage gate.

Lighthouse (local production build): **Performance 98–100 · Accessibility 100 · Best Practices 100 · SEO 100**, CLS 0, LCP ≈ 1.2 s on throttled mobile.

## Tech stack

React 19 · TypeScript 7 · Vite 8 · three.js / React Three Fiber / drei · Workbox PWA · Vitest + Testing Library · ESLint + Prettier · Docker + nginx · GitHub Actions

## Getting started

Requires Node.js 20.19+ or 22.12+ (24 LTS recommended).

```bash
npm ci
npm run dev        # http://localhost:5173
```

### Quality checks

```bash
npm run check          # format check + lint + tests with coverage + type-check + build
npm run test:watch     # tests in watch mode
npm run format         # apply Prettier
npm run preview        # serve the production build at http://localhost:4173/portfolio/
```

TypeScript 7 (`tsc`) does all compiling and type-checking. ESLint still needs the TypeScript 6 API, so `package.json` aliases `typescript` to `@typescript/typescript6` and installs TypeScript 7 as `@typescript/native`, the setup recommended by the TypeScript team until typescript-eslint supports TS 7.

## Project structure

```
src/
  content/      Typed portfolio data (profile, projects, skills, career)
  sections/     Page sections (Hero, About, Projects, Skills, Experience, Education, Contact, Footer)
  components/   Reusable UI; components/three/ holds the lazily loaded WebGL scenes
  context/      3D preference (auto / on / off) shared across the app
  hooks/        Media queries, in-view, scroll-spy, idle/engagement, count-up, online status
  lib/          Pure, unit-tested logic (contact validation, network heuristics, 3D fitting, ...)
  pwa/          Service-worker registration adapter
  styles/       Design tokens and component styles
public/         Static assets: optimised WebP images, meshopt-compressed models, self-hosted font
nginx/          Production nginx config with security headers (Docker image)
scripts/        Asset tooling (model optimisation)
```

## Customising content

| What | Where |
| --- | --- |
| Name, role, intro, socials, stats, "What I do" cards | `src/content/profile.ts` |
| Projects (featured + filterable catalogue) | `src/content/projects.ts` |
| 3D skill cards and skill groups | `src/content/skills.ts` |
| Experience and education | `src/content/career.ts` |
| SEO title, description, JSON-LD | `index.html` (a test keeps JSON-LD in sync with `profile.ts`) |

Featured project images go in `public/images/projects/<name>-640.webp` and `-1280.webp`.
New 3D models: run `npm run optimize:models -- path/to/model.glb`. Models are fitted to their card automatically, so no manual scale is needed.

## Contact form (optional)

The form sends through [EmailJS](https://www.emailjs.com). Without credentials it shows your email address instead.

```bash
cp .env.example .env    # then fill in the three VITE_APP_EMAILJS_* values
```

For GitHub Pages, add the same three names as **repository secrets** (Settings → Secrets and variables → Actions). EmailJS public keys are designed to be exposed in the browser; restrict allowed origins in the EmailJS dashboard.

## Deploying to GitHub Pages

The workflow in `.github/workflows/deploy.yml` lints, tests, builds and deploys on every push to `main`. Pull requests run the same checks without deploying.

**One-time setup**

1. On GitHub, open the repository → **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. (Optional) Add the EmailJS secrets described above.

**Ship your changes**

```bash
npm ci
npm run check                     # must pass locally before you push
npm run preview                   # open http://localhost:4173/portfolio/ and review
git add -A
git commit -m "feat: full stack + ML portfolio redesign"
git push origin main
```

Then open the **Actions** tab and watch **CI and Deploy to GitHub Pages**. When it finishes, the site is live at `https://<user>.github.io/<repo>/`. The base path and canonical URL come from the repository name automatically.

**After the first deploy**

- Validate the share card at https://www.opengraph.xyz/ and structured data at https://search.google.com/test/rich-results.
- Submit `https://<user>.github.io/<repo>/sitemap.xml` in Google Search Console.
- Returning visitors get a "new version available → Reload" prompt from the service worker.

**Manual fallback** (no Actions): `npm run deploy` publishes `dist/` to a `gh-pages` branch; then set Pages → Source to **Deploy from a branch → gh-pages**.

**Custom domain**: set `VITE_BASE=/` and `VITE_SITE_URL=https://your.domain/` in the workflow's build step and add a `public/CNAME` file.

## Docker

```bash
docker compose up --build    # http://localhost:8080
```

The image serves the build from unprivileged nginx with HTTP security headers (CSP incl. `frame-ancestors`, `X-Frame-Options`, COOP), long-term caching for hashed assets and `no-cache` for the service worker.
