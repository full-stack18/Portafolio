import { setEnabled, unlock } from 'cuelume'
import { Command, Menu, Monitor, Moon, Sun, Volume2, VolumeX, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import type { MouseEvent } from 'react'
import { useEffect, useState } from 'react'
import type { ThemeMode } from '../types/portfolio'

const SOUND_STORAGE_KEY = 'sound-enabled'

function getInitialSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY)
    if (stored === 'false') return false
    if (stored === 'true') return true
  } catch {
    // Ignorar errores de acceso a almacenamiento
  }
  return true
}

const themeOptions: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
]

interface NavbarProps {
  developerName: string
  theme: ThemeMode
  onChangeTheme: (mode: ThemeMode, origin?: { x: number; y: number }) => void
  onOpenCommandPalette: () => void
  activeSection?: string | null
}

const navLinks = [
  { href: '#sobre-mi', label: 'Sobre mí' },
  { href: '#habilidades', label: 'Habilidades' },
  { href: '#herramientas', label: 'Herramientas' },
  { href: '#proyectos', label: 'Proyectos' },
  { href: '#contacto', label: 'Contacto' },
]

export function Navbar({
  developerName,
  theme,
  onChangeTheme,
  onOpenCommandPalette,
  activeSection = null,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState<boolean>(getInitialSoundEnabled)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    setEnabled(soundEnabled)
  }, [soundEnabled])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY >= 24)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const showGlass = isScrolled || mobileMenuOpen

  const handleThemeSelect = (
    mode: ThemeMode,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX || rect.left + rect.width / 2
    const y = event.clientY || rect.top + rect.height / 2
    onChangeTheme(mode, { x, y })
  }

  const handleToggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    setEnabled(next)
    if (next) {
      unlock()
    }
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(next))
    } catch {
      // Ignorar errores de acceso a almacenamiento
    }
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-[var(--ease-out)] ${
        showGlass
          ? 'border-[var(--border-subtle)] bg-slate-50/72 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] backdrop-blur-md dark:bg-slate-950/65 dark:shadow-[0_4px_24px_-8px_rgba(2,6,23,0.55)]'
          : 'border-transparent bg-transparent shadow-none'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <a
          href="#inicio"
          data-cuelume-navigate=""
          aria-label={`${developerName} - Inicio`}
          className="group -my-1 flex items-center rounded-lg transition-all duration-300 ease-out hover:scale-105 hover:brightness-110 hover:drop-shadow-[0_0_12px_rgba(56,189,248,0.65)] active:scale-95 motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
        >
          <img
            src="/logo-jdev.png"
            alt="Jdev"
            className="h-11 sm:h-12 w-auto object-contain drop-shadow-[0_1px_2px_rgba(2,132,199,0.45)] dark:drop-shadow-none [image-rendering:pixelated]"
          />
        </a>

        {/* Navegación de escritorio */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navegación principal">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.slice(1)
            return (
              <a
                key={link.href}
                href={link.href}
                data-cuelume-navigate=""
                aria-current={isActive ? 'location' : undefined}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-[color,background-color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
                  isActive
                    ? 'text-[var(--accent-primary)]'
                    : 'text-slate-700 hover:bg-[var(--bg-surface-elevated)] hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-section"
                    aria-hidden="true"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', duration: 0.3, bounce: 0.15 }
                    }
                    className="absolute inset-0 rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)]"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Selector compacto de tema (Claro / Oscuro / Sistema) */}
          <div
            role="radiogroup"
            aria-label="Seleccionar tema"
            className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-0.5"
          >
            {themeOptions.map((option) => {
              const Icon = option.icon
              const isSelected = theme === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={`Tema ${option.label}`}
                  title={`Tema: ${option.label}`}
                  data-cuelume-toggle=""
                  onClick={(event) => handleThemeSelect(option.value, event)}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-[background-color,color,box-shadow,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.94] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            data-cuelume-toggle=""
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Silenciar sonidos de interfaz' : 'Activar sonidos de interfaz'}
            title={soundEnabled ? 'Sonido activado' : 'Sonido silenciado'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] active:scale-[0.94] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            data-cuelume-open=""
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--accent-soft-border)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            title="Abrir paleta de comandos (Ctrl+K)"
          >
            <Command className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span className="hidden sm:inline">Comandos</span>
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
              Ctrl+K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] transition-[background-color,border-color,color,transform] duration-[160ms] ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] active:scale-[0.95] motion-reduce:transform-none md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 md:hidden"
          aria-label="Navegación móvil"
        >
          <ul className="flex flex-col gap-1.5">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.slice(1)
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    data-cuelume-navigate=""
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium transition-[background-color,color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.99] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] ${
                      isActive
                        ? 'border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </header>
  )
}
