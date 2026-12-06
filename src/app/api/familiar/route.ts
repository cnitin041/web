import { NextResponse } from 'next/server'
import { FAMILIAR_SYSTEM_PROMPT } from './prompt'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions'
const DEFAULT_MODEL = 'nvidia/nemotron-3.5-bolt-e4b'
const MAX_MESSAGES = 12
const MAX_CHARS = 6000
const MAX_MESSAGE_CHARS = 2000
const RATE_LIMIT = 15
const RATE_WINDOW = 60_000

type ChatRole = 'user' | 'assistant'
type ChatMessage = { role: ChatRole; content: string }

const buckets = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || 'unknown'
  return request.headers.get('x-real-ip') || 'local'
}

function isRateLimited(ip: string) {
  const now = Date.now()
  if (buckets.size > 500) {
    buckets.forEach((value, key) => {
      if (value.resetAt <= now) buckets.delete(key)
    })
  }

  const bucket = buckets.get(ip)
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW })
    return false
  }

  bucket.count += 1
  return bucket.count > RATE_LIMIT
}

function parseMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value)) return null

  const cleaned: ChatMessage[] = []
  for (const item of value) {
    if (!item || typeof item !== 'object') continue
    const role = (item as { role?: unknown }).role
    const content = (item as { content?: unknown }).content
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue
    const trimmed = content.trim()
    if (!trimmed) continue
    cleaned.push({ role, content: trimmed.slice(0, MAX_MESSAGE_CHARS) })
  }

  if (cleaned.length === 0) return null

  const recent = cleaned.slice(-MAX_MESSAGES)
  const limited: ChatMessage[] = []
  let total = 0

  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const message = recent[index]
    if (total + message.content.length > MAX_CHARS) break
    limited.unshift(message)
    total += message.content.length
  }

  return limited.length > 0 ? limited : null
}

function textFromContent(content: unknown): string {
  if (typeof content === 'string') return content.trim()
  if (!Array.isArray(content)) return ''

  return content
    .map((part) => {
      if (typeof part === 'string') return part
      if (part && typeof part === 'object' && typeof (part as { text?: unknown }).text === 'string') {
        return (part as { text: string }).text
      }
      return ''
    })
    .join('')
    .trim()
}

export async function POST(request: Request) {
  const ip = getClientIp(request)
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'The Familiar needs a short rest. Please try again in a minute.' },
      { status: 429 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const messages = parseMessages((body as { messages?: unknown } | null)?.messages)
  if (!messages) {
    return NextResponse.json({ error: 'Ask a question first.' }, { status: 400 })
  }

  const apiKey = process.env.NVIDIA_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'The Familiar is not configured yet. Please try again later.',
        detail: process.env.NODE_ENV !== 'production' ? 'NVIDIA_API_KEY is missing from the environment.' : undefined,
      },
      { status: 503 },
    )
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 55_000)

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.NVIDIA_MODEL || DEFAULT_MODEL,
        messages: [{ role: 'system', content: FAMILIAR_SYSTEM_PROMPT }, ...messages],
        max_tokens: 900,
        stream: false,
        temperature: 0.5,
        top_p: 1,
        frequency_penalty: 0,
        presence_penalty: 0,
      }),
      signal: controller.signal,
      cache: 'no-store',
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      console.error('Familiar upstream error', response.status, errorText.slice(0, 500))
      return NextResponse.json(
        {
          error: 'The Familiar could not reach the archives. Please try again.',
          detail: process.env.NODE_ENV !== 'production' ? `NVIDIA responded with ${response.status}.` : undefined,
        },
        { status: 502 },
      )
    }

    const data = (await response.json()) as { choices?: Array<{ message?: { content?: unknown } }> }
    const reply = textFromContent(data.choices?.[0]?.message?.content)

    if (!reply) {
      console.error('Familiar returned an empty reply')
      return NextResponse.json(
        { error: 'The Familiar returned an empty answer. Please try again.' },
        { status: 502 },
      )
    }

    return NextResponse.json({ reply })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'The Familiar took too long to answer. Please try again.' },
        { status: 504 },
      )
    }

    console.error('Familiar request failed', error)
    return NextResponse.json(
      { error: 'The Familiar could not answer right now. Please try again.' },
      { status: 502 },
    )
  } finally {
    clearTimeout(timeout)
  }
}
