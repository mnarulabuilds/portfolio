import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExperienceProvider } from "../context/ExperienceProvider";
import { PREFERENCE_STORAGE_KEY, useExperience } from "../context/experience";
import { projects } from "../content/projects";
import { intersectAll, setIntersecting, setMediaMatches } from "../test/browser";
import { renderWithExperience } from "../test/render";
import BackToTop from "./BackToTop";
import CustomCursor from "./CustomCursor";
import ErrorBoundary from "./ErrorBoundary";
import Icon from "./Icon";
import LazyScene from "./LazyScene";
import LinkButton from "./LinkButton";
import NavBar from "./NavBar";
import ProjectCard, { FeaturedProjectCard } from "./ProjectCard";
import PwaStatus from "./PwaStatus";
import Reveal from "./Reveal";
import ScrollProgress from "./ScrollProgress";
import SocialLinks from "./SocialLinks";
import ThreeDToggle from "./ThreeDToggle";

const enableWebGL = () => {
  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({ getExtension: () => null })) as never;
};

/** Simulate an idle main thread and a visitor who has started interacting. */
const forceIdle = () => {
  Object.assign(window, {
    requestIdleCallback: (cb: () => void) => {
      cb();
      return 1;
    },
    cancelIdleCallback: () => undefined,
  });
};
const engage = () =>
  act(() => {
    window.dispatchEvent(new Event("pointermove"));
  });

describe("Icon", () => {
  it("is decorative by default and labelled when titled", () => {
    const { container, rerender } = render(<Icon name="github" />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<Icon name="github" title="GitHub" />);
    expect(screen.getByRole("img", { name: "GitHub" })).toBeInTheDocument();
  });
});

describe("LinkButton & SocialLinks", () => {
  it("adds safe attributes to external links", () => {
    render(
      <LinkButton href="https://example.com" external icon="external">
        Visit
      </LinkButton>
    );
    const link = screen.getByRole("link", { name: /visit/i });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("renders social links with accessible names", () => {
    render(
      <SocialLinks
        links={[
          { platform: "github", label: "GitHub", href: "https://github.com/x" },
          { platform: "email", label: "Email", href: "mailto:a@b.co" },
        ]}
      />
    );
    expect(screen.getByRole("link", { name: "GitHub (opens in a new tab)" })).toHaveAttribute(
      "rel",
      "noopener noreferrer me"
    );
    expect(screen.getByRole("link", { name: "Email" })).not.toHaveAttribute("target");
  });
});

describe("ErrorBoundary", () => {
  const Boom = () => {
    throw new Error("boom");
  };

  it("renders a fallback and reports the error", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const onError = vi.fn();
    render(
      <ErrorBoundary onError={onError}>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toHaveTextContent(/something went wrong/i);
    expect(onError).toHaveBeenCalled();
  });

  it("supports a custom fallback", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    render(
      <ErrorBoundary fallback={<p>custom</p>}>
        <Boom />
      </ErrorBoundary>
    );
    expect(screen.getByText("custom")).toBeInTheDocument();
  });
});

describe("Reveal", () => {
  it("becomes visible once it scrolls into view", () => {
    render(
      <Reveal delay={100} as="section">
        hello
      </Reveal>
    );
    const element = screen.getByText("hello");
    expect(element).not.toHaveClass("is-visible");
    expect(element.style.getPropertyValue("--reveal-delay")).toBe("100ms");
    setIntersecting(element, true);
    expect(element).toHaveClass("is-visible");
  });
});

describe("ThreeDToggle / ExperienceProvider", () => {
  const Status = () => {
    const { threeDEnabled, preference } = useExperience();
    return <output data-testid="status">{`${threeDEnabled}-${preference}`}</output>;
  };

  it("lets the visitor override the automatic decision and persists it", async () => {
    enableWebGL();
    render(
      <ExperienceProvider>
        <ThreeDToggle />
        <Status />
      </ExperienceProvider>
    );
    const toggle = screen.getByRole("button", { name: /3d/i });
    expect(screen.getByTestId("status")).toHaveTextContent("true-auto");
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(toggle);
    expect(screen.getByTestId("status")).toHaveTextContent("false-off");
    expect(localStorage.getItem(PREFERENCE_STORAGE_KEY)).toBe("off");

    await userEvent.click(toggle);
    expect(screen.getByTestId("status")).toHaveTextContent("true-on");
  });

  it("restores a stored preference", () => {
    enableWebGL();
    localStorage.setItem(PREFERENCE_STORAGE_KEY, "off");
    render(
      <ExperienceProvider>
        <Status />
      </ExperienceProvider>
    );
    expect(screen.getByTestId("status")).toHaveTextContent("false-off");
  });

  it("is disabled without WebGL", () => {
    render(
      <ExperienceProvider>
        <ThreeDToggle />
      </ExperienceProvider>
    );
    expect(screen.getByRole("button", { name: /3d/i })).toBeDisabled();
  });

  it("explains why 3D is paused on constrained connections", () => {
    renderWithExperience(<ThreeDToggle />, {
      threeDEnabled: false,
      decision: { enabled: false, reason: "save-data" },
    });
    expect(screen.getByRole("button")).toHaveAccessibleName(/data saver is on/i);
  });

  it("throws a helpful error outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => render(<Status />)).toThrow(/ExperienceProvider/);
  });
});

