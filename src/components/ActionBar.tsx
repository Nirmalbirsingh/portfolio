import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Btn } from '../motion/Btn';
import { EASE } from '../motion/presets';

/**
 * Phones only (CSS hides it on wider screens and short landscape screens):
 * a slim bar with Call and Get a quote. It slides in once the hero's own
 * buttons have scrolled away, and steps aside at the contact section and
 * footer, where the same links already are.
 */
export default function ActionBar() {
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const heroActions = document.querySelector('.hero-actions');
    const ends = [document.getElementById('contact'), document.querySelector('footer')].filter(
      (el): el is HTMLElement => !!el
    );

    // "Past" only once the buttons have left through the top of the screen.
    const heroIO = new IntersectionObserver(([e]) =>
      setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0)
    );
    if (heroActions) heroIO.observe(heroActions);

    const inView = new Set<Element>();
    const endIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      setAtEnd(inView.size > 0);
    });
    ends.forEach((el) => endIO.observe(el));

    return () => {
      heroIO.disconnect();
      endIO.disconnect();
    };
  }, []);

  return (
    <AnimatePresence>
      {pastHero && !atEnd && (
        <m.div
          key="action-bar"
          className="action-bar"
          role="region"
          aria-label="Quick contact"
          initial={{ y: '140%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '140%', opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <Btn href="tel:+17785982035" className="btn-outline-light">
            <PhoneIcon />
            Call
            <span className="sr-only"> (778) 598-2035</span>
          </Btn>
          <Btn href="#contact" className="btn-primary">
            Get a quote
          </Btn>
        </m.div>
      )}
    </AnimatePresence>
  );
}

function PhoneIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
