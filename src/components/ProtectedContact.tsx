'use client'

import { useCallback, useEffect, useState } from 'react'
import Script from 'next/script'

type Action = 'phone' | 'resume'

type EnterpriseRecaptcha = {
  ready: (callback: () => void) => void
  execute: (siteKey: string, options: { action: string }) => Promise<string>
}

declare global {
  interface Window {
    grecaptcha?: {
      enterprise?: EnterpriseRecaptcha
    }
  }
}

export default function ProtectedContact({ siteKey }: { siteKey?: string }) {
  const [phone, setPhone] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [started, setStarted] = useState(false)
  const [scriptLoaded, setScriptLoaded] = useState(false)
  const [pendingAction, setPendingAction] = useState<Action | null>(null)

  const runVerification = useCallback(
    async (nextAction: Action) => {
      const recaptcha = window.grecaptcha?.enterprise
      if (!recaptcha || !siteKey) return

      setBusy(true)
      setMessage('Verifying…')
      try {
        await new Promise<void>((resolve) => recaptcha.ready(resolve))
        const token = await recaptcha.execute(siteKey, { action: nextAction })
        const response = await fetch('/api/protected-contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, action: nextAction }),
        })
        if (!response.ok) {
          const detail = await response.json().catch(() => null)
          throw new Error(detail?.reason || 'Verification failed')
        }
        if (nextAction === 'phone') {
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
        setMessage('')
      } catch (error) {
        const reason = error instanceof Error ? error.message : ''
        setMessage(
          reason && reason !== 'Verification failed'
            ? `Verification failed: ${reason}`
            : 'Verification failed or is unavailable. Please try again or get in touch by email.',
        )
      } finally {
        setBusy(false)
      }
    },
    [siteKey],
  )

  useEffect(() => {
    if (!scriptLoaded || !pendingAction) return
    const nextAction = pendingAction
    setPendingAction(null)
    void runVerification(nextAction)
  }, [pendingAction, runVerification, scriptLoaded])

  function start(nextAction: Action) {
    if (!siteKey) {
      setMessage('Verification is not configured yet. Please get in touch by email.')
      return
    }
    if (busy) return
    setStarted(true)
    setMessage('')
    setPendingAction(nextAction)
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
        <Script
          src={`https://www.google.com/recaptcha/enterprise.js?render=${siteKey}`}
          strategy="afterInteractive"
          onReady={() => setScriptLoaded(true)}
          onError={() => setMessage('Verification could not load. Please try again or get in touch by email.')}
        />
      )}
      <p className="verification-message" role="status">{message}</p>
    </div>
  )
}
