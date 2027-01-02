import React, { useState, useEffect, useRef } from 'react';
import { FiMenu, FiX, FiArrowUpRight, FiMessageCircle } from 'react-icons/fi';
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

      <nav className="fixed left-0 top-0 z-[200] w-full px-3 pt-3 md:px-8 md:pt-4">
        <div
          className={`mx-auto flex h-[56px] max-w-[1360px] items-center justify-between gap-4 rounded-2xl border px-1 transition-all duration-500 md:border md:px-6 md:backdrop-blur-xl ${
            isScrolled
              ? 'border-transparent bg-transparent md:border-[rgba(143,193,255,0.16)] md:bg-[rgba(8,13,26,0.82)] md:shadow-[0_10px_34px_rgba(0,0,0,0.45)]'
              : 'border-transparent bg-transparent md:border-[rgba(143,193,255,0.12)] md:bg-[rgba(8,13,26,0.5)]'
          }`}
        >
          {/* Brand */}
          <div
            className="flex shrink-0 cursor-pointer items-center"
            onClick={() => (window.location.href = '#')}
          >
            <span className="text-[17px] font-extrabold uppercase leading-none tracking-[0.18em] text-[#eef4ff] md:text-[19px]">
              Bhavesh<span className="text-[#6ca6ff]">.</span>
            </span>
          </div>

          {/* Desktop Navigation — centered links */}
          <ul className="hidden items-center gap-6 md:flex lg:gap-9 xl:gap-11">
            {navLinks.map((link) => {
              const active = activeLink === link.name;
              return (
                <li key={link.name}>
                  <a
                    href={link.href}
                    onClick={() => setActiveLink(link.name)}
                    aria-current={active ? 'page' : undefined}
                    className={`relative block py-1 text-[11.5px] font-medium uppercase tracking-[0.16em] transition-colors duration-300 lg:text-[12.5px] ${
                      active ? 'text-[#eef4ff]' : 'text-[#8296ba] hover:text-[#eef4ff]'
                    }`}
                  >
                    {link.name}
                    {/* active indicator — short blue bar hugging the pill's bottom edge */}
                    <span
                      className={`absolute -bottom-[13px] left-1/2 h-[2px] -translate-x-1/2 rounded-full bg-[#6ca6ff] transition-all duration-300 ${
                        active ? 'w-7 opacity-100' : 'w-0 opacity-0'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          {/* Desktop right — search pill + CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Search (Ctrl K)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#8fb2d8]/20 bg-[#0b1424]/60 px-2 py-1.5 text-[11px] text-[#a6b6d4] transition-colors duration-200 hover:border-[#6ca6ff]/50 hover:text-[#cfe3ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6ca6ff]"
            >
              <kbd className="rounded border border-[#8fb2d8]/25 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#eef4ff]">
                ⌘K
              </kbd>
              <span className="px-0.5">Search</span>
              <span className="text-[#64789c]">or</span>
              <kbd className="rounded border border-[#8fb2d8]/25 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#eef4ff]">
                Ctrl K
              </kbd>
            </button>

            <a
              href="#contactme"
              className="group inline-flex items-center gap-1.5 rounded-lg bg-[#6ca6ff] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#080d1a] transition-all duration-300 hover:bg-[#8fbeff] hover:shadow-[0_0_24px_rgba(108,166,255,0.4)]"
            >
              Let&rsquo;s Talk
              <FiArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          {/* Mobile — "Let's talk" pill + menu toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <a
              href="#contactme"
              className="inline-flex items-center gap-2 rounded-full border border-[#8fb2d8]/25 bg-[#0b1424]/60 px-4 py-2 text-[13px] font-semibold tracking-wide text-[#eef4ff] backdrop-blur-md transition-colors duration-300 hover:border-[#6ca6ff]/55 hover:text-[#cfe3ff]"
            >
              <FiMessageCircle size={15} aria-hidden />
              Let&rsquo;s talk
            </a>
            <button
              className="grid h-10 w-10 place-items-center text-[#eef4ff]/85 transition-colors hover:text-[#eef4ff]"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <FiX size={26} /> : <FiMenu size={26} />}
            </button>
          </div>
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
