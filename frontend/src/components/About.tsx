import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Blocks, BookOpen, Clock, ShieldCheck, Sparkles, User } from 'lucide-react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react'
import type { DeveloperProfile } from '../types/portfolio'

interface AboutProps {
  profile: DeveloperProfile
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

const limaTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

const limaDateFormatter = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

interface FocusPillar {
  id: string
  title: string
  description: string
  icon: typeof Blocks
  spanClass: string
  principles?: readonly string[]
}

const focusPillars: readonly FocusPillar[] = [
  {
    id: 'modular-architecture',
    title: 'Arquitectura modular',
    description:
      'Diseño sistemas desacoplados con fronteras claras entre interfaz, dominio y datos para que cada módulo evolucione sin fricción.',
    icon: Blocks,
    spanClass: 'lg:col-span-5',
    principles: ['Clean Code', 'SOLID', 'Separación de capas'],
  },
  {
    id: 'strict-typing',
    title: 'Tipado estricto',
    description:
      'Contratos explícitos de extremo a extremo con TypeScript para validar estados, evitar regresiones y documentar el código de forma viva.',
    icon: ShieldCheck,
    spanClass: 'lg:col-span-5',
  },
  {
    id: 'continuous-learning',
    title: 'Aprendizaje continuo',
    description:
      'Profundizo de forma constante en rendimiento web, accesibilidad real y fundamentos de Ingeniería de Sistemas aplicados a producto.',
    icon: BookOpen,
    spanClass: 'lg:col-span-7',
  },
]

const MAX_TILT_DEG = 4
const TILT_SPRING_CONFIG = { stiffness: 220, damping: 24, mass: 0.6 }
const PARALLAX_SPRING_CONFIG = { stiffness: 140, damping: 24, mass: 0.4 }
const FINE_HOVER_QUERY = '(hover: hover) and (pointer: fine)'
const DESKTOP_GRID_QUERY = '(min-width: 1024px)'

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const updateMatch = () => setMatches(mediaQuery.matches)

    updateMatch()
    mediaQuery.addEventListener('change', updateMatch)

    return () => mediaQuery.removeEventListener('change', updateMatch)
  }, [query])

  return matches
}

interface TiltBentoCardProps extends HTMLMotionProps<'article'> {
  children: ReactNode
  tiltEnabled: boolean
}

function TiltBentoCard({ children, tiltEnabled, style, onPointerMove, onPointerLeave, ...props }: TiltBentoCardProps) {
  const rawRotateX = useMotionValue(0)
  const rawRotateY = useMotionValue(0)
  const rotateX = useSpring(rawRotateX, TILT_SPRING_CONFIG)
  const rotateY = useSpring(rawRotateY, TILT_SPRING_CONFIG)

  useEffect(() => {
    if (!tiltEnabled) {
      rawRotateX.set(0)
      rawRotateY.set(0)
    }
  }, [tiltEnabled, rawRotateX, rawRotateY])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    onPointerMove?.(event)
    if (!tiltEnabled || event.pointerType === 'touch') return

    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return

    const offsetX = (event.clientX - rect.left) / rect.width - 0.5
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5

    const nextRotateY = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, offsetX * MAX_TILT_DEG * 2))
    const nextRotateX = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, -offsetY * MAX_TILT_DEG * 2))

    rawRotateX.set(nextRotateX)
    rawRotateY.set(nextRotateY)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    onPointerLeave?.(event)
    rawRotateX.set(0)
    rawRotateY.set(0)
  }

  return (
    <motion.article
      {...props}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        tiltEnabled
          ? {
              ...style,
              transformPerspective: 900,
              rotateX,
              rotateY,
            }
          : style
      }
    >
      {children}
    </motion.article>
  )
}

