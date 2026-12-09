import { m, type HTMLMotionProps } from 'framer-motion';
import { spring } from './presets';

/** Anchor styled as `.btn` with spring hover lift and press feedback. */
export function Btn({ className = '', ...props }: HTMLMotionProps<'a'>) {
  return (
    <m.a
      className={`btn ${className}`.trim()}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96, y: 0 }}
      transition={spring}
      {...props}
    />
  );
}