describe("LazyScene", () => {
  const renderScene = vi.fn(({ onReady }: { onReady: () => void }) => (
    <button type="button" onClick={onReady}>
      canvas
    </button>
  ));

  it("shows the static fallback and an opt-in when 3D is off", async () => {
    const setPreference = vi.fn();
    renderWithExperience(
      <LazyScene label="Room" fallbackImage="/room.webp" render={renderScene} />,
      { threeDEnabled: false, setPreference }
    );
    expect(screen.getByRole("img", { name: "Room" })).toHaveAttribute("src", "/room.webp");
    // The opt-in must be reachable by assistive tech (not inside role="img").
    await userEvent.click(screen.getByRole("button", { name: /view in 3d/i }));
    expect(setPreference).toHaveBeenCalledWith("on");
    expect(renderScene).not.toHaveBeenCalled();
  });

  it("hides the opt-in when WebGL is unsupported", () => {
    renderWithExperience(<LazyScene label="Room" render={renderScene} />, {
      threeDEnabled: false,
      decision: { enabled: false, reason: "no-webgl" },
    });
    expect(screen.queryByRole("button", { name: /view in 3d/i })).not.toBeInTheDocument();
  });

  it("mounts once idle and near the viewport, then reveals when ready", async () => {
    forceIdle();
    const { container } = renderWithExperience(<LazyScene label="Room" render={renderScene} />, {
      threeDEnabled: true,
      decision: { enabled: true, reason: "ok" },
    });
    expect(screen.queryByText("canvas")).not.toBeInTheDocument();
    intersectAll(true);
    // Near the viewport but the visitor has not interacted yet: still the facade.
    expect(screen.queryByText("canvas")).not.toBeInTheDocument();
    engage();
    expect(screen.getByText("canvas")).toBeInTheDocument();
    expect(renderScene).toHaveBeenLastCalledWith(expect.objectContaining({ active: true }));
    expect(screen.getByRole("img", { name: "Room" }).parentElement).toHaveAttribute(
      "aria-busy",
      "true"
    );

    await userEvent.click(screen.getByText("canvas"));
    expect(container.querySelector(".scene")).toHaveClass("is-ready");
    expect(screen.queryByRole("img", { name: "Room" })).not.toBeInTheDocument();

    // Scrolling away pauses rendering but keeps the canvas mounted.
    intersectAll(false);
    expect(screen.getByText("canvas")).toBeInTheDocument();
    expect(renderScene).toHaveBeenLastCalledWith(expect.objectContaining({ active: false }));
  });

  it("falls back to the static image if the scene throws", () => {
    forceIdle();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const Broken = () => {
      throw new Error("WebGL context lost");
    };
    renderWithExperience(<LazyScene label="Room" render={() => <Broken />} />, {
      threeDEnabled: true,
    });
    intersectAll(true);
    engage();
    expect(screen.getAllByRole("img", { name: "Room" }).length).toBeGreaterThan(0);
  });
});

