import { useState } from 'react'
import { CircleCheck, Cpu, GitBranch, Layers, Server, Wrench } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { SkillGroup, ToolItem } from '../types/portfolio'
import { TechIcon } from './TechIcon'

interface SkillsAndToolsProps {
  skills: SkillGroup[]
  tools: ToolItem[]
}

const specialtyIcons: Record<string, typeof Layers> = {
  'frontend-arch': Layers,
  'backend-api': Server,
  engineering: GitBranch,
}

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

function supportsFineHover() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  )
}

function ToolMarqueeItem({ tool }: { tool: ToolItem }) {
  return (
    <li className="group flex shrink-0 flex-col items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center">
        <span
          className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/35 opacity-0 blur-xl transition-opacity duration-[200ms] ease-[var(--ease-out)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 dark:bg-sky-400/45"
          aria-hidden="true"
        />
        <span className="relative z-10 flex shrink-0 items-center justify-center transition-transform duration-[200ms] ease-[var(--ease-out)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.12] motion-reduce:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-100">
          <TechIcon name={tool.name} className="h-11 w-11 sm:h-12 sm:w-12" />
        </span>
      </div>
      <span className="whitespace-nowrap text-xs font-medium text-[var(--text-secondary)] transition-colors duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--text-primary)]">
        {tool.name}
      </span>
    </li>
  )
}

export function SkillsAndTools({ skills, tools }: SkillsAndToolsProps) {
  const shouldReduceMotion = useReducedMotion()
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null)

  const handleSkillEnter = (skillId: string) => {
    if (!shouldReduceMotion && supportsFineHover()) {
      setHoveredSkillId(skillId)
    }
  }

  return (
    <>
      <section id="habilidades" className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-soft-text)]">
              <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Especialidades</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Capacidades técnicas
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              Áreas en las que diseño y construyo software de extremo a extremo, combinando
              interfaces claras con lógica de servidor sólida.
            </p>
          </div>

          <div
            className={
              shouldReduceMotion
                ? 'mt-9 grid gap-5 md:grid-cols-3'
                : 'mt-9 grid gap-5 md:grid-cols-3 lg:flex lg:flex-row'
            }
            onMouseLeave={() => setHoveredSkillId(null)}
          >
            {skills.map((group, index) => {
              const Icon = specialtyIcons[group.id] ?? Layers
              const isHovered = !shouldReduceMotion && hoveredSkillId === group.id
              const isDimmed = !shouldReduceMotion && hoveredSkillId !== null && !isHovered

              return (
                <motion.div
                  key={group.id}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.98 }
                  }
                  whileInView={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
                  }
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.2 : 0.36,
                    delay: shouldReduceMotion ? 0 : index * 0.06,
                    ease: EASE_OUT,
                  }}
                  onMouseEnter={() => handleSkillEnter(group.id)}
                  className={
                    shouldReduceMotion
                      ? 'relative'
                      : `relative lg:min-w-0 transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isHovered ? 'lg:flex-[1.18]' : 'lg:flex-1'
                        }`
                  }
                >
                  <article
                    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-6 shadow-xs transition-[flex-grow,border-color,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isHovered
                        ? 'lg:border-[var(--border-strong)] lg:shadow-md'
                        : 'border-[var(--border-subtle)]'
                    } ${isDimmed ? 'lg:opacity-75' : 'opacity-100'}`}
                  >
                    {!shouldReduceMotion && (
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-x-0 top-0 hidden h-[2px] origin-center bg-gradient-to-r from-[var(--beam-primary)] via-[var(--beam-secondary)] to-[var(--beam-primary)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
                          isHovered ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    )}

                    <div className="flex items-center gap-3 lg:min-h-[2.75rem]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-primary)] transition-transform duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:[@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-100">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="min-w-0 text-balance text-base font-semibold leading-snug text-[var(--text-primary)]">
                        {group.title}
                      </h3>
                    </div>

                    <p className="mt-3 min-w-0 text-pretty text-sm leading-relaxed text-[var(--text-secondary)] lg:min-h-[4.25rem]">
                      {group.description}
                    </p>

                    <ul className="mt-5 min-w-0 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
                      {group.items.map((item, itemIndex) => (
                        <li
                          key={item}
                          style={
                            shouldReduceMotion
                              ? undefined
                              : { transitionDelay: `${itemIndex * 25}ms` }
                          }
                          className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)] transition-colors duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--text-primary)]"
                        >
                          <CircleCheck
                            style={
                              shouldReduceMotion
                                ? undefined
                                : { transitionDelay: `${itemIndex * 25}ms` }
                            }
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-primary)] opacity-80 transition-opacity duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
                          />
                          <span className="min-w-0">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="herramientas" className="border-b border-[var(--border-subtle)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent-soft-text)]">
              <Wrench className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>Stack tecnológico</span>
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Herramientas que uso en producción
            </h2>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Tecnologías con las que diseño, construyo y despliego software.
            </p>
          </div>

          <div
            className="marquee-row marquee-mask relative mt-6 w-full overflow-hidden py-8"
            aria-label="Carrusel de tecnologías"
          >
            <div className="marquee-track flex w-max">
              <ul className="marquee-list flex shrink-0 items-center gap-10 pr-10 sm:gap-12 sm:pr-12">
                {tools.map((tool) => (
                  <ToolMarqueeItem key={`primary-${tool.name}`} tool={tool} />
                ))}
              </ul>
              <ul
                className="marquee-track-duplicate flex shrink-0 items-center gap-10 pr-10 sm:gap-12 sm:pr-12"
                aria-hidden="true"
              >
                {tools.map((tool) => (
                  <ToolMarqueeItem key={`dup-${tool.name}`} tool={tool} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
