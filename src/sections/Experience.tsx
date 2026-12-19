import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { experience } from "../content/career";

const Experience = () => (
  <section id="experience" className="section container" aria-labelledby="experience-heading">
    <SectionHeading
      id="experience-heading"
      eyebrow="Career"
      title="Professional experience"
      description="Building consumer web products in healthcare, talent assessment and recruitment since 2018."
    />

    <ol className="timeline">
      {experience.map((entry) => (
        <li key={entry.id} className="timeline-item">
          <span className="timeline-marker" aria-hidden="true">
            <img src={entry.logo} alt="" width={56} height={56} loading="lazy" decoding="async" />
          </span>
          <Reveal className="card timeline-card">
            <div className="timeline-header">
              <div>
                <h3>{entry.title}</h3>
                <p className="timeline-org">{entry.organization}</p>
              </div>
              <p className="timeline-period">
                <span className="sr-only">Dates: </span>
                {entry.period}
              </p>
            </div>
            <p className="timeline-summary">{entry.summary}</p>
            <ul className="bullet-list">
              {entry.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            {entry.tags ? (
              <ul className="chip-list" aria-label="Focus areas">
                {entry.tags.map((tag) => (
                  <li key={tag} className="chip">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
          </Reveal>
        </li>
      ))}
    </ol>
  </section>
);

export default Experience;
