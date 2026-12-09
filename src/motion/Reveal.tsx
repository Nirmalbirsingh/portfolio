import { m, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';
import { inView, rise, stagger } from './presets';

// Without JS the pre-rendered page must stay readable: `data-reveal` lets the
// stylesheet undo the hidden starting state when the `js` class is missing.

/** Fades and lifts into view once. Use for standalone blocks. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <m.div
      data-reveal
      className={className}
      variants={rise}
      custom={delay}
      initial="hidden"
      whileInView="show"
      viewport={inView}
    >
      {children}
    </m.div>
  );
}

/** Parent that staggers any `<Item>` / `variants={rise}` children. */
export function Stagger({
  children,
  step = 0.09,
  delay = 0,
  ...rest
}: { children: ReactNode; step?: number; delay?: number } & Omit<HTMLMotionProps<'div'>, 'children'>) {
  return (
    <m.div
      {...rest}
      variants={stagger(step, delay)}
      initial="hidden"
      whileInView="show"
      viewport={inView}
    >
      {children}
    </m.div>
  );
}

/** Child of `<Stagger>` (or any motion parent with `whileInView="show"`). */
export function Item({
  children,
  ...rest
}: Omit<HTMLMotionProps<'div'>, 'children'> & { children?: ReactNode }) {
  return (
    <m.div data-reveal variants={rise} {...rest}>
      {children}
    </m.div>
  );
}
