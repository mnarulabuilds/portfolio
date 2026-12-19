/**
 * Controllable fakes for browser APIs that jsdom does not implement.
 */
import { act } from "@testing-library/react";

type MediaState = Record<string, boolean>;
const mediaListeners = new Map<string, Set<() => void>>();
let mediaState: MediaState = {};

export function setMediaMatches(state: MediaState): void {
  mediaState = state;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => ({
      get matches() {
        return Boolean(mediaState[query]);
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, listener: () => void) => {
        const set = mediaListeners.get(query) ?? new Set();
        set.add(listener);
        mediaListeners.set(query, set);
      },
      removeEventListener: (_: string, listener: () => void) => {
        mediaListeners.get(query)?.delete(listener);
      },
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

/** Change a media query result and notify subscribers. */
export function changeMedia(query: string, matches: boolean): void {
  mediaState = { ...mediaState, [query]: matches };
  act(() => mediaListeners.get(query)?.forEach((listener) => listener()));
}

type ObserverRecord = {
  callback: IntersectionObserverCallback;
  elements: Set<Element>;
  options?: IntersectionObserverInit;
  observer: IntersectionObserver;
};

const observers: Array<ObserverRecord> = [];

export function installIntersectionObserver(): void {
  observers.length = 0;
  class FakeIntersectionObserver {
    readonly root = null;
    readonly rootMargin: string;
    readonly thresholds: ReadonlyArray<number> = [0];
    private readonly record: ObserverRecord;

    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.rootMargin = options?.rootMargin ?? "0px";
      this.record = {
        callback,
        elements: new Set(),
        options,
        observer: this as unknown as IntersectionObserver,
      };
      observers.push(this.record);
    }
    observe(element: Element) {
      this.record.elements.add(element);
    }
    unobserve(element: Element) {
      this.record.elements.delete(element);
    }
    disconnect() {
      this.record.elements.clear();
    }
    takeRecords() {
      return [];
    }
  }
  Object.defineProperty(window, "IntersectionObserver", {
    configurable: true,
    writable: true,
    value: FakeIntersectionObserver,
  });
}

/** Report an intersection change for every observer watching `element`. */
export function setIntersecting(element: Element, isIntersecting: boolean): void {
  act(() => {
    for (const record of observers) {
      if (!record.elements.has(element)) continue;
      record.callback(
        [{ target: element, isIntersecting } as unknown as IntersectionObserverEntry],
        record.observer
      );
    }
  });
}

/** Mark every observed element as intersecting. */
export function intersectAll(isIntersecting = true): void {
  const elements = new Set(observers.flatMap((record) => [...record.elements]));
  elements.forEach((element) => setIntersecting(element, isIntersecting));
}

export function removeIntersectionObserver(): void {
  // @ts-expect-error -- simulate an environment without IntersectionObserver
  delete window.IntersectionObserver;
}
