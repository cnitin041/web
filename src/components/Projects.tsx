type ProjectLink = { label: string; href: string }

type Project = {
  title: string
  icon: string
  description: string
  tags: string[]
  image?: string
  links?: ProjectLink[]
  live?: boolean
}

const projects: Project[] = [
  {
    title: 'OrbitX — Intelligent Outreach',
    icon: 'fa-satellite-dish',
    live: true,
    description:
      'A precision outreach platform that unifies prospecting, email sequencing, and follow-up, with real-time contact enrichment, warm-up safeguards, and an AI assistant that acts on your pipeline.',
    tags: ['AI Assistant', 'Email Sequencing', 'Lead Enrichment', 'Automation'],
    image: '/projects/orbitx.png',
    links: [{ label: 'Visit OrbitX', href: 'https://orbitx.parnex.in' }],
  },
  {
    title: 'Parnex — AI Automation Platform',
    icon: 'fa-gears',
    live: true,
    description:
      'A platform for AI-driven automation: train website chatbots, orchestrate Make and n8n workflows, and deploy AI agents for support, lead qualification, and operations without code.',
    tags: ['n8n', 'Make', 'AI Agents', 'Chatbots', 'No-Code'],
    image: '/projects/parnex-automate.png',
    links: [{ label: 'Visit Parnex', href: 'https://automate.parnex.in' }],
  },
  {
    title: 'Aspira Edge — FMGE Exam Prep',
    icon: 'fa-heart-pulse',
    live: true,
    description:
      'Cross-platform FMGE prep app with LMR 3.0, PYQs, mock tests, flashcards, videos and notes. Secure, piracy-protected content with 10K+ active students on iOS and Android.',
    tags: ['Flutter', 'Node.js', 'iOS', 'Android', 'RBAC'],
    image: '/projects/aspira-edge.png',
    links: [
      { label: 'App Store', href: 'https://apps.apple.com/us/app/aspira-edge/id6755354949' },
      { label: 'Play Store', href: 'https://play.google.com/store/apps/details?id=com.fmge.fmge_app&hl=en_IN' },
      { label: 'Website', href: 'https://aspiraedge.com/' },
    ],
  },
  {
    title: 'PDF Chat — AI Document Q&A',
    icon: 'fa-file-pdf',
    live: true,
    description:
      'A retrieval-augmented PDF chat app: upload up to 200 MB per file, process documents with Nemotron 3.5 parsing and embeddings, then ask questions and get grounded answers.',
    tags: ['Streamlit', 'RAG', 'Nemotron', 'Embeddings', 'Python'],
    image: '/projects/pdf-chat.png',
    links: [{ label: 'Open PDF Chat', href: 'https://mypdfexpert.streamlit.app/' }],
  },
  {
    title: 'Listen AI — Voice Memo',
    icon: 'fa-microphone-lines',
    description:
      'Turns voice recordings into structured memos using GCP Speech-to-Text. An n8n workflow extracts priority and timestamps to create calendar events or send emails.',
    tags: ['GCP Speech-to-Text', 'n8n', 'Workflow Automation'],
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
            <div className={`project-image${project.image ? ' project-image--photo' : ''}`}>
              {project.image ? (
                <img src={project.image} alt={`${project.title} preview`} loading="lazy" />
              ) : (
                <span className="project-image-text"><i className={`fas ${project.icon}`} aria-hidden="true" /></span>
              )}
              <span className="quest-number">QUEST 0{index + 1}</span>
              <span className="quest-star" aria-hidden="true">✦</span>
            </div>
            <div className="project-card-body">
              <span className="quest-status">
                <i className={`fas ${project.live ? 'fa-circle' : 'fa-check'}`} /> {project.live ? 'LIVE PRODUCT' : 'QUEST COMPLETE'}
              </span>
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
              {project.links && (
                <div className="project-links">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      className="project-link"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label} <i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
                    </a>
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
