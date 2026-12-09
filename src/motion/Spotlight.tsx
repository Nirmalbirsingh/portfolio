import { m, useMotionTemplate, useMotionValue, type HTMLMotionProps } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = Omit<HTMLMotionProps<'div'>, 'children'> & { children?: ReactNode };

/**
 * A card with a soft amber light that follows the cursor.
 * Pass `variants`/`custom` through to take part in a parent's stagger.
 */
export function Spotlight({ children, className = '', onPointerMove, onPointerLeave, ...rest }: Props) {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const glow = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, var(--spot), transparent 70%)`;

  return (
    <m.div
      {...rest}
      className={`spot-host ${className}`.trim()}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        x.set(-400);
        y.set(-400);
        onPointerLeave?.(e);
      }}
    >
      {children}
      <m.span aria-hidden className="spot" style={{ background: glow }} />
    </m.div>
  );
}
