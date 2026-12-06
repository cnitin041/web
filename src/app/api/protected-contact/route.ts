import { NextRequest, NextResponse } from 'next/server'
import { createResume } from './resume'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'no-store, private' }

type Action = 'phone' | 'resume'
type VerifyResult = { ok: boolean; detail: string }

function normalizedHosts() {
  return process.env.RECAPTCHA_ALLOWED_HOSTNAMES?.split(',')
    .map((host) => host.trim().toLowerCase().replace(/^\*\./, '').replace(/^\./, ''))
    .filter(Boolean)
}

function hostnameAllowed(hostname: string, allowedHosts: string[] | undefined) {
  if (!allowedHosts?.length) return true
  if (!hostname) return true
  return allowedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`))
}

async function verifyWithAssessment(token: string, action: Action, request: NextRequest): Promise<VerifyResult> {
  const projectId = process.env.RECAPTCHA_PROJECT_ID
  const apiKey = process.env.RECAPTCHA_API_KEY
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  if (!projectId || !apiKey || !siteKey) return { ok: false, detail: 'assessment-not-configured' }

  const response = await fetch(
    `https://recaptchaenterprise.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/assessments?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: {
          token,
          siteKey,
          expectedAction: action,
          userAgent: request.headers.get('user-agent') ?? undefined,
          userIpAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined,
        },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    },
  )
  const result = await response.json()
  const tokenProperties = result?.tokenProperties ?? {}
  const riskAnalysis = result?.riskAnalysis ?? {}
  const hostname = String(tokenProperties.hostname ?? '').toLowerCase()
  const allowedHosts = normalizedHosts()
  const score = Number(riskAnalysis.score ?? 0)

  const ok =
    response.ok &&
    tokenProperties.valid === true &&
    tokenProperties.action === action &&
    score >= Number(process.env.RECAPTCHA_MIN_SCORE ?? '0.5') &&
    hostnameAllowed(hostname, allowedHosts)

  return {
    ok,
    detail: `status=${response.status} valid=${tokenProperties.valid} score=${riskAnalysis.score ?? 'n/a'} action=${tokenProperties.action ?? 'n/a'} hostname=${hostname || 'n/a'} invalidReason=${tokenProperties.invalidReason ?? 'none'}`,
  }
}

async function verifyWithSiteVerify(token: string, action: Action): Promise<VerifyResult> {
  const secret = process.env.RECAPTCHA_SECRET_KEY
  if (!secret) return { ok: false, detail: 'siteverify-not-configured' }

  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret, response: token }),
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  })
  const result = await response.json()
  const hostname = String(result.hostname ?? '').toLowerCase()
  const allowedHosts = normalizedHosts()
  const score = typeof result.score === 'number' ? result.score : 1
  const actionMatches = !result.action || result.action === action

  const ok =
    response.ok &&
    result.success === true &&
    actionMatches &&
    score >= Number(process.env.RECAPTCHA_MIN_SCORE ?? '0.5') &&
    hostnameAllowed(hostname, allowedHosts)

  return {
    ok,
    detail: `status=${response.status} success=${result.success} score=${result.score ?? 'n/a'} action=${result.action ?? 'n/a'} hostname=${hostname || 'n/a'} errors=${(result['error-codes'] ?? []).join('|') || 'none'}`,
  }
}

export async function POST(request: NextRequest) {
  const phone = process.env.CONTACT_PHONE
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  const hasAssessment = Boolean(process.env.RECAPTCHA_PROJECT_ID && process.env.RECAPTCHA_API_KEY)
  const hasSecret = Boolean(process.env.RECAPTCHA_SECRET_KEY)
  if (!phone || !siteKey || (!hasAssessment && !hasSecret)) {
    return NextResponse.json({ error: 'Verification is unavailable' }, { status: 503, headers: noStore })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400, headers: noStore })
  }
  if (!body || typeof body !== 'object' || !('token' in body) || typeof body.token !== 'string' || !body.token || body.token.length > 4096 || !('action' in body) || (body.action !== 'phone' && body.action !== 'resume')) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400, headers: noStore })
  }

  const action = body.action

  try {
    const result = hasAssessment
      ? await verifyWithAssessment(body.token, action, request)
      : await verifyWithSiteVerify(body.token, action)

    if (!result.ok) {
      console.warn('[recaptcha] verification failed:', result.detail)
      if (process.env.NODE_ENV !== 'production') {
        return NextResponse.json({ error: 'Verification failed', reason: result.detail }, { status: 403, headers: noStore })
      }
      return NextResponse.json({ error: 'Verification failed' }, { status: 403, headers: noStore })
    }

    if (action === 'phone') {
      return NextResponse.json({ phone }, { headers: noStore })
    }

    const pdf = await createResume(phone)
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        ...noStore,
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Nitin-Choudhary-Resume.pdf"',
      },
    })
  } catch {
    return NextResponse.json({ error: 'Verification is unavailable' }, { status: 503, headers: noStore })
  }
}
