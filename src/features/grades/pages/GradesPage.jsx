import { useNavigate } from 'react-router-dom'
import { FileText, Calendar, ChevronRight } from 'lucide-react'

export default function GradesPage() {
  const navigate = useNavigate()

  const modules = [
    {
      title: 'Boletas de Notas',
      description: 'Gestiona y genera las boletas de notas de los estudiantes por período académico.',
      icon: FileText,
      route: '/docente/BoletasNotas',
    },
    {
      title: 'Evaluación Diaria',
      description: 'Registra las evaluaciones diarias de tus estudiantes por competencias.',
      icon: Calendar,
      route: '/docente/evaluaciones-diarias',
    },
  ]

  return (
    <div className="p-6">
      <div className="mb-6 border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Calificaciones</h1>
        <p className="mt-1 text-sm text-gray-500">Selecciona el módulo que deseas gestionar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-4xl">
        {modules.map((mod) => {
          const Icon = mod.icon
          return (
            <div
              key={mod.title}
              className="flex items-center gap-4 p-4 rounded-lg border bg-white shadow-sm border-gray-200 hover:border-indigo-400 hover:shadow-md cursor-pointer transition-all"
              onClick={() => navigate(mod.route)}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center bg-indigo-100 text-indigo-600">
                <Icon size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-sm font-semibold text-gray-900">{mod.title}</h2>
                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{mod.description}</p>
              </div>

              <ChevronRight size={18} className="text-gray-400 flex-shrink-0" />
            </div>
          )
        })}
      </div>
    </div>
  )
}