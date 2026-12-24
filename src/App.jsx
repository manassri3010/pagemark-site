import Nav from './components/Nav.jsx';
import HeroChart from './components/HeroChart.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import PilotForm from './components/PilotForm.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <div className="card">
          <section className="hero" aria-labelledby="hero-title">
            <h1 id="hero-title">Your server,<br />running your firm.</h1>
            <p className="sub">Ask your case files anything and get answers that cite the page. The more lawyers use it, the less it costs.</p>
            <div className="hero-ctas">
              <a className="btn light" href="#pilot">Request a pilot</a>
              <a className="btn text" href="#how">
                See how it works
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
            </div>
          </section>
          <HeroChart />
        </div>
        <HowItWorks />
        <PilotForm />
      </main>
      <Footer />
    </>
  );
}
