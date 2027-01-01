import React, { useEffect, useRef } from 'react';

/**
 * CursorGlow — a soft gold light that follows the mouse on desktop only.
 * Off on touch devices and when the visitor asks for reduced motion.
 */
export default function CursorGlow() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduce) return;

    const SIZE = 520;
    let x = -SIZE;
    let y = -SIZE;
    let raf = 0;

    const apply = () => {
      raf = 0;
      el.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
    };
    const onMove = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      el.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[150] h-[520px] w-[520px] rounded-full opacity-0 mix-blend-screen transition-opacity duration-500"
      style={{
        background:
          'radial-gradient(circle, rgba(108,166,255,0.08) 0%, rgba(108,166,255,0.035) 35%, transparent 70%)',
      }}
    />
  );
}
