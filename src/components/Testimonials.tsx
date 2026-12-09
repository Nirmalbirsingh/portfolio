import { testimonials } from '../data/testimonials';
import { Reveal, Stagger } from '../motion/Reveal';
import { Spotlight } from '../motion/Spotlight';
import { rise } from '../motion/presets';

// Hidden until src/data/testimonials.ts has a real quote in it.
export default function Testimonials() {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Kind words</p>
            <h2 className="h2">What clients say</h2>
          </div>
        </Reveal>
        <Stagger className="quotes" step={0.12}>
          {testimonials.map((t) => (
            <Spotlight key={t.name} className="quote" data-reveal variants={rise}>
              <figure>
                <span className="quote-mark" aria-hidden>
                  “
                </span>
                <blockquote>
                  <p>{t.quote}</p>
                </blockquote>
                <figcaption>
                  <strong>{t.name}</strong>
                  <span>
                    {t.href ? (
                      <a href={t.href} target="_blank" rel="noreferrer">
                        {t.role}
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    ) : (
                      t.role
                    )}
                  </span>
                </figcaption>
              </figure>
            </Spotlight>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
