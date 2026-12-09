import { m } from 'framer-motion';
import { Btn } from '../motion/Btn';
import { Reveal } from '../motion/Reveal';
import { Spotlight } from '../motion/Spotlight';
import { EASE, inView, rise, slideIn, stagger } from '../motion/presets';

const included = [
  { title: 'Fast loading', desc: 'Built to score high on Google’s speed test, so visitors don’t leave waiting.' },
  { title: 'Mobile-first', desc: 'Looks and works great on every phone, where most of your customers are.' },
  { title: 'Local SEO setup', desc: 'Clear page titles, your business info, and a sitemap so Google can find you.' },
  { title: 'Maps & click-to-call', desc: 'Customers can find you or call you with one tap.' },
  { title: 'Built from scratch', desc: 'Designed for your business. No cookie-cutter templates.' },
  { title: 'Support after launch', desc: 'I stay available for questions and fixes once you’re live.' },
];

// The tick draws itself in when its row appears.
function Check() {
  return (
    <svg className="check" viewBox="0 0 20 20" fill="none" aria-hidden>
      <m.path
        d="M4.5 10.5l3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-reveal
        variants={{
          hidden: { pathLength: 0 },
          show: { pathLength: 1, transition: { duration: 0.6, ease: EASE, delay: 0.15 } },
        }}
      />
    </svg>
  );
}

export default function Pricing() {
  return (
    <section id="pricing" className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Pricing</p>
            <h2 className="h2">Clear pricing, no surprises</h2>
          </div>
        </Reveal>
        <Spotlight
          className="price-card"
          data-reveal
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          <div className="price-main">
            <p className="eyebrow" style={{ margin: 0 }}>Business website</p>
            <p className="price">
              <span>from</span>
              <strong>$899</strong>
              <span>CAD</span>
            </p>
            <p className="muted">
              The final price depends on how many pages and features you need.
              You get a clear quote before any work starts.
            </p>
            <Btn href="#contact" className="btn-primary">
              Get your free quote
            </Btn>
          </div>
          <div className="includes">
            <p className="eyebrow">What you get</p>
            <m.ul variants={stagger(0.08, 0.2)} initial="hidden" whileInView="show" viewport={inView}>
              {included.map((i) => (
                <m.li key={i.title} data-reveal variants={slideIn}>
                  <Check />
                  <div>
                    <strong>{i.title}</strong>
                    <span>{i.desc}</span>
                  </div>
                </m.li>
              ))}
            </m.ul>
          </div>
        </Spotlight>
      </div>
    </section>
  );
}
