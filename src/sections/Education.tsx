import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { education } from "../content/career";

const Education = () => (
  <section id="education" className="section container" aria-labelledby="education-heading">
    <SectionHeading
      id="education-heading"
      eyebrow="Education"
      title="Computer Science foundation"
      description="Strong fundamentals in algorithms, systems and software engineering underpin everything I build."
    />

    {education.map((entry) => (
      <Reveal key={entry.id} as="article" className="card education-card">
        <div className="education-identity">
          <img
            src={entry.logo}
            alt={entry.logoAlt}
            width={88}
            height={88}
            loading="lazy"
            decoding="async"
            className="education-logo"
          />
          <div>
            <h3>{entry.degree}</h3>
            <p className="timeline-org">{entry.institution}</p>
            <p className="education-meta">
              <span>{entry.period}</span>
              <span className="grade-badge">
                <Icon name="cap" size={16} />
                {entry.grade}
              </span>
            </p>
          </div>
        </div>

        <p className="education-summary">{entry.summary}</p>

        <div className="education-columns">
          <div>
            <h4>Core coursework</h4>
            <ul className="chip-list">
              {entry.coursework.map((course) => (
                <li key={course} className="chip">
                  {course}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Highlights</h4>
            <ul className="bullet-list">
              {entry.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            <ul className="inline-links">
              {entry.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    <Icon name="code" size={16} />
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    ))}
  </section>
);

export default Education;
