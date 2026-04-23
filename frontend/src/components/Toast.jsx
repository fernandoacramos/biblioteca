import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export default function Toast({ mensagem, tipo = 'success', onClose }) {
  const [visivel, setVisivel] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => { setVisivel(false); onClose?.() }, 3500)
    return () => clearTimeout(t)
  }, [])

  if (!visivel) return null

  const estilos = {
    success: 'bg-green-800 text-green-50',
    error:   'bg-red-800   text-red-50',
  }
  const Icon = tipo === 'success' ? CheckCircle : XCircle

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium animate-slide-up ${estilos[tipo]}`}>
      <Icon size={16} />
      <span>{mensagem}</span>
      <button onClick={() => { setVisivel(false); onClose?.() }} className="ml-2 opacity-70 hover:opacity-100">
        <X size={14} />
      </button>
    </div>
  )
}
