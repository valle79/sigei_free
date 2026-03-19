import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { dailyEvaluationService } from '../services/DailyEvaluation.service'
import { getAchievementConfig, getStatusClass, getStatusLabel } from '../models/dailyEvaluation.model'
import apiClient from '@/core/api/apiClient'
import { ArrowLeft, Calendar, BookOpen, Users, Award, Trash2, AlertCircle, Edit } from 'lucide-react'

export default function DailyEvaluationDetail() {
  const navigate = useNavigate()
  const { id } = useParams()

  const [evaluation, setEvaluation] = useState(null)
  const [details, setDetails] = useState([])
  const [students, setStudents] = useState([])
  const [courseName, setCourseName] = useState('')
  const [classroomName, setClassroomName] = useState('')
  const [competencyName, setCompetencyName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { if (id) load(id) }, [id])

  const load = async (evalId) => {
    try {
      setLoading(true)
      const [ev, dets] = await Promise.all([
        dailyEvaluationService.getById(evalId),
        dailyEvaluationService.getDetails(evalId),
      ])
      setEvaluation(ev)
      setDetails(dets)

      // Cargar nombre del aula
      if (ev?.classroomId) {
        try {
          const { data } = await apiClient.get(`/api/v1/classrooms/${ev.classroomId}`)
          const classroom = data?.data || data
          setClassroomName(classroom?.name || classroom?.classroomName || ev.classroomId)
        } catch { setClassroomName(ev.classroomId) }
      }

      // Cargar nombre del curso
      if (ev?.courseId) {
        try {
          const { data } = await apiClient.get(`/api/v1/courses/${ev.courseId}`)
          const c = data?.data || data
          setCourseName(c?.name || c?.courseName || ev.courseId)
        } catch { setCourseName(ev.courseId) }
      }

      // Cargar nombres de competencias
      if (dets.length > 0 && dets[0].competencyId) {
        try {
          const { data } = await apiClient.get(`/api/v1/competencies/${dets[0].competencyId}`)
          const comp = data?.data || data
          setCompetencyName(comp?.name || comp?.competencyName || dets[0].competencyId)
        } catch { setCompetencyName(dets[0].competencyId) }
      }

      // Cargar nombres de estudiantes
      if (ev?.classroomId) {
        try {
          const { data } = await apiClient.get(`/api/students/classroom/${ev.classroomId}`)
          const list = data?.data || data || []
          setStudents(Array.isArray(list) ? list : [])
        } catch { /* sin nombres */ }
      }
    } catch {
      setError('Error al cargar la evaluación diaria')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de eliminar esta evaluación?')) return
    try {
      await dailyEvaluationService.delete(id)
      navigate('/docente/evaluaciones-diarias')
    } catch {
      setError('Error al eliminar la evaluación')
    }
  }

  const getStudentName = (studentId) => {
    const s = students.find(st => st.id === studentId)
    if (!s) return studentId?.slice(0, 12) + '…'
    return `${s.lastName} ${s.motherLastName || ''}, ${s.firstName}`.trim()
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex justify-center items-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600" />
    </div>
  )

  if (error || !evaluation) return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl border border-red-200 p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
              <AlertCircle size={20} className="text-red-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-900 mb-1">Error</h3>
              <p className="text-sm text-gray-600">{error || 'Evaluación no encontrada'}</p>
              <button 
                onClick={() => navigate('/docente/evaluaciones-diarias')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                <ArrowLeft size={16} />
                Volver
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const levelCounts = details.reduce((acc, d) => {
    if (d.achievementLevel) acc[d.achievementLevel] = (acc[d.achievementLevel] || 0) + 1
    return acc
  }, {})

  const achievementLevels = [
    { key: 'AD', label: 'AD', color: '#059669', bgLight: '#ECFDF5', bgMid: '#A7F3D0' },
    { key: 'A', label: 'A', color: '#0891B2', bgLight: '#ECFEFF', bgMid: '#A5F3FC' },
    { key: 'B', label: 'B', color: '#F59E0B', bgLight: '#FFFBEB', bgMid: '#FDE68A' },
    { key: 'C', label: 'C', color: '#DC2626', bgLight: '#FEF2F2', bgMid: '#FECACA' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">

        {/* ── Header limpio ── */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Detalle de Evaluación Diaria
            </h1>
            <p className="text-sm text-gray-400">
              Resultados y estadísticas de la evaluación
            </p>
          </div>
          <button 
            onClick={() => navigate('/docente/evaluaciones-diarias')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all"
          >
            <ArrowLeft size={16} />
            Volver
          </button>
        </div>

        {/* ── Acciones ── */}
        {evaluation.status !== 'FINALIZADO' && (
          <div className="flex gap-3 mb-6">
            <button 
              onClick={() => navigate(`/docente/evaluaciones-diarias/${id}/editar`)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Edit size={16} />
              Editar Evaluación
            </button>
            <button 
              onClick={handleDelete}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={16} />
              Eliminar Evaluación
            </button>
          </div>
        )}

        {/* ── Info Card ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-6 overflow-hidden">
          <div className="p-6">
            {/* Grid de información */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center flex-shrink-0">
                  <Users size={18} className="text-cyan-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-400 uppercase mb-0.5">Aula</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">{classroomName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={18} className="text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-400 uppercase mb-0.5">Curso</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">{courseName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <Award size={18} className="text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-400 uppercase mb-0.5">Competencia</p>
                  <p className="text-sm font-semibold text-gray-900 truncate">{competencyName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0">
                  <Calendar size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-400 uppercase mb-0.5">Fecha</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {new Date(evaluation.evaluationDate).toLocaleDateString('es-PE', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100 my-6" />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {/* Total estudiantes */}
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-xs font-medium text-gray-400 uppercase mb-1">Total</p>
                <p className="text-2xl font-bold text-gray-900">{details.length}</p>
              </div>

              {/* Estado */}
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <p className="text-xs font-medium text-gray-400 uppercase mb-2">Estado</p>
                <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(evaluation.status)}`}>
                  {getStatusLabel(evaluation.status)}
                </span>
              </div>

              {/* Niveles de logro */}
              {achievementLevels.map(level => (
                <div 
                  key={level.key} 
                  className="rounded-xl p-4 text-center transition-transform hover:scale-105"
                  style={{ background: level.bgLight }}
                >
                  <p className="text-xs font-medium uppercase mb-1" style={{ color: level.color }}>
                    {level.label}
                  </p>
                  <p className="text-2xl font-bold" style={{ color: level.color }}>
                    {levelCounts[level.key] || 0}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Tabla de resultados ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Resultados por Estudiante
            </h2>
            
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">#</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Estudiante</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Nivel de Logro</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Observación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {details.map((d, i) => {
                    const conf = getAchievementConfig(d.achievementLevel)
                    const levelData = achievementLevels.find(l => l.key === d.achievementLevel)
                    return (
                      <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4 text-sm text-gray-400 font-medium">{i + 1}</td>
                        <td className="px-4 py-4 text-sm font-medium text-gray-900">
                          {getStudentName(d.studentId)}
                        </td>
                        <td className="px-4 py-4">
                          {conf && levelData ? (
                            <span 
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full"
                              style={{ background: levelData.bgLight, color: levelData.color }}
                            >
                              {conf.value} — {conf.description}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400 italic">Sin evaluar</span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-600">
                          {d.observation || <span className="text-gray-400">—</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}