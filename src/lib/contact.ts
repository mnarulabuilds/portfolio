const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBMIT_COOLDOWN_MS = 30_000;
const STORAGE_KEY = "portfolio:last-contact-submit";

export const CONTACT_LIMITS = {
  name: 80,
  email: 120,
  message: 2000,
} as const;

export type ContactFormValues = {
  name: string;
  email: string;
  message: string;
};

export type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

export type EmailJsConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
};

type EnvLike = {
  VITE_APP_EMAILJS_SERVICE_ID?: string;
  VITE_APP_EMAILJS_TEMPLATE_ID?: string;
  VITE_APP_EMAILJS_PUBLIC_KEY?: string;
};

type StorageLike = Pick<Storage, "getItem" | "setItem"> | undefined;

export function getEmailJsConfig(env: EnvLike = import.meta.env): EmailJsConfig {
  return {
    serviceId: env.VITE_APP_EMAILJS_SERVICE_ID?.trim() ?? "",
    templateId: env.VITE_APP_EMAILJS_TEMPLATE_ID?.trim() ?? "",
    publicKey: env.VITE_APP_EMAILJS_PUBLIC_KEY?.trim() ?? "",
  };
}

export function isEmailJsConfigured(config: EmailJsConfig = getEmailJsConfig()): boolean {
  return Boolean(config.serviceId && config.templateId && config.publicKey);
}

export function sanitizeText(value: unknown): string {
  return Array.from(String(value ?? ""))
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127);
    })
    .join("")
    .trim();
}

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  const name = sanitizeText(values.name);
  const email = sanitizeText(values.email);
  const message = sanitizeText(values.message);

  if (name.length < 2) {
    errors.name = "Please enter your name (at least 2 characters).";
  } else if (name.length > CONTACT_LIMITS.name) {
    errors.name = `Name must be ${CONTACT_LIMITS.name} characters or fewer.`;
  }

  if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Please enter a valid email address.";
  } else if (email.length > CONTACT_LIMITS.email) {
    errors.email = `Email must be ${CONTACT_LIMITS.email} characters or fewer.`;
  }

  if (message.length < 10) {
    errors.message = "Please write a message of at least 10 characters.";
  } else if (message.length > CONTACT_LIMITS.message) {
    errors.message = `Message must be ${CONTACT_LIMITS.message} characters or fewer.`;
  }

  return errors;
}

export function isHoneypotTriggered(value: unknown): boolean {
  return sanitizeText(value).length > 0;
}

export function getSubmitCooldownRemaining(
  now = Date.now(),
  storage: StorageLike = globalThis.sessionStorage
): number {
  try {
    const last = Number(storage?.getItem(STORAGE_KEY) || 0);
    if (!last) return 0;
    return Math.max(0, SUBMIT_COOLDOWN_MS - (now - last));
  } catch {
    return 0;
  }
}

export function markSubmitTimestamp(
  now = Date.now(),
  storage: StorageLike = globalThis.sessionStorage
): void {
  try {
    storage?.setItem(STORAGE_KEY, String(now));
  } catch {
    // Ignore storage failures in private browsing modes.
  }
}

export { SUBMIT_COOLDOWN_MS, STORAGE_KEY };

export type EmailSender = (
  serviceId: string,
  templateId: string,
  params: Record<string, string>,
  options: { publicKey: string }
) => Promise<unknown>;

/** Lazily load the EmailJS SDK so it never weighs on the initial bundle. */
const loadEmailJs = async (): Promise<EmailSender> => {
  const module = await import("@emailjs/browser");
  return (serviceId, templateId, params, options) =>
    module.default.send(serviceId, templateId, params, options);
};

export function toEmailParams(values: ContactFormValues): Record<string, string> {
  return {
    name: sanitizeText(values.name),
    email: sanitizeText(values.email),
    message: sanitizeText(values.message),
  };
}

export async function sendContactMessage(
  values: ContactFormValues,
  config: EmailJsConfig = getEmailJsConfig(),
  loadSender: () => Promise<EmailSender> = loadEmailJs
): Promise<void> {
  if (!isEmailJsConfigured(config)) {
    throw new Error("EmailJS is not configured");
  }
  const send = await loadSender();
  await send(config.serviceId, config.templateId, toEmailParams(values), {
    publicKey: config.publicKey,
  });
}