export function About({ profile }: AboutProps) {
  const shouldReduceMotion = useReducedMotion()
  const supportsFineHover = useMediaQuery(FINE_HOVER_QUERY)
  const isDesktopGrid = useMediaQuery(DESKTOP_GRID_QUERY)
  const tiltEnabled = supportsFineHover && !shouldReduceMotion
  const parallaxEnabled = isDesktopGrid && !shouldReduceMotion
  const gridRef = useRef<HTMLDivElement>(null)
  const [now, setNow] = useState<Date>(() => new Date())

  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ['start end', 'end start'],
  })

  const rawLeftColumnY = useTransform(scrollYProgress, [0, 1], [-14, 14])
  const rawRightColumnY = useTransform(scrollYProgress, [0, 1], [14, -14])
  const leftColumnY = useSpring(rawLeftColumnY, PARALLAX_SPRING_CONFIG)
  const rightColumnY = useSpring(rawRightColumnY, PARALLAX_SPRING_CONFIG)

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [])

  const limaTime = limaTimeFormatter.format(now)
  const limaDate = limaDateFormatter.format(now)

  const getMotionProps = (index: number) => ({
    initial: shouldReduceMotion
      ? { opacity: 0 }
      : { opacity: 0, y: 22, scale: 0.96, filter: 'blur(6px)' },
    whileInView: shouldReduceMotion
      ? { opacity: 1 }
      : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' },
    viewport: { once: true, amount: 'some' } as const,
    transition: {
      duration: shouldReduceMotion ? 0.2 : 0.42,
      delay: shouldReduceMotion ? 0 : index * 0.065,
      ease: EASE_OUT,
    },
  })

  const cardBaseClass =
    'group relative h-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xs transition-[border-color,box-shadow] duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong,var(--border-subtle))] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-sm'

  return (
    <section id="sobre-mi" className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-soft-text)]">
          <User className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>Sobre mí</span>
        </div>

        <div
          ref={gridRef}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
        >
          {/* Tarjeta principal: Presentación y enfoque Ingeniería de Sistemas / Full-Stack */}
          <motion.div
            style={parallaxEnabled ? { y: leftColumnY } : undefined}
            className="sm:col-span-2 lg:col-span-7 lg:row-span-2"
          >
            <TiltBentoCard
              {...getMotionProps(0)}
              tiltEnabled={tiltEnabled}
              className={`${cardBaseClass} flex flex-col justify-between lg:p-7`}
            >
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-soft-text)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Ingeniería de Sistemas &amp; Desarrollo Full-Stack</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                Código con propósito, no solo pantallas que funcionan
              </h2>

              <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">
                {profile.bioParagraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-7 grid grid-cols-1 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-3">
              {profile.highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5"
                >
                  <p className="text-xs font-medium text-[var(--text-muted)]">{item.label}</p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
            </TiltBentoCard>
          </motion.div>

          {/* Tarjeta compacta: Hora local en vivo (America/Lima, UTC-5) + disponibilidad */}
          <motion.div
            style={parallaxEnabled ? { y: rightColumnY } : undefined}
            className="lg:col-span-5"
          >
            <TiltBentoCard
              {...getMotionProps(1)}
              tiltEnabled={tiltEnabled}
              className={`${cardBaseClass} flex flex-col justify-between`}
            >
            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span>{profile.availability}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>UTC-5</span>
              </span>
            </div>

            <div className="relative z-10 mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Hora local · Lima, Perú
                </p>
                <time
                  dateTime={now.toISOString()}
                  className="mt-1 block text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums sm:text-4xl"
                >
                  {limaTime}
                </time>
              </div>
              <p className="pb-1 text-xs font-medium capitalize text-[var(--text-secondary)]">
                {limaDate}
              </p>
            </div>
            </TiltBentoCard>
          </motion.div>

          {/* Tarjetas breves de enfoque técnico actual */}
          {focusPillars.map((pillar, index) => {
            const Icon = pillar.icon
            const columnY = pillar.id === 'strict-typing' ? leftColumnY : rightColumnY

            return (
              <motion.div
                key={pillar.id}
                style={parallaxEnabled ? { y: columnY } : undefined}
                className={pillar.spanClass}
              >
                <TiltBentoCard
                  {...getMotionProps(index + 2)}
                  tiltEnabled={tiltEnabled}
                  className={`${cardBaseClass} flex flex-col justify-between`}
                >
                <div>
                  <div className="relative z-10 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      {pillar.title}
                    </h3>
                  </div>

                  <p className="relative z-10 mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {pillar.description}
                  </p>
                </div>

                {pillar.principles ? (
                  <ul
                    className="relative z-10 mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3.5"
                    aria-label="Principios clave"
                  >
                    {pillar.principles.map((principle) => (
                      <li
                        key={principle}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                      >
                        {principle}
                      </li>
                    ))}
                  </ul>
                ) : null}
                </TiltBentoCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
