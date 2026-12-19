import { play } from 'cuelume'
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowRight, CodeXml, Terminal } from 'lucide-react'
import type { DeveloperProfile } from '../types/portfolio'
import { SocialIcon, socialBrandHoverClasses } from './SocialIcon'

const MAGNETIC_MAX_OFFSET = 5
const MAGNETIC_SPRING = { stiffness: 250, damping: 18 }
const PARALLAX_SPRING = { stiffness: 140, damping: 24, mass: 0.25 }
const DECRYPT_FRAME_INTERVAL_MS = 30
const MATRIX_CHARS = '01$#%&*+<>/{}[]=_|~^'
const MATRIX_COMPACT_CHARS = '01+*/=_|~^<>'

function useMagneticButton(disabled: boolean) {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, MAGNETIC_SPRING)
  const y = useSpring(rawY, MAGNETIC_SPRING)

  useEffect(() => {
    if (disabled) {
      rawX.set(0)
      rawY.set(0)
    }
  }, [disabled, rawX, rawY])

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (disabled) return
    if (event.pointerType !== 'mouse') return
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return
    }

    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const relX = (event.clientX - rect.left) / rect.width - 0.5
    const relY = (event.clientY - rect.top) / rect.height - 0.5
    const nextX = Math.max(
      -MAGNETIC_MAX_OFFSET,
      Math.min(MAGNETIC_MAX_OFFSET, relX * MAGNETIC_MAX_OFFSET * 2),
    )
    const nextY = Math.max(
      -MAGNETIC_MAX_OFFSET,
      Math.min(MAGNETIC_MAX_OFFSET, relY * MAGNETIC_MAX_OFFSET * 2),
    )

    rawX.set(nextX)
    rawY.set(nextY)
  }

  const reset = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return {
    style: disabled ? undefined : { x, y },
    handlers: disabled
      ? {}
      : {
          onPointerMove,
          onPointerLeave: reset,
          onPointerCancel: reset,
        },
  }
}

/**
 * Animación rápida de revelado tipo Matrix ("DecryptedText") al montar y al hacer hover (pointer: fine).
 * Reserva el espacio exacto del texto final para evitar saltos de layout.
 */
function DecryptedText({
  text,
  reducedMotion,
  textClassName,
  charset = MATRIX_CHARS,
}: {
  text: string
  reducedMotion: boolean
  textClassName?: string
  charset?: string
}) {
  const [displayState, setDisplayState] = useState(() => ({
    text,
    revealedCount: text.length,
  }))
  const rafIdRef = useRef<number | null>(null)
  const isAnimatingRef = useRef(false)

  const stopAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current)
      rafIdRef.current = null
    }
    isAnimatingRef.current = false
  }, [])

  const startAnimation = useCallback(() => {
    if (reducedMotion || isAnimatingRef.current) return

    isAnimatingRef.current = true
    const durationMs = Math.min(900, Math.max(720, text.length * 24))
    const startTime = performance.now()
    let lastScrambleAt = 0

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / durationMs)

      if (progress >= 1) {
        setDisplayState({ text, revealedCount: text.length })
        isAnimatingRef.current = false
        rafIdRef.current = null
        return
      }

      if (now - lastScrambleAt >= DECRYPT_FRAME_INTERVAL_MS) {
        lastScrambleAt = now
        const revealedCount = Math.floor(progress * text.length)
        let next = ''

        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i]
          if (i < revealedCount || ch === ' ' || ch === '-') {
            next += ch
          } else {
            next += charset[Math.floor(Math.random() * charset.length)]
          }
        }

        setDisplayState({ text: next, revealedCount })
      }

      rafIdRef.current = requestAnimationFrame(tick)
    }

    rafIdRef.current = requestAnimationFrame(tick)
  }, [text, reducedMotion, charset])

  useEffect(() => {
    if (reducedMotion) {
      stopAnimation()
      return
    }

    startAnimation()

    return () => {
      stopAnimation()
    }
  }, [reducedMotion, startAnimation, stopAnimation])

  const handleMouseEnter = () => {
    if (reducedMotion || isAnimatingRef.current) return
    if (typeof window !== 'undefined' && !window.matchMedia('(pointer: fine)').matches) {
      return
    }
    startAnimation()
  }

  if (reducedMotion) {
    return textClassName ? <span className={textClassName}>{text}</span> : <>{text}</>
  }

  const revealedPart = displayState.text.slice(0, displayState.revealedCount)
  const scramblingPart = displayState.text.slice(displayState.revealedCount)

  return (
    <>
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        onMouseEnter={handleMouseEnter}
        className="relative inline-block"
      >
        <span className="invisible select-none">{text}</span>
        <span className="absolute inset-0 overflow-hidden">
          {textClassName ? <span className={textClassName}>{revealedPart}</span> : revealedPart}
          {scramblingPart ? (
            <span className="text-sky-600 opacity-80 dark:text-cyan-300">{scramblingPart}</span>
          ) : null}
        </span>
      </span>
    </>
  )
}

interface HeroProps {
  profile: DeveloperProfile
  onOpenCommandPalette: () => void
}

