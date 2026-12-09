import { m } from 'framer-motion';
import { useState } from 'react';
import { faqs } from '../data/faq';
import { Item, Reveal, Stagger } from '../motion/Reveal';
import { EASE } from '../motion/presets';

export default function Faq() {
  // One answer open at a time. Answers stay in the HTML (just collapsed) so
  // search engines and the FAQPage data in index.html keep matching.
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="faq" className="section">
      <div className="container faq">
        <Reveal>
          <p className="eyebrow">FAQ</p>
          <h2 className="h2">Common questions</h2>
        </Reveal>
        <Stagger className="faq-list" step={0.07}>
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Item key={f.q} className="faq-item" data-open={isOpen}>
                <h3 className="faq-heading">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    className="faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    {f.q}
                    <span className="plus" aria-hidden />
                  </button>
                </h3>
                <m.div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className="faq-a"
                  initial={false}
                  animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  inert={!isOpen}
                >
                  <p>{f.a}</p>
                </m.div>
              </Item>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
