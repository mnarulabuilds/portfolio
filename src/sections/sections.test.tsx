import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "../App";
import { education, experience } from "../content/career";
import { capabilities, profile, stats } from "../content/profile";
import { projectCategories, projects } from "../content/projects";
import { skillGroups, skillModels } from "../content/skills";
import * as contact from "../lib/contact";
import { filterProjects } from "../lib/projects";
import { intersectAll, setMediaMatches } from "../test/browser";
import { renderWithExperience } from "../test/render";
import About from "./About";
import Contact from "./Contact";
import Education from "./Education";
import Experience from "./Experience";
import Footer from "./Footer";
import Hero from "./Hero";
import Projects from "./Projects";
import Skills from "./Skills";

describe("Hero", () => {
  it("introduces the role with an accessible rotating headline and CTAs", () => {
    renderWithExperience(<Hero />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent(/ideas, models, apis, interfaces/i);
    expect(screen.getByText(profile.heroIntro)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /see my work/i })).toHaveAttribute("href", "#projects");
    expect(screen.getByRole("link", { name: /get in touch/i })).toHaveAttribute("href", "#contact");
    for (const stat of stats) expect(screen.getByText(stat.label)).toBeInTheDocument();
  });

  it("shows final stat values to reduced-motion users", () => {
    setMediaMatches({ "(prefers-reduced-motion: reduce)": true });
    renderWithExperience(<Hero />);
    const list = screen.getByRole("list", { name: "At a glance" });
    expect(within(list).getAllByText(`${stats[1]!.value}${stats[1]!.suffix}`)).toHaveLength(2);
  });
});

describe("About", () => {
  it("lists every capability", () => {
    render(<About />);
    for (const capability of capabilities) {
      expect(screen.getByRole("heading", { name: capability.title })).toBeInTheDocument();
    }
  });
});

describe("Projects", () => {
  const catalogue = projects.filter((project) => !project.featured);

  it("shows featured projects and the first page of the catalogue", () => {
    render(<Projects />);
    const featured = screen.getByRole("list", { name: "Featured projects" });
    expect(within(featured).getAllByRole("article")).toHaveLength(
      projects.filter((p) => p.featured).length
    );
    expect(screen.getByRole("status")).toHaveTextContent(`Showing ${catalogue.length} projects`);
    expect(screen.getByRole("button", { name: /show \d+ more projects/i })).toBeInTheDocument();
  });

  it("filters by category and expands / collapses the list", async () => {
    render(<Projects />);
    const ml = projectCategories.find((c) => c.id === "ml")!;
    const expected = filterProjects(catalogue, "ml");
    await userEvent.click(screen.getByRole("button", { name: new RegExp(`^${ml.label}`) }));
    expect(screen.getByRole("button", { name: new RegExp(`^${ml.label}`) })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      `Showing ${expected.length} AI / ML projects`
    );
    for (const project of expected.slice(0, 6)) {
      expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    }

    await userEvent.click(screen.getByRole("button", { name: /^all/i }));
    const more = screen.getByRole("button", { name: /show \d+ more projects/i });
    await userEvent.click(more);
    for (const project of catalogue) {
      expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    }
    await userEvent.click(screen.getByRole("button", { name: /show fewer projects/i }));
    expect(screen.getByRole("button", { name: /show \d+ more projects/i })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
  });

  it("hides categories without projects", () => {
    render(<Projects />);
    for (const category of projectCategories) {
      const count = filterProjects(catalogue, category.id).length;
      const button = screen.queryByRole("button", { name: new RegExp(`^${category.label}`) });
      if (count === 0) expect(button).not.toBeInTheDocument();
      else expect(button).toBeInTheDocument();
    }
  });
});

describe("Skills", () => {
  it("renders a card for each 3D skill and every skill group", () => {
    renderWithExperience(<Skills />);
    for (const model of skillModels) {
      expect(screen.getByRole("heading", { name: model.title })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: `${model.title} 3D logo` })).toBeInTheDocument();
    }
    for (const group of skillGroups) {
      expect(screen.getByRole("list", { name: group.title })).toBeInTheDocument();
    }
  });
});

describe("Experience & Education", () => {
  it("renders the career timeline in order", () => {
    render(<Experience />);
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(experience.map((entry) => entry.title));
  });

  it("highlights the computer science degree", () => {
    render(<Education />);
    const degree = education[0]!;
    expect(screen.getByRole("heading", { name: degree.degree })).toBeInTheDocument();
    expect(screen.getByText(degree.grade)).toBeInTheDocument();
    for (const course of degree.coursework) expect(screen.getByText(course)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /leetcode/i })).toHaveAttribute("target", "_blank");
  });
});

