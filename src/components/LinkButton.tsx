import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icon";

type LinkButtonProps = Readonly<{
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  icon?: IconName;
  external?: boolean;
  className?: string;
}>;

const LinkButton = ({
  href,
  children,
  variant = "primary",
  icon,
  external = false,
  className = "",
}: LinkButtonProps) => (
  <a
    href={href}
    className={`btn btn-${variant} ${className}`.trim()}
    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
  >
    <span>{children}</span>
    {icon ? <Icon name={icon} size={18} /> : null}
    {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
  </a>
);

export default LinkButton;
