const explore = [
  { label: 'Work', id: 'work' },
  { label: 'Services', id: 'services' },
  { label: 'Process', id: 'process' },
  { label: 'Pricing', id: 'pricing' },
  { label: 'About', id: 'about' },
  { label: 'FAQ', id: 'faq' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <p className="logo">
              Nirmal<span>.</span>
            </p>
            <p>
              Fast, mobile-friendly websites for small businesses in Surrey and the
              Lower Mainland. Designed and built from scratch.
            </p>
          </div>

          <nav aria-label="Footer">
            <p className="footer-title">Explore</p>
            <ul className="footer-links footer-links-grid">
              {explore.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="footer-title">Get in touch</p>
            <ul className="footer-links">
              <li>
                <a href="tel:+17785982035">(778) 598-2035</a>
              </li>
              <li>
                <a href="mailto:nirmalbirsingh60@gmail.com?subject=Website%20quote">nirmalbirsingh60@gmail.com</a>
              </li>
              <li>Surrey, BC</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Nirmal Bir Singh · Web design in Surrey, BC</p>
          <a href="#top" className="to-top">
            Back to top <span aria-hidden>↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
