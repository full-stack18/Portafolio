import { Check } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCopyEmail } from '../hooks/useCopyEmail'
import type { DeveloperProfile } from '../types/portfolio'
import { SocialIcon, socialBrandHoverClasses } from './SocialIcon'

interface FooterProps {
  profile: DeveloperProfile
  onEmailCopied?: () => void
}

const CURRENT_YEAR = new Date().getFullYear()

export function Footer({ profile, onEmailCopied }: FooterProps) {
  const shouldReduceMotion = useReducedMotion()
  const { copied: emailCopied, copyEmail } = useCopyEmail(onEmailCopied)

  const iconSwapTransition = shouldReduceMotion
    ? { duration: 0.12, ease: 'easeOut' as const }
    : { duration: 0.16, ease: [0.23, 1, 0.32, 1] as const }

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-[var(--text-muted)] sm:flex-row sm:px-6">
        <p>
          © {CURRENT_YEAR} {profile.name}. Construido con React, TypeScript y Tailwind CSS.
        </p>

        <div className="flex items-center gap-4">
          <span className="hidden font-mono sm:inline">
            Tip: presiona{' '}
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[var(--text-secondary)]">
              Ctrl+K
            </kbd>
          </span>
          <div className="flex items-center gap-1.5">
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
                      : social.label
                  }
                  onClick={
                    isEmail
                      ? (event) => {
                          event.preventDefault()
                          void copyEmail(profile.email)
                        }
                      : undefined
                  }
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[var(--text-muted)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] ${socialBrandHoverClasses[social.platform]} [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]`}
                >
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
                        className="inline-flex items-center justify-center text-emerald-500"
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
                        <SocialIcon platform={social.platform} className="h-4 w-4" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </footer>
  )
}
