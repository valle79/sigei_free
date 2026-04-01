import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/core/auth/AuthContext'
import toast from 'react-hot-toast'
import apiClient from '@/core/api/apiClient'
import { dailyEvaluationService } from '../services/DailyEvaluation.service'
import { DAILY_EVALUATION_STATUS_OPTIONS, getStatusClass, getStatusLabel } from '../models/dailyEvaluation.model'
import { ArrowLeft, BarChart2 } from 'lucide-react'
import { generateDailyEvaluationsReport } from '../services/dailyEvaluationReportService'
import {
  alertConfirmDelete,
  alertSuccess,
  alertError,
} from '@/shared/components/feedback'

const PAGE_SIZE = 10

export default function DailyEvaluationList() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [evaluations, setEvaluations] = useState([])
  const [courses, setCourses] = useState({})
  const [competencies, setCompetencies] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [institution, setInstitution] = useState(null)
  const [classroom, setClassroom] = useState(null)
  const [generandoReporte, setGenerandoReporte] = useState(false)

  useEffect(() => { loadEvaluations() }, [])

  const loadEvaluations = async () => {
    try {
      setLoading(true)
      setError(null)

      // Cargar institución y aula del docente
      if (user?.institutionId) {
        try {
          const { data: instData } = await apiClient.get(`/api/institutions/${user.institutionId}`)
          setInstitution(instData?.data || instData)
        } catch {}
        try {
          const { data: clData } = await apiClient.get(`/api/classrooms/institution/${user.institutionId}`)
          const classrooms = clData?.data || clData || []
          setClassroom(Array.isArray(classrooms) ? classrooms[0] : null)
        } catch {}
      }
      const data = await dailyEvaluationService.list()
      // Filtrar solo las del docente logueado
      const mine = data.filter(e => e.teacherId === user?.userId)
      setEvaluations(mine)

      // Obtener detalles para cargar competencias
      const evaluationsWithDetails = await Promise.all(
        mine.map(async (ev) => {
          try {
            const details = await dailyEvaluationService.getDetails(ev.id)
            return { ...ev, details }
          } catch {
            return { ...ev, details: [] }
          }
        })
      )

      // Cargar nombres de cursos y competencias
      const courseIds = [...new Set(mine.map(e => e.courseId).filter(Boolean))]
      const competencyIds = [...new Set(
        evaluationsWithDetails.flatMap(ev => 
          ev.details.map(d => d.competencyId).filter(Boolean)
        )
      )]

      const [courseData, competencyData] = await Promise.all([
        Promise.all(courseIds.map(async id => {
          try {
            const response = await apiClient.get(`/api/v1/courses/${id}`)
            const course = response.data?.data || response.data
            return { id, name: course?.name || course?.courseName || id }
          } catch (err) {
            console.warn(`[DailyEvalList] Error cargando curso ${id}:`, err.message)
            return { id, name: id }
          }
        })),
        Promise.all(competencyIds.map(async id => {
          try {
            const response = await apiClient.get(`/api/v1/competencies/${id}`)
            const competency = response.data?.data || response.data
            return { id, name: competency?.name || competency?.competencyName || id }
          } catch (err) {
            console.warn(`[DailyEvalList] Error cargando competencia ${id}:`, err.message)
            return { id, name: id }
          }
        }))
      ])

      console.log('[DailyEvalList] Courses:', courseData)
      console.log('[DailyEvalList] Competencies:', competencyData)

      setCourses(Object.fromEntries(courseData.map(c => [c.id, c.name])))
      setCompetencies(Object.fromEntries(competencyData.map(c => [c.id, c.name])))
      
      // Actualizar evaluaciones con detalles
      setEvaluations(evaluationsWithDetails)
    } catch (err) {
      console.error('[DailyEvalList] Error:', err)
      setError('Error al cargar las evaluaciones diarias.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    const confirm = await alertConfirmDelete('evaluación')
    if (!confirm.isConfirmed) return
    try {
      await dailyEvaluationService.delete(id)
      await alertSuccess('Evaluación eliminada correctamente', '¡Eliminada!')
      loadEvaluations()
    } catch {
      await alertError('Error al eliminar la evaluación.')
    }
  }

  const handleFinalize = async (id) => {
    const confirm = await alertConfirmDelete('evaluación')
    if (!confirm.isConfirmed) return
    try {
      await dailyEvaluationService.finalize(id)
      await alertSuccess('Evaluación finalizada exitosamente', '¡Finalizada!')
      loadEvaluations()
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Error al finalizar'
      if (errorMsg.includes('incompleta') || errorMsg.includes('incomplete')) {
        await alertError('No se puede finalizar: todos los estudiantes deben tener una calificación.', 'Evaluación incompleta')
      } else {
        await alertError(errorMsg, 'Error al finalizar')
      }
    }
  }

  const handleReporte = async () => {
    try {
      setGenerandoReporte(true)
      await generateDailyEvaluationsReport({
        evaluations,
        courses,
        competencies,
        institution,
        classroom,
        user,
      })
    } catch (err) {
      await alertError(err.message, 'Error al generar reporte')
    } finally {
      setGenerandoReporte(false)
    }
  }

  const processed = useMemo(() => {
    let result = [...evaluations]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(e =>
        (e.courseId || '').toLowerCase().includes(q) ||
        (courses[e.courseId] || '').toLowerCase().includes(q) ||
        (e.evaluationDate || '').toLowerCase().includes(q) ||
        (e.status || '').toLowerCase().includes(q)
      )
    }
    if (statusFilter) result = result.filter(e => e.status === statusFilter)
    return result
  }, [evaluations, searchQuery, statusFilter])

  const totalPages = Math.max(1, Math.ceil(processed.length / PAGE_SIZE))
  const paginated = processed.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto p-6">

      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <button
            onClick={() => navigate('/docente/calificaciones')}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-700 mb-2 transition-colors group"
          >
            <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
            Volver a Calificaciones
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Evaluaciones Diarias</h1>
          <p className="mt-2 text-sm text-gray-600">Gestiona las evaluaciones diarias de tus estudiantes</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReporte}
            disabled={generandoReporte || !evaluations.length}
            className="flex items-center gap-2 px-4 py-2 border border-indigo-200 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
          >
            {generandoReporte
              ? <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              : <BarChart2 size={14} />
            }
            Reportes
          </button>
          <button
            onClick={() => navigate('/docente/evaluaciones-diarias/nueva')}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition-colors"
          >
            Nueva Evaluación Diaria
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
          <button onClick={loadEvaluations} className="ml-3 underline hover:text-red-900">Reintentar</button>
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Buscar por curso, fecha..."
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1) }}
          className="flex-1 min-w-[220px] px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1) }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="">Todos los estados</option>
          {DAILY_EVALUATION_STATUS_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          onClick={loadEvaluations}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
        >
          Actualizar
        </button>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Curso</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Competencia</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Fecha</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-16 text-center text-sm text-gray-400">
                  No hay evaluaciones diarias registradas
                </td>
              </tr>
            ) : (
              paginated.map(ev => {
                const competencyId = ev.details?.[0]?.competencyId
                return (
                  <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-xs flex-shrink-0">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                        </div>
                        <p className="text-sm font-medium text-gray-900">
                          {courses[ev.courseId] || ev.courseId}
                        </p>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {competencyId ? (competencies[competencyId] || competencyId) : '—'}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {new Date(ev.evaluationDate).toLocaleDateString('es-PE', { 
                        day: 'numeric', 
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusClass(ev.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${ev.status === 'FINALIZADO' ? 'bg-green-500' : 'bg-amber-400'}`} />
                        {getStatusLabel(ev.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigate(`/docente/evaluaciones-diarias/${ev.id}`)}
                          title="Ver detalle"
                          className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {ev.status !== 'FINALIZADO' && (
                          <>
                            <button
                              onClick={() => navigate(`/docente/evaluaciones-diarias/${ev.id}`)}
                              title="Completar calificaciones"
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleFinalize(ev.id)}
                              title="Finalizar evaluación"
                              className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDelete(ev.id)}
                              title="Eliminar evaluación"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>

        {/* Paginación */}
        {processed.length > PAGE_SIZE && (
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Mostrando <span className="font-medium">{(currentPage - 1) * PAGE_SIZE + 1}</span>–<span className="font-medium">{Math.min(currentPage * PAGE_SIZE, processed.length)}</span> de <span className="font-medium">{processed.length}</span> evaluaciones
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-xs text-gray-500 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors"
              >
                Anterior
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-xs text-gray-500 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}