import { lazy } from "react";
import LazyScene from "../components/LazyScene";
import Reveal from "../components/Reveal";
import SectionHeading from "../components/SectionHeading";
import { skillGroups, skillModels } from "../content/skills";

const SkillScene = lazy(() => import("../components/three/SkillScene"));

const Skills = () => (
  <section id="skills" className="section container" aria-labelledby="skills-heading">
    <SectionHeading
      id="skills-heading"
      eyebrow="Key skills"
      title="How I can contribute"
      description="Depth across the product stack, from interface to inference. Drag a model to spin it."
    />

    <ul className="skill-model-grid">
      {skillModels.map((model, index) => (
        <Reveal as="li" key={model.id} className="card skill-model-card" delay={index * 70}>
          <LazyScene
            label={`${model.title} 3D logo`}
            fallbackImage={model.fallbackImage}
            className="skill-scene"
            render={(props) => <SkillScene {...props} model={model} />}
          />
          <div className="skill-model-text">
            <h3>{model.title}</h3>
            <p>{model.caption}</p>
          </div>
        </Reveal>
      ))}
    </ul>

    <div className="skill-matrix">
      {skillGroups.map((group, index) => (
        <Reveal key={group.id} className="skill-group" delay={index * 50}>
          <h3 id={`skills-${group.id}`}>{group.title}</h3>
          <ul className="chip-list" aria-labelledby={`skills-${group.id}`}>
            {group.skills.map((skill) => (
              <li key={skill} className="chip">
                {skill}
              </li>
            ))}
          </ul>
        </Reveal>
      ))}
    </div>
  </section>
);

export default Skills;
