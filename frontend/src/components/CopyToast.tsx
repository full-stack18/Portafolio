import { Check } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

interface CopyToastProps {
  visible: boolean
  message?: string
}

/**
 * Toast flotante en la esquina inferior derecha para confirmar acciones de copiado.
 */
export function CopyToast({
  visible,
  message = 'Correo copiado',
}: CopyToastProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-5 bottom-5 z-50 flex justify-end"
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            key="copy-toast"
            role="status"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.95 }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.96 }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0.15, ease: 'easeOut' }
                : { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
            }
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/95 px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] shadow-lg backdrop-blur-md"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/12 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-400/12 dark:text-emerald-400">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
