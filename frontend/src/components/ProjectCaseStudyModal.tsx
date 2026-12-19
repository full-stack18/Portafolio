import { play } from 'cuelume'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitBranch,
  Layers,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'
import type { Project, ProjectCategory } from '../types/portfolio'
import { TechIcon } from './TechIcon'

const EASE_OUT = [0.23, 1, 0.32, 1] as const

const categoryMeta: Record<
  Exclude<ProjectCategory, 'all'>,
  {
    label: string
    dotClass: string
    badgeClass: string
  }
> = {
  fullstack: {
    label: 'Full-Stack',
    dotClass: 'bg-sky-500 dark:bg-sky-400',
    badgeClass:
      'border-sky-500/25 bg-sky-500/10 text-sky-700 dark:border-sky-400/30 dark:bg-sky-400/10 dark:text-sky-300',
  },
  frontend: {
    label: 'Frontend',
    dotClass: 'bg-cyan-500 dark:bg-cyan-400',
    badgeClass:
      'border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300',
  },
  backend: {
    label: 'Backend',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
    badgeClass:
      'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300',
  },
}

type ModalTabId = 'overview' | 'architecture' | 'stack'

const modalTabs: { id: ModalTabId; label: string }[] = [
  { id: 'overview', label: 'Visión general' },
  { id: 'architecture', label: 'Arquitectura' },
  { id: 'stack', label: 'Stack y logros' },
]

export interface ProjectCaseStudyModalProps {
  project: Project
  currentIndex: number
  totalCount: number
  direction: 1 | -1
  onClose: () => void
  onNavigate: (step: 1 | -1) => void
}

