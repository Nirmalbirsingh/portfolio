import { m } from 'framer-motion';
import { Reveal, Stagger } from '../motion/Reveal';
import { rise, spring } from '../motion/presets';

const links = [
  { type: 'Call or text', value: '(778) 598-2035', href: 'tel:+17785982035' },
  { type: 'Email', value: 'nirmalbirsingh60@gmail.com', href: 'mailto:nirmalbirsingh60@gmail.com?subject=Website%20quote' },
  { type: 'LinkedIn', value: 'linkedin.com/in/nirmal-bir-singh', href: 'https://linkedin.com/in/nirmal-bir-singh' },
  { type: 'GitHub', value: 'github.com/Nirmalbirsingh', href: 'https://github.com/Nirmalbirsingh' },
];

export default function Contact() {
  return (
    <section id="contact" className="section dark">
      <div className="container contact">
        <Reveal>
          <p className="eyebrow">Contact</p>
          <h2 className="h2">Got a project? <em>Let’s talk.</em></h2>
          <p className="lead">
            Based in Surrey, BC. I work with small businesses across the Lower
            Mainland, and remotely with clients anywhere. Tell me about your
            business and I’ll get back to you with a clear quote.
          </p>
        </Reveal>
        <Stagger className="contact-list" step={0.09} delay={0.1}>
          {links.map((l) => (
            <m.a
              key={l.type}
              href={l.href}
              target={l.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              data-reveal
              variants={rise}
              whileHover={{ x: 6 }}
              whileTap={{ scale: 0.99 }}
              transition={spring}
            >
              <span>
                <small>{l.type}</small>
                <strong>{l.value}</strong>
                {l.href.startsWith('http') && <span className="sr-only"> (opens in new tab)</span>}
              </span>
              <span className="arrow" aria-hidden>↗&#xFE0E;</span>
            </m.a>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
