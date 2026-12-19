import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import handler from './contact.ts'

function createMockResponse() {
  let statusCode = 200
  let jsonBody: unknown = null
  const headers: Record<string, string | string[]> = {}

  const res = {
    setHeader(name: string, value: string | string[]) {
      headers[name] = value
    },
    status(code: number) {
      statusCode = code
      return res
    },
    json(payload: unknown) {
      jsonBody = payload
    },
    get statusCode() {
      return statusCode
    },
    get body() {
      return jsonBody
    },
    get headers() {
      return headers
    },
  }

  return res
}

describe('POST /api/contact', () => {
  const originalApiKey = process.env.RESEND_API_KEY

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalApiKey === undefined) {
      delete process.env.RESEND_API_KEY
    } else {
      process.env.RESEND_API_KEY = originalApiKey
    }
  })

  it('silently accepts honeypot submissions without calling fetch', async () => {
    const res = createMockResponse()
    await handler(
      {
        method: 'POST',
        body: {
          name: 'Bot',
          email: 'bot@spam.example',
          message: 'Buy something right now!',
          website: 'https://spam.example',
        },
      },
      res,
    )

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ ok: true })
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('returns 400 with field errors for invalid email and short message', async () => {
    const res = createMockResponse()
    await handler(
      {
        method: 'POST',
        body: {
          name: 'Juan',
          email: 'Maria@limail..com',
          message: 'Hola',
          website: '',
        },
      },
      res,
    )

    expect(res.statusCode).toBe(400)
    expect(res.body).toMatchObject({
      ok: false,
      fields: {
        email: expect.any(String),
        message: expect.any(String),
      },
    })
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('sends payload via mocked fetch when valid and RESEND_API_KEY is set', async () => {
    process.env.RESEND_API_KEY = 're_test_key'
    vi.mocked(globalThis.fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'email_123' }), { status: 200 }),
    )

    const res = createMockResponse()
    await handler(
      {
        method: 'POST',
        body: {
          name: 'Juan Chaupin',
          email: 'juan@gmail.com',
          subject: 'Consulta',
          message: 'Hola, quiero conversar sobre un proyecto web.',
          website: '',
        },
      },
      res,
    )

    expect(res.statusCode).toBe(200)
    expect(res.body).toEqual({ ok: true })
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
  })
})
