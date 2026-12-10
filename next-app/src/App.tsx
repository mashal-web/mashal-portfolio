import { Suspense, lazy, useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, Command, Github, Menu, X } from "lucide-react";

const World = lazy(() => import("./World"));

const destinations = [
  { number: "01", label: "The work", href: "#work" },
  { number: "02", label: "Python lab", href: "/mashal-portfolio/learning/python-library.html" },
  { number: "03", label: "About", href: "/mashal-portfolio/about.html" },
  { number: "04", label: "Contact", href: "/mashal-portfolio/contact.html" },
];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [worldEnabled, setWorldEnabled] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) setWorldEnabled(false);
  }, [reducedMotion]);

  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Mashal Khan home">MK<span>.</span></a>
        <span className="topbar-center"><i /> PERSONAL DIGITAL SPACE / 001</span>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>
          {menuOpen ? <X size={19} /> : <Menu size={19} />}
        </button>
        <nav className={menuOpen ? "topnav is-open" : "topnav"} aria-label="Main navigation">
          <a href="#work" onClick={() => setMenuOpen(false)}>Selected work</a>
          <a href="/mashal-portfolio/learning/python-library.html">Python lab</a>
          <a href="/mashal-portfolio/about.html">About</a>
          <a className="nav-contact" href="/mashal-portfolio/contact.html">Contact <ArrowUpRight size={14} /></a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker"><span>INDEPENDENT MIND</span><b /> ENGINEERING / TECHNOLOGY / IDEAS</p>
          <h1>MASHAL<br /><em>KHAN</em><span className="period">.</span></h1>
          <p className="hero-statement">Building a foundation.<br /><span>Exploring what comes next.</span></p>
          <p className="hero-description">Civil Engineering student exploring the space between the physical world and digital tools — learning, experimenting and building things that are useful.</p>
          <div className="hero-actions">
            <a className="primary-link" href="#work">Enter the portfolio <ArrowDown size={15} /></a>
            <a className="secondary-link" href="https://github.com/mashal-web" target="_blank" rel="noreferrer"><Github size={15} /> GitHub <ArrowUpRight size={13} /></a>
          </div>
          <div className="hero-footnote"><span>24°51' N&nbsp; 67°00' E</span><span>AVAILABLE FOR LEARNING & COLLABORATION</span></div>
        </div>

        <div className="world-frame" aria-label="Interactive three-dimensional portfolio environment">
          {worldEnabled ? (
            <Suspense fallback={<div className="world-fallback">INITIALISING DIGITAL WORLD…</div>}>
              <World />
            </Suspense>
          ) : (
            <div className="world-fallback static-world"><div className="static-orb" /><span>THE DIGITAL WORLD / STATIC VIEW</span></div>
          )}
          <div className="world-topline"><span><i /> WORLD 001 / THE CORE</span><span>REAL-TIME 3D</span></div>
          <div className="world-caption"><span>01 — CENTRAL NODE</span><strong>IDEAS IN MOTION</strong></div>
          <button className="quality-toggle" onClick={() => setWorldEnabled(!worldEnabled)}><Command size={12} /> {worldEnabled ? "LOW POWER MODE" : "ENABLE 3D"}</button>
        </div>
        <div className="hero-index"><span>SCROLL TO EXPLORE</span><span>01 <i /> 04</span></div>
      </section>

      <section className="destination-section" id="work">
        <div className="section-label"><span>01 / NAVIGATE THE SPACE</span><span>SELECT A DESTINATION</span></div>
        <div className="destination-heading"><h2>Different worlds.<br /><em>One direction.</em></h2><p>A growing body of work across engineering, software and learning. Choose a space to explore.</p></div>
        <div className="destination-grid">
          {destinations.map((item) => (
            <a className="destination-card" href={item.href} key={item.number}>
              <span>{item.number} / DESTINATION</span><strong>{item.label}</strong><ArrowUpRight size={18} />
            </a>
          ))}
        </div>
      </section>

      <section className="manifesto-section">
        <span className="section-label">02 / THE APPROACH</span>
        <p>Curiosity is the starting point.<br /><em>Building is how ideas become real.</em></p>
        <a href="/mashal-portfolio/projects.html">Explore the project archive <ArrowUpRight size={14} /></a>
      </section>

      <footer className="site-footer">
        <a className="wordmark" href="#top">MK<span>.</span></a>
        <span>MADE WITH CURIOSITY · 2026</span>
        <a href="mailto:imashalweb@gmail.com">GET IN TOUCH <ArrowUpRight size={13} /></a>
      </footer>
    </main>
  );
}
