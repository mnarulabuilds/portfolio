import type { SocialLink } from "../content/types";
import Icon from "./Icon";

type SocialLinksProps = Readonly<{
  links: ReadonlyArray<SocialLink>;
  className?: string;
}>;

const SocialLinks = ({ links, className = "" }: SocialLinksProps) => (
  <ul className={`socials ${className}`.trim()}>
    {links.map((link) => {
      const external = link.platform !== "email";
      return (
        <li key={link.platform}>
          <a
            href={link.href}
            className="social-link"
            aria-label={external ? `${link.label} (opens in a new tab)` : link.label}
            {...(external ? { target: "_blank", rel: "noopener noreferrer me" } : {})}
          >
            <Icon name={link.platform} size={20} />
          </a>
        </li>
      );
    })}
  </ul>
);

export default SocialLinks;
