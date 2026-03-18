import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { dailyEvaluationService } from '../services/DailyEvaluation.service'
import { getAchievementConfig, getStatusClass, getStatusLabel } from '../models/dailyEvaluation.model'
import apiClient from '@/core/api/apiClient'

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
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
    </div>
  )

  if (error || !evaluation) return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <p className="text-red-700">{error || 'Evaluación no encontrada'}</p>
        <button onClick={() => navigate('/docente/evaluaciones-diarias')}
          className="mt-3 px-4 py-2 text-white bg-red-600 rounded-md text-sm">
          Volver
        </button>
      </div>
    </div>
  )

  const levelCounts = details.reduce((acc, d) => {
    if (d.achievementLevel) acc[d.achievementLevel] = (acc[d.achievementLevel] || 0) + 1
    return acc
  }, {})

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 py-8">
      <div className="max-w-5xl mx-auto px-4">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Detalle de Evaluación Diaria</h1>
          <button onClick={() => navigate('/docente/evaluaciones-diarias')}
            className="px-4 py-2 text-gray-700 bg-white rounded-lg hover:bg-gray-50 shadow-sm flex items-center text-sm">
            ← Volver
          </button>
        </div>

        {/* Acciones */}
        {evaluation.status !== 'FINALIZADO' && (
          <div className="flex gap-3 mb-8">
            <button onClick={handleDelete}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium text-sm">
              Eliminar
            </button>
          </div>
        )}

        {/* Cabecera evaluación */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 h-2" />
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Aula</h3>
                <p className="text-sm text-gray-900 font-semibold">{classroomName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Curso</h3>
                <p className="text-sm text-gray-900 font-semibold">{courseName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Competencia</h3>
                <p className="text-sm text-gray-900">{competencyName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-1">Fecha</h3>
                <p className="text-sm text-gray-900">
                  {new Date(evaluation.evaluationDate).toLocaleDateString('es-PE', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
              <div className="bg-indigo-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 uppercase mb-1">Estudiantes</p>
                <p className="text-lg font-bold text-gray-900">{details.length}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500 uppercase mb-1">Estado</p>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClass(evaluation.status)}`}>
                  {getStatusLabel(evaluation.status)}
                </span>
              </div>
              {['AD', 'A', 'B', 'C'].map(level => {
                const conf = getAchievementConfig(level)
                return (
                  <div key={level} className={`rounded-lg p-4 text-center ${conf.color.replace('text-', 'bg-').split(' ')[0].replace('bg-', 'bg-').replace('-800','-50')}`}>
                    <p className="text-xs text-gray-500 uppercase mb-1">{level}</p>
                    <p className="text-lg font-bold text-gray-900">{levelCounts[level] || 0}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Tabla de detalles */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2" />
          <div className="p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Resultados por Estudiante</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {['#', 'Estudiante', 'Nivel de Logro', 'Observación'].map(h => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {details.map((d, i) => {
                    const conf = getAchievementConfig(d.achievementLevel)
                    return (
                      <tr key={d.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm text-gray-400">{i + 1}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {getStudentName(d.studentId)}
                        </td>
                        <td className="px-4 py-3">
                          {conf ? (
                            <span className={`px-2 py-1 text-xs font-bold rounded-full ${conf.color}`}>
                              {conf.value} — {conf.description}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Sin evaluar</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {d.observation || '—'}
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