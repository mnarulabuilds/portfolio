import { useMemo, useState } from "react";
import ProjectCard, { FeaturedProjectCard } from "../components/ProjectCard";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { projectCategories, projects } from "../content/projects";
import { countByCategory, filterProjects, type CategoryFilter } from "../lib/projects";

const INITIAL_VISIBLE = 6;
const featured = projects.filter((project) => project.featured);
const catalogue = projects.filter((project) => !project.featured);
const categoryIds = projectCategories.map((category) => category.id);

const Projects = () => {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [expanded, setExpanded] = useState(false);

  const counts = useMemo(() => countByCategory(catalogue, categoryIds), []);
  const filtered = useMemo(() => filterProjects(catalogue, category), [category]);
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_VISIBLE);
  const hiddenCount = filtered.length - visible.length;
  const activeLabel = projectCategories.find((item) => item.id === category)?.label ?? "All";

  const selectCategory = (next: CategoryFilter) => {
    setCategory(next);
    setExpanded(false);
  };

  return (
    <section id="projects" className="section container" aria-labelledby="projects-heading">
      <SectionHeading
        id="projects-heading"
        eyebrow="Selected work"
        title="Projects across the stack"
        description="Production-minded builds spanning full stack platforms, applied machine learning, infrastructure and interactive web."
      />

      <ul className="featured-grid" aria-label="Featured projects">
        {featured.map((project, index) => (
          <Reveal as="li" key={project.id} delay={index * 90}>
            <FeaturedProjectCard project={project} />
          </Reveal>
        ))}
      </ul>

      <div className="catalogue">
        <div className="catalogue-header">
          <h3 className="catalogue-title">More projects</h3>
          <div className="filter-bar" role="group" aria-label="Filter projects by category">
            {projectCategories.map(({ id, label }) =>
              counts[id] ? (
                <button
                  key={id}
                  type="button"
                  className="filter-chip"
                  aria-pressed={category === id}
                  onClick={() => selectCategory(id)}
                >
                  {label}
                  <span className="filter-count" aria-hidden="true">
                    {counts[id]}
                  </span>
                </button>
              ) : null
            )}
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          Showing {filtered.length} {activeLabel === "All" ? "" : `${activeLabel} `}projects
        </p>

        <ul className="project-grid">
          {visible.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>

        {filtered.length > INITIAL_VISIBLE ? (
          <div className="catalogue-more">
            <button
              type="button"
              className="btn btn-ghost"
              aria-expanded={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? "Show fewer projects" : `Show ${hiddenCount} more projects`}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default Projects;
