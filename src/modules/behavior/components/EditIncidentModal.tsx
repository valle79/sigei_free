import { useState, useEffect } from 'react';
import { X, Calendar, Clock, AlertTriangle, FileText, MapPin, Save } from 'lucide-react';
import type { 
  EditIncidentModalProps, 
  IncidentUpdateRequest,
  IncidentType,
  SeverityLevel,
  IncidentStatus
} from '../models/incident.interface';

// Utility functions for date/time array conversion
const formatIncidentDate = (date: string | number[]): string => {
  if (Array.isArray(date)) {
    // Convert [year, month, day] to YYYY-MM-DD format
    const [year, month, day] = date;
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  }
  return date;
};

const formatIncidentTime = (time: string | number[]): string => {
  if (Array.isArray(time)) {
    // Convert [hour, minute] to HH:MM format
    const [hour, minute] = time;
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  }
  return time;
};

const formatReportedAt = (reportedAt: string | number[]): string => {
  if (Array.isArray(reportedAt)) {
    // Convert [year, month, day, hour, minute, second, nanoseconds] to Date
    const [year, month, day, hour, minute, second] = reportedAt;
    const date = new Date(year, month - 1, day, hour, minute, second); // month is 0-indexed in JS Date
    return date.toLocaleString('es-ES');
  }
  return new Date(reportedAt).toLocaleString('es-ES');
};