export function ProjectCaseStudyModal({
  project,
  currentIndex,
  totalCount,
  direction,
  onClose,
  onNavigate,
}: ProjectCaseStudyModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTabId>('overview')
  const tabIndicatorId = useId()
  const shouldReduceMotion = useReducedMotion()
  const meta = categoryMeta[project.category]
  const canNavigate = totalCount > 1

  const projectTransitionVariants = {
    enter: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * 16 },
    center: { opacity: 1, x: 0 },
    exit: (dir: number) =>
      shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: dir * -16 },
  }

  return (
    <motion.div
      key="case-study-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.12 : 0.2, ease: EASE_OUT }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm dark:bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={onClose}
    >
      <motion.div
        key="case-study-panel"
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.96, y: 12 }
        }
        animate={
          shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
        }
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.96, y: 12 }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.12 }
            : { type: 'spring', duration: 0.38, bounce: 0.14 }
        }
        className="flex max-h-[90vh] w-full max-w-2xl origin-center flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Cabecera del modal con navegación entre proyectos */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-5 py-3">
          <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--accent-soft-text)]">
            <Layers className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>Caso técnico</span>
            {canNavigate && (
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--text-muted)]">
                {currentIndex + 1} / {totalCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {canNavigate && (
              <div
                className="mr-1 flex items-center gap-1 border-r border-[var(--border-subtle)] pr-2"
                role="group"
                aria-label="Navegar entre proyectos"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                  aria-label="Proyecto anterior (Flecha izquierda)"
                  title="Anterior (←)"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Anterior</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                  aria-label="Proyecto siguiente (Flecha derecha)"
                  title="Siguiente (→)"
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 text-[var(--text-muted)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.95] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
              aria-label="Cerrar caso técnico"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contenido desplazable con transición entre proyectos */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={project.id}
              custom={direction}
              variants={projectTransitionVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                duration: shouldReduceMotion ? 0.1 : 0.18,
                ease: EASE_OUT,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  id="case-study-title"
                  className="text-xl font-bold tracking-tight text-[var(--text-primary)]"
                >
                  {project.title}
                </h3>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                  <span>{meta.label}</span>
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {project.shortDescription}
              </p>

              {/* Pestañas animadas con layoutId */}
              <div
                className="mt-5 inline-flex w-full flex-wrap gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-1 sm:w-auto"
                role="tablist"
                aria-label="Secciones del caso técnico"
              >
                {modalTabs.map((tab) => {
                  const isActive = activeTab === tab.id

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        if (activeTab !== tab.id) {
                          play('select')
                          setActiveTab(tab.id)
                        }
                      }}
                      className={`relative flex-1 cursor-pointer rounded-lg px-3 py-1.5 text-xs transition-[color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] sm:flex-initial ${
                        isActive
                          ? 'font-semibold text-[var(--accent-soft-text)]'
                          : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={tabIndicatorId}
                          aria-hidden="true"
                          transition={
                            shouldReduceMotion
                              ? { duration: 0 }
                              : { type: 'spring', duration: 0.3, bounce: 0.14 }
                          }
                          className="absolute inset-0 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--bg-surface)] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Panel de contenido según la pestaña activa */}
              <div className="mt-4 min-h-[210px]">
                <AnimatePresence mode="wait" initial={false}>
                  {activeTab === 'overview' && (
                    <motion.div
                      key="tab-overview"
                      role="tabpanel"
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0.1 : 0.16,
                        ease: EASE_OUT,
                      }}
                      className="space-y-3.5 text-sm"
                    >
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4">
                        <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                          Problema
                        </p>
                        <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                          {project.caseStudy.problem}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4">
                        <p className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                          Solución
                        </p>
                        <p className="mt-1.5 leading-relaxed text-[var(--text-secondary)]">
                          {project.caseStudy.solution}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'architecture' && (
                    <motion.div
                      key="tab-architecture"
                      role="tabpanel"
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0.1 : 0.16,
                        ease: EASE_OUT,
                      }}
                      className="space-y-3.5 text-sm"
                    >
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4">
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                          <p className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                            Decisiones de arquitectura
                          </p>
                          <span className="text-[11px] font-medium text-[var(--text-muted)]">
                            {project.caseStudy.architectureNotes.length} decisiones clave
                          </span>
                        </div>

                        <ul className="mt-3 space-y-2.5 text-[var(--text-secondary)]">
                          {project.caseStudy.architectureNotes.map((note, idx) => (
                            <li
                              key={note}
                              className="flex items-start gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5"
                            >
                              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[11px] font-semibold tabular-nums text-[var(--accent-soft-text)]">
                                {idx + 1}
                              </span>
                              <span className="leading-relaxed">{note}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'stack' && (
                    <motion.div
                      key="tab-stack"
                      role="tabpanel"
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0.1 : 0.16,
                        ease: EASE_OUT,
                      }}
                      className="space-y-3.5 text-sm"
                    >
                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">
                          Stack tecnológico ({project.stack.length})
                        </p>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                          {project.stack.map((tech) => (
                            <div
                              key={tech}
                              className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)]"
                            >
                              <TechIcon name={tech} className="h-4 w-4 shrink-0" />
                              <span className="truncate">{tech}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-4">
                        <p className="text-xs font-semibold text-[var(--accent-soft-text)]">
                          Logros y estado del proyecto
                        </p>
                        <ul className="mt-2.5 space-y-2 text-xs text-[var(--text-secondary)]">
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                            <span>
                              Arquitectura modular documentada en{' '}
                              {project.caseStudy.architectureNotes.length} decisiones técnicas.
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                            <span>
                              Enfoque {meta.label} con {project.stack.length} herramientas integradas.
                            </span>
                          </li>
                          <li className="flex items-center gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                            <span>
                              {project.liveUrl
                                ? 'Desplegado en línea con demo interactiva disponible.'
                                : 'Código fuente abierto y documentado en repositorio.'}
                            </span>
                          </li>
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Pie del modal con enlaces de acción */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-5 py-3.5">
          <span className="text-[11px] text-[var(--text-muted)]">
            {canNavigate
              ? 'Usa ← y → para cambiar de proyecto o Esc para cerrar'
              : 'Pulsa Esc para cerrar'}
          </span>

          <div className="flex items-center gap-2">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
            >
              <GitBranch className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Código</span>
            </a>
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-contrast)] transition-[background-color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Ver demo</span>
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
