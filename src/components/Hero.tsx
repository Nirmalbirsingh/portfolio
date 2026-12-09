import { m, useMotionValue, useReducedMotion, useScroll, useTransform, type Variants } from 'framer-motion';
import { useRef } from 'react';
import { Btn } from '../motion/Btn';
import { EASE, rise, stagger } from '../motion/presets';

// Headline and intro start visible (they only slide) so the pre-rendered page
// paints its main text immediately; the rest fades in around them.
const slide: Variants = {
  hidden: { y: 26 },
  show: { y: 0, transition: { duration: 0.9, ease: EASE } },
};

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  // The content drifts up and softens as you scroll into the 3D scene,
  // unless the device asks for less motion (then it simply scrolls).
  const drift = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.25]);
  const still = useMotionValue(0);
  const solid = useMotionValue(1);
  const reduce = useReducedMotion();

  return (
    <section className="hero" id="top" ref={ref}>
      <m.div
        className="container"
        style={{ y: reduce ? still : drift, opacity: reduce ? solid : fade }}
        variants={stagger(0.1, 0.05)}
        initial="hidden"
        animate="show"
      >
        <m.p className="badge" data-reveal variants={rise}>
          <span className="dot" aria-hidden />
          Web designer in Surrey, BC<span className="badge-extra"> · Taking new projects</span>
        </m.p>

        <m.h1 className="h1" variants={slide}>
          <span className="sr-only">Web design for small businesses in Surrey, BC: </span>
          Websites that bring you <em>customers.</em>
        </m.h1>

        <m.p className="lead" variants={slide}>
          I design and build fast, mobile-friendly websites for small businesses
          in Surrey and the Lower Mainland, so more people find you, trust you,
          and get in touch.
        </m.p>

        <m.div className="hero-actions" data-reveal variants={rise}>
          <Btn href="#contact" className="btn-primary">
            Get a free quote
          </Btn>
          <Btn href="#work" className="btn-outline-light">
            See my work
          </Btn>
        </m.div>

        <m.dl className="stats" data-reveal variants={rise} custom={0.1}>
          <div className="stat">
            <dt className="sr-only">Experience</dt>
            <dd>
              <span className="stat-num">5+</span>
              <span className="stat-label">Years building for the web</span>
            </dd>
          </div>
          <div className="stat">
            <dt className="sr-only">Speed</dt>
            <dd>
              <span className="stat-num">100</span>
              <span className="stat-label">Google speed score</span>
            </dd>
          </div>
          <div className="stat">
            <dt className="sr-only">Price</dt>
            <dd>
              <span className="stat-num">$899</span>
              <span className="stat-label">Websites from, in CAD</span>
            </dd>
          </div>
        </m.dl>
      </m.div>
    </section>
  );
}
