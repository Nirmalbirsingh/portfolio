import { m } from 'framer-motion';
import { Reveal } from '../motion/Reveal';
import { grow, inView, rise, stagger } from '../motion/presets';

const steps = [
  { title: 'Chat', desc: 'Tell me about your business and what you need. No pressure, no jargon.' },
  { title: 'Design', desc: 'You see the design before anything is built, and we tweak it until it feels right.' },
  { title: 'Build', desc: 'I build it fast, mobile-first, and ready for Google from day one.' },
  { title: 'Launch', desc: 'We go live together. I stick around after launch for questions and fixes.' },
];

export default function Process() {
  return (
    <section id="process" className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Process</p>
            <h2 className="h2">Simple, from first chat to launch</h2>
          </div>
        </Reveal>
        <m.ol
          className="steps"
          variants={stagger(0.16)}
          initial="hidden"
          whileInView="show"
          viewport={inView}
        >
          {steps.map((s, i) => (
            <m.li key={s.title} className="step" data-reveal variants={rise}>
              <m.span className="step-line" data-reveal variants={grow} />
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3">{s.title}</h3>
              <p>{s.desc}</p>
            </m.li>
          ))}
        </m.ol>
      </div>
    </section>
  );
}
