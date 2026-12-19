import { useDeferredValue, useEffect } from "react";
import BackToTop from "./components/BackToTop";
import CustomCursor from "./components/CustomCursor";
import ErrorBoundary from "./components/ErrorBoundary";
import NavBar from "./components/NavBar";
import PwaStatus from "./components/PwaStatus";
import ScrollProgress from "./components/ScrollProgress";
import SkipLink from "./components/SkipLink";
import StarBackground from "./components/StarBackground";
import { ExperienceProvider } from "./context/ExperienceProvider";
import type { PwaState } from "./pwa/usePwa";
import About from "./sections/About";
import Contact from "./sections/Contact";
import Education from "./sections/Education";
import Experience from "./sections/Experience";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";

/** Below-the-fold sections, rendered in a time-sliced pass after the hero paints. */
const DEFERRED_SECTIONS = [
  ["about", About],
  ["projects", Projects],
  ["skills", Skills],
  ["experience", Experience],
  ["education", Education],
  ["contact", Contact],
] as const;

type AppProps = Readonly<{ pwa?: PwaState }>;

/** Scroll to a deep-linked section once it exists (it may render after first paint). */
function scrollToHash() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id) document.getElementById(id)?.scrollIntoView();
}

const App = ({ pwa }: AppProps) => {
  // First render paints the hero only; React then renders the rest at
  // transition priority, yielding to the browser instead of one long task.
  const showRest = useDeferredValue(true, false);

  useEffect(() => {
    if (showRest) scrollToHash();
  }, [showRest]);

  return (
    <ExperienceProvider>
      <SkipLink />
      <ScrollProgress />
      <StarBackground />
      <CustomCursor />
      <NavBar />
      <main id="main-content" tabIndex={-1}>
        {/* Each section fails independently: one broken section never blanks the page. */}
        <ErrorBoundary>
          <Hero />
        </ErrorBoundary>
        {showRest
          ? DEFERRED_SECTIONS.map(([id, Section]) => (
              <ErrorBoundary key={id}>
                <Section />
              </ErrorBoundary>
            ))
          : null}
      </main>
      {showRest ? <Footer /> : null}
      <BackToTop />
      {pwa ? <PwaStatus pwa={pwa} /> : null}
    </ExperienceProvider>
  );
};

export default App;
