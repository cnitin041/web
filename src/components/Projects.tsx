const projects = [
  {
    title: 'Lightweight Chat Service',
    icon: 'fa-comments',
    description:
      'Hybrid RAG chat service combining FAISS vector search with BM25, with persistent conversation memory and multi-tenant isolation through per-source scoped API keys.',
    tags: ['Python', 'FAISS', 'BM25', 'Hybrid RAG'],
  },
  {
    title: 'Listen AI — Voice Memo',
    icon: 'fa-microphone-lines',
    description:
      'Turns voice recordings into structured memos using GCP Speech-to-Text. An n8n workflow extracts priority and timestamps to create calendar events or send emails.',
    tags: ['GCP Speech-to-Text', 'n8n', 'Workflow Automation'],
  },
  {
    title: 'Aspira Edge',
    icon: 'fa-heart-pulse',
    description:
      'FMGE exam-prep app for Android and iOS with 3,000+ active users. Features Google Sign-In, RBAC, secure content delivery, booking, push notifications, progress tracking, and subscriptions.',
    tags: ['Flutter', 'Node.js', 'Google Sign-In', 'RBAC'],
  },
  {
    title: 'Content Manager',
    icon: 'fa-newspaper',
    description:
      'Scrapes keyword-based news and generates HTML articles with Make.com and FastAPI. Drafts go through admin review before publishing.',
    tags: ['Make.com', 'FastAPI', 'Content Automation'],
  },
]

export default function Projects() {
  return (
    <section className="section" id="projects">
      <p className="chapter-label"><span>05</span> THE QUEST LOG</p>
      <div className="section-header">
        <h2>Quests conquered<span>.</span></h2>
        <div className="section-line" />
      </div>

      <p className="section-subtitle">Selected projects, built for the real world</p>
      <div className="projects-grid">
        {projects.map((project, index) => (
          <div key={project.title} className="project-card">
            <div className="project-image">
              <span className="quest-number">QUEST 0{index + 1}</span>
              <span className="project-image-text"><i className={`fas ${project.icon}`} aria-hidden="true" /></span>
              <span className="quest-star" aria-hidden="true">✦</span>
            </div>
            <div className="project-card-body">
              <span className="quest-status"><i className="fas fa-check" /> QUEST COMPLETE</span>
              <h3>{project.title}</h3>
              <p>{project.description}</p>
              {project.tags && (
                <div className="project-tags">
                  {project.tags.map((tag) => (
                    <span key={tag} className="project-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
