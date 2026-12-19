import { play } from 'cuelume'
import {
  ArrowUpRight,
  ChevronRight,
  ExternalLink,
  GitBranch,
  Layers,
} from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import {
  lazy,
  type PointerEvent,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useState,
} from 'react'
import type { Project, ProjectCategory } from '../types/portfolio'
import { BlurFade } from './BlurFade'
import { TechIcon } from './TechIcon'

const ProjectCaseStudyModal = lazy(() =>
  import('./ProjectCaseStudyModal').then((module) => ({
    default: module.ProjectCaseStudyModal,
  })),
)

interface ProjectsProps {
  projects: Project[]
}

const projectFilters: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'fullstack', label: 'Full-Stack' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
]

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

function TechStackRow({ stack }: { stack: string[] }) {
  const rowId = useId()
  const [hasActiveTooltip, setHasActiveTooltip] = useState(false)

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="list"
      aria-label="Tecnologías del proyecto"
      onMouseLeave={() => setHasActiveTooltip(false)}
    >
      {stack.map((tech, index) => {
        const tooltipId = `${rowId}-tech-${index}`

        return (
          <div key={tech} role="listitem" className="relative">
            <span
              tabIndex={0}
              aria-label={tech}
              aria-describedby={tooltipId}
              onMouseEnter={() => setHasActiveTooltip(true)}
              className="group/tech relative inline-flex h-9 w-9 cursor-default items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] transition-[transform,border-color,background-color,box-shadow] duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-soft-border)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--bg-surface)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-xs active:scale-[0.95] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]"
            >
              <TechIcon name={tech} className="h-5 w-5" />

              <span
                id={tooltipId}
                role="tooltip"
                className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 origin-bottom scale-[0.95] whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-50 opacity-0 shadow-md transition-[opacity,transform] ease-[var(--ease-out)] dark:bg-slate-100 dark:text-slate-950 [@media(hover:hover)_and_(pointer:fine)]:group-hover/tech:scale-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover/tech:opacity-100 group-focus-visible/tech:scale-100 group-focus-visible/tech:opacity-100 motion-reduce:transform-none ${
                  hasActiveTooltip ? 'duration-0' : 'duration-[125ms]'
                }`}
              >
                {tech}
              </span>
            </span>
          </div>
        )
      })}
    </div>
  )
}

function ArchitecturePanel({
  project,
  expanded = false,
}: {
  project: Project
  expanded?: boolean
}) {
  const notes = expanded
    ? project.caseStudy.architectureNotes.slice(0, 2)
    : project.caseStudy.architectureNotes.slice(0, 1)

  const categoryLabel = categoryMeta[project.category].label

  return (
    <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 text-xs">
        <span className="font-semibold text-[var(--text-primary)]">
          Arquitectura y enfoque
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              project.liveUrl
                ? 'bg-sky-500 dark:bg-sky-400'
                : 'bg-cyan-500 dark:bg-cyan-400'
            }`}
          />
          <span>{project.liveUrl ? 'En línea' : 'Repositorio'}</span>
        </span>
      </div>

      <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        {notes.map((note) => (
          <li key={note} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
            />
            <span className="line-clamp-2">{note}</span>
          </li>
        ))}
      </ul>

      <div className="mt-3.5 grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] pt-2.5 text-xs">
        <div className="pr-2">
          <span className="block text-[11px] text-[var(--text-muted)]">
            Tecnologías
          </span>
          <span className="font-semibold text-[var(--text-primary)]">
            {project.stack.length} herramientas
          </span>
        </div>
        <div className="px-2">
          <span className="block text-[11px] text-[var(--text-muted)]">
            Notas
          </span>
          <span className="font-semibold text-[var(--text-primary)]">
            {project.caseStudy.architectureNotes.length} claves
          </span>
        </div>
        <div className="pl-2">
          <span className="block text-[11px] text-[var(--text-muted)]">
            Tipo
          </span>
          <span className="font-semibold text-[var(--accent-soft-text)]">
            {categoryLabel}
          </span>
        </div>
      </div>
    </div>
  )
}

function ProjectActions({
  project,
  compact = false,
  onSelect,
}: {
  project: Project
  compact?: boolean
  onSelect: (project: Project) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
      <button
        type="button"
        onClick={() => onSelect(project)}
        className={`group/btn inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] font-semibold text-[var(--accent-soft-text)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft-bg-hover)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)] ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
        }`}
      >
        <Layers className="h-3.5 w-3.5" />
        <span>Ver caso técnico</span>
        <ChevronRight className="h-3.5 w-3.5 transition-transform duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover/btn:translate-x-0.5 motion-reduce:transform-none" />
      </button>

      <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
        >
          <GitBranch className="h-3.5 w-3.5 text-[var(--text-muted)]" />
          <span>Código</span>
          {!compact && <ArrowUpRight className="h-3 w-3 text-[var(--text-muted)]" />}
        </a>
        {project.liveUrl && (
          <a
            href={project.liveUrl}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--accent-soft-text)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--accent-soft-bg)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Demo</span>
          </a>
        )}
      </div>
    </div>
  )
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const BORDER_GLOW_SPRING = { stiffness: 320, damping: 32, mass: 0.5 }

function ProjectCard({
  project,
  index,
  isFeaturedSpan,
  onSelect,
}: {
  project: Project
  index: number
  isFeaturedSpan: boolean
  onSelect: (project: Project) => void
}) {
  const meta = categoryMeta[project.category]
  const shouldReduceMotion = useReducedMotion()

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const glowX = useSpring(mouseX, BORDER_GLOW_SPRING)
  const glowY = useSpring(mouseY, BORDER_GLOW_SPRING)

  const borderGlow = useMotionTemplate`radial-gradient(240px circle at ${glowX}px ${glowY}px, rgba(56, 189, 248, 0.55), rgba(34, 211, 238, 0.2) 45%, transparent 75%)`
  const surfaceGlow = useMotionTemplate`radial-gradient(320px circle at ${glowX}px ${glowY}px, rgba(56, 189, 248, 0.09), rgba(34, 211, 238, 0.03) 45%, transparent 75%)`

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    mouseX.set(x)
    mouseY.set(y)
    glowX.jump(x)
    glowY.jump(y)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (shouldReduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    mouseX.set(event.clientX - rect.left)
    mouseY.set(event.clientY - rect.top)
  }

  return (
    <motion.article
      layout={!shouldReduceMotion}
      initial={
        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }
      }
      whileInView={
        shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
      }
      exit={
        shouldReduceMotion
          ? { opacity: 0, transition: { duration: 0.12 } }
          : {
              opacity: 0,
              y: 8,
              scale: 0.96,
              transition: { duration: 0.18, ease: EASE_OUT },
            }
      }
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: shouldReduceMotion ? 0.15 : 0.28,
        delay: shouldReduceMotion ? 0 : Math.min(index, 4) * 0.05,
        ease: EASE_OUT,
        layout: shouldReduceMotion
          ? { duration: 0 }
          : { type: 'spring', duration: 0.36, bounce: 0.12 },
      }}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm transition-[transform,border-color,box-shadow] duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-soft-border)] [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-lg dark:shadow-[0_12px_32px_-12px_rgba(2,6,23,0.85),inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:[@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[0_20px_42px_-16px_rgba(56,189,248,0.18),inset_0_1px_0_0_rgba(56,189,248,0.18)] motion-reduce:transform-none ${
        isFeaturedSpan ? 'lg:col-span-2' : ''
      }`}
    >
      {/* Spotlight sutil en el fondo siguiendo el cursor (solo puntero fino) */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
          style={{ background: surfaceGlow }}
        />
      )}

      {/* Reflejo de luz sutil en el borde siguiendo el cursor (solo puntero fino) */}
      {!shouldReduceMotion && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-2xl p-px opacity-0 transition-opacity duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
          style={{
            background: borderGlow,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
          }}
        />
      )}

      {/* Brillo sutil superior al hacer hover con puntero fino */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-sky-500/50 to-transparent opacity-0 transition-opacity duration-[200ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 dark:via-sky-400/60"
      />

      {/* Encabezado de tarjeta con 3 puntitos estilo macOS */}
      <div className="relative z-[1] flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-5 py-3">
        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 transition-colors duration-[160ms] dark:bg-slate-700 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-rose-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 transition-colors duration-[160ms] dark:bg-slate-700 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300 transition-colors duration-[160ms] dark:bg-slate-700 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-sky-500/80" />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {project.featured && (
            <span className="inline-flex items-center rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
              Destacado
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
            <span>{meta.label}</span>
          </span>
        </div>
      </div>

      {/* Cuerpo de la tarjeta */}
      <div
        className={`relative z-[1] flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          isFeaturedSpan ? 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-7' : 'gap-5'
        }`}
      >
        <div className={isFeaturedSpan ? 'lg:col-span-7' : ''}>
          <h3
            className={`font-semibold tracking-tight text-[var(--text-primary)] transition-colors duration-[160ms] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-[var(--accent-primary)] ${
              isFeaturedSpan ? 'text-xl sm:text-2xl' : 'text-lg'
            }`}
          >
            {project.title}
          </h3>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            {project.shortDescription}
          </p>

          <div className="mt-5">
            <TechStackRow stack={project.stack} />
          </div>

          {isFeaturedSpan && (
            <div className="mt-6">
              <ProjectActions project={project} onSelect={onSelect} />
            </div>
          )}
        </div>

        <div className={isFeaturedSpan ? 'mt-5 lg:col-span-5 lg:mt-0' : ''}>
          <ArchitecturePanel project={project} expanded={isFeaturedSpan} />
        </div>

        {!isFeaturedSpan && (
          <ProjectActions project={project} compact onSelect={onSelect} />
        )}
      </div>
    </motion.article>
  )
}

export function Projects({ projects }: ProjectsProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [navDirection, setNavDirection] = useState<1 | -1>(1)
  const shouldReduceMotion = useReducedMotion()

  const filteredProjects =
    activeCategory === 'all'
      ? projects
      : projects.filter((project) => project.category === activeCategory)

  const navigableProjects =
    selectedProject &&
    filteredProjects.some((project) => project.id === selectedProject.id)
      ? filteredProjects
      : projects

  const selectedIndex = selectedProject
    ? navigableProjects.findIndex((project) => project.id === selectedProject.id)
    : -1

  const handleOpenProject = useCallback((project: Project) => {
    play('open')
    setSelectedProject(project)
  }, [])

  const handleCloseModal = useCallback(() => {
    play('close')
    setSelectedProject(null)
  }, [])

  const handleNavigateProject = useCallback(
    (step: 1 | -1) => {
      if (navigableProjects.length <= 1 || selectedIndex === -1) return
      const nextIndex =
        (selectedIndex + step + navigableProjects.length) %
        navigableProjects.length
      play('navigate')
      setNavDirection(step)
      setSelectedProject(navigableProjects[nextIndex])
    },
    [navigableProjects, selectedIndex],
  )

  const countByCategory = (category: ProjectCategory) =>
    category === 'all'
      ? projects.length
      : projects.filter((project) => project.category === category).length

  const visibleFilters = projectFilters.filter(
    (filter) => filter.id === 'all' || countByCategory(filter.id) > 0,
  )

  // Cerrar con Escape y navegar con flechas izquierda/derecha mientras el modal esté abierto.
  useEffect(() => {
    if (!selectedProject) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return

      if (event.key === 'Escape') {
        handleCloseModal()
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        handleNavigateProject(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        handleNavigateProject(1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedProject, handleCloseModal, handleNavigateProject])

  return (
    <section
      id="proyectos"
      className="relative border-b border-[var(--border-subtle)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <BlurFade>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] px-3 py-1 text-xs font-medium text-[var(--accent-soft-text)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
              <span>Proyectos seleccionados</span>
            </div>

            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
              Trabajo destacado y casos técnicos
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
              Sistemas construidos con foco en arquitectura modular, tipado estricto y detalles de implementación verificables.
            </p>
          </BlurFade>

          {/* Barra segmentada de filtros */}
          <div
            className="inline-flex flex-wrap gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 shadow-xs lg:self-auto"
            role="group"
            aria-label="Filtrar proyectos por categoría"
          >
            {visibleFilters.map((filter) => {
              const isActive = activeCategory === filter.id
              const count = countByCategory(filter.id)

              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={isActive}
                  data-cuelume-select=""
                  onClick={() => setActiveCategory(filter.id)}
                  className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-[color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                    isActive
                      ? 'font-semibold text-[var(--accent-contrast)]'
                      : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="projects-filter-pill"
                      aria-hidden="true"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', duration: 0.32, bounce: 0.14 }
                      }
                      className="absolute inset-0 rounded-lg bg-[var(--accent-primary)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                  <span
                    className={`relative z-10 rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors duration-[160ms] ease-[var(--ease-out)] ${
                      isActive
                        ? 'bg-black/15 text-[var(--accent-contrast)] dark:bg-slate-950/20'
                        : 'bg-[var(--bg-surface-elevated)] text-[var(--text-muted)]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid equilibrado de proyectos */}
        <div className="relative mt-8 grid gap-6 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const isFeaturedSpan =
                filteredProjects.length === 1 ||
                (filteredProjects.length >= 3 &&
                  Boolean(project.featured && index === 0))

              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={index}
                  isFeaturedSpan={isFeaturedSpan}
                  onSelect={handleOpenProject}
                />
              )
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Modal de caso de estudio técnico (cargado bajo demanda) */}
      <AnimatePresence>
        {selectedProject && (
          <Suspense fallback={null}>
            <ProjectCaseStudyModal
              project={selectedProject}
              currentIndex={selectedIndex}
              totalCount={navigableProjects.length}
              direction={navDirection}
              onClose={handleCloseModal}
              onNavigate={handleNavigateProject}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  )
}
