import { m, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Btn } from '../motion/Btn';
import { EASE, spring } from '../motion/presets';

const links = [
  { label: 'Work', id: 'work' },
  { label: 'Services', id: 'services' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'FAQ', id: 'faq' },
];

export default function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  // Slide away while scrolling down, come back on any scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160);
  });

  // Highlight the link for the section crossing the middle of the screen.
  useEffect(() => {
    const ids = ['top', ...links.map((l) => l.id)];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id === 'top' ? null : e.target.id);
        }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <m.nav
      className="nav"
      aria-label="Main"
      initial={false}
      animate={{ y: hidden ? '-110%' : '0%' }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      <div className="container nav-inner">
        <a href="/" className="logo" aria-label="Nirmal, home">
          Nirmal<span>.</span>
        </a>
        <ul className="nav-links">
          {links.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} data-active={active === l.id}>
                {active === l.id && <m.span layoutId="nav-pill" className="nav-pill" transition={spring} />}
                <span className="nav-label">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <Btn href="#contact" className="btn-primary btn-sm">
          Get a quote
        </Btn>
      </div>
      <m.div className="progress" style={{ scaleX: progress }} aria-hidden />
    </m.nav>
  );
}
