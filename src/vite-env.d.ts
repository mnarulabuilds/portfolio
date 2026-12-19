/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

// Interfaces (not type aliases) are required here: they merge with Vite's own declarations.
interface ImportMetaEnv {
  readonly VITE_APP_EMAILJS_SERVICE_ID?: string;
  readonly VITE_APP_EMAILJS_TEMPLATE_ID?: string;
  readonly VITE_APP_EMAILJS_PUBLIC_KEY?: string;
  readonly VITE_SITE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
