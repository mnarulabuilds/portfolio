import { projectCategories } from "../content/projects";
import type { Project, ProjectLink } from "../content/types";
import { asset, responsiveSrcSet } from "../lib/asset";
import { isSafeExternalUrl } from "../lib/projects";
import Icon from "./Icon";

const categoryLabel = new Map(projectCategories.map((category) => [category.id, category.label]));

const LINK_LABEL: Record<ProjectLink["kind"], string> = { code: "Source code", demo: "Live demo" };

const ProjectLinks = ({ project }: { project: Project }) => (
  <div className="project-links">
    {project.links
      .filter((link) => isSafeExternalUrl(link.href))
      .map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`project-link ${link.kind === "demo" ? "is-demo" : ""}`}
        >
          <Icon name={link.kind === "demo" ? "external" : "github"} size={16} />
          <span>{LINK_LABEL[link.kind]}</span>
          <span className="sr-only"> for {project.title} (opens in a new tab)</span>
        </a>
      ))}
  </div>
);

const StackList = ({ stack }: { stack: Project["stack"] }) => (
  <ul className="chip-list" aria-label="Tech stack">
    {stack.map((item) => (
      <li key={item} className="chip">
        {item}
      </li>
    ))}
  </ul>
);

export const FeaturedProjectCard = ({
  project,
  priority = false,
}: {
  project: Project;
  priority?: boolean;
}) => (
  <article className="card featured-project" aria-labelledby={`project-${project.id}`}>
    {project.image ? (
      <div className="featured-media">
        <img
          src={asset(`${project.image.base}-640.webp`)}
          srcSet={responsiveSrcSet(project.image.base, [640, 1280])}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          alt={project.image.alt}
          width={project.image.width}
          height={project.image.height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
    ) : null}
    <div className="featured-body">
      <p className="project-meta">
        {project.categories.map((category) => categoryLabel.get(category)).join(" · ")}
      </p>
      <h3 id={`project-${project.id}`}>{project.title}</h3>
      <p className="project-tagline">{project.tagline}</p>
      <p className="project-description">{project.description}</p>
      <StackList stack={project.stack} />
      <ProjectLinks project={project} />
    </div>
  </article>
);

const ProjectCard = ({ project }: { project: Project }) => (
  <article className="card project-card" aria-labelledby={`project-${project.id}`}>
    <div className="project-card-head">
      <p className="project-meta">
        {project.categories.map((category) => categoryLabel.get(category)).join(" · ")}
      </p>
      {project.stars ? (
        <span className="stars" title={`${project.stars} GitHub stars`}>
          <Icon name="star" size={14} />
          {project.stars}
          <span className="sr-only"> GitHub stars</span>
        </span>
      ) : null}
    </div>
    <h3 id={`project-${project.id}`}>{project.title}</h3>
    <p className="project-tagline">{project.tagline}</p>
    <p className="project-description">{project.description}</p>
    {project.highlights.length > 0 ? (
      <ul className="check-list compact">
        {project.highlights.map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
    ) : null}
    <StackList stack={project.stack} />
    <ProjectLinks project={project} />
  </article>
);

export default ProjectCard;
