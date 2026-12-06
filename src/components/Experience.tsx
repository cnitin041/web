const experiences = [
  {
    title: 'Full Stack AI Engineer',
    company: 'DriftPoint Technologies Pvt. Ltd.',
    date: 'Dec 2024 - Present',
    badge: 'Current',
    metric: '3× faster inference',
    points: [
      'Built W3Agent, a LangGraph master-worker multi-agent system with LangChain tools and pgvector, handling 500+ emails and 1,000+ autonomous actions daily and saving 4+ hours of manual work each day.',
      'Implemented multi-LLM routing across self-hosted vLLM with Claude/OpenAI fallback, plus LangSmith evals and traces and human approval gates for sensitive actions.',
      'Built Retell AI and GoHighLevel voice agents and WhatsApp AI automation for lead qualification, FAQs, and scheduling.',
      'Developed WarrantyHub, which validates 1,000+ orders daily across multiple Amazon seller accounts.',
      'Served models on an NVIDIA L4 GPU behind Flask/Gunicorn, achieving 3× faster inference with CUDA tuning and +45% accuracy through fine-tuning.',
      'Shipped React/Next.js frontends and Node.js JWT-secured APIs serving 1,000+ concurrent requests.',
    ],
  },
  {
    title: 'Web Developer',
    company: 'Digifluence Online',
    date: 'Nov 2023 - Nov 2024',
    badge: undefined,
    metric: '10,000+ app downloads',
    points: [
      'Built ERP data pipelines and CRM modules, improving efficiency by 40% and cutting administrative work by 60%.',
      'Developed Node.js, MongoDB, and MySQL APIs using MVC architecture, reducing development time by 30%.',
      'Contributed to web and mobile apps with 10,000+ downloads, and supported SEO and UI improvements contributing to 90% higher organic traffic and 75% higher engagement.',
    ],
  },
]

export default function Experience() {
  return (
    <section className="section" id="experience">
      <p className="chapter-label"><span>03</span> THE JOURNEY SO FAR</p>
      <div className="section-header">
        <h2>Experience points<span>.</span></h2>
        <div className="section-line" />
      </div>

      <p className="section-subtitle">Work experience, milestones, and lessons learned</p>
      <div className="timeline">
        {experiences.map((exp) => (
          <div key={exp.title + exp.company} className="timeline-item">
            <div className="timeline-dot" />
            <div className="timeline-card">
              <div className="timeline-card-header">
                <h3>{exp.title}</h3>
                {exp.badge && <span className="timeline-badge">{exp.badge}</span>}
              </div>
              <p className="timeline-company">{exp.company}</p>
              <p className="timeline-date">{exp.date} {exp.metric ? `· ${exp.metric}` : ''}</p>
              <ul className="timeline-points">
                {exp.points.map((point, i) => (
                  <li key={i}>{point}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
