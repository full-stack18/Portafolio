import { play } from 'cuelume'
import {
  ArrowRight,
  Check,
  Copy,
  CornerDownLeft,
  Moon,
  Search,
  Sun,
  Terminal,
  X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type {
  CommandPaletteMode,
  DeveloperProfile,
  Project,
  ThemeMode,
  ToolItem,
} from '../types/portfolio'

interface CommandPaletteProps {
  isOpen: boolean
  mode: CommandPaletteMode
  onModeChange: (mode: CommandPaletteMode) => void
  onClose: () => void
  theme: ThemeMode
  onChangeTheme: (mode: ThemeMode) => void
  profile: DeveloperProfile
  tools: ToolItem[]
  projects: Project[]
}

interface QuickAction {
  id: string
  label: string
  hint: string
  group: 'navigation' | 'theme'
  run: () => void
}

interface TerminalEntry {
  id: string
  kind: 'command' | 'output' | 'error' | 'system'
  text: string
}

const TERMINAL_PROMPT = 'juan@portfolio:~$'

const SECTION_ALIASES: Record<string, { hash: string; label: string }> = {
  inicio: { hash: '#inicio', label: 'Inicio' },
  hero: { hash: '#inicio', label: 'Inicio' },
  top: { hash: '#inicio', label: 'Inicio' },
  'sobre-mi': { hash: '#sobre-mi', label: 'Sobre mí' },
  sobremi: { hash: '#sobre-mi', label: 'Sobre mí' },
  about: { hash: '#sobre-mi', label: 'Sobre mí' },
  perfil: { hash: '#sobre-mi', label: 'Sobre mí' },
  habilidades: { hash: '#habilidades', label: 'Habilidades' },
  skills: { hash: '#habilidades', label: 'Habilidades' },
  herramientas: { hash: '#herramientas', label: 'Herramientas' },
  tools: { hash: '#herramientas', label: 'Herramientas' },
  proyectos: { hash: '#proyectos', label: 'Proyectos' },
  projects: { hash: '#proyectos', label: 'Proyectos' },
  contacto: { hash: '#contacto', label: 'Contacto' },
  contact: { hash: '#contacto', label: 'Contacto' },
}

const CANONICAL_SECTIONS = [
  'inicio',
  'sobre-mi',
  'habilidades',
  'herramientas',
  'proyectos',
  'contacto',
]

const COMMAND_NAMES = [
  'help',
  'whoami',
  'stack',
  'projects',
  'social',
  'contact',
  'theme dark',
  'theme light',
  'theme toggle',
  'goto inicio',
  'goto sobre-mi',
  'goto habilidades',
  'goto herramientas',
  'goto proyectos',
  'goto contacto',
  'clear',
  'exit',
]

const SUGGESTED_CHIPS = [
  'help',
  'whoami',
  'stack',
  'social',
  'contact',
  'projects',
  'clear',
]

const CATEGORY_LABELS: Record<ToolItem['category'], string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  database: 'Base de datos',
  devops: 'DevOps & Tools',
}

const INITIAL_TERMINAL_ENTRIES: TerminalEntry[] = [
  {
    id: 'welcome',
    kind: 'system',
    text: 'Terminal lista. Escribe "help" o prueba un comando sugerido abajo.',
  },
]

