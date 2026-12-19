interface ApiRequest {
  method?: string
  body?: unknown
}

interface ApiResponse {
  setHeader(name: string, value: string | string[]): void
  status(code: number): ApiResponse
  json(payload: unknown): void
}

type ValidatedField = 'name' | 'email' | 'message'
type FieldErrors = Partial<Record<ValidatedField, string>>

interface ContactPayload {
  name: string
  email: string
  subject: string
  message: string
  website: string
}

const DEFAULT_TO_EMAIL = 'juanchaupinsota@gmail.com'
const FROM_EMAIL = 'Portafolio Jdev <onboarding@resend.dev>'

function isValidEmail(email: string): boolean {
  if (email.length > 254 || email.includes('..') || /\s/.test(email)) {
    return false
  }

  const parts = email.split('@')
  if (parts.length !== 2) return false

  const [localPart, domain] = parts
  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(localPart)
  ) {
    return false
  }

  if (
    !domain ||
    domain.length > 253 ||
    domain.startsWith('.') ||
    domain.endsWith('.')
  ) {
    return false
  }

  const labels = domain.split('.')
  if (labels.length < 2) return false

  for (const label of labels) {
    if (
      !label ||
      label.length > 63 ||
      label.startsWith('-') ||
      label.endsWith('-') ||
      !/^[a-zA-Z0-9-]+$/.test(label)
    ) {
      return false
    }
  }

  const tld = labels[labels.length - 1]
  return /^[a-zA-Z]{2,}$/.test(tld)
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function sanitizeHeaderValue(value: string): string {
  return value.replaceAll(/[\r\n]+/g, ' ').trim()
}

function parseBody(body: unknown): Record<string, unknown> | null {
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    return body as Record<string, unknown>
  }

  if (typeof body === 'string') {
    try {
      const parsed: unknown = JSON.parse(body)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>
      }
      return null
    } catch {
      return null
    }
  }

  return null
}

function readStringField(record: Record<string, unknown>, key: string): string {
  const value = record[key]
  return typeof value === 'string' ? value.trim() : ''
}

function validatePayload(data: ContactPayload): FieldErrors {
  const errors: FieldErrors = {}

  if (!data.name) {
    errors.name = 'Por favor ingresa tu nombre.'
  } else if (data.name.length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres.'
  }

  if (!data.email) {
    errors.email = 'Por favor ingresa tu correo electrónico.'
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }

  if (!data.message) {
    errors.message = 'Por favor escribe un mensaje.'
  } else if (data.message.length < 10) {
    errors.message = 'El mensaje debe tener al menos 10 caracteres.'
  }

  return errors
}

function buildEmailHtml(data: ContactPayload): string {
  const safeName = escapeHtml(data.name)
  const safeEmail = escapeHtml(data.email)
  const safeSubject = escapeHtml(data.subject || 'Sin asunto')
  const safeMessage = escapeHtml(data.message).replaceAll('\n', '<br />')

  return `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #0f172a; max-width: 600px; margin: 0 auto; padding: 24px;">
      <h2 style="margin: 0 0 16px; font-size: 20px; color: #0f172a;">
        Nuevo mensaje desde tu portafolio
      </h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; font-weight: 600; width: 100px; color: #475569;">Nombre:</td>
          <td style="padding: 8px 0; color: #0f172a;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #475569;">Correo:</td>
          <td style="padding: 8px 0;">
            <a href="mailto:${safeEmail}" style="color: #0284c7; text-decoration: none;">${safeEmail}</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: 600; color: #475569;">Asunto:</td>
          <td style="padding: 8px 0; color: #0f172a;">${safeSubject}</td>
        </tr>
      </table>
      <div style="padding: 16px; border-radius: 12px; background-color: #f8fafc; border: 1px solid #e2e8f0; font-size: 14px; color: #1e293b;">
        <p style="margin: 0 0 8px; font-weight: 600; color: #475569;">Mensaje:</p>
        <p style="margin: 0;">${safeMessage}</p>
      </div>
    </div>
  `.trim()
}

function buildEmailText(data: ContactPayload): string {
  return [
    'Nuevo mensaje desde tu portafolio',
    '',
    `Nombre: ${data.name}`,
    `Correo: ${data.email}`,
    `Asunto: ${data.subject || 'Sin asunto'}`,
    '',
    'Mensaje:',
    data.message,
  ].join('\n')
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({
      ok: false,
      error: 'Método no permitido. Usa POST.',
    })
  }

  const rawBody = parseBody(req.body)
  if (!rawBody) {
    return res.status(400).json({
      ok: false,
      error: 'El cuerpo de la solicitud debe ser un objeto JSON válido.',
    })
  }

  const payload: ContactPayload = {
    name: readStringField(rawBody, 'name'),
    email: readStringField(rawBody, 'email'),
    subject: readStringField(rawBody, 'subject'),
    message: readStringField(rawBody, 'message'),
    website: readStringField(rawBody, 'website'),
  }

  // Honeypot: si el campo oculto llega con contenido, respondemos 200 en silencio.
  if (payload.website.length > 0) {
    return res.status(200).json({ ok: true })
  }

  const errors = validatePayload(payload)
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      ok: false,
      error: 'Revisa los campos del formulario.',
      fields: errors,
    })
  }

  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      error:
        'El servicio de correo no está configurado (falta RESEND_API_KEY).',
    })
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL
  const cleanSubject = sanitizeHeaderValue(
    payload.subject || `Nuevo mensaje de ${payload.name}`,
  )

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [toEmail],
        reply_to: payload.email,
        subject: `[Portafolio] ${cleanSubject}`,
        html: buildEmailHtml(payload),
        text: buildEmailText(payload),
      }),
    })

    if (!resendResponse.ok) {
      const errorBody = await resendResponse.text().catch(() => '')
      console.error('Resend API error:', resendResponse.status, errorBody)

      if (
        resendResponse.status === 422 &&
        errorBody.toLowerCase().includes('reply_to')
      ) {
        return res.status(400).json({
          ok: false,
          error: 'Revisa el formato del correo electrónico.',
          fields: {
            email: 'Ingresa un correo electrónico válido.',
          },
        })
      }

      return res.status(502).json({
        ok: false,
        error:
          'No se pudo enviar el mensaje en este momento. Inténtalo nuevamente.',
      })
    }

    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Error al enviar correo con Resend:', error)
    return res.status(500).json({
      ok: false,
      error: 'Error interno al enviar el mensaje. Inténtalo nuevamente.',
    })
  }
}
