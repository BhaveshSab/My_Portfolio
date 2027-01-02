import React, { useRef, useState, useEffect } from "react";
import { useScroll, useTransform, motion, useReducedMotion } from "framer-motion";

/**
 * ContainerScroll — aceternity-style scroll-driven 3D card presentation
 * (adapted from 21st.dev @manuarora700 for this portfolio's JSX pipeline).
 *
 * A card starts tilted back (rotateX) and slightly scaled down, then levels
 * out to face the viewer as it travels up the viewport — the same camera
 * swing as the original, with the frame re-themed to the midnight-navy
 * palette and all ranges parameterized so compact project cards can use a
 * gentler motion than the full-screen hero demo.
 *
 * Defaults reproduce the original component's behaviour.
 */
export const ContainerScroll = ({
  titleComponent,
  children,
  containerClassName = "",
  cardClassName = "",
  rotateRange,
  scaleRangeMobile,
  scaleRangeDesktop,
  translateRange,
  scrollOffset,
  showHeader = true,
}) => {
  const containerRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: scrollOffset ?? ["start end", "center center"],
  });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const rotate = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : (rotateRange ?? [20, 0])
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion
      ? [1, 1]
      : (scaleRangeMobile && scaleRangeDesktop
          ? isMobile
            ? scaleRangeMobile
            : scaleRangeDesktop
          : isMobile
            ? [0.7, 0.9]
            : [1.05, 1])
  );
  const translate = useTransform(scrollYProgress, [0, 1], translateRange ?? [0, -100]);

  return (
    <div
      className={`relative flex items-center justify-center p-2 md:p-5 ${containerClassName}`}
      ref={containerRef}
    >
      <div className="relative w-full" style={{ perspective: "1000px" }}>
        {showHeader && titleComponent ? (
          <Header translate={translate} titleComponent={titleComponent} />
        ) : null}
        <Card rotate={rotate} scale={scale} cardClassName={cardClassName}>
          {children}
        </Card>
      </div>
    </div>
  );
};

export const Header = ({ translate, titleComponent }) => {
  return (
    <motion.div style={{ translateY: translate }} className="mx-auto max-w-5xl text-center">
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({ rotate, scale, cardClassName, children }) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        transformStyle: "preserve-3d",
        boxShadow:
          "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
      }}
      className={`relative mx-auto w-full ${cardClassName}`}
    >
      {children}
    </motion.div>
  );
};
