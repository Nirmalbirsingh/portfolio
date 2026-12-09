import { m } from 'framer-motion';
import { Btn } from '../motion/Btn';
import { Item, Reveal, Stagger } from '../motion/Reveal';
import { Spotlight } from '../motion/Spotlight';
import { rise, spring } from '../motion/presets';

const steps = [
  {
    label: 'The problem',
    text: 'A family-run produce business had no real home online. Customers couldn’t browse products or easily find the shop.',
  },
  {
    label: 'What I built',
    text: 'A fast, mobile-first storefront with product filtering, Google Maps, and local SEO built in from day one.',
  },
  {
    label: 'The result',
    text: 'Live and production-ready at doublegreen.ca, easy to browse on a phone and set up to show up in local searches.',
  },
];

const concepts = [
  {
    name: 'Indian sweets & chai shop',
    desc: 'A warm, appetite-first site for a Surrey mithai and chai shop, with menu, location, and hours a tap away.',
    href: 'https://barfi-psi.vercel.app/',
  },
  {
    name: 'Indian meal-prep service',
    desc: 'A clean, trust-building site for a healthy tiffin and meal-prep business: plans, delivery days, and ordering.',
    href: 'https://macrodabba.vercel.app/',
  },
  {
    name: 'Slate & tile roofer',
    desc: 'A premium site for a family-owned roofing company, with services, past work, and a clear path to a free estimate.',
    href: 'https://allens-roofing.vercel.app/',
  },
];

export default function Projects() {
  return (
    <section id="work" className="section">
      <div className="container">
        <Reveal className="section-head">
          <div>
            <p className="eyebrow">Work</p>
            <h2 className="h2">Selected work</h2>
          </div>
        </Reveal>

        <Spotlight
          className="case"
          data-reveal
          variants={rise}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          <div className="case-top">
            <div>
              <p className="case-kind">Client project · Produce business</p>
              <h3 className="case-name">Double Green</h3>
            </div>
            <span className="pill pill-live">
              <span className="dot" aria-hidden />
              Live
            </span>
          </div>
          {/* doublegreen.ca as it looks on a phone */}
          <figure className="case-phone">
            <img
              src="/work/doublegreen-home.jpg"
              width={720}
              height={1113}
              loading="lazy"
              decoding="async"
              alt="Double Green's homepage on a phone: the headline “Fresh from the field, to your table.”, Shop Produce and Our Story buttons, and Fresh Daily, Locally Sourced and Open 7 Days highlights."
            />
          </figure>
          <Stagger className="case-steps" step={0.12} delay={0.15}>
            {steps.map((s) => (
              <Item key={s.label}>
                <p className="case-label">{s.label}</p>
                <p>{s.text}</p>
              </Item>
            ))}
          </Stagger>
          <Btn href="https://doublegreen.ca/" target="_blank" rel="noreferrer" className="btn-dark">
            Visit doublegreen.ca <span className="arrow" aria-hidden>↗&#xFE0E;</span>
            <span className="sr-only"> (opens in new tab)</span>
          </Btn>
        </Spotlight>

        <Reveal className="list-head">
          <h3 className="h3">Concept designs</h3>
          <p>Designed to show local businesses what’s possible. Not paid client work.</p>
        </Reveal>
        <Stagger className="rows" step={0.08}>
          {concepts.map((c) => (
            <m.a
              key={c.name}
              href={c.href}
              target="_blank"
              rel="noreferrer"
              className="row"
              data-reveal
              variants={rise}
              whileHover={{ x: 6 }}
              whileTap={{ scale: 0.99 }}
              transition={spring}
            >
              <div>
                <p className="row-title">{c.name}</p>
                <p>{c.desc}</p>
              </div>
              <div className="row-meta">
                <span className="pill">Concept</span>
                <span className="arrow" aria-hidden>↗&#xFE0E;</span>
                <span className="sr-only"> (opens in new tab)</span>
              </div>
            </m.a>
          ))}
          <Item className="row">
            <div>
              <p className="row-title">HydroFlow</p>
              <p>A native iPhone and Apple Watch app that tracks daily water intake with HealthKit.</p>
            </div>
            <div className="row-meta">
              <span className="pill">In progress</span>
            </div>
          </Item>
        </Stagger>
      </div>
    </section>
  );
}
