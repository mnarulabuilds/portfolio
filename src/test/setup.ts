import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { resetWebGLProbe } from "../lib/environment";
import { installIntersectionObserver, setMediaMatches } from "./browser";

beforeEach(() => {
  installIntersectionObserver();
  setMediaMatches({});
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetWebGLProbe();
});

afterEach(() => {
  cleanup();
  document.body.className = "";
});
