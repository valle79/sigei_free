import { useNavigate } from 'react-router-dom'
import { FileText, BookOpen, ChevronRight } from 'lucide-react'

export default function GradesPage() {
  const navigate = useNavigate()

  const modules = [
    {
      title: 'Boletas de Notas',
      description: 'Gestiona y genera las boletas de notas de los estudiantes por período académico.',
      icon: FileText,
      route: '/docente/BoletasNotas',
      available: true,
      badge: null,
    },
    {
      title: 'Notas Diarias',
      description: 'Registro y seguimiento de las notas diarias de los estudiantes por sesión.',
      icon: BookOpen,
      route: null,
      available: false,
      badge: 'Próximamente',
    },
  ]

  return (
    <div className="p-6">
      {/* Header alineado a la izquierda */}
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Calificaciones</h1>
        <p className="mt-1 text-sm text-gray-500">Selecciona el módulo que deseas gestionar</p>
      </div>

      {/* Cards en lista horizontal compacta */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-3xl">
        {modules.map((mod) => {
          const Icon = mod.icon
          return (
            <div
              key={mod.title}
              className={`flex items-center gap-4 p-4 rounded-lg border bg-white shadow-sm transition-all
                ${mod.available
                  ? 'border-gray-200 hover:border-indigo-400 hover:shadow-md cursor-pointer'
                  : 'border-gray-100 opacity-70 cursor-not-allowed'}`}
              onClick={() => mod.available && navigate(mod.route)}
            >
              {/* Icono */}
              <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                ${mod.available ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-400'}`}>
                <Icon size={20} />
              </div>

              {/* Texto */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-gray-900">{mod.title}</h2>
                  {mod.badge && (
                    <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 rounded-full px-2 py-0.5">
                      {mod.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{mod.description}</p>
              </div>

              {/* Flecha */}
              {mod.available && (
                <ChevronRight size={18} className="text-gray-400 flex-shrink-0" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}