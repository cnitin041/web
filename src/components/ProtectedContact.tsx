'use client'

import { useRef, useState } from 'react'
import Script from 'next/script'

type Action = 'phone' | 'resume'
type Recaptcha = {
  render: (element: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void }) => number
  reset: (id: number) => void
}

declare global {
  interface Window { grecaptcha?: Recaptcha }
}

export default function ProtectedContact({ siteKey }: { siteKey?: string }) {
  const [action, setAction] = useState<Action | null>(null)
  const [phone, setPhone] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [started, setStarted] = useState(false)
  const actionRef = useRef<Action>('phone')
  const challengeRef = useRef<HTMLDivElement>(null)
  const widgetRef = useRef<number | null>(null)

  function resetChallenge() {
    if (widgetRef.current !== null) window.grecaptcha?.reset(widgetRef.current)
  }

  async function verify(token: string) {
    setBusy(true)
    setMessage('Verifying…')
    try {
      const response = await fetch('/api/protected-contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, action: actionRef.current }),
      })
      if (!response.ok) throw new Error('Verification failed')
      if (actionRef.current === 'phone') {
        const result = await response.json()
        setPhone(result.phone)
      } else {
        const url = URL.createObjectURL(await response.blob())
        const link = document.createElement('a')
        link.href = url
        link.download = 'Nitin-Choudhary-Resume.pdf'
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      setAction(null)
      setMessage('')
    } catch {
      setMessage('Verification failed or is unavailable. Please try again or get in touch by email.')
    } finally {
      setBusy(false)
      resetChallenge()
    }
  }

  function start(nextAction: Action) {
    if (!siteKey) {
      setMessage('Verification is not configured yet. Please get in touch by email.')
      return
    }
    actionRef.current = nextAction
    setAction(nextAction)
    setStarted(true)
    setMessage('')
    resetChallenge()
  }

  return (
    <div className="protected-contact">
      <div className="hero-contact">
        <a href="mailto:cnitin041@gmail.com"><i className="fas fa-envelope" /> cnitin041@gmail.com</a>
        {phone ? (
          <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}><i className="fas fa-phone" /> {phone}</a>
        ) : (
          <button type="button" onClick={() => start('phone')} disabled={busy}><i className="fas fa-phone" /> Reveal phone number</button>
        )}
        <button type="button" onClick={() => start('resume')} disabled={busy}><i className="fas fa-file-arrow-down" /> Download resume</button>
      </div>
      {started && siteKey && (
        <>
          <Script
            src="https://www.google.com/recaptcha/api.js?render=explicit"
            strategy="afterInteractive"
            onReady={() => {
              if (challengeRef.current && widgetRef.current === null && window.grecaptcha) {
                widgetRef.current = window.grecaptcha.render(challengeRef.current, {
                  sitekey: siteKey,
                  callback: verify,
                  'expired-callback': () => setMessage('Verification expired. Please try again.'),
                  'error-callback': () => setMessage('Verification could not load. Please try again or get in touch by email.'),
                })
              }
            }}
            onError={() => setMessage('Verification could not load. Please try again or get in touch by email.')}
          />
          <div className="verification-panel" hidden={!action}>
            <div className="verification-header">
              <p>Verify you&apos;re human to {action === 'phone' ? 'reveal the phone number' : 'download the resume'}.</p>
              <button type="button" onClick={() => { setAction(null); setMessage(''); resetChallenge() }} disabled={busy} aria-label="Close verification">×</button>
            </div>
            <div ref={challengeRef} />
          </div>
        </>
      )}
      <p className="verification-message" role="status">{message}</p>
    </div>
  )
}
