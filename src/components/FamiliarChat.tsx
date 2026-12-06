'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'

type ChatRole = 'user' | 'assistant'
type ChatMessage = { role: ChatRole; content: string }

const SUGGESTIONS = [
  'What does Nitin do?',
  'Show me his AI projects',
  'What is his tech stack?',
  'How can I contact him?',
]

function FamiliarMark() {
  return (
    <svg className="familiar-mark" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M13 27 8 7l18 12c4-2 9-2 13 0L57 7l-6 22c3 4 4 8 2 13-3 8-11 13-21 13S14 50 11 42c-2-5-1-11 2-15Z" fill="#c7784f" />
      <path d="m13 15 11 7-8 3-1 6-2-6-3-2Zm38 0-11 7 8 3 1 6 2-6 3-2Z" fill="#f1c99d" />
      <path d="M18 34c3-2 7-2 10 0m8 0c3-2 7-2 10 0" fill="none" stroke="#453630" strokeLinecap="round" strokeWidth="2.4" />
      <path d="M24 42c3-4 13-4 16 0-2 5-5 7-8 7s-6-2-8-7Z" fill="#f4dfbd" />
      <path d="M29 41h6l-3 3Z" fill="#553b35" />
      <path d="M32 44v2m0 0c-2 2-4 2-6 1m6-1c2 2 4 2 6 1" fill="none" stroke="#765044" strokeLinecap="round" strokeWidth="1.4" />
      <path d="m48 7 2-5 2 5 5 2-5 2-2 5-2-5-5-2Z" fill="#edc887" />
    </svg>
  )
}

export default function FamiliarChat() {
  const [visible, setVisible] = useState(false)
  const [open, setOpen] = useState(false)
  const [showGreeting, setShowGreeting] = useState(false)
  const [reaction, setReaction] = useState(0)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const familiarRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return

    const updateVisibility = () => {
      const pastHero = hero.getBoundingClientRect().bottom <= 0
      setVisible(pastHero)
      if (!pastHero) setOpen(false)
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    }
  }, [])

  useEffect(() => {
    if (!visible) return
    setShowGreeting(true)
    const timeout = window.setTimeout(() => setShowGreeting(false), 4800)
    return () => window.clearTimeout(timeout)
  }, [visible])

  useEffect(() => {
    if (!open) return
    setShowGreeting(false)
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        familiarRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  useEffect(() => {
    const node = messagesRef.current
    if (node) node.scrollTop = node.scrollHeight
  }, [messages, pending, error, open])

  async function ask(text: string) {
    const question = text.trim()
    if (!question || pending) return

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(nextMessages)
    setInput('')
    setError(null)
    setPending(true)
    inputRef.current?.focus()

    try {
      const response = await fetch('/api/familiar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      })
      const data = (await response.json().catch(() => null)) as { reply?: string; error?: string } | null
      const reply = data?.reply
      if (!response.ok || !reply) {
        throw new Error(data?.error || 'The Familiar could not answer right now.')
      }
      setMessages([...nextMessages, { role: 'assistant', content: reply }])
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The Familiar could not answer right now.')
    } finally {
      setPending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void ask(input)
  }

  if (!visible) return null

  return (
    <div className="familiar">
      {showGreeting && !open && (
        <p className="familiar-greeting" role="status">Psst... hi, traveler! I&apos;m Nitin&apos;s little guide. Welcome to the adventure.</p>
      )}
      {open && (
        <section className="familiar-panel" id="familiar-panel" role="dialog" aria-labelledby="familiar-title" aria-modal="false">
          <header className="familiar-panel-header">
            <div className="familiar-panel-avatar"><FamiliarMark /></div>
            <div className="familiar-panel-heading">
              <span>YOUR PORTFOLIO GUIDE</span>
              <h2 id="familiar-title">Nitin&apos;s Familiar</h2>
            </div>
            <button
              className="familiar-panel-close"
              type="button"
              onClick={() => {
                setOpen(false)
                familiarRef.current?.focus()
              }}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>
          <div className="familiar-chat">
            <div
              className="familiar-messages"
              ref={messagesRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Conversation with Nitin's Familiar"
            >
              {messages.length === 0 && (
                <div className="familiar-empty">
                  <p>Well met, traveler! Ask me about Nitin&apos;s quests, skills, or how to reach him.</p>
                  <div className="familiar-suggestions">
                    {SUGGESTIONS.map((suggestion) => (
                      <button key={suggestion} type="button" className="familiar-chip" onClick={() => void ask(suggestion)}>
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`familiar-message familiar-message--${message.role}`}>
                  {message.content}
                </div>
              ))}
              {pending && (
                <div className="familiar-message familiar-message--assistant familiar-message--typing" role="status">
                  <span className="familiar-dot" aria-hidden="true" />
                  <span className="familiar-dot" aria-hidden="true" />
                  <span className="familiar-dot" aria-hidden="true" />
                  <span className="familiar-sr-only">Familiar is thinking</span>
                </div>
              )}
            </div>
            {error && <p className="familiar-error" role="alert">{error}</p>}
            <form className="familiar-form" onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                className="familiar-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about Nitin..."
                aria-label="Ask Nitin's Familiar a question"
                maxLength={2000}
                autoComplete="off"
                enterKeyHint="send"
              />
              <button className="familiar-send" type="submit" disabled={pending || !input.trim()} aria-label="Send question">
                {pending ? '...' : 'Ask'}
              </button>
            </form>
          </div>
          <p className="familiar-footnote">Answers are based on Nitin&apos;s resume. Verify anything important.</p>
        </section>
      )}
      <button
        ref={familiarRef}
        type="button"
        className={`familiar-button familiar-button--reaction-${reaction % 2 ? 'two' : 'one'}`}
        onClick={() => {
          setReaction((current) => current + 1)
          setOpen((current) => !current)
        }}
        aria-expanded={open}
        aria-controls={open ? 'familiar-panel' : undefined}
        aria-label={open ? "Close Nitin's Familiar" : "Meet Nitin's Familiar"}
        title={open ? "Close Nitin's Familiar" : "Meet Nitin's Familiar"}
      >
        <FamiliarMark />
        <span className={`familiar-spark${open ? ' familiar-spark--close' : ''}`} aria-hidden="true">{open ? '×' : '✦'}</span>
      </button>
    </div>
  )
}
