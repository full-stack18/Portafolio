import { play } from 'cuelume'
import {
  ArrowUpRight,
  AtSign,
  Check,
  Copy,
  Loader2,
  Send,
} from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useCopyEmail } from '../hooks/useCopyEmail'
import type {
  ContactFormData,
  DeveloperProfile,
  SocialPlatform,
} from '../types/portfolio'
import { SocialIcon } from './SocialIcon'

interface ContactProps {
  profile: DeveloperProfile
  onEmailCopied?: () => void
}

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error'
type ValidatedField = 'name' | 'email' | 'message'
type FieldErrors = Partial<Record<ValidatedField, string>>

const initialFormState: ContactFormData = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

const baseInputClassName =
  'mt-1.5 w-full rounded-xl border bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-[border-color,box-shadow] duration-[160ms] ease-[var(--ease-out)] focus:outline-none focus:ring-2'

function getInputClassName(hasError?: boolean, extraClassName = '') {
  const stateClasses = hasError
    ? 'border-rose-500/60 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-400/55 dark:focus:border-rose-400 dark:focus:ring-rose-400/20'
    : 'border-[var(--border-strong)] focus:border-[var(--accent-primary)] focus:ring-[var(--accent-ring)]'

  return `${baseInputClassName} ${stateClasses} ${extraClassName}`.trim()
}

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

function validateContactForm(data: ContactFormData): FieldErrors {
  const errors: FieldErrors = {}
  const trimmedName = data.name.trim()
  const trimmedEmail = data.email.trim()
  const trimmedMessage = data.message.trim()

  if (!trimmedName) {
    errors.name = 'Por favor ingresa tu nombre.'
  } else if (trimmedName.length < 2) {
    errors.name = 'El nombre debe tener al menos 2 caracteres.'
  }

  if (!trimmedEmail) {
    errors.email = 'Por favor ingresa tu correo electrónico.'
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Ingresa un correo electrónico válido.'
  }

  if (!trimmedMessage) {
    errors.message = 'Por favor escribe un mensaje.'
  } else if (trimmedMessage.length < 10) {
    errors.message = 'El mensaje debe tener al menos 10 caracteres.'
  }

  return errors
}

const CARD_SCROLL_SPRING = { stiffness: 160, damping: 26, mass: 0.5 }

const socialBrandWipeFillClasses: Record<SocialPlatform, string> = {
  github: 'bg-[#24292F] dark:bg-[#333333]',
  linkedin: 'bg-[#0A66C2]',
  x: 'bg-black',
  email: 'bg-[#EA4335]',
}

const socialBrandBorderHoverClasses: Record<SocialPlatform, string> = {
  github:
    'hover:border-[#24292F] focus-visible:border-[#24292F] dark:hover:border-[#333333] dark:focus-visible:border-[#333333]',
  linkedin: 'hover:border-[#0A66C2] focus-visible:border-[#0A66C2]',
  x: 'hover:border-black focus-visible:border-black dark:hover:border-white/25 dark:focus-visible:border-white/25',
  email: 'hover:border-[#EA4335] focus-visible:border-[#EA4335]',
}

