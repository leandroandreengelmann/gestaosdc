import { LoginForm } from './login-form'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Hero vermelho diagonal */}
      <div
        className="relative bg-[#c0392b] flex flex-col items-center justify-end pb-16 pt-14"
        style={{ clipPath: 'polygon(0 0, 100% 0, 100% 80%, 0 100%)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#e74c3c] to-[#96281b] opacity-90" />

        {/* Logo SDC */}
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center shadow-xl">
            <span className="text-[#c0392b] font-black text-2xl tracking-tight">SDC</span>
          </div>
          <div className="text-center">
            <h1 className="text-white font-bold text-xl tracking-wide">Projeto Jiu-Jitsu SDC</h1>
            <p className="text-red-100 text-sm mt-0.5">Rotary Club de Matupá</p>
          </div>
        </div>
      </div>

      {/* Card do formulário */}
      <div className="flex-1 flex flex-col px-6 -mt-6 z-10">
        <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-sm mx-auto">
          <h2 className="text-gray-900 font-semibold text-lg mb-1">Bem-vindo</h2>
          <p className="text-gray-500 text-sm mb-6">Acesse sua conta para continuar</p>
          <LoginForm />
        </div>

        <p className="text-center text-gray-400 text-xs mt-6 pb-8">
          Acesso somente para usuários cadastrados
        </p>
      </div>
    </div>
  )
}
