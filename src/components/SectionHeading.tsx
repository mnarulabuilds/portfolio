type SectionHeadingProps = Readonly<{
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
}>;

const SectionHeading = ({ id, eyebrow, title, description }: SectionHeadingProps) => (
  <div className="section-heading">
    <p className="eyebrow">{eyebrow}</p>
    <h2 id={id}>{title}</h2>
    {description ? <p className="section-description">{description}</p> : null}
  </div>
);

export default SectionHeading;
