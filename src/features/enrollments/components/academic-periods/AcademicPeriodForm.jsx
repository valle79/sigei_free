import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { createEmptyAcademicPeriod, PERIOD_STATUS, validateAcademicPeriod } from "../../models/academicPeriodModel";
import { InstitutionSelector } from "../shared/InstitutionSelector";
import FormSection from "@/shared/components/form/FormSection";
import FormField from "@/shared/components/form/FormField";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

/**
 * Formulario para crear/editar períodos académicos con componentes compartidos
 */
export function AcademicPeriodForm({ period, onSubmit, onCancel, isLoading = false }) {
  const [formData, setFormData] = useState(period || createEmptyAcademicPeriod());
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (period) {
      setFormData(period);
    }
  }, [period]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateAcademicPeriod(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Información Básica */}
      <FormSection title="Información Básica">
        <FormField label="Institución" required error={errors.institutionId}>
          <InstitutionSelector
            value={formData.institutionId}
            onChange={(value) => handleChange("institutionId", value)}
            disabled={isLoading}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Año Académico" required error={errors.academicYear}>
            <Input
              type="text"
              value={formData.academicYear}
              onChange={(e) => handleChange("academicYear", e.target.value)}
              disabled={isLoading}
              placeholder="2025"
            />
          </FormField>

          <FormField label="Nombre del Período" required error={errors.periodName}>
            <Input
              type="text"
              value={formData.periodName}
              onChange={(e) => handleChange("periodName", e.target.value)}
              disabled={isLoading}
              placeholder="Primer Bimestre"
            />
          </FormField>
        </div>

        <FormField label="Estado">
          <select
            value={formData.status}
            onChange={(e) => handleChange("status", e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 hover:bg-white"
            disabled={isLoading}
          >
            <option value={PERIOD_STATUS.PENDING}>Pendiente</option>
            <option value={PERIOD_STATUS.ACTIVE}>Activo</option>
            <option value={PERIOD_STATUS.INACTIVE}>Inactivo</option>
            <option value={PERIOD_STATUS.CLOSED}>Cerrado</option>
          </select>
        </FormField>
      </FormSection>

      {/* Fechas del Período */}
      <FormSection title="Fechas del Período Académico">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Fecha de Inicio" required error={errors.startDate}>
            <Input
              type="date"
              value={formData.startDate}
              onChange={(e) => handleChange("startDate", e.target.value)}
              disabled={isLoading}
            />
          </FormField>

          <FormField label="Fecha de Fin" required error={errors.endDate}>
            <Input
              type="date"
              value={formData.endDate}
              onChange={(e) => handleChange("endDate", e.target.value)}
              disabled={isLoading}
            />
          </FormField>
        </div>
      </FormSection>

      {/* Fechas de Matrícula */}
      <FormSection title="Período de Matrícula">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Inicio de Matrícula" required error={errors.enrollmentPeriodStart}>
            <Input
              type="date"
              value={formData.enrollmentPeriodStart}
              onChange={(e) => handleChange("enrollmentPeriodStart", e.target.value)}
              disabled={isLoading}
            />
          </FormField>

          <FormField label="Fin de Matrícula" required error={errors.enrollmentPeriodEnd}>
            <Input
              type="date"
              value={formData.enrollmentPeriodEnd}
              onChange={(e) => handleChange("enrollmentPeriodEnd", e.target.value)}
              disabled={isLoading}
            />
          </FormField>
        </div>

        <div className="mt-4">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={formData.allowLateEnrollment}
              onChange={(e) => handleChange("allowLateEnrollment", e.target.checked)}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              disabled={isLoading}
            />
            <span className="ml-2 text-sm text-gray-700">Permitir matrícula tardía</span>
          </label>
        </div>

        {formData.allowLateEnrollment && (
          <FormField label="Fin de Matrícula Tardía" required error={errors.lateEnrollmentEndDate}>
            <Input
              type="date"
              value={formData.lateEnrollmentEndDate}
              onChange={(e) => handleChange("lateEnrollmentEndDate", e.target.value)}
              disabled={isLoading}
            />
          </FormField>
        )}
      </FormSection>

      {/* Botones de acción */}
      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
        >
          {period?.id ? "Actualizar" : "Crear"} Período
        </Button>
      </div>
    </form>
  );
}

AcademicPeriodForm.propTypes = {
  period: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  isLoading: PropTypes.bool,
};
