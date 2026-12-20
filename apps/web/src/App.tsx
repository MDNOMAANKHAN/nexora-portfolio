import { useEffect, useState } from "react";

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8080").replace(/\/$/, "");
const whatsapp = "https://wa.me/917330804540?text=Hi%20Nexora%20Technologies%2C%20I%27d%20like%20to%20discuss%20a%20project.";
const services = [
  ["01", "Business websites", "Responsive websites that explain your offer, build trust and make it easier for customers to enquire.", "Responsive design · Local presence · SEO foundations"],
  ["02", "Custom web applications", "Purpose-built portals, dashboards and admin workflows designed around the way your business operates.", "Admin dashboards · Customer portals · Booking workflows"],
  ["03", "Website improvement & support", "Practical improvements to an existing website, with agreed scope, transparent handover and support options.", "Redesigns · Performance · Maintenance scope"]
];
const steps = [
  ["01", "Understand", "We learn about your business, customers and the problem you want to solve."],
  ["02", "Plan", "You receive a clear scope, quotation, milestones and delivery plan before work begins."],
  ["03", "Build & review", "We develop in stages and share progress against the agreed requirements."],
  ["04", "Handover", "We clarify ownership, access, hosting and any agreed support."]
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  useEffect(() => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 3500);
    fetch(apiBase + "/health", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("API unavailable"); setApiStatus("online"); })
      .catch(() => setApiStatus("offline"))
      .finally(() => window.clearTimeout(timeout));
    return () => { controller.abort(); window.clearTimeout(timeout); };
  }, []);
  const closeMenu = () => setMenuOpen(false);
  return <div className="site-shell">
    <div className="announcement"><span className="status-dot" /> DIGITAL SOLUTIONS FOR LOCAL BUSINESSES <span className="announcement-location">HYDERABAD · INDIA</span></div>
    <header className="site-header">
      <a className="brand" href="#home" onClick={closeMenu} aria-label="Nexora Technologies home"><span className="brand-mark">N<span>.</span></span><span className="brand-name">NEXORA<small>TECHNOLOGIES</small></span></a>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
      <nav id="primary-navigation" className={menuOpen ? "primary-nav is-open" : "primary-nav"} aria-label="Primary navigation">
        {[["Solutions", "#solutions"], ["Services", "#services"], ["How we work", "#process"], ["About", "#about"]].map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
        <a className="nav-cta" href="#contact" onClick={closeMenu}>Discuss your project <span>↗</span></a>
      </nav>
    </header>
    <main>
      <section className="hero section-wrap" id="home"><div className="hero-copy"><p className="eyebrow"><span /> INDEPENDENT THINKING. PURPOSE-BUILT TECHNOLOGY.</p><h1>Digital tools for businesses ready to <span>move forward.</span></h1><p className="hero-description">Nexora Technologies is a founder-led digital solutions business based in Hyderabad, Telangana. We plan and build business websites and custom web applications for small and local businesses in Hyderabad and across India.</p><div className="hero-actions"><a className="button button-primary" href="#contact">Discuss your project <span>↗</span></a><a className="button button-quiet" href="#services">Explore services <span>↓</span></a></div><div className="trust-line"><span className="trust-symbol">✳</span><span><strong>Technology with a business purpose</strong><small>Practical solutions · Clear communication · Defined scope</small></span></div></div>
        <div className="hero-visual" aria-label="Abstract Nexora digital technology artwork"><div className="visual-grid" /><div className="visual-orbit orbit-a" /><div className="visual-orbit orbit-b" /><div className="visual-core"><span>N<span>.</span></span><small>BUILD WITH PURPOSE</small></div><div className="floating-panel panel-top"><i /> DIGITAL PRESENCE <b>01 / 03</b></div><div className="floating-panel panel-bottom"><strong>Designed around<br />your workflow.</strong><small>WEB · SYSTEMS · EXPERIENCE</small></div></div>
      </section>
      <section className="intro-strip" id="about"><p>GOOD TECHNOLOGY SHOULD MAKE THE NEXT STEP CLEARER.</p><span>We focus on useful digital foundations—not complexity for its own sake.</span></section>
      <section className="content-section section-wrap" id="solutions"><div className="section-heading"><p className="eyebrow">WHAT WE HELP WITH</p><h2>Make your digital presence<br />work harder.</h2><p>Start with the business need. Choose the technology that fits.</p></div><div className="service-grid" id="services">{services.map(([number, title, copy, tags]) => <article className="service-card" key={number}><span className="card-number">{number} / NEXORA</span><h3>{title}</h3><p>{copy}</p><div className="service-tags">{tags}</div><a href="#contact">Discuss this service <span>↗</span></a></article>)}</div></section>
      <section className="process-section" id="process"><div className="section-wrap"><div className="section-heading"><p className="eyebrow">A CLEAR WAY OF WORKING</p><h2>Clarity before code.<br /><span>Confidence at handover.</span></h2></div><div className="process-grid">{steps.map(([number, title, copy]) => <article className="process-card" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
      <section className="content-section section-wrap" id="contact"><div className="contact-panel"><div><p className="eyebrow">START A CONVERSATION</p><h2>Have a project in mind?</h2><p>Tell us what your business needs. We’ll discuss the requirements and agree on a practical scope before work begins.</p><div className="contact-meta"><span>HYDERABAD, TELANGANA, INDIA</span><span>contact@nexoratechnologies.website</span></div></div><div className="contact-actions"><a className="button button-primary" href={whatsapp} target="_blank" rel="noopener noreferrer">Start on WhatsApp <span>↗</span></a><a className="contact-email" href="mailto:contact@nexoratechnologies.website">Or email your enquiry</a></div></div></section>
    </main>
    <footer className="site-footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">N<span>.</span></span><span className="brand-name">NEXORA<small>TECHNOLOGIES</small></span></a><span>© {new Date().getFullYear()} Nexora Technologies · Hyderabad, India</span><div><a href="https://nexoratechnologies.website/privacy-policy">Privacy</a><a href="https://nexoratechnologies.website/terms">Terms</a></div></footer>
    <p className="sr-only" aria-live="polite">API connection: {apiStatus === "checking" ? "checking" : apiStatus === "online" ? "available" : "not available in this preview"}.</p>
  </div>;
}
