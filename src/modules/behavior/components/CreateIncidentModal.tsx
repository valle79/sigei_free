import { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, MapPin, AlertTriangle, FileText } from 'lucide-react';
import type { 
  CreateIncidentModalProps, 
  IncidentCreateRequest,
  IncidentType,
  SeverityLevel,
  IncidentFormData
} from '../models/incident.interface';

const CreateIncidentModal: React.FC<CreateIncidentModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  loading = false
}) => {
  const [formData, setFormData] = useState<IncidentFormData>({
    studentId: '',
    classroomId: '',
    institutionId: '',
    incidentDate: new Date().toISOString().split('T')[0],
    incidentTime: new Date().toTimeString().split(' ')[0].substring(0, 5),
    academicYear: new Date().getFullYear(),
    incidentType: 'COMPORTAMIENTO' as IncidentType,
    severityLevel: 'LEVE' as SeverityLevel,
    description: '',
    location: '',
    witnesses: '',
    otherStudentsInvolved: [],
    immediateAction: '',
    reportedBy: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      // Reset form when modal opens
      setFormData({
        studentId: '',
        classroomId: '',
        institutionId: '',
        incidentDate: new Date().toISOString().split('T')[0],
        incidentTime: new Date().toTimeString().split(' ')[0].substring(0, 5),
        academicYear: new Date().getFullYear(),
        incidentType: 'COMPORTAMIENTO' as IncidentType,
        severityLevel: 'LEVE' as SeverityLevel,
        description: '',
        location: '',
        witnesses: '',
        otherStudentsInvolved: [],
        immediateAction: '',
        reportedBy: ''
      });
      setErrors({});
    }
  }, [isOpen]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.studentId.trim()) {
      newErrors.studentId = 'El ID del estudiante es requerido';
    }

    if (!formData.classroomId.trim()) {
      newErrors.classroomId = 'El ID del aula es requerido';
    }

    if (!formData.institutionId.trim()) {
      newErrors.institutionId = 'El ID de la institución es requerido';
    }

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

    if (!formData.reportedBy.trim()) {
      newErrors.reportedBy = 'El usuario que reporta es requerido';
    }

    if (formData.academicYear < 2020 || formData.academicYear > 2030) {
      newErrors.academicYear = 'El año académico debe estar entre 2020 y 2030';
    }

    if (formData.witnesses && formData.witnesses.length > 500) {
      newErrors.witnesses = 'Los testigos no pueden exceder 500 caracteres';
    }

    if (formData.immediateAction && formData.immediateAction.length > 500) {
      newErrors.immediateAction = 'La acción inmediata no puede exceder 500 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const submitData: IncidentCreateRequest = {
        studentId: formData.studentId.trim(),
        classroomId: formData.classroomId.trim(),
        institutionId: formData.institutionId.trim(),
        incidentDate: formData.incidentDate,
        incidentTime: formData.incidentTime + ':00', // Add seconds
        academicYear: formData.academicYear,
        incidentType: formData.incidentType,
        severityLevel: formData.severityLevel,
        description: formData.description.trim(),
        location: formData.location.trim(),
        witnesses: formData.witnesses.trim() || undefined,
        otherStudentsInvolved: formData.otherStudentsInvolved.length > 0 ? 
          formData.otherStudentsInvolved.filter(id => id.trim() !== '') : 
          undefined,
        immediateAction: formData.immediateAction.trim() || undefined,
        reportedBy: formData.reportedBy.trim()
      };

      await onSubmit(submitData);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  const handleInputChange = (field: keyof IncidentFormData, value: any) => {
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
            <h2 className="text-xl font-semibold text-gray-900">Crear Nuevo Incidente</h2>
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
          {/* Basic Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Student ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <User className="h-4 w-4 inline mr-1" />
                ID del Estudiante *
              </label>
              <input
                type="text"
                value={formData.studentId}
                onChange={(e) => handleInputChange('studentId', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.studentId ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ingrese el ID del estudiante"
                disabled={loading}
              />
              {errors.studentId && <p className="text-red-500 text-xs mt-1">{errors.studentId}</p>}
            </div>

            {/* Classroom ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID del Aula *
              </label>
              <input
                type="text"
                value={formData.classroomId}
                onChange={(e) => handleInputChange('classroomId', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.classroomId ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ingrese el ID del aula"
                disabled={loading}
              />
              {errors.classroomId && <p className="text-red-500 text-xs mt-1">{errors.classroomId}</p>}
            </div>

            {/* Institution ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID de la Institución *
              </label>
              <input
                type="text"
                value={formData.institutionId}
                onChange={(e) => handleInputChange('institutionId', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.institutionId ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Ingrese el ID de la institución"
                disabled={loading}
              />
              {errors.institutionId && <p className="text-red-500 text-xs mt-1">{errors.institutionId}</p>}
            </div>
          </div>

          {/* Date/Time and Academic Year */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

            {/* Academic Year */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Año Académico *
              </label>
              <input
                type="number"
                value={formData.academicYear}
                onChange={(e) => handleInputChange('academicYear', parseInt(e.target.value))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                  errors.academicYear ? 'border-red-500' : 'border-gray-300'
                }`}
                min="2020"
                max="2030"
                disabled={loading}
              />
              {errors.academicYear && <p className="text-red-500 text-xs mt-1">{errors.academicYear}</p>}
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

          {/* Reported By */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reportado por *
            </label>
            <input
              type="text"
              value={formData.reportedBy}
              onChange={(e) => handleInputChange('reportedBy', e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.reportedBy ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="ID del usuario que reporta el incidente"
              disabled={loading}
            />
            {errors.reportedBy && <p className="text-red-500 text-xs mt-1">{errors.reportedBy}</p>}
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
                  Creando...
                </>
              ) : (
                'Crear Incidente'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateIncidentModal;