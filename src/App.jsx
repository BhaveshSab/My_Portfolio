import React, { Suspense, lazy } from 'react';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import CursorGlow from './components/CursorGlow';
// The laptop cinematic is the very next section after the hero, so it is
// bundled eagerly: a lazy import here would sit behind the single Suspense
// boundary (waiting for every other section's chunk) and mount too late.
import FrameScrollAnimation from './components/FrameScrollAnimation';

// Lazy load non-critical sections for performance
const About = lazy(() => import('./components/About'));
const TechStackOrbit = lazy(() => import('./components/TechStackOrbit'));
const EducationMilestonesTimeline = lazy(() => import('./components/EducationMilestonesTimeline'));
const Portfolio = lazy(() => import('./components/Portfolio'));
const SectionSeam = lazy(() => import('./components/SectionSeam'));
const Contact = lazy(() => import('./components/Contact'));
const Footer = lazy(() => import('./components/Footer'));

/**
 * SectionBoundary — catches a failed lazy chunk (stale deploy after a push,
 * or a dev-server restart while the page is open). React.lazy caches the
 * rejected import forever, so the page would otherwise sit on the Suspense
 * fallback (a blank screen below the hero). We auto-reload once to fetch the
 * fresh chunk graph, and offer a manual Reload button if it still fails.
 */
class SectionBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    try {
      const key = 'portfolio:chunk-reload-at';
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last > 15000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    } catch {
      /* sessionStorage unavailable — the Reload button still works */
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-screen flex-col items-center justify-center gap-4 bg-[#050914] px-6 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#8296ba]">
            A section failed to load
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-[#6ca6ff] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#080d1a] transition-colors hover:bg-[#8fbeff]"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  return (
    <>
      <CursorGlow />
      <Navbar />
      <Hero />
      
      <SectionBoundary>
        <Suspense fallback={<div className="h-screen bg-[#050914]" />}>
        {/* Welcome to Portfolio — laptop cinematic (240 frames) */}
        <FrameScrollAnimation frameCount={240} />
        <About />
        {/* Animated gold seams so black-to-[#050914] section cuts read as deliberate transitions */}
        <SectionSeam />
        <TechStackOrbit />
        <SectionSeam />
        <Portfolio />
        <SectionSeam />
        <EducationMilestonesTimeline />
        <SectionSeam />
        {/* Animated seam into the Let's-Build bloom — the last section
            without a designed hand-off (only ~62px separated them before) */}
        <SectionSeam />
        {/* Closing section — statement on the left, working mail form on the right */}
        <Contact />
        <Footer />
        </Suspense>
      </SectionBoundary>
    </>
  );
}

export default App;
