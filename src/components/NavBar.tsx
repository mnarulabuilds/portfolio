import { useEffect, useId, useRef, useState } from "react";
import { navLinks, profile } from "../content/profile";
import { useActiveSection } from "../hooks/useActiveSection";
import { asset } from "../lib/asset";
import Icon from "./Icon";
import ThreeDToggle from "./ThreeDToggle";

const SECTION_IDS = navLinks.map((link) => link.id);

const NavBar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const active = useActiveSection(SECTION_IDS);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 12);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    document.body.classList.add("menu-open");
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`navbar ${scrolled || menuOpen ? "is-scrolled" : ""} ${menuOpen ? "menu-is-open" : ""}`}
    >
      <div className="navbar-inner">
        <a href="#top" className="brand" aria-label={`${profile.name}, back to top`}>
          <img
            className="brand-mark"
            src={asset("images/logo-mark.webp")}
            alt=""
            width={40}
            height={40}
            decoding="async"
          />
          <span className="brand-name">{profile.name}</span>
        </a>

        <nav className="nav-desktop" aria-label="Primary">
          <ul>
            {navLinks.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={active === id ? "is-active" : undefined}
                  aria-current={active === id ? "location" : undefined}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          <ThreeDToggle />
          <a href="#contact" className="btn btn-primary btn-sm nav-cta">
            Hire me
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      <nav
        id={menuId}
        className={`nav-mobile ${menuOpen ? "is-open" : ""}`}
        aria-label="Mobile"
        hidden={!menuOpen}
      >
        <ul>
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={closeMenu}
                aria-current={active === id ? "location" : undefined}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default NavBar;
