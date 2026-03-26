import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/core/auth/AuthContext'
import toast from 'react-hot-toast'
import { dailyEvaluationService } from "../services/DailyEvaluation.service"
import { DAILY_EVALUATION_STATUS } from '../models/dailyEvaluation.model'
import { DateSelector, StudentChecklist } from '../components/daily-evaluations'
import { useEvaluationForm } from '../hooks/useEvaluationForm'
import { useEvaluationLoader } from '../hooks/useEvaluationLoader'
import { 
  buildEvaluationPayload, 
  validateEvaluationPayload, 
  getErrorMessage,
  validateUserInstitution,
  validateClassroomAge
} from '../utils/evaluationHelpers'

export default function DailyEvaluationFlow() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [step, setStep] = useState(1)

  const form = useEvaluationForm()
  const loader = useEvaluationLoader()

  useEffect(() => {
    const validation = validateUserInstitution(user)
    if (!validation.valid) {
      form.setError(validation.error)
      form.setLoadingData(false)
      toast.error(validation.error)
      return
    }
    loadInitialData()
  }, [user])

  const loadInitialData = async () => {
    form.setLoadingData(true)
    form.setError(null)
    
    try {
      console.log('[DailyEval] Iniciando carga de datos...')

      // Cargar institución
      const instName = await loader.loadInstitution(user.institutionId)
      form.setInstitutionName(instName)

      // Cargar aulas
      const classrooms = await loader.loadClassrooms(user.institutionId)
      const selectedClassroom = classrooms[0]
      form.setClassroom(selectedClassroom)

      // Validar nivel de edad
      const ageValidation = validateClassroomAge(selectedClassroom)
      if (!ageValidation.valid) {
        toast.error(ageValidation.error)
        form.setError(ageValidation.error)
        return
      }

      // Cargar cursos
      const coursesList = await loader.loadCourses(
        user.institutionId, 
        selectedClassroom.classroomAge
      )
      form.setCourses(coursesList)
      
      const selectedCourse = coursesList[0]
      form.setCourse(selectedCourse)

      // Cargar competencias
      await loadCompetencies(selectedCourse.id)
      
      console.log('[DailyEval] Avanzando al paso 4')
      setStep(4)
    } catch (err) {
      console.error('[DailyEval] Error general:', err)
      const errorMsg = getErrorMessage(err)
      form.setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      form.setLoadingData(false)
    }
  }

  const loadCompetencies = async (courseId) => {
    form.setLoadingCompetencies(true)
    try {
      const list = await loader.loadCompetencies(courseId)
      form.setCompetencies(list)
      if (list.length > 0) {
        form.setCompetency(list[0])
      }
    } finally {
      form.setLoadingCompetencies(false)
    }
  }

  const handleCourseChange = async (courseId) => {
    const selected = form.courses.find(c => c.id === courseId)
    if (!selected) return
    
    form.setCourse(selected)
    form.setCompetency(null)
    form.setDetails(new Map())
    await loadCompetencies(selected.id)
  }

  const handleSave = async () => {
    form.setLoading(true)
    
    try {
      const detailsArray = Array.from(form.details.values())
      const payload = buildEvaluationPayload({
        classroom: form.classroom,
        course: form.course,
        teacherId: user?.userId,
        evaluationDate: form.evaluationDate,
        details: form.details
      })

      const validation = validateEvaluationPayload(payload, detailsArray)
      if (!validation.valid) {
        toast.error(validation.error)
        return
      }

      console.log('[DailyEval] Payload:', payload)

      const evaluationId = await dailyEvaluationService.create(payload)

      if (form.status === DAILY_EVALUATION_STATUS.FINALIZADO) {
        await dailyEvaluationService.finalize(evaluationId)
      }

      toast.success('Evaluación guardada exitosamente')
      navigate('/docente/evaluaciones-diarias')
    } catch (err) {
      console.error('[DailyEval] Error al guardar:', err)
      const errorMessage = getErrorMessage(err)
      toast.error(`Error al guardar: ${errorMessage}`)
    } finally {
      form.setLoading(false)
    }
  }

  if (form.loadingData) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex items-center justify-center min-h-40">
        <div className="text-center text-gray-500">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm">Cargando datos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {form.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2">
          <span>⚠️</span>
          <div>
            <strong>Error:</strong> {form.error}
            <button
              onClick={loadInitialData}
              className="ml-3 underline text-red-600 hover:text-red-800"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-6">Nueva Evaluación Diaria</h1>

      <form onSubmit={e => e.preventDefault()} className="space-y-4">
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm flex flex-wrap gap-6">
          <span>
            👤 Profesor: <strong>{user?.firstName} {user?.lastName}</strong>
          </span>
          <span>
            🏫 Institución: <strong>{form.institutionName || '—'}</strong>
          </span>
        </div>

        <div className="p-4 bg-white border rounded-lg shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                🏫 Aula
              </label>
              <div className="px-3 py-2 bg-gray-50 border rounded-md text-sm text-gray-700">
                {form.classroom?.classroomName || '—'}
                {form.classroom?.classroomAge && (
                  <span className="ml-2 text-xs text-gray-400">
                    ({form.classroom.classroomAge})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="course-select" className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                📚 Curso
              </label>
              <select
                id="course-select"
                value={form.course?.id || ''}
                onChange={e => handleCourseChange(e.target.value)}
                disabled={!form.courses.length}
                className="px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
              >
                {!form.courses.length && <option value="">Sin cursos para este nivel</option>}
                {form.courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="competency-select" className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                🎯 Competencia
              </label>
              <select
                id="competency-select"
                value={form.competency?.id || ''}
                onChange={e => {
                  const sel = form.competencies.find(c => c.id === e.target.value)
                  form.setCompetency(sel || null)
                }}
                disabled={form.loadingCompetencies || !form.competencies.length}
                className="px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
              >
                {form.loadingCompetencies && <option value="">Cargando...</option>}
                {!form.loadingCompetencies && !form.competencies.length && <option value="">Sin competencias</option>}
                {!form.loadingCompetencies && form.competencies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="evaluation-date" className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                📅 Fecha de evaluación
              </label>
              <input
                id="evaluation-date"
                type="date"
                value={form.evaluationDate}
                onChange={e => form.setEvaluationDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          {step === 4 && (
            <DateSelector
              evaluationDate={form.evaluationDate}
              status={form.status}
              onConfirm={(date, newStatus) => {
                form.setEvaluationDate(date)
                form.setStatus(newStatus)
                setStep(5)
              }}
            />
          )}
          {step === 5 && (
            <StudentChecklist
              classroom={form.classroom}
              course={form.course}
              competency={form.competency}
              evaluationDate={form.evaluationDate}
              details={form.details}
              onDetailUpdate={form.handleDetailUpdate}
              onSave={handleSave}
              loading={form.loading}
            />
          )}
        </div>
      </form>
    </div>
  )
}
