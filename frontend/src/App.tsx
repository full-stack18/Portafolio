import { bind, play, setTheme as setCuelumeTheme, type ThemeName } from 'cuelume'
import Lenis from 'lenis'
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { About } from './components/About'
import { Contact } from './components/Contact'
import { CopyToast } from './components/CopyToast'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Projects } from './components/Projects'
import { SkillsAndTools } from './components/SkillsAndTools'
import {
  developerProfile,
  masteredTools,
  projectsData,
  skillGroups,
} from './data/portfolioData'
import type { CommandPaletteMode, ThemeMode } from './types/portfolio'

const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((module) => ({
    default: module.CommandPalette,
  })),
)

const THEME_STORAGE_KEY = 'theme'
// Tema de sonido de cuelume: 'mech' | 'default' | 'bubble' | 'press'
const CUELUME_THEME: ThemeName = 'mech'
const SECTION_IDS = [
  'sobre-mi',
  'habilidades',
  'herramientas',
  'proyectos',
  'contacto',
] as const

export type SectionId = (typeof SECTION_IDS)[number]

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system'
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored
    }
  } catch {
    // Ignorar errores de acceso a almacenamiento
  }
  return 'system'
}

function applyTheme(mode: ThemeMode) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark)
  const root = document.documentElement
  root.classList.toggle('dark', isDark)
  root.style.colorScheme = isDark ? 'dark' : 'light'
}