export function Contact({ profile, onEmailCopied }: ContactProps) {
  const [formData, setFormData] = useState<ContactFormData>(initialFormState)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [feedback, setFeedback] = useState('')
  const resetTimeoutRef = useRef<number | null>(null)
  const contactCardRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const { copied: emailCopied, copyEmail } = useCopyEmail(onEmailCopied)

  const { scrollYProgress } = useScroll({
    target: contactCardRef,
    offset: ['start 95%', 'start 48%'],
  })

  const cardScale = useSpring(
    useTransform(scrollYProgress, [0, 1], [0.95, 1]),
    CARD_SCROLL_SPRING,
  )
  const cardY = useSpring(
    useTransform(scrollYProgress, [0, 1], [36, 0]),
    CARD_SCROLL_SPRING,
  )
  const cardOpacity = useTransform(scrollYProgress, [0, 1], [0.25, 1])

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current !== null) {
        window.clearTimeout(resetTimeoutRef.current)
      }
    }
  }, [])

  const handleFieldChange = (
    field: keyof ContactFormData,
    value: string,
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    if (field === 'name' || field === 'email' || field === 'message') {
      setFieldErrors((prev) => {
        if (!prev[field]) return prev
        const next = { ...prev }
        delete next[field]
        return next
      })
    }

    if (status !== 'idle') {
      if (resetTimeoutRef.current !== null) {
        window.clearTimeout(resetTimeoutRef.current)
        resetTimeoutRef.current = null
      }
      setStatus('idle')
      setFeedback('')
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (status === 'sending') return

    const errors = validateContactForm(formData)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setStatus('idle')
      setFeedback('')
      play('error')
      return
    }

    if (resetTimeoutRef.current !== null) {
      window.clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }

    setFieldErrors({})
    setFeedback('')
    setStatus('sending')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
          website: formData.website,
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean
        error?: string
        fields?: FieldErrors
      } | null

      if (!response.ok) {
        if (data?.fields && Object.keys(data.fields).length > 0) {
          setFieldErrors(data.fields)
        }
        setStatus('error')
        setFeedback(
          data?.error ||
            'No se pudo enviar el mensaje. Inténtalo nuevamente.',
        )
        play('error')
        return
      }

      setStatus('sent')
      setFeedback('¡Gracias por tu mensaje! Te responderé lo antes posible.')
      setFormData(initialFormState)
      play('success')

      resetTimeoutRef.current = window.setTimeout(() => {
        setStatus('idle')
        setFeedback('')
        resetTimeoutRef.current = null
      }, 3000)
    } catch {
      setStatus('error')
      setFeedback('No se pudo enviar el mensaje. Inténtalo nuevamente.')
      play('error')
    }
  }

  const iconSwapTransition = shouldReduceMotion
    ? { duration: 0.12, ease: 'easeOut' as const }
    : { duration: 0.16, ease: [0.23, 1, 0.32, 1] as const }

  return (
    <section id="contacto" className="relative overflow-x-clip py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-soft-text)]">
          <AtSign className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>Contacto y Redes</span>
        </div>

        <div className="mt-4 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Construyamos algo juntos
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              ¿Tienes una oportunidad laboral, un proyecto freelance o quieres
              conversar sobre tecnología? Escríbeme por el formulario o en
              cualquiera de mis redes.
            </p>

            <div className="mt-6 space-y-3">
              {profile.socials.map((social) => {
                const isEmail = social.platform === 'email'
                const showCopied = isEmail && emailCopied

                return (
                  <motion.a
                    key={social.platform}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                    href={social.url}
                    target={isEmail ? undefined : '_blank'}
                    rel={isEmail ? undefined : 'noreferrer'}
                    aria-label={
                      isEmail
                        ? `Copiar correo ${profile.email}`
                        : `${social.label} (${social.handle})`
                    }
                    onClick={
                      isEmail
                        ? (event) => {
                            event.preventDefault()
                            void copyEmail(profile.email)
                          }
                        : undefined
                    }
                    className={`group relative flex items-center justify-between overflow-hidden rounded-xl border px-4 py-3 text-sm shadow-xs transition-[border-color,color] duration-[160ms] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
                      showCopied
                        ? 'border-emerald-500/45 bg-emerald-500/10 dark:border-emerald-400/45 dark:bg-emerald-400/10'
                        : `border-[var(--border-subtle)] bg-[var(--bg-surface)] ${socialBrandBorderHoverClasses[social.platform]}`
                    }`}
                  >
                    {!showCopied && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none ${socialBrandWipeFillClasses[social.platform]}`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex items-center gap-3 font-medium text-[var(--text-primary)] transition-colors duration-[160ms] ease-[var(--ease-out)] ${
                        showCopied
                          ? ''
                          : 'group-hover:text-white group-focus-visible:text-white'
                      }`}
                    >
                      <span className="inline-flex h-4 w-4 items-center justify-center transition-transform duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none">
                        <AnimatePresence mode="wait" initial={false}>
                          {showCopied ? (
                            <motion.span
                              key="check"
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, scale: 0.85 }
                              }
                              animate={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : { opacity: 1, scale: 1 }
                              }
                              exit={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, scale: 0.85 }
                              }
                              transition={iconSwapTransition}
                              className="inline-flex items-center justify-center text-emerald-600 dark:text-emerald-400"
                            >
                              <Check className="h-4 w-4" aria-hidden="true" />
                            </motion.span>
                          ) : (
                            <motion.span
                              key="icon"
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, scale: 0.85 }
                              }
                              animate={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : { opacity: 1, scale: 1 }
                              }
                              exit={
                                shouldReduceMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, scale: 0.85 }
                              }
                              transition={iconSwapTransition}
                              className="inline-flex items-center justify-center"
                            >
                              <SocialIcon
                                platform={social.platform}
                                className="h-4 w-4 text-[var(--accent-primary)] transition-colors duration-[160ms] ease-[var(--ease-out)] group-hover:text-white group-focus-visible:text-white"
                              />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                      <span>{showCopied ? 'Correo copiado' : social.label}</span>
                    </span>

                    <span
                      className={`relative z-10 flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)] transition-colors duration-[160ms] ease-[var(--ease-out)] ${
                        showCopied
                          ? ''
                          : 'group-hover:text-white group-focus-visible:text-white'
                      }`}
                    >
                      <span>{social.handle}</span>
                      {isEmail ? (
                        <Copy
                          className="h-3.5 w-3.5 opacity-70 transition-[transform,opacity] duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 motion-reduce:transform-none"
                          aria-hidden="true"
                        />
                      ) : (
                        <ArrowUpRight
                          className="h-3.5 w-3.5 opacity-70 transition-[transform,opacity] duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 motion-reduce:transform-none"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </motion.a>
                )
              })}
            </div>
          </div>

          <div ref={contactCardRef} className="relative lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.15),transparent_70%)]"
            />
            <motion.form
              onSubmit={handleSubmit}
              noValidate
              style={
                shouldReduceMotion
                  ? undefined
                  : {
                      scale: cardScale,
                      y: cardY,
                      opacity: cardOpacity,
                    }
              }
              className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs"
            >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
            >
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={(event) =>
                  handleFieldChange('website', event.target.value)
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Nombre
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={formData.name}
                  onChange={(event) =>
                    handleFieldChange('name', event.target.value)
                  }
                  placeholder="Tu nombre"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? 'contact-name-error' : undefined
                  }
                  className={getInputClassName(Boolean(fieldErrors.name))}
                />
                <AnimatePresence initial={false}>
                  {fieldErrors.name && (
                    <motion.p
                      id="contact-name-error"
                      role="alert"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4 }
                      }
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 1, y: 0 }
                      }
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4 }
                      }
                      transition={iconSwapTransition}
                      className="mt-1.5 text-xs text-rose-600 dark:text-rose-400"
                    >
                      {fieldErrors.name}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-medium text-[var(--text-secondary)]"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={formData.email}
                  onChange={(event) =>
                    handleFieldChange('email', event.target.value)
                  }
                  placeholder="tu@correo.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'contact-email-error' : undefined
                  }
                  className={getInputClassName(Boolean(fieldErrors.email))}
                />
                <AnimatePresence initial={false}>
                  {fieldErrors.email && (
                    <motion.p
                      id="contact-email-error"
                      role="alert"
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4 }
                      }
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 1, y: 0 }
                      }
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4 }
                      }
                      transition={iconSwapTransition}
                      className="mt-1.5 text-xs text-rose-600 dark:text-rose-400"
                    >
                      {fieldErrors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Asunto (opcional)
              </label>
              <input
                id="contact-subject"
                type="text"
                value={formData.subject}
                onChange={(event) =>
                  handleFieldChange('subject', event.target.value)
                }
                placeholder="Propuesta, consulta o proyecto"
                className={getInputClassName(false)}
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-medium text-[var(--text-secondary)]"
              >
                Mensaje
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={formData.message}
                onChange={(event) =>
                  handleFieldChange('message', event.target.value)
                }
                placeholder="Cuéntame sobre tu idea o equipo..."
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={
                  fieldErrors.message ? 'contact-message-error' : undefined
                }
                className={getInputClassName(
                  Boolean(fieldErrors.message),
                  'resize-none',
                )}
              />
              <AnimatePresence initial={false}>
                {fieldErrors.message && (
                  <motion.p
                    id="contact-message-error"
                    role="alert"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={iconSwapTransition}
                    className="mt-1.5 text-xs text-rose-600 dark:text-rose-400"
                  >
                    {fieldErrors.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence initial={false}>
              {feedback && (
                <motion.p
                  key="contact-feedback"
                  role="status"
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 6, scale: 0.98 }
                  }
                  animate={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, scale: 1 }
                  }
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -4, scale: 0.98 }
                  }
                  transition={iconSwapTransition}
                  className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                    status === 'error'
                      ? 'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:border-rose-400/35 dark:bg-rose-400/10 dark:text-rose-300'
                      : 'border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-soft-text)]'
                  }`}
                >
                  {feedback}
                </motion.p>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={status === 'sending' || status === 'sent'}
              aria-busy={status === 'sending'}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition-[background-color,border-color,box-shadow,transform,color] duration-[160ms] ease-[var(--ease-out)] enabled:active:scale-[0.98] motion-reduce:transform-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] ${
                status === 'sent'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 shadow-none dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : 'border-transparent bg-[var(--accent-primary)] text-[var(--accent-contrast)] shadow-sm hover:bg-[var(--accent-primary-hover)] disabled:opacity-65'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === 'sending' ? (
                  <motion.span
                    key="sending"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={iconSwapTransition}
                    className="inline-flex items-center gap-2"
                  >
                    <Loader2
                      className="h-4 w-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                    <span>Enviando...</span>
                  </motion.span>
                ) : status === 'sent' ? (
                  <motion.span
                    key="sent"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, scale: 1 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.92 }
                    }
                    transition={iconSwapTransition}
                    className="inline-flex items-center gap-2"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>¡Mensaje enviado!</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 4 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -4 }
                    }
                    transition={iconSwapTransition}
                    className="inline-flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Enviar mensaje</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            </motion.form>
          </div>
        </div>
      </div>
    </section>
  )
}
