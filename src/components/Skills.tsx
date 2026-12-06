const skillCategories = [
  {
    title: 'Agentic AI',
    icon: 'fa-robot',
    skills: [
      'LangGraph',
      'LangChain',
      'Multi-Agent Orchestration',
      'Tool / Function Calling',
      'Autonomous Agents',
      'Human-in-the-Loop',
      'Prompt Engineering',
    ],
  },
  {
    title: 'LLMs & RAG',
    icon: 'fa-brain',
    skills: [
      'OpenAI',
      'Claude',
      'RAG',
      'Hybrid Search (Vector + BM25)',
      'Embeddings',
      'Fine-Tuning',
      'Transformers & NLP',
      'STT / TTS',
    ],
  },
  {
    title: 'LLMOps & Inference',
    icon: 'fa-microchip',
    skills: [
      'LangSmith Evals & Tracing',
      'Observability',
      'Model Routing & Fallbacks',
      'vLLM',
      'CUDA',
      'NVIDIA L4',
      'MLOps',
    ],
  },
  {
    title: 'Languages & Frameworks',
    icon: 'fa-code',
    skills: ['Python', 'JavaScript', 'Node.js', 'React', 'Next.js', 'FastAPI', 'Flask', 'Flutter', 'C++', 'REST APIs'],
  },
  {
    title: 'Databases & Vector Stores',
    icon: 'fa-database',
    skills: ['PostgreSQL', 'pgvector', 'FAISS', 'Pinecone', 'MongoDB', 'MySQL'],
  },
  {
    title: 'Automation & Integrations',
    icon: 'fa-gears',
    skills: ['n8n', 'Make.com', 'Zapier', 'Retell AI', 'WhatsApp Business API', 'GoHighLevel', 'ActiveCampaign'],
  },
  {
    title: 'Cloud & Security',
    icon: 'fa-cloud',
    skills: ['GCP', 'Linux', 'CI/CD', 'JWT', 'OAuth', 'RBAC'],
  },
]

export default function Skills() {
  return (
    <section className="section" id="skills">
      <p className="chapter-label"><span>02</span> THE INVENTORY</p>
      <div className="section-header">
        <h2>Tools of the trade<span>.</span></h2>
        <div className="section-line" />
      </div>

      <p className="section-subtitle">Skills &amp; expertise collected along the way</p>
      <div className="skills-grid">
        {skillCategories.map((cat) => (
          <div key={cat.title} className="skill-category">
            <h3>
              <i className={`fas ${cat.icon}`}></i> {cat.title}
            </h3>
            <div className="skill-tags">
              {cat.skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
