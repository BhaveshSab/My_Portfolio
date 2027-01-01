import React, { useState, useEffect, useRef } from 'react';
import { FiMenu, FiX, FiArrowUpRight } from 'react-icons/fi';
import CommandMenu from './CommandMenu';

const navLinks = [
  { name: 'ABOUT', href: '#about' },
  { name: 'PROJECTS', href: '#projects' },
  { name: 'SKILLS', href: '#skills' },
  { name: 'EXPERIENCE', href: '#experience' },
  { name: 'CONTACT', href: '#contactme' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeLink, setActiveLink] = useState('ABOUT');
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef(null);

  useEffect(() => {
    // Page order of the sections the nav links to (id → link name)
    const spyOrder = [
      ['about', 'ABOUT'],
      ['skills', 'SKILLS'],
      ['projects', 'PROJECTS'],
      ['experience', 'EXPERIENCE'],
      ['contactme', 'CONTACT'],
    ];
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      // Thin reading-progress line at the very top of the page.
      const bar = progressRef.current;
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = `scaleX(${p})`;
        bar.style.opacity = window.scrollY > 10 ? '1' : '0';
      }
      // Scroll-spy: highlight whichever section currently occupies the upper
      // viewport, so the nav tracks the site's between-section transitions.
      const vh = window.innerHeight || 1;
      let current = null;
      for (const [id, name] of spyOrder) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= vh * 0.4) current = name;
      }
      // Above every section (the hero cinematic) fall back to the first link
      // so the nav never holds a stale highlight while no section is in view.
      setActiveLink(current || 'ABOUT');
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    // Interval fallback: some environments (embedded webviews, throttled
    // tabs) deliver scroll events sparsely — the timer keeps the nav in sync.
    const spyTimer = setInterval(handleScroll, 800);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      clearInterval(spyTimer);
    };
  }, []);

  // Ctrl+K / Cmd+K opens and closes the command menu.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Clicking the progress line jumps to that part of the page.
  const handleProgressClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: ratio * Math.max(0, max),
      behavior: reduce ? 'auto' : 'smooth',
    });
  };

  return (
    <>
      {/* Reading progress — a hairline gold bar. Click it to jump along the page. */}
      <button
        type="button"
        onClick={handleProgressClick}
        aria-label="Page progress bar — click to jump to that part of the page"
        title="Click to jump to this part of the page"
        className="group fixed left-0 top-0 z-[210] h-2 w-full cursor-pointer bg-transparent focus-visible:outline-none"
      >
        <span
          ref={progressRef}
          aria-hidden="true"
          style={{ transform: 'scaleX(0)', opacity: 0 }}
          className="block h-[2px] w-full origin-left bg-gradient-to-r from-[#cfe3ff] via-[#6ca6ff] to-[#7b6dff] transition-[opacity,height] duration-300 group-hover:h-[4px] group-focus-visible:h-[4px]"
        />
      </button>

      <nav
        className={`fixed top-0 left-0 w-full z-[200] transition-all duration-500 ease-in-out border-b ${
          isScrolled
            ? 'py-4 bg-[rgba(8,13,26,0.52)] backdrop-blur-md border-[rgba(143,193,255,0.14)]'
            : 'py-6 bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center h-12">
          {/* Brand */}
          <div
            className="flex items-center cursor-pointer"
            onClick={() => (window.location.href = '#')}
          >
            <span className="text-[#eef4ff] text-xl font-bold tracking-[0.25em] uppercase leading-none">
              Bhavesh<span className="text-[#a6b6d4]">.</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center">
            <ul className="flex space-x-12 items-center">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={() => setActiveLink(link.name)}
                    aria-current={activeLink === link.name ? 'page' : undefined}
                    className={`relative text-sm font-semibold uppercase tracking-[0.2em] transition-all duration-300 pb-1 group ${
                      activeLink === link.name
                        ? 'text-[#eef4ff]'
                        : 'text-[#8296ba] hover:text-[#eef4ff]'
                    }`}
                  >
                    {link.name}
                    <span
                      className={`absolute left-0 bottom-0 h-[1px] bg-[#a6b6d4] transition-all duration-300 origin-left ${
                        activeLink === link.name
                          ? 'w-full scale-x-100 opacity-100'
                          : 'w-full scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100'
                      }`}
                    />
                  </a>
                </li>
              ))}
            </ul>

            {/* Command menu hint */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="ml-8 inline-flex items-center gap-2 rounded-md border border-[#64789c]/60 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/70 hover:text-[#8fbeff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#050914]"
            >
              Jump
              <kbd className="rounded border border-[#64789c]/60 px-1 py-0.5 text-[10px] text-[#eef4ff]">
                Ctrl K
              </kbd>
            </button>

            {/* LET'S TALK button — far right */}
            <a
              href="#contactme"
              className="ml-8 group inline-flex items-center gap-2.5 px-7 py-3 bg-[#6ca6ff] text-[#080d1a] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#8fbeff] hover:shadow-[0_0_28px_rgba(108,166,255,0.35)] transition-all duration-300 rounded-sm"
            >
              Let&rsquo;s Talk
              <FiArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-[#eef4ff]/60 hover:text-[#eef4ff] transition-colors z-[110]"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <FiX size={28} /> : <FiMenu size={28} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 bg-[#050914] z-[190] flex flex-col items-center justify-center transition-all duration-500 ease-in-out md:hidden ${
          isMobileMenuOpen
            ? 'opacity-100 visible translate-y-0'
            : 'opacity-0 invisible -translate-y-full'
        }`}
      >
        <div
          className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <ul className="relative z-10 flex flex-col space-y-8 text-center">
          {navLinks.map((link, index) => (
            <li
              key={link.name}
              className={`transition-all duration-500 ${
                isMobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
              style={{ transitionDelay: `${index * 90}ms` }}
            >
              <a
                href={link.href}
                onClick={() => {
                  setActiveLink(link.name);
                  setIsMobileMenuOpen(false);
                }}
                aria-current={activeLink === link.name ? 'page' : undefined}
                className={`relative inline-block text-xl tracking-[0.3em] uppercase font-medium transition-all duration-300 group ${
                  activeLink === link.name
                    ? 'text-[#eef4ff]'
                    : 'text-[#8296ba] hover:text-[#eef4ff]'
                }`}
              >
                {link.name}
                <span
                  className={`absolute left-0 -bottom-1 h-[1px] w-full bg-[#a6b6d4] transition-transform duration-300 origin-left ${
                    activeLink === link.name
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            </li>
          ))}
          <li
            className={`pt-6 transition-all duration-500 ${
              isMobileMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
            }`}
            style={{ transitionDelay: `${navLinks.length * 90}ms` }}
          >
            <a
              href="#contactme"
              onClick={() => setIsMobileMenuOpen(false)}
              className="inline-flex items-center gap-2.5 px-12 py-4 bg-[#6ca6ff] text-[#080d1a] text-sm font-semibold uppercase tracking-[0.3em] hover:bg-[#8fbeff] hover:shadow-[0_0_28px_rgba(108,166,255,0.35)] transition-all rounded-sm"
            >
              Let&rsquo;s Talk <FiArrowUpRight size={18} />
            </a>
          </li>
        </ul>
      </div>

      <CommandMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
