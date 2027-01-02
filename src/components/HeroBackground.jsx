import React, { useEffect, useRef, useState } from 'react';

/**
 * HeroBackground — midnight-navy rooftop night scene that plays at the start
 * of the site (auto-playing muted looped VIDEO — not a still image) with a
 * static keyframe fallback for `prefers-reduced-motion` or when the video
 * fails to load.
 *
 * Assets live in /public:
 *   hero-bg.webm — looping anime rooftop night clip (VP9, 1080p, ~1MB)
 *   hero-bg.mp4  — H.264 fallback (~1.2MB)
 *   hero-bg-poster.jpg — static keyframe poster / reduced-motion fallback
 *
 * Layering (bottom → top):
 *   1. VIDEO (object-cover, slight scale to tuck the frame edges)
 *   2. faint blue dot grid tying the hero into the rest of the site
 *   3. thin top blend for the fixed navbar + very soft bottom fade into the
 *      next section (transparent until ~90% so the sky stays bright)
 *
 * NOTE: there is deliberately NO full-screen darkness here — legibility
 * scrims live in Hero.jsx, positioned only behind the text column.
 */
const POSTER_SRC = '/hero-bg-poster.jpg';

export default function HeroBackground({ onReady }) {
  const videoRef = useRef(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [posterReady, setPosterReady] = useState(false);

  // Tell the hero the background is on screen (poster painted, video ready,
  // or a fallback is active) so the copy can reveal AFTER the scene shows.
  useEffect(() => {
    if (posterReady || videoReady || reduceMotion || videoFailed) {
      if (onReady) onReady();
    }
  }, [posterReady, videoReady, reduceMotion, videoFailed, onReady]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e) => setReduceMotion(e.matches);
    mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
    return () => {
      mq.removeEventListener ? mq.removeEventListener('change', onChange) : mq.removeListener(onChange);
    };
  }, []);

  // Autoplay fallback — some embedded webviews ignore the autoplay attribute.
  // Try an imperative play(); if the browser still blocks it, retry on the
  // very first user interaction anywhere on the page.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return undefined;

    const attempt = () => {
      if (video.paused) {
        video.play().catch(() => {
          const retry = () => {
            video.play().catch(() => {});
            window.removeEventListener('pointerdown', retry);
            window.removeEventListener('keydown', retry);
          };
          window.addEventListener('pointerdown', retry, { once: true });
          window.addEventListener('keydown', retry, { once: true });
        });
      }
    };
    attempt();
    video.addEventListener('canplay', attempt);
    return () => video.removeEventListener('canplay', attempt);
  }, [reduceMotion, videoFailed]);

  const showVideo = !reduceMotion && !videoFailed;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#080d1a]"
    >
      {/* Poster keyframe — always rendered underneath so the rooftop scene is
          visible from the very first paint, before the video can play. */}
      <img
        src={POSTER_SRC}
        alt=""
        fetchPriority="high"
        decoding="async"
        onLoad={() => setPosterReady(true)}
        onError={() => setPosterReady(true)}
        className="absolute inset-0 h-full w-full scale-[1.03] object-cover object-[78%_center] md:object-[right_center]"
      />

      {/* Video fades in over the poster once it can play — same framing, so
          the hand-off is invisible. */}
      {showVideo ? (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full scale-[1.03] object-cover object-[78%_center] transition-opacity duration-700 md:object-[right_center] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster={POSTER_SRC}
          onCanPlay={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
        >
          <source src="/hero-bg.webm" type="video/webm" />
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
      ) : null}

      {/* Multi-layer overlay: dot grid + navbar blend + soft bottom fade */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(143,193,255,0.06) 1px, transparent 1px), linear-gradient(180deg, rgba(5,9,20,0.6) 0%, transparent 18%), linear-gradient(180deg, transparent 90%, rgba(8,13,26,0.55) 97%, #080d1a 100%)',
          backgroundSize: '24px 24px, 100% 100%, 100% 100%',
        }}
      />

      {/* Occasional shooting star + twinkling star accents (pure CSS, subtle) */}
      <div className="hero-stars pointer-events-none absolute inset-0 overflow-hidden">
        <span className="shooting-star shooting-star-a" />
        <span className="shooting-star shooting-star-b" />
        <span className="twinkle twinkle-a" />
        <span className="twinkle twinkle-b" />
        <span className="twinkle twinkle-c" />
        <span className="twinkle twinkle-d" />
        <span className="twinkle twinkle-e" />
      </div>
    </div>
  );
}
