import { Command, Menu, Monitor, Moon, Sun, Terminal, X } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import type { MouseEvent } from 'react'
import { useState } from 'react'
import type { ThemeMode } from '../types/portfolio'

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
  const shouldReduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 35,
    restDelta: 0.001,
  })
  const progressScaleX = shouldReduceMotion ? scrollYProgress : smoothProgress

  const handleThemeSelect = (
    mode: ThemeMode,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX || rect.left + rect.width / 2
    const y = event.clientY || rect.top + rect.height / 2
    onChangeTheme(mode, { x, y })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progressScaleX }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-400 dark:from-sky-400 dark:via-cyan-300 dark:to-sky-400"
      />
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <a
          href="#inicio"
          className="group flex items-center gap-2.5 rounded-lg text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-[color,transform] duration-[160ms] ease-[var(--ease-out)] hover:text-[var(--accent-primary)] active:scale-[0.98] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-soft-border)] bg-[var(--accent-soft-bg)] text-[var(--accent-primary)] transition-[background-color,border-color] duration-[160ms] ease-[var(--ease-out)] group-hover:bg-[var(--accent-soft-bg-hover)]">
            <Terminal className="h-4 w-4" />
          </span>
          <span>{developerName}</span>
        </a>

        {/* Navegación de escritorio */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Navegación principal">
          {navLinks.map((link) => {
            const isActive = activeSection === link.href.slice(1)
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative rounded-lg px-3 py-1.5 text-sm font-medium transition-[color,background-color,transform] duration-[160ms] ease-[var(--ease-out)] active:scale-[0.97] motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-canvas)] ${
                  isActive
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]'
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
            onClick={onOpenCommandPalette}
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
