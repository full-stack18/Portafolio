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
  run: () => void
}

interface TerminalEntry {
  id: string
  kind: 'command' | 'output' | 'error' | 'system'
  text: string
}

const COMMAND_NAMES = [
  'help',
  'about',
  'stack',
  'projects',
  'contact',
  'theme dark',
  'theme light',
  'theme system',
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
    text: 'Consola interactiva lista. Escribe "help" para ver los comandos disponibles.',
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

  // Estado de Paleta rápida
  const [paletteQuery, setPaletteQuery] = useState('')
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Estado de Consola interactiva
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

  // Enfoque automático al abrir o cambiar de modo + cierre con Escape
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
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, mode, onClose])

  // Efecto de escritura tipográfica rápida para la última respuesta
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

  // Auto-scroll suave al final de la consola cuando hay nuevas líneas o streaming
  useEffect(() => {
    if (!isOpen || mode !== 'terminal') return
    terminalEndRef.current?.scrollIntoView({ block: 'end' })
  }, [entries, streamedChars, isOpen, mode])

  const jumpToSection = (hash: string) => {
    onClose()
    const target = document.querySelector(hash)
    target?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      // Fallback silencioso si el portapapeles no está disponible
    }
  }

  const quickActions: QuickAction[] = [
    {
      id: 'sobre-mi',
      label: 'Ir a Sobre mí',
      hint: '#sobre-mi',
      run: () => jumpToSection('#sobre-mi'),
    },
    {
      id: 'habilidades',
      label: 'Ir a Habilidades',
      hint: '#habilidades',
      run: () => jumpToSection('#habilidades'),
    },
    {
      id: 'herramientas',
      label: 'Ir a Herramientas',
      hint: '#herramientas',
      run: () => jumpToSection('#herramientas'),
    },
    {
      id: 'proyectos',
      label: 'Ir a Proyectos',
      hint: '#proyectos',
      run: () => jumpToSection('#proyectos'),
    },
    {
      id: 'contacto',
      label: 'Ir a Contacto',
      hint: '#contacto',
      run: () => jumpToSection('#contacto'),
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
        const list = grouped[category]
          .map((tool) => `${tool.name} (${tool.level})`)
          .join(' · ')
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

  const formatContactOutput = () => {
    const socialsText = profile.socials
      .filter((social) => social.platform !== 'email')
      .map((social) => `  ${social.label.padEnd(10, ' ')} ${social.handle} (${social.url})`)
      .join('\n')

    return [
      `Email: ${profile.email}`,
      `Ubicación: ${profile.location}`,
      `Estado: ${profile.availability}`,
      '',
      'Redes:',
      socialsText,
    ].join('\n')
  }

  const executeCommand = (rawInput: string) => {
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

    const commandEntry: TerminalEntry = {
      id: nextId('cmd'),
      kind: 'command',
      text: trimmed,
    }

    let kind: TerminalEntry['kind'] = 'output'
    let outputText = ''

    switch (baseCmd) {
      case 'help':
        outputText = [
          'Comandos disponibles:',
          '  help              Muestra esta lista de comandos',
          '  about             Perfil, rol y enfoque profesional',
          '  stack             Tecnologías y herramientas por área',
          '  projects          Resumen de proyectos destacados',
          '  contact           Email directo y enlaces de contacto',
          '  theme dark|light  Cambia el tema visual (o theme system)',
          '  clear             Limpia el historial de la consola',
          '',
          'Atajos: ↑ / ↓ para historial · Tab para autocompletar · Esc para cerrar',
        ].join('\n')
        break

      case 'about':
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

      case 'contact':
        outputText = formatContactOutput()
        break

      case 'theme':
        if (arg === 'dark' || arg === 'light' || arg === 'system') {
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
            ? `Argumento inválido "${arg}". Usa: theme dark | theme light | theme system`
            : `Tema actual: ${theme}. Uso: theme dark | theme light | theme system`
        }
        break

      default:
        kind = 'error'
        outputText = `Comando no reconocido: "${trimmed}". Escribe "help" para ver los comandos disponibles.`
        break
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

  const handleTerminalSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    executeCommand(terminalInput)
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
      } else if (matches.length > 1 && 'theme'.startsWith(current)) {
        event.preventDefault()
        setTerminalInput('theme ')
      }
    }
  }

  const quickChips = [
    'help',
    'about',
    'stack',
    'projects',
    'contact',
    theme === 'dark' ? 'theme light' : 'theme dark',
    'clear',
  ]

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
          aria-label="Paleta de comandos y consola interactiva"
          onClick={onClose}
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
                : { type: 'spring', duration: 0.38, bounce: 0.14 }
            }
            style={{ transformOrigin: 'center' }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Cabecera con selector de modo */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span className="font-mono">
                  {mode === 'terminal' ? 'juan@portfolio:~' : 'Navegación'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Switcher Paleta / Consola */}
                <div
                  role="tablist"
                  aria-label="Modo de herramienta"
                  className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
                >
                  {(
                    [
                      { id: 'palette', label: 'Paleta', icon: Search },
                      { id: 'terminal', label: 'Consola', icon: Terminal },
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
                              duration: 0.3,
                              bounce: 0.12,
                            }}
                            className="absolute inset-0 rounded-md bg-[var(--bg-surface-elevated)] shadow-xs"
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
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--text-muted)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.95] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                  aria-label="Cerrar modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {mode === 'palette' ? (
              <div>
                <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
                  <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  <input
                    ref={paletteInputRef}
                    type="text"
                    value={paletteQuery}
                    onChange={(event) => setPaletteQuery(event.target.value)}
                    placeholder="Buscar sección o acción..."
                    className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                  />
                  <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-muted)] sm:inline">
                    Esc
                  </kbd>
                </div>

                <div className="p-2">
                  <div className="px-2 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                    Navegación rápida
                  </div>

                  {filteredActions.length > 0 ? (
                    filteredActions.map((action) => (
                      <button
                        key={action.id}
                        type="button"
                        onClick={action.run}
                        className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                      >
                        <span>{action.label}</span>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {action.hint}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-3 text-xs text-[var(--text-muted)]">
                      Sin coincidencias para "{paletteQuery}".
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
                        <span>Abrir consola interactiva</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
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
                            : 'Copiar email'}
                        </span>
                      </span>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">
                        {profile.email}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Barra rápida de comandos */}
                <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2">
                  {quickChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => {
                        executeCommand(chip)
                        terminalInputRef.current?.focus()
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[150ms] ease-[var(--ease-out)] hover:border-[var(--accent-soft-border)] hover:bg-[var(--accent-soft-bg)] hover:text-[var(--accent-soft-text)] active:scale-[0.96] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                    >
                      {chip.startsWith('theme dark') && (
                        <Moon className="h-2.5 w-2.5" />
                      )}
                      {chip.startsWith('theme light') && (
                        <Sun className="h-2.5 w-2.5" />
                      )}
                      <span>{chip}</span>
                    </button>
                  ))}
                </div>

                {/* Historial de salida */}
                <div
                  onClick={() => {
                    if (window.getSelection()?.toString()) return
                    terminalInputRef.current?.focus()
                  }}
                  className="h-72 cursor-text space-y-2.5 overflow-y-auto bg-[var(--bg-canvas)]/55 px-4 py-3 font-mono text-xs leading-relaxed sm:h-80"
                >
                  {entries.length === 0 && (
                    <p className="text-[var(--text-muted)]">
                      Consola limpia. Escribe &quot;help&quot; para comenzar.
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
                          className="flex items-baseline gap-2 text-[var(--text-primary)]"
                        >
                          <span className="select-none text-[var(--accent-primary)]">
                            $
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
                      <pre
                        key={entry.id}
                        className={`whitespace-pre-wrap break-words font-mono ${colorClass}`}
                      >
                        {displayedText}
                        {isStreaming && (
                          <span
                            aria-hidden="true"
                            className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[var(--accent-primary)]"
                          />
                        )}
                      </pre>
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
                    ~$
                  </span>
                  <input
                    ref={terminalInputRef}
                    type="text"
                    value={terminalInput}
                    onChange={(event) => {
                      setTerminalInput(event.target.value)
                      if (historyIndex !== -1) {
                        setHistoryIndex(-1)
                      }
                    }}
                    onKeyDown={handleTerminalKeyDown}
                    placeholder="help, about, stack, projects, contact, theme dark/light, clear"
                    aria-label="Comando de consola"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="w-full bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none sm:text-[13px]"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-[background-color,color,transform] duration-[150ms] ease-[var(--ease-out)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)]"
                    aria-label="Ejecutar comando"
                  >
                    <span>Enter</span>
                    <CornerDownLeft className="h-3 w-3" />
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
