export default function About() {
  return (
    <section className="section" id="about">
      <p className="chapter-label"><span>01</span> THE ORIGIN STORY</p>
      <div className="section-header">
        <h2>Meet the adventurer<span>.</span></h2>
        <div className="section-line" />
      </div>

      <p className="section-subtitle">A little about me</p>
      <p className="about-text">
        Full Stack AI Engineer with 3+ years building production agentic AI and GenAI end to end: LangGraph
        multi-agent orchestration, tool-calling agents, RAG, voice agents, LLM evals and observability, and
        GPU-optimized inference with vLLM and CUDA, backed by React/Next.js, Python (FastAPI, Flask), and Node.js.
      </p>

      <div className="stats-bar" style={{ margin: '40px auto 0' }}>
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-briefcase"></i>
          </div>
          <div className="stat-number" data-target="3" data-suffix="×">
            0
          </div>
          <div className="stat-label">Faster inference</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-code"></i>
          </div>
          <div className="stat-number" data-target="45" data-suffix="%">
            0
          </div>
          <div className="stat-label">Accuracy via fine-tuning</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-cogs"></i>
          </div>
          <div className="stat-number" data-target="3" data-suffix="k+">
            0
          </div>
          <div className="stat-label">Active app users</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-certificate"></i>
          </div>
          <div className="stat-number" data-target="1" data-suffix="k+">
            0
          </div>
          <div className="stat-label">Autonomous actions daily</div>
        </div>
      </div>
    </section>
  )
}
