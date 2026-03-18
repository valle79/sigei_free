import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/core/auth/AuthContext'
import toast from 'react-hot-toast'
import apiClient from '@/core/api/apiClient'
import { courseService } from "../services/course.service"
import { dailyEvaluationService } from "../services/DailyEvaluation.service"
import { DAILY_EVALUATION_STATUS } from '../models/dailyEvaluation.model'
import { StudentChecklist } from '../components/daily-evaluations'

export default function DailyEvaluationEdit() {
  const navigate = useNavigate()
  const { id } = useParams()
  const { user } = useAuth()

  const [classroom, setClassroom] = useState(null)
  const [course, setCourse] = useState(null)
  const [courses, setCourses] = useState([])
  const [competencies, setCompetencies] = useState([])
  const [competency, setCompetency] = useState(null)
  const [institutionName, setInstitutionName] = useState('')
  const [evaluationDate, setEvaluationDate] = useState('')
  const [status, setStatus] = useState(DAILY_EVALUATION_STATUS.EN_PROCESO)
  const [details, setDetails] = useState(new Map())
  const [existingDetails, setExistingDetails] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [loadingCompetencies, setLoadingCompetencies] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user?.institutionId || !id) return
    loadEvaluationData()
  }, [user, id])

  const loadEvaluationData = async () => {
    setLoadingData(true)
    setError(null)
    try {
      // Cargar evaluación existente
      const evaluation = await dailyEvaluationService.getById(id)
      
      if (evaluation.status === DAILY_EVALUATION_STATUS.FINALIZADO) {
        toast.error('No se puede editar una evaluación finalizada')
        navigate('/docente/evaluaciones-diarias')
        return
      }

      setEvaluationDate(evaluation.evaluationDate)
      setStatus(evaluation.status)

      // Cargar detalles existentes
      const evalDetails = await dailyEvaluationService.getDetails(id)
      setExistingDetails(evalDetails)

      // Cargar institución
      try {
        const { data } = await apiClient.get(`/api/institutions/${user.institutionId}`)
        const inst = data?.data || data
        setInstitutionName(inst?.name || inst?.institutionName || 'Institución')
      } catch (err) {
        console.warn('[DailyEvalEdit] No se pudo cargar institución:', err.message)
        setInstitutionName('Institución')
      }

      // Cargar aula
      try {
        const { data } = await apiClient.get(`/api/classrooms/${evaluation.classroomId}`)
        const classroomData = data?.data || data
        setClassroom(classroomData)

        const level = classroomData?.classroomAge
        if (!level) {
          toast.error('El aula no tiene nivel de edad configurado')
          return
        }

        // Cargar cursos
        const coursesList = await courseService.getActiveByInstitutionAndAgeLevel(
          user.institutionId,
          level
        )
        setCourses(coursesList)

        // Seleccionar curso actual
        const selectedCourse = coursesList.find(c => c.id === evaluation.courseId)
        if (selectedCourse) {
          setCourse(selectedCourse)
          await loadCompetencies(selectedCourse.id, evalDetails)
        }
      } catch (err) {
        console.error('[DailyEvalEdit] Error cargando datos:', err)
        setError(`Error cargando datos: ${err.message}`)
      }
    } catch (err) {
      console.error('[DailyEvalEdit] Error general:', err)
      setError(`Error inesperado: ${err.message}`)
      toast.error('Error al cargar la evaluación')
    } finally {
      setLoadingData(false)
    }
  }

  const loadCompetencies = async (courseId, evalDetails = []) => {
    try {
      setLoadingCompetencies(true)
      const list = await dailyEvaluationService.getCompetenciesByCourse(courseId)
      if (!list.length) {
        toast.error('No hay competencias para este curso')
        setCompetencies([])
        setCompetency(null)
        return
      }
      setCompetencies(list)
      
      // Seleccionar la competencia de la evaluación
      const evalCompetencyId = evalDetails[0]?.competencyId
      const selectedCompetency = list.find(c => c.id === evalCompetencyId) || list[0]
      setCompetency(selectedCompetency)

      // Cargar detalles existentes en el mapa
      const detailsMap = new Map()
      evalDetails.forEach(d => {
        detailsMap.set(`${d.studentId}-${d.competencyId}`, {
          id: d.id,
          studentId: d.studentId,
          competencyId: d.competencyId,
          achievementLevel: d.achievementLevel,
          observation: d.observation
        })
      })
      setDetails(detailsMap)
    } catch (err) {
      console.error('[DailyEvalEdit] Error cargando competencias:', err)
      toast.error('Error cargando competencias')
    } finally {
      setLoadingCompetencies(false)
    }
  }

  const handleCourseChange = async (courseId) => {
    const selected = courses.find(c => c.id === courseId)
    if (!selected) return
    setCourse(selected)
    setCompetency(null)
    setDetails(new Map())
    await loadCompetencies(selected.id)
  }

  const handleDetailUpdate = (studentId, competencyId, achievementLevel, observation) => {
    setDetails(prev => {
      const newMap = new Map(prev)
      const key = `${studentId}-${competencyId}`
      const existing = prev.get(key)
      
      newMap.set(key, {
        id: existing?.id, // Mantener el ID si existe
        studentId,
        competencyId,
        achievementLevel,
        observation
      })
      return newMap
    })
  }

  const handleUpdate = async () => {
    try {
      setLoading(true)
      const detailsArray = Array.from(details.values())

      if (!detailsArray.length) {
        toast.error('Debes evaluar al menos un estudiante')
        return
      }

      // Actualizar cada detalle
      await Promise.all(
        detailsArray.map(d => {
          if (d.id) {
            // Actualizar detalle existente
            return dailyEvaluationService.updateDetail({
              detailId: d.id,
              achievementLevel: d.achievementLevel,
              observation: d.observation
            })
          }
          return Promise.resolve()
        })
      )

      // Actualizar fecha de evaluación si cambió
      const payload = {
        classroomId: classroom?.id,
        courseId: course?.id,
        teacherId: user?.id || user?.sub || user?.userId || null,
        academicPeriodId: null,
        evaluationDate,
        details: detailsArray.map(d => ({
          studentId: d.studentId,
          competencyId: d.competencyId
        }))
      }

      await dailyEvaluationService.update(id, payload)

      if (status === DAILY_EVALUATION_STATUS.FINALIZADO) {
        await dailyEvaluationService.finalize(id)
      }

      toast.success('Evaluación actualizada exitosamente')
      navigate('/docente/evaluaciones-diarias')
    } catch (err) {
      console.error('[DailyEvalEdit] Error al actualizar:', err)
      toast.error(`Error al actualizar: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  if (loadingData) {
    return (
      <div className="p-6 max-w-4xl mx-auto flex items-center justify-center min-h-40">
        <div className="text-center text-gray-500">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm">Cargando evaluación...</p>
        </div>
      </div>
    )
  }

  if (!classroom || !course || !competency) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded-lg text-sm">
          <strong>Advertencia:</strong> No se pudieron cargar todos los datos necesarios.
          <button
            onClick={loadEvaluationData}
            className="ml-3 underline text-yellow-600 hover:text-yellow-800"
          >
            Reintentar
          </button>
        </div>
        <button
          onClick={() => navigate('/docente/evaluaciones-diarias')}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Volver al listado
        </button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start gap-2">
          <span>⚠️</span>
          <div>
            <strong>Error:</strong> {error}
            <button
              onClick={loadEvaluationData}
              className="ml-3 underline text-red-600 hover:text-red-800"
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Editar Evaluación Diaria</h1>
        <button
          onClick={() => navigate('/docente/evaluaciones-diarias')}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={e => e.preventDefault()} className="space-y-4">

        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm flex flex-wrap gap-6">
          <span>
            👤 Profesor: <strong>{user?.firstName} {user?.lastName}</strong>
          </span>
          <span>
            🏫 Institución: <strong>{institutionName || '—'}</strong>
          </span>
        </div>

        <div className="p-4 bg-white border rounded-lg shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                🏫 Aula
              </label>
              <div className="px-3 py-2 bg-gray-50 border rounded-md text-sm text-gray-700">
                {classroom?.classroomName || '—'}
                {classroom?.classroomAge && (
                  <span className="ml-2 text-xs text-gray-400">
                    ({classroom.classroomAge})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="course-select"
                className="text-xs font-medium text-gray-500 uppercase tracking-wide"
              >
                📚 Curso
              </label>
              <select
                id="course-select"
                value={course?.id || ''}
                onChange={e => handleCourseChange(e.target.value)}
                disabled={!courses.length}
                className="px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
              >
                {!courses.length && (
                  <option value="">Sin cursos para este nivel</option>
                )}
                {courses.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="competency-select"
                className="text-xs font-medium text-gray-500 uppercase tracking-wide"
              >
                🎯 Competencia
              </label>
              <select
                id="competency-select"
                value={competency?.id || ''}
                onChange={e => {
                  const sel = competencies.find(c => c.id === e.target.value)
                  setCompetency(sel || null)
                }}
                disabled={loadingCompetencies || !competencies.length}
                className="px-3 py-2 border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:bg-gray-50 disabled:text-gray-400"
              >
                {loadingCompetencies && <option value="">Cargando...</option>}
                {!loadingCompetencies && !competencies.length && (
                  <option value="">Sin competencias</option>
                )}
                {!loadingCompetencies &&
                  competencies.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="evaluation-date"
                className="text-xs font-medium text-gray-500 uppercase tracking-wide"
              >
                📅 Fecha de evaluación
              </label>
              <input
                id="evaluation-date"
                type="date"
                value={evaluationDate}
                onChange={e => setEvaluationDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

          </div>
        </div>

        {classroom && course && competency && (
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <StudentChecklist
              classroom={classroom}
              course={course}
              competency={competency}
              evaluationDate={evaluationDate}
              details={details}
              onDetailUpdate={handleDetailUpdate}
              onBack={() => navigate('/docente/evaluaciones-diarias')}
              onSave={handleUpdate}
              loading={loading}
              isEditMode={true}
            />
          </div>
        )}

      </form>
    </div>
  )
}