const EditIncidentModal: React.FC<EditIncidentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  incident,
  loading = false
}) => {
  const [formData, setFormData] = useState({
    incidentDate: '',
    incidentTime: '',
    incidentType: 'COMPORTAMIENTO' as IncidentType,
    severityLevel: 'LEVE' as SeverityLevel,
    description: '',
    location: '',
    witnesses: '',
    otherStudentsInvolved: [] as string[],
    immediateAction: '',
    parentsNotified: false,
    notificationDate: '',
    followUpRequired: false,
    status: 'PENDING' as IncidentStatus,
    resolvedBy: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen && incident) {
      setFormData({
        incidentDate: formatIncidentDate(incident.incidentDate),
        incidentTime: formatIncidentTime(incident.incidentTime),
        incidentType: incident.incidentType,
        severityLevel: incident.severityLevel,
        description: incident.description,
        location: incident.location,
        witnesses: incident.witnesses || '',
        otherStudentsInvolved: incident.otherStudentsInvolved || [],
        immediateAction: incident.immediateAction || '',
        parentsNotified: incident.parentsNotified || false,
        notificationDate: incident.notificationDate ? 
          new Date(incident.notificationDate).toISOString().slice(0, 16) : '',
        followUpRequired: incident.followUpRequired || false,
        status: incident.status,
        resolvedBy: incident.resolvedBy || ''
      });
      setErrors({});
    }
  }, [isOpen, incident]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.incidentDate) {
      newErrors.incidentDate = 'La fecha del incidente es requerida';
    }

    if (!formData.incidentTime) {
      newErrors.incidentTime = 'La hora del incidente es requerida';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es requerida';
    } else if (formData.description.length < 10) {
      newErrors.description = 'La descripción debe tener al menos 10 caracteres';
    } else if (formData.description.length > 1000) {
      newErrors.description = 'La descripción no puede exceder 1000 caracteres';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'La ubicación es requerida';
    } else if (formData.location.length > 200) {
      newErrors.location = 'La ubicación no puede exceder 200 caracteres';
    }

    if (formData.witnesses && formData.witnesses.length > 500) {
      newErrors.witnesses = 'Los testigos no pueden exceder 500 caracteres';
    }

    if (formData.immediateAction && formData.immediateAction.length > 500) {
      newErrors.immediateAction = 'La acción inmediata no puede exceder 500 caracteres';
    }

    if (formData.status === 'RESOLVED' && !formData.resolvedBy.trim()) {
      newErrors.resolvedBy = 'Se requiere especificar quien resolvió el incidente';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !incident) {
      return;
    }

    try {
      const submitData: IncidentUpdateRequest = {
        incidentDate: formData.incidentDate,
        incidentTime: formData.incidentTime + ':00', // Add seconds
        incidentType: formData.incidentType,
        severityLevel: formData.severityLevel,
        description: formData.description.trim(),
        location: formData.location.trim(),
        witnesses: formData.witnesses.trim() || undefined,
        otherStudentsInvolved: formData.otherStudentsInvolved.length > 0 ? 
          formData.otherStudentsInvolved.filter(id => id.trim() !== '') : 
          undefined,
        immediateAction: formData.immediateAction.trim() || undefined,
        parentsNotified: formData.parentsNotified,
        notificationDate: formData.notificationDate ? 
          new Date(formData.notificationDate).toISOString() : 
          undefined,
        followUpRequired: formData.followUpRequired,
        status: formData.status,
        resolvedBy: formData.resolvedBy.trim() || undefined
      };

      await onSubmit(incident.id, submitData);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const addStudentInvolved = () => {
    setFormData(prev => ({
      ...prev,
      otherStudentsInvolved: [...prev.otherStudentsInvolved, '']
    }));
  };

  const removeStudentInvolved = (index: number) => {
    setFormData(prev => ({
      ...prev,
      otherStudentsInvolved: prev.otherStudentsInvolved.filter((_, i) => i !== index)
    }));
  };

  const updateStudentInvolved = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      otherStudentsInvolved: prev.otherStudentsInvolved.map((id, i) => i === index ? value : id)
    }));
  };

  if (!isOpen || !incident) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/50 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
            <h2 className="text-xl font-semibold text-gray-900">Editar Incidente</h2>
            <span className="text-sm text-gray-500">ID: {incident.id}</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded"
            disabled={loading}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Read-only info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Información no editable</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Estudiante:</span>
                <p className="font-medium">{incident.studentName || incident.studentId}</p>
              </div>
              <div>
                <span className="text-gray-500">Aula:</span>
                <p className="font-medium">{incident.classroomName || incident.classroomId}</p>
              </div>
              <div>
                <span className="text-gray-500">Institución:</span>
                <p className="font-medium">{incident.institutionName || incident.institutionId}</p>
              </div>
              <div>
                <span className="text-gray-500">Reportado por:</span>
                <p className="font-medium">{incident.reportedByName || incident.reportedBy}</p>
              </div>
              <div>
                <span className="text-gray-500">Fecha de reporte:</span>
                <p className="font-medium">{formatReportedAt(incident.reportedAt)}</p>
              </div>
              <div>
                <span className="text-gray-500">Año académico:</span>
                <p className="font-medium">{incident.academicYear}</p>
              </div>
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Incident Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="h-4 w-4 inline mr-1" />
                Fecha del Incidente *
              </label>
              <input
                type="date"
                value={formData.incidentDate}
                onChange={(e) => handleInputChange('incidentDate', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.incidentDate ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={loading}
              />
              {errors.incidentDate && <p className="text-red-500 text-xs mt-1">{errors.incidentDate}</p>}
            </div>

            {/* Incident Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Clock className="h-4 w-4 inline mr-1" />
                Hora del Incidente *
              </label>
              <input
                type="time"
                value={formData.incidentTime}
                onChange={(e) => handleInputChange('incidentTime', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.incidentTime ? 'border-red-500' : 'border-gray-300'
                }`}
                disabled={loading}
              />
              {errors.incidentTime && <p className="text-red-500 text-xs mt-1">{errors.incidentTime}</p>}
            </div>
          </div>

          {/* Type and Severity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Incident Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Incidente *
              </label>
              <select
                value={formData.incidentType}
                onChange={(e) => handleInputChange('incidentType', e.target.value as IncidentType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                disabled={loading}
              >
                <option value="ACCIDENTE">Accidente</option>
                <option value="CONFLICTO">Conflicto</option>
                <option value="COMPORTAMIENTO">Comportamiento</option>
                <option value="EMOCIONAL">Emocional</option>
                <option value="SALUD">Salud</option>
              </select>
            </div>

            {/* Severity Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <AlertTriangle className="h-4 w-4 inline mr-1" />
                Nivel de Severidad *
              </label>
              <select
                value={formData.severityLevel}
                onChange={(e) => handleInputChange('severityLevel', e.target.value as SeverityLevel)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                disabled={loading}
              >
                <option value="LEVE">Leve</option>
                <option value="MODERADO">Moderado</option>
                <option value="GRAVE">Grave</option>
              </select>
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Estado del Incidente *
            </label>
            <select
              value={formData.status}
              onChange={(e) => handleInputChange('status', e.target.value as IncidentStatus)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              disabled={loading}
            >
              <option value="PENDING">Pendiente</option>
              <option value="IN_PROGRESS">En Proceso</option>
              <option value="RESOLVED">Resuelto</option>
              <option value="DISMISSED">Desestimado</option>
            </select>
          </div>

          {/* Resolved By (shown only when status is RESOLVED) */}
          {formData.status === 'RESOLVED' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Resuelto por *
              </label>
              <input
                type="text"
                value={formData.resolvedBy}
                onChange={(e) => handleInputChange('resolvedBy', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.resolvedBy ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="ID del usuario que resolvió el incidente"
                disabled={loading}
              />
              {errors.resolvedBy && <p className="text-red-500 text-xs mt-1">{errors.resolvedBy}</p>}
            </div>
          )}

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <MapPin className="h-4 w-4 inline mr-1" />
              Ubicación *
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => handleInputChange('location', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.location ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Ingrese la ubicación donde ocurrió el incidente"
              maxLength={200}
              disabled={loading}
            />
            {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <FileText className="h-4 w-4 inline mr-1" />
              Descripción *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              rows={4}
              placeholder="Describa detalladamente el incidente (mínimo 10 caracteres)"
              maxLength={1000}
              disabled={loading}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
              <p className="text-gray-500 text-xs">{formData.description.length}/1000 caracteres</p>
            </div>
          </div>

          {/* Witnesses */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Testigos
            </label>
            <textarea
              value={formData.witnesses}
              onChange={(e) => handleInputChange('witnesses', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.witnesses ? 'border-red-500' : 'border-gray-300'
              }`}
              rows={2}
              placeholder="Mencione los testigos del incidente (opcional)"
              maxLength={500}
              disabled={loading}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.witnesses && <p className="text-red-500 text-xs">{errors.witnesses}</p>}
              <p className="text-gray-500 text-xs">{formData.witnesses.length}/500 caracteres</p>
            </div>
          </div>

          {/* Other Students Involved */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Otros Estudiantes Involucrados
            </label>
            <div className="space-y-2">
              {formData.otherStudentsInvolved.map((studentId, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => updateStudentInvolved(index, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="ID del estudiante"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => removeStudentInvolved(index)}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                    disabled={loading}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addStudentInvolved}
                className="text-orange-600 hover:text-orange-800 text-sm"
                disabled={loading}
              >
                + Agregar estudiante
              </button>
            </div>
          </div>

          {/* Immediate Action */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Acción Inmediata
            </label>
            <textarea
              value={formData.immediateAction}
              onChange={(e) => handleInputChange('immediateAction', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.immediateAction ? 'border-red-500' : 'border-gray-300'
              }`}
              rows={3}
              placeholder="Describa las acciones inmediatas tomadas (opcional)"
              maxLength={500}
              disabled={loading}
            />
            <div className="flex justify-between items-center mt-1">
              {errors.immediateAction && <p className="text-red-500 text-xs">{errors.immediateAction}</p>}
              <p className="text-gray-500 text-xs">{formData.immediateAction.length}/500 caracteres</p>
            </div>
          </div>

          {/* Follow-up Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Parents Notified */}
            <div>
              <div className="flex items-center">
                <input
                  id="parentsNotified"
                  type="checkbox"
                  checked={formData.parentsNotified}
                  onChange={(e) => handleInputChange('parentsNotified', e.target.checked)}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="parentsNotified" className="ml-2 block text-sm text-gray-900">
                  Padres notificados
                </label>
              </div>
              
              {formData.parentsNotified && (
                <div className="mt-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha de notificación
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.notificationDate}
                    onChange={(e) => handleInputChange('notificationDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    disabled={loading}
                  />
                </div>
              )}
            </div>

            {/* Follow Up Required */}
            <div>
              <div className="flex items-center">
                <input
                  id="followUpRequired"
                  type="checkbox"
                  checked={formData.followUpRequired}
                  onChange={(e) => handleInputChange('followUpRequired', e.target.checked)}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <label htmlFor="followUpRequired" className="ml-2 block text-sm text-gray-900">
                  Requiere seguimiento
                </label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditIncidentModal;