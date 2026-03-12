import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { reportCardsService } from '../services/ReportCard.service'
import { PERIOD_TYPE_OPTIONS, REPORT_CARD_STATUS_OPTIONS } from '../models/reportcards.model'

export function ReportCardForm({ isEditing = false }) {
  const navigate = useNavigate()
  const { id } = useParams()

  const [formData, setFormData] = useState({
    studentId: '',
    enrollmentId: '',
    classroomId: '',
    institutionId: '',
    teacherId: '',
    academicYear: new Date().getFullYear(),
    periodType: 'BIMESTRE',
    periodNumber: 1,
    attendancePercentage: 0,
    generalObservations: '',
    status: 'DRAFT'
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isEditing && id) loadReportCard(id)
  }, [isEditing, id])

  const loadReportCard = async (reportCardId) => {
    try {
      setLoading(true)
      const data = await reportCardsService.getById(reportCardId)
      setFormData({
        studentId: data.studentId || '',
        enrollmentId: data.enrollmentId || '',
        classroomId: data.classroomId || '',
        institutionId: data.institutionId || '',
        teacherId: data.teacherId || '',
        academicYear: data.academicYear || new Date().getFullYear(),
        periodType: data.periodType || 'BIMESTRE',
        periodNumber: data.periodNumber || 1,
        attendancePercentage: data.attendancePercentage || 0,
        generalObservations: data.generalObservations || '',
        status: data.status || 'DRAFT'
      })
    } catch {
      setError('Error al cargar la libreta de notas')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      if (isEditing && id) {
        await reportCardsService.update(id, formData)
      } else {
        await reportCardsService.create(formData)
      }
      navigate('/docente/BoletasNotas')
    } catch (err) {
      setError(err.message || 'Error al guardar la libreta de notas')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
  const labelClass = "block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1"

  return (
    <div className="p-6 max-w-4xl mx-auto">

      {/* Header */}
      <div className="mb-6 border-b border-gray-200 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Editar Libreta de Notas' : 'Nueva Libreta de Notas'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isEditing ? 'Modifica los datos de la libreta' : 'Completa los datos para registrar una nueva libreta'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/docente/BoletasNotas')}
          className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
        >
          ← Volver al listado
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>

        {/* Sección: Identificadores */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 rounded-t-lg">
            <h2 className="text-sm font-semibold text-gray-700">Datos de Identificación</h2>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>ID Estudiante *</label>
              <input type="text" name="studentId" value={formData.studentId} onChange={handleChange} required
                className={inputClass} placeholder="UUID del estudiante" />
            </div>
            <div>
              <label className={labelClass}>ID Matrícula *</label>
              <input type="text" name="enrollmentId" value={formData.enrollmentId} onChange={handleChange} required
                className={inputClass} placeholder="UUID de la matrícula" />
            </div>
            <div>
              <label className={labelClass}>ID Institución *</label>
              <input type="text" name="institutionId" value={formData.institutionId} onChange={handleChange} required
                className={inputClass} placeholder="UUID de la institución" />
            </div>
            <div>
              <label className={labelClass}>ID Aula *</label>
              <input type="text" name="classroomId" value={formData.classroomId} onChange={handleChange} required
                className={inputClass} placeholder="UUID del aula" />
            </div>
            <div>
              <label className={labelClass}>ID Docente <span className="text-gray-400 normal-case font-normal">(opcional)</span></label>
              <input type="text" name="teacherId" value={formData.teacherId} onChange={handleChange}
                className={inputClass} placeholder="UUID del docente" />
            </div>
          </div>
        </div>

        {/* Sección: Período */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 rounded-t-lg">
            <h2 className="text-sm font-semibold text-gray-700">Información del Período</h2>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Año Académico *</label>
              <input type="number" name="academicYear" value={formData.academicYear} onChange={handleChange}
                required min="2000" max="2100" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Tipo de Período *</label>
              <select name="periodType" value={formData.periodType} onChange={handleChange} required className={inputClass}>
                {PERIOD_TYPE_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Número de Período *</label>
              <input type="number" name="periodNumber" value={formData.periodNumber} onChange={handleChange}
                required min="1" max="4" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Porcentaje de Asistencia (%)</label>
              <input type="number" name="attendancePercentage" value={formData.attendancePercentage} onChange={handleChange}
                min="0" max="100" step="0.1" className={inputClass} />
            </div>
          </div>
        </div>

        {/* Sección: Estado y Observaciones */}
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-6">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 rounded-t-lg">
            <h2 className="text-sm font-semibold text-gray-700">Estado y Observaciones</h2>
          </div>
          <div className="p-4 space-y-4">
            <div className="md:w-1/2">
              <label className={labelClass}>Estado *</label>
              <select name="status" value={formData.status} onChange={handleChange} required className={inputClass}>
                {REPORT_CARD_STATUS_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Observaciones Generales</label>
              <textarea name="generalObservations" value={formData.generalObservations} onChange={handleChange}
                rows={3} className={`${inputClass} resize-none`}
                placeholder="Observaciones generales del estudiante..." />
            </div>
          </div>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate('/docente/BoletasNotas')}
            className="px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 font-medium">
            Cancelar
          </button>
          <button type="submit" disabled={loading}
            className="px-4 py-2 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-md font-medium disabled:opacity-50">
            {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Libreta'}
          </button>
        </div>

      </form>
    </div>
  )
}