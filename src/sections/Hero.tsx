import { lazy } from "react";
import LazyScene from "../components/LazyScene";
import LinkButton from "../components/LinkButton";
import Stats from "../components/Stats";
import { profile } from "../content/profile";
import { asset, responsiveSrcSet } from "../lib/asset";

// three.js (~400 KB gzipped) lives in this lazily imported chunk and is never
// on the critical rendering path.
const HeroScene = lazy(() => import("../components/three/HeroScene"));

const Hero = () => {
  // Repeat the first word at the end so the CSS ticker loops seamlessly.
  const tickerWords = [...profile.heroWords, ...profile.heroWords.slice(0, 1)];
  const spokenWords = profile.heroWords.map((word) => word.text.toLowerCase()).join(", ");

  return (
    <section id="top" className="hero" aria-labelledby="hero-heading">
      <div className="hero-grid container">
        <div className="hero-copy">
          <p className="hero-kicker">
            <span className="status-dot" aria-hidden="true" />
            {profile.role} · {profile.location}
          </p>

          <h1 id="hero-heading" className="hero-title">
            <span className="hero-line">
              Shaping{" "}
              <span className="ticker" aria-hidden="true">
                <span className="ticker-track">
                  {tickerWords.map((word, index) => (
                    <span key={`${word.text}-${index}`} className="ticker-word">
                      <img src={word.icon} alt="" width={40} height={40} decoding="async" />
                      {word.text}
                    </span>
                  ))}
                </span>
              </span>
              <span className="sr-only">{spokenWords}</span>
            </span>
            <span className="hero-line">into Real Products</span>
            <span className="hero-line">that Deliver Results</span>
          </h1>

          <p className="hero-intro">{profile.heroIntro}</p>

          <div className="hero-actions">
            <LinkButton href="#projects" icon="arrowDown">
              See my work
            </LinkButton>
            <LinkButton href="#contact" variant="ghost">
              Get in touch
            </LinkButton>
          </div>
        </div>

        <div className="hero-visual">
          <LazyScene
            priority
            label="Interactive 3D model of a developer’s workspace"
            fallbackImage={asset("images/hero-room-1100.webp")}
            fallbackSrcSet={responsiveSrcSet("images/hero-room", [640, 1100])}
            fallbackSizes="(min-width: 1024px) 50vw, 100vw"
            className="hero-scene"
            render={(props) => <HeroScene {...props} />}
          />
        </div>
      </div>

      <Stats />
    </section>
  );
};

export default Hero;
