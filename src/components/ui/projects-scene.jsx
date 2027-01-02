import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------
   ProjectsScene — a single shared WebGL layer behind the project cards.
   A drifting field of ~900 particles in the site palette (ice blue,
   indigo violet, mint), tilted in 3D and parallaxed against scroll with
   GSAP ScrollTrigger. Zero pointer events; purely atmospheric depth.
   --------------------------------------------------------------------- */
export default function ProjectsScene({ reduced = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return undefined; // No WebGL — the section still works without it.
    }

    const width = mount.clientWidth || 1;
    const height = mount.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    // --- Particle field in theme colours ---
    const COUNT = 900;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const palette = [
      new THREE.Color("#6ca6ff"), // accent primary (ice blue)
      new THREE.Color("#7b6dff"), // accent secondary (indigo violet)
      new THREE.Color("#3dd6b5"), // mint
    ];
    for (let i = 0; i < COUNT; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 38;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      sizes[i] = 0.5 + Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const material = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geometry, material);
    points.rotation.x = 0.35;
    scene.add(points);

    const animate = reduced ? () => {} : gsap.to(points.rotation, {
      y: Math.PI * 0.6,
      duration: 120,
      repeat: -1,
      ease: "none",
    });

    // Scroll parallax — camera drifts down/through the field as the
    // visitor moves through the projects section.
    let trigger;
    if (!reduced) {
      trigger = ScrollTrigger.create({
        trigger: mount.parentElement || mount,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          camera.position.y = 2 - self.progress * 5;
          camera.position.z = 14 - self.progress * 2.5;
        },
      });
    }

    let raf = 0;
    const tick = () => {
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    const onResize = () => {
      const w = mount.clientWidth || 1;
      const h = mount.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (trigger) trigger.kill();
      if (animate && animate.kill) animate.kill();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [reduced]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
