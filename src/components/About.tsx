import { m } from 'framer-motion';
import { Item, Reveal, Stagger } from '../motion/Reveal';
import { slideIn } from '../motion/presets';

const facts = [
  ['Based in', 'Surrey, BC'],
  ['Experience', '5+ years'],
  ['Works with', 'Restaurants, shops, trades, food businesses'],
  ['You deal with', 'Me, from first chat to launch'],
];

export default function About() {
  return (
    <section id="about" className="section">
      <div className="container about">
        <Reveal>
          <p className="eyebrow">About</p>
          <h2 className="h2">Hi, I’m Nirmal.</h2>
        </Reveal>
        <Stagger className="about-body" step={0.12}>
          <Item>
            <p>
              I’m a Surrey-based web developer who cares about results, not just
              code. I’ve spent the last 5+ years building for the web and Apple
              platforms, and I care about how things look just as much as how
              they perform.
            </p>
          </Item>
          <Item>
            <p>
              I work directly with small business owners to build websites that
              make it easy for customers to find you, trust you, and reach you.
            </p>
          </Item>
          <Item>
            <ul className="facts">
              {facts.map(([k, v]) => (
                <m.li key={k} data-reveal variants={slideIn}>
                  <span>{k}</span>
                  <span>{v}</span>
                </m.li>
              ))}
            </ul>
          </Item>
        </Stagger>
      </div>
    </section>
  );
}
