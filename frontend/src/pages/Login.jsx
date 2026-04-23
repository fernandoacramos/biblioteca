import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, BookOpen, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const schema = yup.object({
  email: yup
    .string()
    .required('E-mail é obrigatório.')
    .email('Informe um e-mail válido.'),
  senha: yup
    .string()
    .required('Senha é obrigatória.')
    .min(6, 'Mínimo de 6 caracteres.'),
})

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [erroServidor, setErroServidor] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: yupResolver(schema) })

  const onSubmit = async (dados) => {
    setErroServidor('')
    try {
      await login(dados)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.mensagem || 'Erro ao conectar. Tente novamente.'
      setErroServidor(msg)
    }
  }

  return (
    <div className="min-h-screen bg-stone-100 flex">

      {/* ── Painel esquerdo (decorativo) ── */}
      <div className="hidden lg:flex lg:w-1/2 bg-brand-700 flex-col justify-between p-12 relative overflow-hidden">
        {/* Padrão geométrico de fundo */}
        <div className="absolute inset-0 opacity-10">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute border border-white rounded-full"
              style={{
                width:  `${(i + 1) * 120}px`,
                height: `${(i + 1) * 120}px`,
                top:    '50%',
                left:   '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen size={28} className="text-brand-200" />
            <span className="text-brand-200 text-sm font-medium tracking-widest uppercase">Sistema</span>
          </div>
          <h1 className="font-display text-5xl font-semibold text-white leading-tight">
            Biblioteca Escolar<br />
          </h1>
        </div>

        <div className="relative z-10">
          <blockquote className="text-brand-200 text-lg leading-relaxed italic font-display">
            "Uma sala sem livros é como um corpo sem alma."
          </blockquote>
          <cite className="text-brand-300 text-sm mt-2 block">— Marco Túlio Cícero</cite>
        </div>

        <div className="relative z-10 flex gap-6">
          {[
            { label: 'Livros', valor: '2.4k+' },
            { label: 'Alunos',  valor: '800+' },
            { label: 'Escolas', valor: '12' },
          ].map(item => (
            <div key={item.label}>
              <div className="font-display text-2xl font-semibold text-white">{item.valor}</div>
              <div className="text-brand-300 text-xs uppercase tracking-wide">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Painel direito (formulário) ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">

          {/* Logo mobile */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <BookOpen size={22} className="text-brand-600" />
            <span className="font-display text-xl font-semibold text-gray-800">Biblioteca Escolar</span>
          </div>

          <h2 className="font-display text-3xl font-semibold text-gray-900 mb-1">Bem-vindo</h2>
          <p className="text-stone-500 text-sm mb-8">Faça login para acessar o sistema.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">

            {/* E-mail */}
            <div>
              <label className="label">E-mail</label>
              <input
                {...register('email')}
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
              />
              {errors.email && <p className="error-msg">{errors.email.message}</p>}
            </div>

            {/* Senha */}
            <div>
              <label className="label">Senha</label>
              <div className="relative">
                <input
                  {...register('senha')}
                  type={mostrarSenha ? 'text' : 'password'}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`input pr-10 ${errors.senha ? 'input-error' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                  tabIndex={-1}
                >
                  {mostrarSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.senha && <p className="error-msg">{errors.senha.message}</p>}
            </div>

            {/* Erro do servidor */}
            {erroServidor && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5 rounded-lg">
                <span className="mt-0.5">⚠</span>
                <span>{erroServidor}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center justify-center gap-2"
            >
              {isSubmitting
                ? <><Loader2 size={16} className="animate-spin" /> Entrando...</>
                : 'Entrar'}
            </button>
          </form>

          {/* Credenciais de teste */}
          <div className="mt-8 p-3 bg-stone-100 rounded-lg border border-stone-200">
            <p className="text-xs font-medium text-stone-500 uppercase tracking-wide mb-2">Credenciais de teste</p>
            <p className="text-xs text-stone-600">📧 <span className="font-mono">admin@biblioteca.com</span></p>
            <p className="text-xs text-stone-600">🔑 <span className="font-mono">Admin@123</span></p>
          </div>

          <p className="text-center text-xs text-stone-400 mt-6">
            Sistema de Gerenciamento de Biblioteca Escolar
          </p>
        </div>
      </div>
    </div>
  )
}
