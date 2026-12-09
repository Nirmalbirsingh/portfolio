import { LazyMotion, MotionConfig } from 'framer-motion';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Services from './components/Services';
import Projects from './components/Projects';
import Process from './components/Process';
import Pricing from './components/Pricing';
import About from './components/About';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Scene3D from './scene/Scene3D';

// The animation engine loads after first paint (see motion/features.ts).
const loadFeatures = () => import('./motion/features').then((mod) => mod.default);

export default function App() {
  return (
    <LazyMotion features={loadFeatures} strict>
      {/* "user": people who ask their device for less motion get fades only, no movement. */}
      <MotionConfig reducedMotion="user">
        <Scene3D />
        <Nav />
        <main>
          <Hero />
          <Projects />
          <Services />
          <Process />
          <Pricing />
          <About />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
