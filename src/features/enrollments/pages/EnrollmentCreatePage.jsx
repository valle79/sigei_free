import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useEnrollments } from "../hooks/useEnrollments";
import { useEnrollmentValidation } from "../hooks/useEnrollmentValidation";
import { IntegratedEnrollmentForm } from "../components/enrollment-forms/IntegratedEnrollmentForm";
import { EnrollmentValidation } from "../components/enrollment-forms/EnrollmentValidation";
import { formatEnrollmentForApi } from "../models/enrollmentModel";

/**
 * Página para crear una nueva matrícula
 */
export default function EnrollmentCreatePage() {
  const navigate = useNavigate();
  const { createEnrollment } = useEnrollments();
  const { validationErrors, validateEnrollmentData } = useEnrollmentValidation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (enrollmentData) => {
    setIsSubmitting(true);

    try {
      // Validar datos
      const isValid = await validateEnrollmentData(enrollmentData);
      if (!isValid) {
        setIsSubmitting(false);
        return;
      }

      // Formatear datos para la API
      const payload = formatEnrollmentForApi(enrollmentData);

      // Crear matrícula
      await createEnrollment(payload);

      // Navegar a la lista
      navigate("/secretaria/matriculas");
    } catch (error) {
      console.error("Error al crear matrícula:", error);
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/secretaria/matriculas");
  };

  return (
    <div className="min-h-screen bg-gray-50/40 py-6">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-950 mb-3 transition-colors font-medium"
          >
            <ArrowLeft size={16} />
            Volver a la lista
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-950 tracking-tight">Nueva Matrícula</h1>
            <p className="text-sm text-gray-500 mt-1">
              Complete los datos del estudiante y adjunte los documentos correspondientes para registrar la matrícula.
            </p>
          </div>
        </div>

        {/* Errores de validación */}
        {Object.keys(validationErrors).length > 0 && (
          <div className="mb-6">
            <EnrollmentValidation validationErrors={validationErrors} />
          </div>
        )}

        {/* Formulario Integrado */}
        <IntegratedEnrollmentForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isLoading={isSubmitting}
        />
      </div>
    </div>
  );
}