export function CommandPalette({
  isOpen,
  mode,
  onModeChange,
  onClose,
  theme,
  onChangeTheme,
  profile,
  tools,
  projects,
}: CommandPaletteProps) {
  const shouldReduceMotion = useReducedMotion()

  // Estado de Comandos (paleta rápida)
  const [paletteQuery, setPaletteQuery] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Estado de Terminal interactiva
  const [terminalInput, setTerminalInput] = useState('')
  const [entries, setEntries] = useState<TerminalEntry[]>(
    INITIAL_TERMINAL_ENTRIES,
  )
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const draftInputRef = useRef('')

  // Estado de respuesta tipográfica rápida
  const [streamingEntryId, setStreamingEntryId] = useState<string | null>(null)
  const [streamedChars, setStreamedChars] = useState(0)

  const paletteInputRef = useRef<HTMLInputElement>(null)
  const terminalInputRef = useRef<HTMLInputElement>(null)
  const terminalEndRef = useRef<HTMLDivElement>(null)
  const entryCounterRef = useRef(0)

  const nextId = (prefix: string) => {
    entryCounterRef.current += 1
    return `${prefix}-${entryCounterRef.current}`
  }

  // Enfoque automático al abrir o cambiar de modo + cierre limpio con Escape
  useEffect(() => {
    if (!isOpen) return

    const focusTimer = window.setTimeout(() => {
      if (mode === 'terminal') {
        terminalInputRef.current?.focus()
      } else {
        paletteInputRef.current?.focus()
      }
    }, 20)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        play('close')
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, mode, onClose])

  // Efecto typewriter rápido para la última respuesta en Terminal
  useEffect(() => {
    if (!streamingEntryId || shouldReduceMotion) return
    const targetEntry = entries.find((entry) => entry.id === streamingEntryId)
    if (!targetEntry) return

    const totalLength = targetEntry.text.length
    const step = Math.max(2, Math.ceil(totalLength / 16))

    const timer = window.setInterval(() => {
      setStreamedChars((prev) => {
        const next = prev + step
        if (next >= totalLength) {
          window.clearInterval(timer)
          setStreamingEntryId(null)
          return totalLength
        }
        return next
      })
    }, 14)

    return () => window.clearInterval(timer)
  }, [streamingEntryId, entries, shouldReduceMotion])

  // Auto-scroll al final de la terminal cuando hay nuevas líneas o streaming
  useEffect(() => {
    if (!isOpen || mode !== 'terminal') return
    terminalEndRef.current?.scrollIntoView({ block: 'end' })
  }, [entries, streamedChars, isOpen, mode])

  const jumpToSection = (hash: string) => {
    onClose()
    const target = document.querySelector(hash)
    target?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    })
  }

  const copyEmailToClipboard = async (): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      play('success')
      window.setTimeout(() => setCopiedEmail(false), 2000)
      return true
    } catch {
      return false
    }
  }

  const resolveIsDarkActive = () => {
    if (theme === 'dark') return true
    if (theme === 'light') return false
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark')
    }
    return false
  }

  const isDarkActive = resolveIsDarkActive()

  const quickActions: QuickAction[] = [
    {
      id: 'sobre-mi',
      label: 'Ir a Sobre mí',
      hint: '#sobre-mi',
      group: 'navigation',
      run: () => jumpToSection('#sobre-mi'),
    },
    {
      id: 'habilidades',
      label: 'Ir a Habilidades',
      hint: '#habilidades',
      group: 'navigation',
      run: () => jumpToSection('#habilidades'),
    },
    {
      id: 'herramientas',
      label: 'Ir a Herramientas',
      hint: '#herramientas',
      group: 'navigation',
      run: () => jumpToSection('#herramientas'),
    },
    {
      id: 'proyectos',
      label: 'Ir a Proyectos',
      hint: '#proyectos',
      group: 'navigation',
      run: () => jumpToSection('#proyectos'),
    },
    {
      id: 'contacto',
      label: 'Ir a Contacto',
      hint: '#contacto',
      group: 'navigation',
      run: () => jumpToSection('#contacto'),
    },
    {
      id: 'toggle-theme',
      label: isDarkActive ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro',
      hint: isDarkActive ? 'light' : 'dark',
      group: 'theme',
      run: () => onChangeTheme(isDarkActive ? 'light' : 'dark'),
    },
    {
      id: 'system-theme',
      label: 'Usar tema del sistema',
      hint: 'system',
      group: 'theme',
      run: () => onChangeTheme('system'),
    },
  ]

  const normalizedQuery = paletteQuery.trim().toLowerCase()
  const filteredActions = quickActions.filter(
    (action) =>
      action.label.toLowerCase().includes(normalizedQuery) ||
      action.hint.toLowerCase().includes(normalizedQuery),
  )

  const formatStackOutput = () => {
    const grouped = tools.reduce<Record<ToolItem['category'], ToolItem[]>>(
      (acc, tool) => {
        acc[tool.category].push(tool)
        return acc
      },
      { frontend: [], backend: [], database: [], devops: [] },
    )

    return (Object.keys(grouped) as ToolItem['category'][])
      .filter((category) => grouped[category].length > 0)
      .map((category) => {
        const list = grouped[category].map((tool) => tool.name).join(' · ')
        return `${CATEGORY_LABELS[category]}:\n  ${list}`
      })
      .join('\n\n')
  }

  const formatProjectsOutput = () => {
    return projects
      .map(
        (project, index) =>
          `${index + 1}. ${project.title} [${project.category}]\n   ${project.shortDescription}\n   Stack: ${project.stack.join(', ')}`,
      )
      .join('\n\n')
  }

  const formatSocialOutput = () => {
    const socials = profile.socials.filter(
      (social) => social.platform !== 'email',
    )
    return [
      'Redes y perfiles:',
      ...socials.map(
        (social) =>
          `  ${social.label.padEnd(10, ' ')} ${social.handle} -> ${social.url}`,
      ),
    ].join('\n')
  }

  const appendOutputEntry = (
    commandText: string,
    kind: TerminalEntry['kind'],
    outputText: string,
  ) => {
    const commandEntry: TerminalEntry = {
      id: nextId('cmd'),
      kind: 'command',
      text: commandText,
    }
    const responseEntry: TerminalEntry = {
      id: nextId('out'),
      kind,
      text: outputText,
    }

    setEntries((prev) => [...prev, commandEntry, responseEntry])
    if (shouldReduceMotion) {
      setStreamingEntryId(null)
      setStreamedChars(outputText.length)
    } else {
      setStreamedChars(0)
      setStreamingEntryId(responseEntry.id)
    }
  }

  const executeCommand = async (rawInput: string) => {
    const trimmed = rawInput.trim()
    if (!trimmed) return

    const [baseCmd, ...args] = trimmed.toLowerCase().split(/\s+/)
    const arg = args.join(' ')

    // Guardar en historial evitando duplicados consecutivos
    setCommandHistory((prev) =>
      prev[prev.length - 1] === trimmed ? prev : [...prev, trimmed],
    )
    setHistoryIndex(-1)
    draftInputRef.current = ''
    setTerminalInput('')

    if (baseCmd === 'clear') {
      setStreamingEntryId(null)
      setStreamedChars(0)
      setEntries([])
      return
    }

    if (baseCmd === 'exit') {
      play('close')
      onClose()
      return
    }

    let kind: TerminalEntry['kind'] = 'output'
    let outputText = ''

    switch (baseCmd) {
      case 'help':
        outputText = [
          'Comandos disponibles:',
          '  help                    Lista de comandos',
          '  whoami                  Perfil, rol y enfoque profesional',
          '  stack                   Tecnologías agrupadas por área',
          '  projects                Resumen de proyectos destacados',
          '  social                  Enlaces a GitHub, LinkedIn y X',
          '  contact                 Copia el email y muestra datos de contacto',
          '  theme dark|light|toggle Cambia el tema visual',
          '  goto <seccion>          Navega a una sección del portafolio',
          '  clear                   Limpia la consola',
          '  exit                    Cierra el modal',
          '',
          'Atajos: ↑ / ↓ historial · Tab autocompletar · Esc cerrar',
        ].join('\n')
        break

      case 'whoami':
        outputText = [
          `${profile.name} — ${profile.role}`,
          `${profile.location} · ${profile.availability}`,
          '',
          ...profile.bioParagraphs,
        ].join('\n')
        break

      case 'stack':
        outputText = formatStackOutput()
        break

      case 'projects':
        outputText = formatProjectsOutput()
        break

      case 'social':
        outputText = formatSocialOutput()
        break

      case 'contact': {
        const copied = await copyEmailToClipboard()
        outputText = [
          copied
            ? `✓ Email copiado al portapapeles: ${profile.email}`
            : `Email: ${profile.email}`,
          `Ubicación: ${profile.location}`,
          `Estado: ${profile.availability}`,
        ].join('\n')
        break
      }

      case 'theme': {
        if (arg === 'toggle') {
          const nextTheme: ThemeMode = isDarkActive ? 'light' : 'dark'
          onChangeTheme(nextTheme)
          outputText = `Tema alternado a ${nextTheme === 'dark' ? 'oscuro (dark)' : 'claro (light)'}.`
        } else if (arg === 'dark' || arg === 'light' || arg === 'system') {
          onChangeTheme(arg)
          const labels: Record<ThemeMode, string> = {
            dark: 'oscuro (dark)',
            light: 'claro (light)',
            system: 'sistema (system)',
          }
          outputText = `Tema actualizado a ${labels[arg]}.`
        } else {
          kind = arg ? 'error' : 'output'
          outputText = arg
            ? `Argumento inválido "${arg}". Usa: theme dark | light | toggle`
            : `Tema actual: ${theme}. Uso: theme dark | light | toggle`
        }
        break
      }

      case 'goto': {
        const cleanArg = arg.replace(/^#/, '')
        const match = SECTION_ALIASES[cleanArg]
        if (match) {
          appendOutputEntry(
            trimmed,
            'output',
            `Navegando a ${match.label} (${match.hash})...`,
          )
          jumpToSection(match.hash)
          return
        }
        kind = 'error'
        outputText = arg
          ? `Sección no encontrada: "${arg}". Disponibles: ${CANONICAL_SECTIONS.join(', ')}`
          : `Uso: goto <seccion>. Disponibles: ${CANONICAL_SECTIONS.join(', ')}`
        break
      }

      default:
        kind = 'error'
        outputText = `Comando no reconocido: "${trimmed}". Escribe "help" para ver los comandos disponibles.`
        break
    }

    appendOutputEntry(trimmed, kind, outputText)
  }

  const handleTerminalSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    void executeCommand(terminalInput)
  }

  const handleTerminalKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'ArrowUp') {
      if (commandHistory.length === 0) return
      event.preventDefault()

      if (historyIndex === -1) {
        draftInputRef.current = terminalInput
      }

      const nextIndex = Math.min(historyIndex + 1, commandHistory.length - 1)
      setHistoryIndex(nextIndex)
      setTerminalInput(commandHistory[commandHistory.length - 1 - nextIndex])
      return
    }

    if (event.key === 'ArrowDown') {
      if (historyIndex === -1) return
      event.preventDefault()

      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1
        setHistoryIndex(nextIndex)
        setTerminalInput(commandHistory[commandHistory.length - 1 - nextIndex])
      } else {
        setHistoryIndex(-1)
        setTerminalInput(draftInputRef.current)
      }
      return
    }

    if (event.key === 'Tab') {
      const current = terminalInput.trimStart().toLowerCase()
      if (!current) return
      const matches = COMMAND_NAMES.filter((cmd) => cmd.startsWith(current))
      if (matches.length === 1) {
        event.preventDefault()
        setTerminalInput(matches[0])
      } else if (matches.length > 1) {
        if ('theme'.startsWith(current) && current !== 'theme') {
          event.preventDefault()
          setTerminalInput('theme ')
        } else if ('goto'.startsWith(current) && current !== 'goto') {
          event.preventDefault()
          setTerminalInput('goto ')
        }
      }
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="command-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.12 }
              : { duration: 0.18, ease: [0.23, 1, 0.32, 1] }
          }
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-14 backdrop-blur-sm dark:bg-slate-950/80 sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="Paleta de comandos y terminal interactiva"
          onClick={() => {
            play('close')
            onClose()
          }}
        >
          <motion.div
            key="command-palette-panel"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 10 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    scale: 0.97,
                    y: 6,
                    transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] },
                  }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.12 }
                : { type: 'spring', duration: 0.36, bounce: 0.12 }
            }
            style={{ transformOrigin: 'center' }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Cabecera con selector de modo */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                {mode === 'terminal' ? (
                  <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                ) : (
                  <Search className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                )}
                <span className="font-mono">
                  {mode === 'terminal' ? TERMINAL_PROMPT : 'Ctrl+K · Comandos'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Switcher Comandos / Terminal con layoutId */}
                <div
                  role="tablist"
                  aria-label="Modo de herramienta"
                  className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
                >
                  {(
                    [
                      { id: 'palette', label: 'Comandos', icon: Search },
                      { id: 'terminal', label: 'Terminal', icon: Terminal },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon
                    const isActive = mode === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onModeChange(tab.id)}
                        className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-[color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                          isActive
                            ? 'text-[var(--text-primary)]'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId={
                              shouldReduceMotion
                                ? undefined
                                : 'command-mode-indicator'
                            }
                            transition={{
                              type: 'spring',
                              duration: 0.28,
                              bounce: 0.1,
                            }}
                            className="absolute inset-0 rounded-md border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] shadow-xs"
                          />
                        )}
                        <Icon className="relative z-10 h-3 w-3 text-[var(--accent-primary)]" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  data-cuelume-close=""
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.95] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                  aria-label="Cerrar modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {mode === 'palette' ? (
                <motion.div
                  key="mode-palette"
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
                  }
                  animate={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0.1 : 0.14,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                >
                  <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
                    <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    <input
                      ref={paletteInputRef}
                      type="text"
                      value={paletteQuery}
                      onChange={(event) => setPaletteQuery(event.target.value)}
                      placeholder="Buscar sección, tema o acción..."
                      className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                    <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)] sm:inline">
                      Esc
                    </kbd>
                  </div>

                  <div className="max-h-[24rem] overflow-y-auto p-2">
                    <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                      Navegación y tema
                    </div>

                    {filteredActions.length > 0 ? (
                      filteredActions.map((action) => (
                        <button
                          key={action.id}
                          type="button"
                          onClick={action.run}
                          className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                        >
                          <span className="inline-flex items-center gap-2">
                            {action.group === 'theme' &&
                              (isDarkActive ? (
                                <Sun className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                              ) : (
                                <Moon className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                              ))}
                            <span>{action.label}</span>
                          </span>
                          <span className="font-mono text-xs text-[var(--text-muted)]">
                            {action.hint}
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-3 text-xs text-[var(--text-muted)]">
                        Sin coincidencias para &quot;{paletteQuery}&quot;.
                      </p>
                    )}

                    <div className="mt-1 border-t border-[var(--border-subtle)] pt-1">
                      <button
                        type="button"
                        onClick={() => onModeChange('terminal')}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Terminal className="h-4 w-4 text-[var(--accent-primary)]" />
                          <span>Cambiar a modo Terminal</span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          void copyEmailToClipboard()
                        }}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-[var(--accent-soft-text)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--accent-soft-bg)] active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                      >
                        <span className="inline-flex items-center gap-2">
                          {copiedEmail ? (
                            <Check className="h-4 w-4 text-[var(--accent-primary)]" />
                          ) : (
                            <Copy className="h-4 w-4 text-[var(--accent-primary)]" />
                          )}
                          <span>
                            {copiedEmail
                              ? 'Email copiado al portapapeles'
                              : 'Copiar correo'}
                          </span>
                        </span>
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {profile.email}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="mode-terminal"
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
                  }
                  animate={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0.1 : 0.14,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                >
                  {/* Chips clickeables discretos con comandos sugeridos */}
                  <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2">
                    <span className="mr-1 font-mono text-[10px] text-[var(--text-muted)]">
                      Sugeridos:
                    </span>
                    {SUGGESTED_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          void executeCommand(chip)
                          terminalInputRef.current?.focus()
                        }}
                        className="inline-flex cursor-pointer items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[150ms] ease-[var(--ease-out)] hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)] active:scale-[0.96] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  {/* Historial de salida */}
                  <div
                    onClick={() => {
                      if (window.getSelection()?.toString()) return
                      terminalInputRef.current?.focus()
                    }}
                    className="h-72 cursor-text space-y-2.5 overflow-y-auto bg-[var(--bg-canvas)]/60 px-4 py-3 font-mono text-xs leading-relaxed sm:h-80"
                  >
                    {entries.length === 0 && (
                      <p className="text-[var(--text-muted)]">
                        Terminal limpia. Escribe &quot;help&quot; para comenzar.
                      </p>
                    )}

                    {entries.map((entry) => {
                      const isStreaming = entry.id === streamingEntryId
                      const displayedText = isStreaming
                        ? entry.text.slice(0, streamedChars)
                        : entry.text

                      if (entry.kind === 'command') {
                        return (
                          <div
                            key={entry.id}
                            className="flex flex-wrap items-baseline gap-x-2 text-[var(--text-primary)]"
                          >
                            <span className="select-none text-[var(--accent-primary)]">
                              {TERMINAL_PROMPT}
                            </span>
                            <span className="font-semibold">{entry.text}</span>
                          </div>
                        )
                      }

                      const colorClass =
                        entry.kind === 'error'
                          ? 'text-rose-600 dark:text-rose-400'
                          : entry.kind === 'system'
                            ? 'text-[var(--text-muted)]'
                            : 'text-[var(--text-secondary)]'

                      return (
                        <motion.pre
                          key={entry.id}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 2 }
                          }
                          animate={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 1, y: 0 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0.12 : 0.15,
                            ease: [0.23, 1, 0.32, 1],
                          }}
                          className={`whitespace-pre-wrap break-words font-mono ${colorClass}`}
                        >
                          {displayedText}
                          {isStreaming && (
                            <span
                              aria-hidden="true"
                              className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[var(--accent-primary)]"
                            />
                          )}
                        </motion.pre>
                      )
                    })}
                    <div ref={terminalEndRef} />
                  </div>

                  {/* Prompt de entrada */}
                  <form
                    onSubmit={handleTerminalSubmit}
                    className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 font-mono text-xs"
                  >
                    <span className="shrink-0 select-none font-semibold text-[var(--accent-primary)]">
                      {TERMINAL_PROMPT}
                    </span>
                    <input
                      ref={terminalInputRef}
                      type="text"
                      data-cuelume-type=""
                      value={terminalInput}
                      onChange={(event) => {
                        setTerminalInput(event.target.value)
                        if (historyIndex !== -1) {
                          setHistoryIndex(-1)
                        }
                      }}
                      onKeyDown={handleTerminalKeyDown}
                      placeholder="help, whoami, stack, social, goto proyectos..."
                      aria-label="Comando de terminal"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      className="min-w-0 flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-[13px]"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-[background-color,color,transform] duration-[150ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                      aria-label="Ejecutar comando"
                    >
                      <span className="hidden sm:inline">Enter</span>
                      <CornerDownLeft className="h-3 w-3" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
