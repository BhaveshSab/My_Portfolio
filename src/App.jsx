import React, { Suspense, lazy } from 'react';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import CursorGlow from './components/CursorGlow';

// Lazy load non-critical sections for performance
const FrameScrollAnimation = lazy(() => import('./components/FrameScrollAnimation'));
const About = lazy(() => import('./components/About'));
const TechStackOrbit = lazy(() => import('./components/TechStackOrbit'));
const EducationMilestonesTimeline = lazy(() => import('./components/EducationMilestonesTimeline'));
const ContributionsHeatmap = lazy(() => import('./components/ContributionsHeatmap'));
const Portfolio = lazy(() => import('./components/Portfolio'));
const SectionSeam = lazy(() => import('./components/SectionSeam'));
const Contact = lazy(() => import('./components/Contact'));
const Footer = lazy(() => import('./components/Footer'));

function App() {
  return (
    <>
      <CursorGlow />
      <Navbar />
      <Hero />
      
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
        {/* 05 / CONTRIBUTIONS — live GitHub activity heatmap (server-side data) */}
        <ContributionsHeatmap />
        {/* Animated seam into the Let's-Build bloom — the last section
            without a designed hand-off (only ~62px separated them before) */}
        <SectionSeam />
        {/* Closing section — statement on the left, working mail form on the right */}
        <Contact />
        <Footer />
      </Suspense>
    </>
  );
}

export default App;