export function Hero({ profile, onOpenCommandPalette }: HeroProps) {
  const [avatarError, setAvatarError] = useState(false)
  const [isDarkTheme, setIsDarkTheme] = useState(
    () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )
  const [pokemonFormOverride, setPokemonFormOverride] = useState<'normal' | 'mega-shiny' | null>(null)
  const heroRef = useRef<HTMLElement>(null)
  const spotlightRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const shouldReduceMotion = Boolean(useReducedMotion())

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const smoothScrollProgress = useSpring(scrollYProgress, PARALLAX_SPRING)

  const heroScale = useTransform(smoothScrollProgress, [0, 1], [1, 0.94])
  const heroY = useTransform(smoothScrollProgress, [0, 1], [0, 60])
  const heroOpacity = useTransform(smoothScrollProgress, [0, 1], [1, 0.15])
  const heroFilter = useTransform(
    smoothScrollProgress,
    (p) => `blur(${(Math.max(0, Math.min(1, p)) * 4).toFixed(2)}px)`,
  )

  const cardY = useTransform(smoothScrollProgress, [0, 1], [0, -24])
  const cardRotate = useTransform(smoothScrollProgress, [0, 1], [0, -1.5])

  const avatarY = useTransform(smoothScrollProgress, [0, 1], [0, 24])
  const avatarRotate = useTransform(smoothScrollProgress, [0, 1], [0, 2])

  const projectsMagnetic = useMagneticButton(shouldReduceMotion)
  const contactMagnetic = useMagneticButton(shouldReduceMotion)
  const terminalMagnetic = useMagneticButton(shouldReduceMotion)

  useEffect(() => {
    const root = document.documentElement
    let previousIsDark = root.classList.contains('dark')

    const observer = new MutationObserver(() => {
      const nextIsDark = root.classList.contains('dark')
      if (nextIsDark !== previousIsDark) {
        previousIsDark = nextIsDark
        setIsDarkTheme(nextIsDark)
        setPokemonFormOverride(null)
      }
    })

    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const currentPokemonForm = pokemonFormOverride ?? (isDarkTheme ? 'mega-shiny' : 'normal')
  const pokemonLabel =
    currentPokemonForm === 'mega-shiny'
      ? 'Mega Gengar shiny (clic para volver a Gengar)'
      : 'Gengar (clic para cambiar a Mega Gengar shiny)'

  const handleTogglePokemonForm = () => {
    play('select')
    setPokemonFormOverride(currentPokemonForm === 'mega-shiny' ? 'normal' : 'mega-shiny')
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return
    }

    const section = event.currentTarget
    const rect = section.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
    }

    rafRef.current = requestAnimationFrame(() => {
      const el = spotlightRef.current
      if (!el) return
      el.style.setProperty('--mouse-x', `${x}px`)
      el.style.setProperty('--mouse-y', `${y}px`)
      el.dataset.active = 'true'
      rafRef.current = null
    })
  }

  const handlePointerLeave = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (spotlightRef.current) {
      spotlightRef.current.dataset.active = 'false'
    }
  }

  return (
    <section
      ref={heroRef}
      id="inicio"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden py-16 sm:py-24"
    >
      <div
        ref={spotlightRef}
        aria-hidden="true"
        data-active="false"
        className="hero-spotlight pointer-events-none absolute inset-0 z-0"
      />
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : {
                scale: heroScale,
                y: heroY,
                opacity: heroOpacity,
                filter: heroFilter,
              }
        }
        className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12"
      >
        {/* Columna izquierda: presentación principal */}
        <div className="lg:col-span-7">
          <div className="relative inline-block max-w-full">
            <div
              data-pokemon-form={pokemonFormOverride ?? undefined}
              className="pokemon-rail relative z-10 flex w-full leading-none"
            >
              <div className="pokemon-walk pointer-events-none w-full">
                <button
                  type="button"
                  onClick={handleTogglePokemonForm}
                  aria-label={pokemonLabel}
                  title={pokemonLabel}
                  className="pointer-events-auto group inline-flex cursor-pointer items-end border-0 bg-transparent p-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg-canvas)]"
                >
                  <span
                    role="img"
                    aria-hidden="true"
                    className="pokemon-walk-sprite pixel-sprite select-none transition-transform duration-150 ease-[var(--ease-out)] group-active:scale-95 motion-reduce:transform-none"
                  />
                </button>
              </div>
            </div>
            <span
              aria-hidden="true"
              className="invisible block h-0 overflow-hidden whitespace-nowrap text-4xl font-bold tracking-tight sm:text-5xl"
            >
              Hola, soy
            </span>
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Hola, soy
            <span className="mt-1.5 block font-pixel text-5xl font-semibold leading-[1.05] tracking-[-0.02em] sm:text-6xl">
              <DecryptedText
                text={profile.name}
                reducedMotion={shouldReduceMotion}
                charset={MATRIX_COMPACT_CHARS}
                textClassName="bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent dark:from-sky-400 dark:to-cyan-400"
              />
            </span>
          </h1>

          <p className="mt-4 text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
            <DecryptedText text={profile.role} reducedMotion={shouldReduceMotion} />
          </p>

          <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
            {profile.tagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <motion.a
              href="#proyectos"
              data-cuelume-navigate=""
              style={{ ...projectsMagnetic.style, boxShadow: '0 2px 10px -2px var(--accent-shadow)' }}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ scale: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
              {...projectsMagnetic.handlers}
              className="group inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold text-[var(--accent-contrast)] shadow-sm transition-[background-color,box-shadow] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--accent-primary-hover)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            >
              <span>Ver proyectos</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </motion.a>

            <motion.a
              href="#contacto"
              data-cuelume-navigate=""
              style={contactMagnetic.style}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ scale: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
              {...contactMagnetic.handlers}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-[background-color,border-color,color] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            >
              <span>Hablemos</span>
            </motion.a>

            <motion.button
              type="button"
              onClick={onOpenCommandPalette}
              data-cuelume-open=""
              aria-haspopup="dialog"
              style={terminalMagnetic.style}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              transition={{ scale: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
              {...terminalMagnetic.handlers}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            >
              <Terminal className="h-4 w-4 text-[var(--accent-primary)] transition-transform duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-110 motion-reduce:transform-none" />
              <span>Modo Terminal</span>
              <span
                aria-hidden="true"
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] leading-none text-[var(--text-muted)] transition-colors duration-[160ms] ease-[var(--ease-out)] group-hover:border-[var(--accent-soft-border)] group-hover:text-[var(--accent-soft-text)]"
              >
                &gt;_
              </span>
            </motion.button>
          </div>

          {/* Redes sociales */}
          <nav aria-label="Redes sociales" className="mt-6 flex items-center gap-1">
            {profile.socials.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target={social.platform === 'email' ? undefined : '_blank'}
                rel={social.platform === 'email' ? undefined : 'noreferrer'}
                aria-label={social.label}
                className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[var(--text-muted)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] ${socialBrandHoverClasses[social.platform]} [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]`}
              >
                <SocialIcon platform={social.platform} className="h-[18px] w-[18px]" />
                <span
                  role="tooltip"
                  className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 origin-bottom translate-y-1 scale-[0.95] whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-primary)] opacity-0 shadow-sm transition-[opacity,transform] duration-150 ease-[var(--ease-out)] group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100 motion-reduce:transform-none"
                >
                  {social.label}
                </span>
              </a>
            ))}
          </nav>
        </div>

        {/* Columna derecha: tarjeta técnica estilo editor + retrato protagonista */}
        <div className="lg:col-span-5">
          <div className="relative sm:pb-6">
            <div
              aria-hidden="true"
              className="hero-cyan-glow pointer-events-none absolute -inset-16 z-0 rounded-full blur-2xl sm:-inset-20"
            />
            <motion.div
              style={shouldReduceMotion ? undefined : { y: cardY, rotate: cardRotate }}
              className="border-beam relative z-10 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl dark:shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500/80" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-muted)]">
                  <CodeXml className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  developer.ts
                </span>
              </div>

              <pre className="overflow-x-hidden p-5 pb-16 font-mono text-[11px] leading-6 text-[var(--text-secondary)] sm:pb-5 sm:text-[13px]">
                <code>{`interface Developer {
  name: string;
  focus: string[];
  architecture: 'Clean & Typed';
}

export const profile: Developer = {
  name: '${profile.name}',
  focus: [
    'TypeScript',
    'React + Tailwind CSS',
    'Node.js + APIs REST',
  ],
  architecture: 'Clean & Typed',
};`}</code>
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
                <span>API de contacto: activa (Vercel + Resend)</span>
                <span className="font-mono text-[var(--accent-primary)]">TS strict: ON</span>
              </div>
            </motion.div>

            {/* Tarjeta retrato protagonista superpuesta */}
            <motion.div
              style={shouldReduceMotion ? undefined : { y: avatarY, rotate: avatarRotate }}
              className="relative z-20 mx-auto -mt-12 h-60 w-52 sm:absolute sm:-bottom-6 sm:-right-5 sm:mx-0 sm:mt-0 sm:h-64 sm:w-56 lg:-bottom-8 lg:-right-6 lg:h-72 lg:w-60"
            >
              <div className="group/avatar h-full w-full overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-2xl ring-4 ring-[var(--bg-canvas)] transition-[transform,box-shadow] duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1 [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.02] motion-reduce:transform-none">
                {!avatarError ? (
                  <img
                    src="/hero-image.jpg"
                    alt={`Foto de perfil de ${profile.name}`}
                    onError={() => setAvatarError(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-200 ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/avatar:scale-[1.03] motion-reduce:transform-none"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[var(--bg-surface-elevated)]">
                    <span
                      aria-label={profile.name}
                      className="font-pixel select-none bg-gradient-to-br from-sky-600 to-cyan-500 bg-clip-text text-4xl font-bold tracking-tight text-transparent dark:from-sky-400 dark:to-cyan-300 sm:text-5xl"
                    >
                      JC
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Transición continua hacia la sección "Sobre mí" */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-20 bg-gradient-to-b from-transparent to-[var(--bg-canvas)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-px bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent"
      />
    </section>
  )
}
