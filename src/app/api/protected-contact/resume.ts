import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export async function createResume(phone: string) {
  const pdf = await PDFDocument.create()
  pdf.setTitle('Nitin Choudhary - Resume')
  pdf.setAuthor('Nitin Choudhary')
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const pageWidth = 595
  const pageHeight = 842
  const margin = 42
  const maxWidth = pageWidth - margin * 2
  let page = pdf.addPage([pageWidth, pageHeight])
  let y = pageHeight - margin

  function line(text: string, size = 9, isBold = false, indent = 0) {
    const font = isBold ? bold : regular
    const words = text.split(/\s+/)
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      const next = current ? `${current} ${word}` : word
      if (current && font.widthOfTextAtSize(next, size) > maxWidth - indent) {
        lines.push(current)
        current = word
      } else {
        current = next
      }
    }
    if (current) lines.push(current)
    for (const content of lines) {
      if (y < margin + size + 4) {
        page = pdf.addPage([pageWidth, pageHeight])
        y = pageHeight - margin
      }
      page.drawText(content, { x: margin + indent, y, size, font, color: rgb(0.12, 0.16, 0.2) })
      y -= size + 3
    }
  }

  function section(title: string) {
    y -= 7
    line(title, 10, true)
    y -= 1
  }

  function bullet(text: string) {
    line(`- ${text}`, 9, false, 8)
  }

  line('Nitin Choudhary', 19, true)
  line('Full Stack AI Engineer | Agentic AI | Multi-Agent Systems | GenAI & RAG', 10, true)
  line(`Jaipur, India | cnitin041@gmail.com | ${phone}`, 9)
  line('linkedin.com/in/nitin-choudhary-6318bb223 | github.com/cnitin041', 9)

  section('SUMMARY')
  line('Full Stack AI Engineer with 3+ years building production agentic AI and GenAI applications end to end: LangGraph multi-agent orchestration, tool-calling agents, RAG, voice AI agents, LLM evals and observability, and GPU-optimized inference (vLLM, CUDA). Ships React/Next.js frontends and Python (FastAPI, Flask) and Node.js backends that automate real business workflows.')

  section('SKILLS')
  line('Agentic AI: LangGraph, LangChain, Multi-Agent Orchestration, Tool / Function Calling, Autonomous Agents, Human-in-the-Loop, Prompt Engineering')
  line('LLMs & RAG: OpenAI, Claude, RAG, Hybrid Search (Vector + BM25), Embeddings, Fine-Tuning, Transformers, NLP, Speech-to-Text, Text-to-Speech')
  line('LLMOps & Serving: LangSmith (Evals, Tracing, Observability), LLM Routing & Fallbacks, vLLM, Model Serving, Inference Optimization, CUDA, NVIDIA L4, MLOps')
  line('Languages & Frameworks: Python, JavaScript, Node.js, React, Next.js, FastAPI, Flask, Flutter, C++, REST APIs')
  line('Databases & Vector Stores: PostgreSQL, pgvector, FAISS, Pinecone, MongoDB, MySQL')
  line('Automation, Voice AI & CRM: n8n, Make.com, Zapier, Retell AI, WhatsApp Business API, GoHighLevel (GHL), ActiveCampaign')
  line('Cloud, DevOps & Security: GCP, Linux, CI/CD, JWT, OAuth, RBAC')

  section('EXPERIENCE')
  line('Full Stack AI Engineer | DriftPoint Technologies Pvt. Ltd. | Dec 2024 - Present', 9, true)
  bullet('Architected W3Agent, a production multi-agent platform using LangGraph stateful master-worker orchestration, LangChain tool-calling agents and pgvector retrieval, automating 500+ emails and 1,000+ autonomous actions daily (4+ hours saved per day).')
  bullet('Built the LLMOps layer: multi-LLM routing on self-hosted vLLM with Claude/OpenAI fallbacks for cost and latency, LLM evals and tracing in LangSmith, and human-in-the-loop approval gates feeding a self-improving loop.')
  bullet('Shipped voice AI agents (Retell AI + GoHighLevel CRM) for lead qualification, FAQs, booking and call routing, plus a WhatsApp Business API agent with AI replies, sentiment analysis and email fallback.')
  bullet('Built WarrantyHub, an AI workflow automation platform validating 1,000+ orders daily across Amazon seller accounts with automated outreach; delivered client automations on n8n, Make.com and GHL.')
  bullet('Deployed multi-model GPU serving on NVIDIA L4 (Flask, Gunicorn, model preloading, no cold starts); hit 3x faster inference via CUDA and GPU memory optimization and +45% accuracy by fine-tuning transformers.')
  bullet('Delivered full-stack AI products: React/Next.js frontends and secure Node.js REST APIs (JWT) serving 1,000+ concurrent requests, shipped via CI/CD.')
  line('Web Developer | Digifluence Online | Nov 2023 - Nov 2024', 9, true)
  bullet('Automated ERP data pipelines and built custom CRM modules, lifting workflow efficiency 40% and cutting manual admin 60%.')
  bullet('Built backend APIs and MVC modules on Node.js, MongoDB and MySQL, reducing development time by 30%.')
  bullet('Contributed to web and mobile apps with 10,000+ downloads, working on secure authentication and backend performance.')
  bullet('Supported technical SEO, UI and performance tuning, contributing to +90% organic traffic and +75% user engagement.')

  section('PROJECTS')
  line('Lightweight Chat Service - RAG & Secure Vector Storage | Python, FAISS, BM25', 9, true)
  bullet('Built a RAG chat service with hybrid retrieval (FAISS vector search + BM25 keyword matching) over knowledge bases built from text files and scraped web URLs, with persistent conversation memory.')
  bullet('Designed multi-tenant isolation: per-source vector stores, accessible only via scoped access keys in the request payload.')
  line('Listen - AI Voice Memo & Orchestration Agent | GCP Speech-to-Text, n8n', 9, true)
  bullet('Converts voice input into structured memos with GCP Speech-to-Text and LLMs; an n8n agentic workflow evaluates priority and timestamps to auto-book calendar events or send targeted emails.')
  line('Aspira Edge - FMGE Exam Prep App | Flutter, Node.js', 9, true)
  bullet('Built a cross-platform medical exam prep app on Android and iOS for FMGE aspirants, serving 3,000+ active users with previous-year questions, revision notes, concept videos and flashcards.')
  bullet('Implemented secure authentication with Google Sign-In, role-based access control and piracy-protected content delivery.')
  bullet('Added mentorship session booking, real-time push notifications and live progress tracking, plus subscription-based access.')
  line('Content Manager - Automated SEO Blog Generator | Make.com, FastAPI', 9, true)
  bullet('Scrapes keyword-targeted news and generates HTML blog articles, with an admin dashboard for one-click review and publishing.')

  section('EDUCATION')
  line('B.Tech, Artificial Intelligence and Data Science | Arya College of Engineering & I.T. | CGPA: 8.78 | 2024', 9, true)
  bullet('Presented research paper "Characteristics & Comparative Analysis of MongoDB" at a national conference.')
  section('CERTIFICATIONS')
  line('AI Agent Builder (Credly) | Introduction to Generative AI | Data Science and Machine Learning | Python Certification (Grass)')

  return pdf.save()
}
