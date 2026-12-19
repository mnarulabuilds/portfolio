import { describe, expect, it, vi } from "vitest";
import {
  getEmailJsConfig,
  getSubmitCooldownRemaining,
  isEmailJsConfigured,
  isHoneypotTriggered,
  markSubmitTimestamp,
  sanitizeText,
  sendContactMessage,
  toEmailParams,
  validateContactForm,
} from "./contact";

const emailJsSend = vi.hoisted(() => vi.fn().mockResolvedValue({ status: 200 }));
vi.mock("@emailjs/browser", () => ({ default: { send: emailJsSend } }));

describe("contact helpers", () => {
  it("reads trimmed EmailJS config", () => {
    const config = getEmailJsConfig({
      VITE_APP_EMAILJS_SERVICE_ID: " service ",
      VITE_APP_EMAILJS_TEMPLATE_ID: "template",
      VITE_APP_EMAILJS_PUBLIC_KEY: "key",
    });
    expect(config).toEqual({
      serviceId: "service",
      templateId: "template",
      publicKey: "key",
    });
    expect(isEmailJsConfigured(config)).toBe(true);
    expect(isEmailJsConfigured({ serviceId: "", templateId: "", publicKey: "" })).toBe(false);
  });

  it("sanitizes control characters", () => {
    expect(sanitizeText("  hello\u0007 ")).toBe("hello");
  });

  it("validates contact fields", () => {
    expect(validateContactForm({ name: "", email: "bad", message: "short" })).toEqual({
      name: "Please enter your name (at least 2 characters).",
      email: "Please enter a valid email address.",
      message: "Please write a message of at least 10 characters.",
    });

    expect(
      validateContactForm({
        name: "A".repeat(81),
        email: `${"a".repeat(120)}@mail.com`,
        message: "B".repeat(2001),
      })
    ).toMatchObject({
      name: expect.stringContaining("80"),
      email: expect.stringContaining("120"),
      message: expect.stringContaining("2000"),
    });

    expect(
      validateContactForm({
        name: "Mayank",
        email: "hello@example.com",
        message: "Hello, I would like to collaborate.",
      })
    ).toEqual({});
  });

  it("detects honeypot submissions", () => {
    expect(isHoneypotTriggered("bot")).toBe(true);
    expect(isHoneypotTriggered("")).toBe(false);
  });

  it("tracks submit cooldown in session storage", () => {
    const storage = {
      store: {} as Record<string, string>,
      getItem(key: string) {
        return this.store[key] ?? null;
      },
      setItem(key: string, value: string) {
        this.store[key] = value;
      },
    };

    expect(getSubmitCooldownRemaining(1_000, storage)).toBe(0);
    markSubmitTimestamp(1_000, storage);
    expect(getSubmitCooldownRemaining(2_000, storage)).toBeGreaterThan(0);
    expect(getSubmitCooldownRemaining(40_000, storage)).toBe(0);
  });
});

describe("sending", () => {
  const config = { serviceId: "s", templateId: "t", publicKey: "k" };
  const values = {
    name: " Ada\u0007 ",
    email: "ada@example.com",
    message: "Hello there, let us talk.",
  };

  it("sends sanitised params through the injected sender", async () => {
    const send = vi.fn().mockResolvedValue({ status: 200 });
    await sendContactMessage(values, config, async () => send);
    expect(send).toHaveBeenCalledWith("s", "t", toEmailParams(values), { publicKey: "k" });
    expect(toEmailParams(values).name).toBe("Ada");
  });

  it("refuses to send without configuration", async () => {
    const loader = vi.fn();
    await expect(
      sendContactMessage(values, { serviceId: "", templateId: "", publicKey: "" }, loader)
    ).rejects.toThrow(/not configured/);
    expect(loader).not.toHaveBeenCalled();
  });

  it("propagates sender failures", async () => {
    const send = vi.fn().mockRejectedValue(new Error("network"));
    await expect(sendContactMessage(values, config, async () => send)).rejects.toThrow("network");
  });

  it("lazily loads the EmailJS SDK by default", async () => {
    await expect(sendContactMessage(values, config)).resolves.toBeUndefined();
    expect(emailJsSend).toHaveBeenCalledWith("s", "t", toEmailParams(values), { publicKey: "k" });
  });
});

describe("storage failures", () => {
  it("treats unreadable storage as no cooldown and ignores write errors", () => {
    const broken = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
    };
    expect(getSubmitCooldownRemaining(1, broken)).toBe(0);
    expect(() => markSubmitTimestamp(1, broken)).not.toThrow();
  });

  it("reads config from import.meta.env by default", () => {
    expect(getEmailJsConfig()).toEqual(expect.objectContaining({ serviceId: expect.any(String) }));
  });
});