describe("Footer", () => {
  it("shows navigation, socials and the given year", () => {
    render(<Footer year={2030} />);
    expect(screen.getByText(/© 2030 Mayank Narula/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      `mailto:${profile.email}`
    );
  });
});

describe("Contact", () => {
  const fill = async (
    name = "Ada Lovelace",
    email = "ada@example.com",
    message = "Let us build an analytical engine."
  ) => {
    if (name) await userEvent.type(screen.getByLabelText("Name"), name);
    if (email) await userEvent.type(screen.getByLabelText("Email"), email);
    if (message) await userEvent.type(screen.getByLabelText("Message"), message);
  };
  const submit = () => userEvent.click(screen.getByRole("button", { name: /send message/i }));

  beforeEach(() => {
    vi.spyOn(contact, "isEmailJsConfigured").mockReturnValue(true);
  });

  it("validates fields, focuses the first invalid one and clears errors as you type", async () => {
    renderWithExperience(<Contact />);
    await submit();
    expect(screen.getByLabelText("Name")).toHaveFocus();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText(/please fix the highlighted fields/i)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Name"), "Ada");
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "false");
  });

  it("validates a field when the visitor leaves it", async () => {
    renderWithExperience(<Contact />);
    await userEvent.type(screen.getByLabelText("Email"), "nope");
    await userEvent.tab();
    expect(screen.getByText(/valid email/i)).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Message"), "Hi!");
    expect(screen.getByText("3/2000")).toBeInTheDocument();
  });

  it("sends the message and resets the form", async () => {
    const send = vi.spyOn(contact, "sendContactMessage").mockResolvedValue();
    renderWithExperience(<Contact />);
    await fill();
    await submit();
    expect(send).toHaveBeenCalledWith({
      name: "Ada Lovelace",
      email: "ada@example.com",
      message: "Let us build an analytical engine.",
    });
    expect(await screen.findByText(/your message has been sent/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("");
  });

  it("reports delivery failures with an email fallback", async () => {
    vi.spyOn(contact, "sendContactMessage").mockRejectedValue(new Error("down"));
    renderWithExperience(<Contact />);
    await fill();
    await submit();
    expect(
      await screen.findByText(new RegExp(`could not be sent.*${profile.email}`))
    ).toBeInTheDocument();
  });

  it("enforces a cooldown between submissions", async () => {
    vi.spyOn(contact, "getSubmitCooldownRemaining").mockReturnValue(12_000);
    const send = vi.spyOn(contact, "sendContactMessage");
    renderWithExperience(<Contact />);
    await fill();
    await submit();
    expect(screen.getByText(/wait 12 seconds/i)).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
  });

  it("explains when the form is not configured", async () => {
    vi.spyOn(contact, "isEmailJsConfigured").mockReturnValue(false);
    renderWithExperience(<Contact />);
    await fill();
    await submit();
    expect(screen.getByText(/not configured yet/i)).toBeInTheDocument();
  });

  it("silently accepts bot submissions caught by the honeypot", async () => {
    const send = vi.spyOn(contact, "sendContactMessage");
    const { container } = renderWithExperience(<Contact />);
    await userEvent.type(container.querySelector<HTMLInputElement>("#contact-company")!, "spam");
    await submit();
    expect(screen.getByText(/your message has been sent/i)).toBeInTheDocument();
    expect(send).not.toHaveBeenCalled();
  });

  it("ignores double submits while sending", async () => {
    let resolve: () => void = () => undefined;
    const send = vi
      .spyOn(contact, "sendContactMessage")
      .mockImplementation(() => new Promise<void>((r) => (resolve = r)));
    renderWithExperience(<Contact />);
    await fill();
    await submit();
    expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
    await act(async () => resolve());
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("App", () => {
  it("renders every section with landmarks and no duplicate ids", () => {
    render(<App />);
    intersectAll(true);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    for (const id of ["top", "about", "projects", "skills", "experience", "education", "contact"]) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });

  it("scrolls to a deep-linked section once it has rendered", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    window.history.replaceState(null, "", "#contact");
    render(<App />);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(document.getElementById("contact"));
    window.history.replaceState(null, "", "#");
  });

  it("shows PWA notices when given registration state", () => {
    render(
      <App pwa={{ needRefresh: true, offlineReady: false, update: vi.fn(), dismiss: vi.fn() }} />
    );
    expect(screen.getByRole("button", { name: "Reload" })).toBeInTheDocument();
  });
});

describe("Stats", () => {
  it("animates to the final values once visible", async () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      setTimeout(() => cb(performance.now() + 5000), 0);
      return 1;
    });
    renderWithExperience(<Hero />);
    intersectAll(true);
    const list = screen.getByRole("list", { name: "At a glance" });
    await waitFor(() => {
      for (const stat of stats) {
        expect(within(list).getAllByText(`${stat.value}${stat.suffix}`)).toHaveLength(2);
      }
    });
  });
});