describe("NavBar", () => {
  const renderNav = () =>
    render(
      <ExperienceProvider>
        <section id="projects" />
        <NavBar />
      </ExperienceProvider>
    );

  it("opens and closes the mobile menu with the button, links and Escape", async () => {
    renderNav();
    const toggle = screen.getByRole("button", { name: "Open menu" });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(document.body).toHaveClass("menu-open");

    const mobile = screen.getByRole("navigation", { name: "Mobile" });
    await userEvent.click(within(mobile).getByRole("link", { name: "Projects" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(toggle);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveFocus();
    expect(document.body).not.toHaveClass("menu-open");
  });

  it("closes the menu when resized to desktop", async () => {
    renderNav();
    const toggle = screen.getByRole("button", { name: "Open menu" });
    await userEvent.click(toggle);
    act(() => {
      window.innerWidth = 1280;
      window.dispatchEvent(new Event("resize"));
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    window.innerWidth = 1024;
  });

  it("highlights the section in view and reacts to scrolling", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    const { container } = renderNav();
    setIntersecting(document.getElementById("projects")!, true);
    const primary = screen.getByRole("navigation", { name: "Primary" });
    expect(within(primary).getByRole("link", { name: "Projects" })).toHaveAttribute(
      "aria-current",
      "location"
    );

    act(() => {
      window.scrollY = 200;
      window.dispatchEvent(new Event("scroll"));
    });
    expect(container.querySelector(".navbar")).toHaveClass("is-scrolled");
    window.scrollY = 0;
  });
});

describe("ScrollProgress & BackToTop", () => {
  it("track the scroll position", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 3000,
    });
    const { container } = render(
      <>
        <ScrollProgress />
        <BackToTop />
      </>
    );
    const backToTop = screen.getByLabelText("Back to top");
    expect(backToTop).not.toHaveClass("is-visible");

    act(() => {
      window.scrollY = 1500;
      window.dispatchEvent(new Event("scroll"));
    });
    const bar = container.querySelector<HTMLElement>(".scroll-progress-bar")!;
    expect(bar.style.transform).toMatch(/scaleX\(0\.6/);
    expect(backToTop).toHaveClass("is-visible");
    expect(backToTop).toHaveAttribute("tabindex", "0");
    window.scrollY = 0;
  });
});

describe("CustomCursor", () => {
  it("is disabled for touch devices and reduced motion", () => {
    const { container } = render(<CustomCursor />);
    expect(container).toBeEmptyDOMElement();
    expect(document.body).not.toHaveClass("has-custom-cursor");
  });

  it("follows the pointer and grows over interactive elements", () => {
    setMediaMatches({ "(hover: hover) and (pointer: fine)": true });
    const frames: Array<FrameRequestCallback> = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      frames.push(cb);
      return frames.length;
    });
    const { container, unmount } = render(
      <>
        <CustomCursor />
        <button type="button">target</button>
      </>
    );
    expect(document.body).toHaveClass("has-custom-cursor");
    const ring = container.querySelector<HTMLElement>(".cursor-ring")!;
    const dot = container.querySelector<HTMLElement>(".cursor-dot")!;

    act(() => {
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: 40, clientY: 60 }));
    });
    expect(dot.style.transform).toContain("40px, 60px");
    expect(ring).toHaveClass("is-visible");
    act(() => {
      for (let i = 0; i < 80 && frames.length; i += 1) frames.shift()?.(i);
    });
    expect(ring.style.transform).toContain("translate3d");

    act(() => {
      screen.getByText("target").dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
    });
    expect(ring).toHaveClass("is-hovering");

    act(() => {
      document.documentElement.dispatchEvent(new PointerEvent("pointerleave"));
    });
    expect(ring).not.toHaveClass("is-visible");
    unmount();
    expect(document.body).not.toHaveClass("has-custom-cursor");
  });
});

describe("PwaStatus", () => {
  const pwa = (overrides = {}) => ({
    needRefresh: false,
    offlineReady: false,
    update: vi.fn(),
    dismiss: vi.fn(),
    ...overrides,
  });

  it("offers a reload when an update is waiting", async () => {
    const state = pwa({ needRefresh: true });
    render(<PwaStatus pwa={state} />);
    await userEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(state.update).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(state.dismiss).toHaveBeenCalled();
  });

  it("announces offline readiness and auto-dismisses", () => {
    vi.useFakeTimers();
    const state = pwa({ offlineReady: true });
    render(<PwaStatus pwa={state} />);
    expect(screen.getByText(/ready to work offline/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(state.dismiss).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("shows an offline banner", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    render(<PwaStatus pwa={pwa()} />);
    expect(screen.getByText(/you’re offline/i)).toBeInTheDocument();
  });
});

describe("ProjectCard", () => {
  it("renders links, stack and stars, skipping unsafe URLs", () => {
    const project = {
      ...projects.find((item) => item.stars)!,
      links: [
        { kind: "code", href: "https://github.com/x/y" },
        { kind: "demo", href: "javascript:alert(1)" },
      ],
    } as const;
    render(<ProjectCard project={project} />);
    expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    expect(screen.getByTitle(`${project.stars} GitHub stars`)).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("list", { name: "Tech stack" })).toBeInTheDocument();
  });

  it("renders featured projects with responsive images", () => {
    const featured = projects.find((item) => item.featured && item.image)!;
    render(<FeaturedProjectCard project={featured} />);
    const image = screen.getByRole("img", { name: featured.image!.alt });
    expect(image).toHaveAttribute("srcset", expect.stringContaining("1280w"));
    expect(image).toHaveAttribute("loading", "lazy");
  });
});
