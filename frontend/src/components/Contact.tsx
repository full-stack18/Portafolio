import {
  ArrowUpRight,
  AtSign,
  Check,
  Copy,
  Loader2,
  Send,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useCopyEmail } from '../hooks/useCopyEmail'
import type { ContactFormData, DeveloperProfile } from '../types/portfolio'
import { SocialIcon, socialBrandHoverClasses } from './SocialIcon'

interface ContactProps {
  profile: DeveloperProfile
  onEmailCopied?: () => void
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

const initialFormState: ContactFormData = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const inputClassName =
  'mt-1.5 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-[border-color,box-shadow] duration-[160ms] ease-[var(--ease-out)] focus:border-[var(--accent-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-ring)]'

export function Contact({ profile, onEmailCopied }: ContactProps) {
  const [formData, setFormData] = useState<ContactFormData>(initialFormState)
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [feedback, setFeedback] = useState('')
  const resetTimeoutRef = useRef<number | null>(null)
  const shouldReduceMotion = useReducedMotion()
  const { copied: emailCopied, copyEmail } = useCopyEmail(onEmailCopied)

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

    const trimmedName = formData.name.trim()
    const trimmedEmail = formData.email.trim()
    const trimmedMessage = formData.message.trim()

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      setStatus('error')
      setFeedback('Por favor completa tu nombre, email y mensaje.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus('error')
      setFeedback('Ingresa un correo electrónico válido.')
      return
    }

    if (resetTimeoutRef.current !== null) {
      window.clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }

    setStatus('submitting')
    // Simulación local: en la Etapa 3 conectaremos este envío a POST /api/contact en Node.js.
    await new Promise((resolve) => setTimeout(resolve, 600))

    setStatus('success')
    setFeedback('¡Gracias por tu mensaje! Te responderé lo antes posible.')
    setFormData(initialFormState)

    resetTimeoutRef.current = window.setTimeout(() => {
      setStatus('idle')
      resetTimeoutRef.current = null
    }, 2200)
  }

  const iconSwapTransition = shouldReduceMotion
    ? { duration: 0.12, ease: 'easeOut' as const }
    : { duration: 0.16, ease: [0.23, 1, 0.32, 1] as const }

  return (
    <section id="contacto" className="py-16 sm:py-20">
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
                  <a
                    key={social.platform}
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
                    className={`group flex items-center justify-between rounded-xl border px-4 py-3 text-sm shadow-xs transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
                      showCopied
                        ? 'border-emerald-500/45 bg-emerald-500/10 dark:border-emerald-400/45 dark:bg-emerald-400/10'
                        : `border-[var(--border-subtle)] bg-[var(--bg-surface)] ${socialBrandHoverClasses[social.platform]}`
                    }`}
                  >
                    <span
                      className={`flex items-center gap-3 font-medium text-[var(--text-primary)] transition-colors duration-[160ms] ease-[var(--ease-out)] ${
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
                      className={`flex items-center gap-2 font-mono text-xs text-[var(--text-secondary)] transition-colors duration-[160ms] ease-[var(--ease-out)] ${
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
                  </a>
                )
              })}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs lg:col-span-7"
          >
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
                  className={inputClassName}
                />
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
                  className={inputClassName}
                />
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
                className={inputClassName}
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
                className={`${inputClassName} resize-none`}
              />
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
              disabled={status === 'submitting' || status === 'success'}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-[background-color,box-shadow,transform,color] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.98] motion-reduce:transform-none disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] ${
                status === 'success'
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
                  : 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] hover:bg-[var(--accent-primary-hover)] disabled:opacity-65'
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === 'submitting' ? (
                  <motion.span
                    key="submitting"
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
                ) : status === 'success' ? (
                  <motion.span
                    key="success"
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
                    <span>Mensaje enviado</span>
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
          </form>
        </div>
      </div>
    </section>
  )
}
