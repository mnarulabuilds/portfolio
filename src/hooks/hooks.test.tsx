import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  changeMedia,
  removeIntersectionObserver,
  setIntersecting,
  setMediaMatches,
} from "../test/browser";
import { useActiveSection } from "./useActiveSection";
import { easeOutCubic, useCountUp } from "./useCountUp";
import { useEngaged } from "./useEngaged";
import { useIdle } from "./useIdle";
import { useInView } from "./useInView";
import { useMediaQuery, usePrefersReducedMotion } from "./useMediaQuery";
import { useOnlineStatus } from "./useOnlineStatus";

afterEach(() => {
  vi.useRealTimers();
});

describe("useMediaQuery", () => {
  it("returns the current match and reacts to changes", () => {
    setMediaMatches({ "(prefers-reduced-motion: reduce)": true });
    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(true);
    changeMedia("(prefers-reduced-motion: reduce)", false);
    expect(result.current).toBe(false);
  });

  it("is false when matchMedia is unavailable", () => {
    // @ts-expect-error -- simulate a browser without matchMedia
    delete window.matchMedia;
    const { result } = renderHook(() => useMediaQuery("(min-width: 1px)"));
    expect(result.current).toBe(false);
  });
});

const Probe = ({ once }: { once?: boolean }) => {
  const [ref, inView] = useInView<HTMLDivElement>({ once });
  return <div ref={ref} data-testid="probe" data-inview={String(inView)} />;
};

describe("useInView", () => {
  it("tracks intersection changes", () => {
    render(<Probe />);
    const probe = screen.getByTestId("probe");
    expect(probe.dataset.inview).toBe("false");
    setIntersecting(probe, true);
    expect(probe.dataset.inview).toBe("true");
    setIntersecting(probe, false);
    expect(probe.dataset.inview).toBe("false");
  });

  it("latches when once is set", () => {
    render(<Probe once />);
    const probe = screen.getByTestId("probe");
    setIntersecting(probe, true);
    setIntersecting(probe, false);
    expect(probe.dataset.inview).toBe("true");
  });

  it("treats content as visible without IntersectionObserver", () => {
    removeIntersectionObserver();
    render(<Probe />);
    expect(screen.getByTestId("probe").dataset.inview).toBe("true");
  });
});

const Spy = ({ ids }: { ids: Array<string> }) => {
  const active = useActiveSection(ids);
  return <output data-testid="active">{active ?? "none"}</output>;
};

describe("useActiveSection", () => {
  it("returns the first visible section", () => {
    render(
      <>
        <section id="one" />
        <section id="two" />
        <Spy ids={["one", "two", "missing"]} />
      </>
    );
    const active = screen.getByTestId("active");
    expect(active).toHaveTextContent("none");
    setIntersecting(document.getElementById("two")!, true);
    expect(active).toHaveTextContent("two");
    setIntersecting(document.getElementById("one")!, true);
    expect(active).toHaveTextContent("one");
    setIntersecting(document.getElementById("one")!, false);
    setIntersecting(document.getElementById("two")!, false);
    expect(active).toHaveTextContent("none");
  });

  it("does nothing without IntersectionObserver", () => {
    removeIntersectionObserver();
    render(<Spy ids={["one"]} />);
    expect(screen.getByTestId("active")).toHaveTextContent("none");
  });
});

describe("useCountUp", () => {
  it("eases between 0 and 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutCubic(2)).toBe(1);
    expect(easeOutCubic(0.5)).toBeGreaterThan(0.5);
  });

  it("returns the target immediately when animation is disabled", () => {
    const { result } = renderHook(() => useCountUp(25, false, false));
    expect(result.current).toBe(25);
  });

  it("counts up once started", () => {
    let now = 0;
    const callbacks: Array<FrameRequestCallback> = [];
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      callbacks.push(cb);
      return callbacks.length;
    });
    const cancel = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);

    const { result, rerender, unmount } = renderHook(
      ({ start }) => useCountUp(10, start, true, 100),
      {
        initialProps: { start: false },
      }
    );
    expect(result.current).toBe(0);
    rerender({ start: true });
    act(() => {
      now = 50;
      callbacks.shift()?.(now);
    });
    expect(result.current).toBeGreaterThan(0);
    expect(result.current).toBeLessThan(10);
    act(() => {
      now = 200;
      callbacks.shift()?.(now);
    });
    expect(result.current).toBe(10);
    unmount();
    expect(cancel).toHaveBeenCalled();
  });
});

describe("useIdle", () => {
  it("uses requestIdleCallback after load", () => {
    const ric = vi.fn((cb: () => void) => {
      cb();
      return 1;
    });
    Object.assign(window, { requestIdleCallback: ric, cancelIdleCallback: vi.fn() });
    const { result } = renderHook(() => useIdle());
    expect(ric).toHaveBeenCalled();
    expect(result.current).toBe(true);
    Reflect.deleteProperty(window, "requestIdleCallback");
    Reflect.deleteProperty(window, "cancelIdleCallback");
  });

  it("falls back to a timer and waits for the load event", () => {
    vi.useFakeTimers();
    const readyState = vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    const { result, unmount } = renderHook(() => useIdle());
    expect(result.current).toBe(false);
    readyState.mockReturnValue("complete");
    act(() => {
      window.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(250);
    });
    expect(result.current).toBe(true);
    unmount();
  });
});

describe("useOnlineStatus", () => {
  it("follows online/offline events", () => {
    const online = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const { result } = renderHook(() => useOnlineStatus());
    expect(result.current).toBe(false);
    online.mockReturnValue(true);
    act(() => {
      window.dispatchEvent(new Event("online"));
    });
    expect(result.current).toBe(true);
  });
});

describe("useEngaged", () => {
  it("becomes true on the first interaction", () => {
    const { result } = renderHook(() => useEngaged());
    expect(result.current).toBe(false);
    act(() => {
      window.dispatchEvent(new Event("keydown"));
    });
    expect(result.current).toBe(true);
  });

  it("falls back to a timeout after the page has loaded", () => {
    vi.useFakeTimers();
    const readyState = vi.spyOn(document, "readyState", "get").mockReturnValue("loading");
    const { result } = renderHook(() => useEngaged(1000));
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current).toBe(false);
    readyState.mockReturnValue("complete");
    act(() => {
      window.dispatchEvent(new Event("load"));
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(true);
  });
});
