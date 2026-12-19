import SocialLinks from "../components/SocialLinks";
import { navLinks, profile } from "../content/profile";

const Footer = ({ year = new Date().getFullYear() }: { year?: number }) => (
  <footer className="footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <p className="footer-name">{profile.name}</p>
        <p>
          {profile.shortRole} · {profile.location}
        </p>
      </div>
      <nav aria-label="Footer">
        <ul className="footer-nav">
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <SocialLinks
        links={[
          ...profile.socials,
          { platform: "email", label: "Email", href: `mailto:${profile.email}` },
        ]}
      />
    </div>
    <p className="container footer-legal">
      © {year} {profile.name}. Built with React, TypeScript and Three.js.
    </p>
  </footer>
);

export default Footer;
