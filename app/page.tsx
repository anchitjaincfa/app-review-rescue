import { Analyzer } from "@/components/analyzer";

export default function Home() {
  return (
    <main>
      <nav className="nav shell" aria-label="Primary">
        <a className="brand" href="#top" aria-label="App Review Rescue home">
          <span className="brand-mark">AR</span>
          <span>App Review Rescue</span>
        </a>
        <a className="nav-link" href="#privacy">Privacy</a>
      </nav>

      <section className="hero shell" id="top">
        <div className="eyebrow"><span className="pulse" /> Independent review guidance</div>
        <h1>Rejected by Meta?<br /><em>Know exactly what to fix.</em></h1>
        <p className="hero-copy">
          Turn vague reviewer feedback into a prioritized resubmission packet: verified evidence,
          a demo-video plan, copy-ready reviewer notes, and a safe brief for your engineering agent.
        </p>
        <div className="trust-row" aria-label="Product trust statements">
          <span>No account required</span><span>Stateless by design</span><span>No approval guarantee</span>
        </div>
      </section>

      <Analyzer />

      <section className="how shell" aria-labelledby="how-heading">
        <div>
          <p className="section-label">HOW IT WORKS</p>
          <h2 id="how-heading">From rejection to resubmission, without the guesswork.</h2>
        </div>
        <ol className="steps">
          <li><span>01</span><strong>Submit</strong><p>Paste the exact rejection and name the permission you requested.</p></li>
          <li><span>02</span><strong>Diagnose</strong><p>We separate reviewer facts from inference and best practice.</p></li>
          <li><span>03</span><strong>Resubmit</strong><p>Work through testable fixes, then copy your reviewer notes and agent brief.</p></li>
        </ol>
      </section>

      <section className="privacy shell" id="privacy">
        <p className="section-label">PRIVACY BY DEFAULT</p>
        <h2>Your rejection is a request, not a record.</h2>
        <p>The MVP has no case database. It blocks likely secrets, redacts contact details before model processing, and never puts submission text in application logs.</p>
      </section>

      <footer className="shell">
        <span>App Review Rescue</span>
        <p>Independent service. Not affiliated with or endorsed by Meta. Not legal advice. Approval is never guaranteed.</p>
      </footer>
    </main>
  );
}
