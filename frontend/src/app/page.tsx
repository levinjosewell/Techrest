const metrics = [
  { label: "ACCURACY", value: "—", note: "No sessions yet" },
  { label: "REACTION TIME", value: "—", note: "No sessions yet" },
  { label: "PRECISION", value: "—", note: "No sessions yet" },
  { label: "CONSISTENCY", value: "—", note: "No sessions yet" }
];

const stages = [
  {
    index: "01",
    title: "Capture",
    description: "Record real gameplay interactions and session events."
  },
  {
    index: "02",
    title: "Understand",
    description: "Find recurring mistakes and the conditions behind them."
  },
  {
    index: "03",
    title: "Improve",
    description: "Turn verified insights into focused training recommendations."
  }
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#090d12] text-[#edf2f7]">
      <div className="ambient-grid" aria-hidden="true" />
      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-7 sm:px-10">
        <header className="flex items-center justify-between border-b border-white/10 pb-6">
          <a href="/" className="wordmark">
            PLAY<span>TRACE</span>
          </a>
          <div className="header-status">
            <span className="status-dot" />
            GAMING PERFORMANCE INTELLIGENCE
          </div>
        </header>

        <section className="hero-grid flex-1">
          <div className="hero-copy">
            <p className="eyebrow"><span /> YOUR GAMEPLAY, DECODED.</p>
            <h1>
              Play with intent.
              <br />
              <span>Improve with insight.</span>
            </h1>
            <p className="hero-description">
              PLAYTRACE turns gameplay behaviour into clear performance insights,
              revealing what is holding you back and what to practise next.
            </p>
            <div className="hero-actions">
              <span className="primary-label">PROTOTYPE IN DEVELOPMENT</span>
              <span className="flow-label">CAPTURE&nbsp; / &nbsp;UNDERSTAND&nbsp; / &nbsp;IMPROVE</span>
            </div>
          </div>

          <section className="intelligence-card" aria-label="Player intelligence preview">
            <div className="card-heading">
              <div>
                <p className="card-kicker">PLAYER INTELLIGENCE</p>
                <h2>Performance overview</h2>
              </div>
              <span className="preview-tag">LIVE PREVIEW</span>
            </div>

            <div className="metric-grid">
              {metrics.map((metric) => (
                <article className="metric-card" key={metric.label}>
                  <p>{metric.label}</p>
                  <strong>{metric.value}</strong>
                  <span>{metric.note}</span>
                </article>
              ))}
            </div>

            <div className="insight-placeholder">
              <div className="insight-title">
                <span className="status-dot" />
                INSIGHT ENGINE
              </div>
              <p>
                Complete a training session to unlock your performance breakdown
                and evidence-based coaching report.
              </p>
            </div>
          </section>
        </section>

        <section className="stage-grid" aria-label="How PLAYTRACE works">
          {stages.map((stage) => (
            <article className="stage" key={stage.index}>
              <span>{stage.index}</span>
              <div>
                <h2>{stage.title}</h2>
                <p>{stage.description}</p>
              </div>
            </article>
          ))}
        </section>

        <footer className="footer">
          <span>TECHREST / PLAYTRACE</span>
          <span>INITIAL PROJECT SCAFFOLD</span>
        </footer>
      </div>
    </main>
  );
}
