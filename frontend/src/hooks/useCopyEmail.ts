import { play } from 'cuelume'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Copia un correo al portapapeles y mantiene el estado de confirmación por ~2s.
 */
export function useCopyEmail(onCopied?: () => void) {
  const [copied, setCopied] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const copyEmail = useCallback(
    async (email: string) => {
      if (!email) return

      try {
        await navigator.clipboard.writeText(email)
      } catch {
        // Fallback silencioso si el navegador restringe el portapapeles
        return
      }

      setCopied(true)
      play('success')
      onCopied?.()

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false)
        timeoutRef.current = null
      }, 2000)
    },
    [onCopied],
  )

  return { copied, copyEmail }
}
