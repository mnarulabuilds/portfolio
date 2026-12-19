import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { capabilities, profile } from "../content/profile";

const About = () => (
  <section id="about" className="section container" aria-labelledby="about-heading">
    <SectionHeading
      id="about-heading"
      eyebrow="What I do"
      title="Full stack products with machine learning inside"
      description={profile.summary}
    />
    <ul className="capability-grid">
      {capabilities.map((capability, index) => (
        <Reveal as="li" key={capability.title} className="card capability" delay={index * 90}>
          <span className="capability-icon" aria-hidden="true">
            <Icon name={capability.icon} size={26} />
          </span>
          <h3>{capability.title}</h3>
          <p>{capability.description}</p>
          <ul className="check-list">
            {capability.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </Reveal>
      ))}
    </ul>
  </section>
);

export default About;
