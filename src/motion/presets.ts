import type { Variants } from 'framer-motion';

// One easing curve for the whole site: quick start, long soft landing.
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Reveal once, a little before the element is fully on screen.
export const inView = { once: true, amount: 0.2, margin: '0px 0px -8% 0px' } as const;

export const spring = { type: 'spring', stiffness: 380, damping: 26, mass: 0.7 } as const;

export const stagger = (step = 0.09, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});

// `custom` = extra delay in seconds.
export const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE, delay },
  }),
};

export const slideIn: Variants = {
  hidden: { opacity: 0, x: -18 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease: EASE } },
};

export const grow: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 1, ease: EASE } },
};
