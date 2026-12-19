import { defineConfig, type Plugin } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const DEFAULT_SITE_URL = "https://mnarulabuilds.github.io/portfolio/";
const THEME_COLOR = "#020a2e";
const DESCRIPTION =
  "Portfolio of Mayank Narula, a Full Stack & Machine Learning Engineer building production web platforms and applied ML.";

/**
 * Content-Security-Policy for the static build. Delivered as a <meta> tag
 * because GitHub Pages cannot set response headers (nginx.conf sets the same
 * policy, plus frame-ancestors, as a real header for the Docker image).
 * - 'wasm-unsafe-eval': the meshopt geometry decoder is WebAssembly.
 * - blob: images: glTF textures are decoded from in-memory blobs.
 */
export const CSP_DIRECTIVES = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self' blob: https://api.emailjs.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
] as const;

function normalizeBase(value: string): string {
  const withLeading = value.startsWith("/") ? value : `/${value}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function resolveBase(mode: string, env: NodeJS.ProcessEnv = process.env): string {
  if (env.VITE_BASE) return normalizeBase(env.VITE_BASE);
  return mode === "production" ? "/portfolio/" : "/";
}

export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.VITE_SITE_URL?.trim() || DEFAULT_SITE_URL;
  const url = new URL(raw);
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`VITE_SITE_URL must be an http(s) URL, received "${raw}"`);
  }
  return url.href.endsWith("/") ? url.href : `${url.href}/`;
}

/** Inject the site URL and CSP into index.html and emit SEO / error pages. */
function seoPlugin(siteUrl: string): Plugin {
  return {
    name: "portfolio-seo",
    transformIndexHtml: {
      order: "pre",
      handler(html, ctx) {
        const withUrl = html.replaceAll("%SITE_URL%", siteUrl);
        if (ctx.server) return withUrl;
        return withUrl.replace(
          "</head>",
          `  <meta http-equiv="Content-Security-Policy" content="${CSP_DIRECTIVES.join("; ")}" />\n    <meta name="referrer" content="strict-origin-when-cross-origin" />\n  </head>`
        );
      },
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}sitemap.xml\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${siteUrl}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n  </url>\n</urlset>\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: "404.html",
        source: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Mayank Narula</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:${THEME_COLOR};color:#f2f7ff;font:16px/1.6 system-ui,sans-serif;text-align:center;padding:1.5rem}a{color:#62e0ff}</style></head><body><main><h1>Page not found</h1><p>The page you’re looking for doesn’t exist.</p><p><a href="${siteUrl}">Go to the portfolio</a></p></main></body></html>\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const base = resolveBase(mode);
  const siteUrl = resolveSiteUrl();

  return {
    base,
    plugins: [
      react(),
      seoPlugin(siteUrl),
      VitePWA({
        registerType: "prompt",
        injectRegister: false,
        manifest: {
          id: base,
          name: "Mayank Narula | Full Stack & ML Engineer",
          short_name: "Mayank N.",
          description: DESCRIPTION,
          lang: "en",
          start_url: base,
          scope: base,
          display: "standalone",
          orientation: "any",
          theme_color: THEME_COLOR,
          background_color: THEME_COLOR,
          categories: ["portfolio", "developer", "education"],
          icons: [
            { src: "icons/pwa-192.png", sizes: "192x192", type: "image/png" },
            { src: "icons/pwa-512.png", sizes: "512x512", type: "image/png" },
            {
              src: "icons/maskable-512.png",
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
          screenshots: [
            {
              src: "screenshots/desktop.webp",
              sizes: "1280x800",
              type: "image/webp",
              form_factor: "wide",
              label: "Portfolio home on desktop",
            },
            {
              src: "screenshots/mobile.webp",
              sizes: "390x844",
              type: "image/webp",
              form_factor: "narrow",
              label: "Portfolio home on mobile",
            },
          ],
        },
        workbox: {
          // App shell, fonts and images are precached for instant repeat
          // visits and offline use. The three.js chunks and 3D models are
          // cached on first use instead, so visitors who never load 3D (data
          // saver, slow networks) never download them.
          globPatterns: ["**/*.{js,css,html,woff2,svg,png,webp}"],
          globIgnores: [
            "**/assets/three-*.js",
            "**/assets/*Scene-*.js",
            "**/*-1280.webp",
            "images/textures/**",
            "screenshots/**",
            "og-image.*",
            "404.html",
          ],
          navigateFallback: `${base}index.html`,
          navigateFallbackDenylist: [/\/[^/?]+\.[^/]+$/],
          cleanupOutdatedCaches: true,
          clientsClaim: false,
          skipWaiting: false,
          runtimeCaching: [
            {
              urlPattern: ({ url }) =>
                url.pathname.includes("/assets/") && url.pathname.endsWith(".js"),
              handler: "CacheFirst",
              options: {
                cacheName: "lazy-chunks",
                expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 60 },
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              urlPattern: ({ request }) => request.destination === "image",
              handler: "CacheFirst",
              options: {
                cacheName: "images",
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [200] },
              },
            },
            {
              urlPattern: ({ url }) => url.pathname.endsWith(".glb"),
              handler: "CacheFirst",
              options: {
                cacheName: "3d-models",
                expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
        },
      }),
    ],
    build: {
      target: "es2022",
      sourcemap: false,
      cssMinify: true,
      assetsInlineLimit: 2048,
      chunkSizeWarningLimit: 1300,
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes("node_modules")) return undefined;
            if (
              /[\\/]node_modules[\\/](three|three-stdlib|@react-three|maath|meshline|troika|@monogrid|camera-controls|stats-gl|suspend-react|zustand|its-fine)/.test(
                id
              )
            ) {
              return "three";
            }
            if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return "react";
            return undefined;
          },
        },
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
      css: false,
      restoreMocks: true,
      coverage: {
        provider: "v8",
        reporter: ["text", "html", "lcov"],
        include: ["src/**/*.{ts,tsx}"],
        exclude: [
          "src/main.tsx",
          "src/test/**",
          "src/**/*.test.{ts,tsx}",
          "src/components/three/**",
          "src/pwa/usePwa.ts",
          "src/content/types.ts",
          "src/vite-env.d.ts",
        ],
        thresholds: {
          lines: 90,
          statements: 90,
          functions: 90,
          branches: 85,
        },
      },
    },
  };
});
