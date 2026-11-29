import Brand from "./Brand.jsx";

export default function AuthLayout({ children, eyebrow = "YOUR WORK, IN SYNC", title, subtitle, step }) {
  return <main className="auth-shell">
    <section className="auth-panel">
      <header className="auth-header"><Brand /><span className="header-note">PROJECTS THAT MOVE WITH YOU</span></header>
      <div className="auth-content">
        {step && <div className="step-label"><span className="step-dot" />{step}</div>}
        <p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="auth-subtitle">{subtitle}</p>
        {children}
      </div>
      <footer className="auth-footer"><span>© 2026 Studioo</span><span>Built for the way teams work.</span></footer>
    </section>
    <aside className="auth-art" aria-hidden="true">
      <div className="art-grid"/><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/>
      <div className="art-copy"><div className="art-kicker"><span/>THE CALM IN THE BUILD</div><h2>Make room<br/>for the <em>work.</em></h2><p>Your team’s work, context, and momentum — finally in one place.</p>
        <div className="art-card"><div className="art-card-top"><span className="tiny-logo">s</span><span>THIS WEEK</span><span className="live-pill">● LIVE</span></div><div className="art-line wide"/><div className="art-line medium"/><div className="art-progress"><span/></div><div className="art-card-bottom"><span>Project momentum</span><strong>On track <b>↗</b></strong></div></div>
      </div><div className="art-caption">A little more clarity. A lot more making.</div>
    </aside>
  </main>;
}
