import { AnimatePresence, m, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Btn } from '../motion/Btn';
import { EASE, rise, spring, stagger } from '../motion/presets';

const links = [
  { label: 'Work', id: 'work' },
  { label: 'Services', id: 'services' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'FAQ', id: 'faq' },
];

// The phone menu has room for every section.
const menuLinks = [
  { label: 'Work', id: 'work' },
  { label: 'Services', id: 'services' },
  { label: 'Process', id: 'process' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'About', id: 'about' },
  { label: 'FAQ', id: 'faq' },
];

export default function Nav() {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // Slide away while scrolling down, come back on any scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160);
  });

  // Highlight the link for the section crossing the middle of the screen.
  useEffect(() => {
    const ids = ['top', ...menuLinks.map((l) => l.id)];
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

  // While the phone menu is open: lock page scroll, focus the first link,
  // close on Escape, and close if the screen grows to desktop width.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    // Everything behind the menu becomes unreachable for keyboard and screen
    // readers; only the menu and its close button stay in the tab order.
    const behind = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.skip-link, main, footer, .action-bar, .nav .logo, .nav .nav-links, .nav .btn-primary'
      )
    );
    behind.forEach((el) => el.setAttribute('inert', ''));
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 721px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      root.style.overflow = '';
      behind.forEach((el) => el.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  // Unlock scrolling before the browser follows the link, so the jump works.
  const follow = () => {
    document.documentElement.style.overflow = '';
    setOpen(false);
  };

  return (
    <>
      <m.nav
        className="nav"
        aria-label="Main"
        initial={false}
        animate={{ y: hidden && !open ? '-110%' : '0%' }}
        transition={{ duration: 0.4, ease: EASE }}
        // Keyboard focus inside the nav always brings it back into view.
        onFocus={() => setHidden(false)}
      >
        <div className="container nav-inner">
          <a href="/" className="logo" aria-label="Nirmal, home">
            Nirmal<span>.</span>
          </a>
          <ul className="nav-links">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  data-active={active === l.id}
                  aria-current={active === l.id ? 'location' : undefined}
                >
                  {active === l.id && <m.span layoutId="nav-pill" className="nav-pill" transition={spring} />}
                  <span className="nav-label">{l.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <Btn href="#contact" className="btn-primary btn-sm">
            Get a quote
          </Btn>
          <button
            ref={buttonRef}
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="menu-icon" data-open={open} aria-hidden>
              <span />
              <span />
            </span>
          </button>
        </div>
        <m.div className="progress" style={{ scaleX: progress }} aria-hidden />
      </m.nav>

      <AnimatePresence>
        {open && (
          <m.div
            key="backdrop"
            className="menu-backdrop"
            aria-hidden
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        )}
        {open && (
          <m.div
            key="menu"
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-label="Site menu"
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            <m.ul variants={stagger(0.045, 0.06)} initial="hidden" animate="show">
              {menuLinks.map((l, i) => (
                <m.li key={l.id} variants={rise}>
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={`#${l.id}`}
                    data-active={active === l.id}
                    aria-current={active === l.id ? 'location' : undefined}
                    onClick={follow}
                  >
                    <span>{l.label}</span>
                    <span className="arrow" aria-hidden>
                      →
                    </span>
                  </a>
                </m.li>
              ))}
            </m.ul>
            <Btn href="#contact" className="btn-primary menu-cta" onClick={follow}>
              Get a free quote
            </Btn>
            <p className="menu-meta">
              Surrey, BC · <a href="tel:+17785982035">(778) 598-2035</a>
            </p>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
