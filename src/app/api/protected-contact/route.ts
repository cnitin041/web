import { NextRequest, NextResponse } from 'next/server'
import { createResume } from './resume'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'no-store, private' }

export async function POST(request: NextRequest) {
  const secret = process.env.RECAPTCHA_SECRET_KEY
  const phone = process.env.CONTACT_PHONE
  if (!secret || !phone) {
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

  try {
    const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: body.token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    const verification = await response.json()
    const allowedHosts = process.env.RECAPTCHA_ALLOWED_HOSTNAMES?.split(',').map((host) => host.trim().toLowerCase()).filter(Boolean)
    if (!response.ok || verification.success !== true || (allowedHosts?.length && !allowedHosts.includes(String(verification.hostname).toLowerCase()))) {
      return NextResponse.json({ error: 'Verification failed' }, { status: 403, headers: noStore })
    }

    if (body.action === 'phone') {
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
