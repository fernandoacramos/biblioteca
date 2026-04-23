import { useState, useCallback } from 'react'

export function useToast() {
  const [toast, setToast] = useState(null)

  const showToast = useCallback((mensagem, tipo = 'success') => {
    setToast({ mensagem, tipo, key: Date.now() })
  }, [])

  const closeToast = useCallback(() => setToast(null), [])

  return { toast, showToast, closeToast }
}
