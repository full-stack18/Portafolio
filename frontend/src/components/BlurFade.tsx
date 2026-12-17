import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

interface BlurFadeProps {
  children: ReactNode
  delay?: number
  duration?: number
  yOffset?: number
  className?: string
}

const SMOOTH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Contenedor de entrada con efecto blur, desvanecimiento y desplazamiento vertical,
 * respetando `prefers-reduced-motion`.
 */
export function BlurFade({
  children,
  delay = 0,
  duration = 0.5,
  yOffset = 12,
  className,
}: BlurFadeProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        delay,
        duration,
        ease: SMOOTH_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