function App() {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [commandPaletteMounted, setCommandPaletteMounted] = useState(false)
  const commandPaletteOpenRef = useRef(commandPaletteOpen)
  const [commandPaletteMode, setCommandPaletteMode] =
    useState<CommandPaletteMode>('palette')
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)
  const [activeSection, setActiveSection] = useState<SectionId | null>(null)
  const hasSyncedInitialHashRef = useRef(false)
  const [emailToastVisible, setEmailToastVisible] = useState(false)
  const emailToastTimeoutRef = useRef<number | null>(null)
  const shouldReduceMotion = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 35,
    restDelta: 0.001,
  })
  const readingProgress = shouldReduceMotion ? scrollYProgress : smoothScrollProgress

  useEffect(() => {
    setCuelumeTheme(CUELUME_THEME)
    return bind()
  }, [])

  useEffect(() => {
    commandPaletteOpenRef.current = commandPaletteOpen
  }, [commandPaletteOpen])

  useEffect(() => {
    return () => {
      if (emailToastTimeoutRef.current !== null) {
        window.clearTimeout(emailToastTimeoutRef.current)
      }
    }
  }, [])

  const showEmailToast = useCallback(() => {
    setEmailToastVisible(true)
    if (emailToastTimeoutRef.current !== null) {
      window.clearTimeout(emailToastTimeoutRef.current)
    }
    emailToastTimeoutRef.current = window.setTimeout(() => {
      setEmailToastVisible(false)
      emailToastTimeoutRef.current = null
    }, 2200)
  }, [])

  useEffect(() => {
    applyTheme(theme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignorar errores de acceso a almacenamiento
    }

    if (theme !== 'system') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = () => applyTheme('system')
    mediaQuery.addEventListener('change', handleSystemChange)
    return () => mediaQuery.removeEventListener('change', handleSystemChange)
  }, [theme])

  const handleChangeTheme = (
    nextTheme: ThemeMode,
    origin?: { x: number; y: number },
  ) => {
    if (nextTheme === theme) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    if (
      !origin ||
      prefersReducedMotion ||
      typeof document.startViewTransition !== 'function'
    ) {
      setTheme(nextTheme)
      return
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme)
      })
      applyTheme(nextTheme)
    })

    transition.ready
      .then(() => {
        const { x, y } = origin
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        )

        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 450,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        )
      })
      .catch(() => {
        // Ignorar si la transición fue interrumpida o cancelada
      })
  }

  const openCommandPalette = (mode: CommandPaletteMode = 'palette') => {
    setCommandPaletteMounted(true)
    setCommandPaletteMode(mode)
    setCommandPaletteOpen(true)
  }

  // Atajo global Ctrl+K / Cmd+K con limpieza obligatoria al desmontar.
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!commandPaletteOpenRef.current) {
          setCommandPaletteMounted(true)
          setCommandPaletteMode('palette')
          setCommandPaletteOpen(true)
          play('open')
        } else {
          setCommandPaletteOpen(false)
          play('close')
        }
      }
    }

    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  // Scroll suave global con Lenis, respetando prefers-reduced-motion y enlaces #ancla del Navbar.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis: Lenis | null = null

    const syncLenis = () => {
      if (mediaQuery.matches) {
        lenis?.destroy()
        lenis = null
        return
      }

      if (!lenis) {
        lenis = new Lenis({
          autoRaf: true,
          anchors: true,
          respectReducedMotion: true,
        })
      }
    }

    syncLenis()
    mediaQuery.addEventListener('change', syncLenis)

    return () => {
      mediaQuery.removeEventListener('change', syncLenis)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  // Scroll spy para resaltar la sección visible en el Navbar.
  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (elements.length === 0) return

    const intersectingIds = new Set<SectionId>()

    const isNearBottom = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40

    const updateActiveSection = () => {
      if (isNearBottom()) {
        setActiveSection('contacto')
        return
      }

      const current = SECTION_IDS.find((id) => intersectingIds.has(id))
      if (current) {
        setActiveSection(current)
        return
      }

      // Si el usuario volvió al Hero por encima de la primera sección, limpiar selección.
      const firstSection = elements[0]
      if (firstSection && firstSection.getBoundingClientRect().top > window.innerHeight * 0.6) {
        setActiveSection(null)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId
          if (entry.isIntersecting) {
            intersectingIds.add(id)
          } else {
            intersectingIds.delete(id)
          }
        }

        updateActiveSection()
      },
      {
        rootMargin: '-80px 0px -40% 0px',
        threshold: 0,
      },
    )

    for (const el of elements) {
      observer.observe(el)
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateActiveSection)
    }
  }, [])

  // Sincroniza el #hash de la URL con la sección activa sin generar saltos ni entradas en el historial.
  useEffect(() => {
    if (!hasSyncedInitialHashRef.current) {
      hasSyncedInitialHashRef.current = true
      return
    }

    const sectionId = activeSection ?? 'inicio'
    const baseUrl = window.location.pathname + window.location.search
    const nextUrl = sectionId === 'inicio' ? baseUrl : `#${sectionId}`
    const targetFullUrl = sectionId === 'inicio' ? baseUrl : `${baseUrl}#${sectionId}`
    const currentFullUrl = baseUrl + window.location.hash

    if (currentFullUrl !== targetFullUrl) {
      window.history.replaceState(null, '', nextUrl)
    }
  }, [activeSection])

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <motion.div
        aria-hidden="true"
        style={{ scaleX: readingProgress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-sky-400 to-cyan-300"
      />
      <Navbar
        developerName={developerProfile.name}
        theme={theme}
        onChangeTheme={handleChangeTheme}
        onOpenCommandPalette={() => openCommandPalette('palette')}
        activeSection={activeSection}
      />

      <main>
        <Hero
          profile={developerProfile}
          onOpenCommandPalette={() => openCommandPalette('terminal')}
        />
        <About profile={developerProfile} />
        <SkillsAndTools skills={skillGroups} tools={masteredTools} />
        <Projects projects={projectsData} />
        <Contact profile={developerProfile} onEmailCopied={showEmailToast} />
      </main>

      <Footer profile={developerProfile} onEmailCopied={showEmailToast} />

      <CopyToast visible={emailToastVisible} />

      {commandPaletteMounted && (
        <Suspense fallback={null}>
          <CommandPalette
            isOpen={commandPaletteOpen}
            mode={commandPaletteMode}
            onModeChange={setCommandPaletteMode}
            onClose={() => setCommandPaletteOpen(false)}
            theme={theme}
            onChangeTheme={handleChangeTheme}
            profile={developerProfile}
            tools={masteredTools}
            projects={projectsData}
          />
        </Suspense>
      )}
    </div>
  )
}

export default App
