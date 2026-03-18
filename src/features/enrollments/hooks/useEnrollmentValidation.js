import { useState, useCallback } from "react";
import { enrollmentService } from "../services/enrollmentService";
import { validateCompleteEnrollmentData } from "../services/enrollmentIntegrationService";
import { validateEnrollment } from "../models/enrollmentModel";

export function useEnrollmentValidation() {
  const [validationErrors, setValidationErrors] = useState({});
  const [isValidating, setIsValidating] = useState(false);

  /**
   * Valida un enrollment completo
   * Incluye validaciones locales y validaciones con el backend
   */
  const validateEnrollmentData = useCallback(async (enrollmentData) => {
    setIsValidating(true);
    setValidationErrors({});

    try {
      // 1. Validación local de campos requeridos
      const localValidation = validateEnrollment(enrollmentData);
      if (!localValidation.isValid) {
        setValidationErrors(localValidation.errors);
        setIsValidating(false);
        return false;
      }

      // 2. Validación de duplicados - verificar si el estudiante ya está matriculado en el período
      if (enrollmentData.studentId && enrollmentData.academicPeriodId) {
        try {
          const existingEnrollments = await enrollmentService.getByStudent(enrollmentData.studentId);
          const isDuplicate = existingEnrollments?.data?.some(
            (enrollment) =>
              enrollment.academicPeriodId === enrollmentData.academicPeriodId &&
              enrollment.id !== enrollmentData.id && // Excluir el enrollment actual si estamos editando
              enrollment.enrollmentStatus !== "CANCELLED"
          );

          if (isDuplicate) {
            setValidationErrors({
              studentId: "El estudiante ya está matriculado en este período académico",
            });
            setIsValidating(false);
            return false;
          }
        } catch (err) {
          console.error("Error al verificar duplicados:", err);
          // Continuar con la validación aunque falle esta verificación
        }
      }

      // 3. Validación de integración (estudiante, institución, aula)
      if (enrollmentData.studentId && enrollmentData.institutionId && enrollmentData.classroomId) {
        try {
          const integrationValidation = await validateCompleteEnrollmentData(
            enrollmentData.studentId,
            enrollmentData.institutionId,
            enrollmentData.classroomId
          );

          if (!integrationValidation.overall) {
            const errors = {};
            if (!integrationValidation.studentValid) {
              errors.studentId = "El estudiante no es válido para esta institución";
            }
            if (!integrationValidation.classroomValid) {
              errors.classroomId = "El aula no es válida para esta institución";
            }
            setValidationErrors(errors);
            setIsValidating(false);
            return false;
          }
        } catch (err) {
          console.error("Error en validación de integración:", err);
          // Continuar aunque falle la validación de integración
        }
      }

      // 4. Validación de fechas
      const dateErrors = validateDates(enrollmentData);
      if (Object.keys(dateErrors).length > 0) {
        setValidationErrors(dateErrors);
        setIsValidating(false);
        return false;
      }

      // Si llegamos aquí, la validación fue exitosa
      setIsValidating(false);
      return true;
    } catch (err) {
      console.error("Error en validación:", err);
      setValidationErrors({
        general: "Error al validar la matrícula. Por favor, intente nuevamente.",
      });
      setIsValidating(false);
      return false;
    }
  }, []);

  /**
   * Valida solo los campos básicos sin llamadas al backend
   */
  const validateBasicFields = useCallback((enrollmentData, skipInstitutionValidation = false) => {
    const validation = validateEnrollment(enrollmentData, skipInstitutionValidation);
    setValidationErrors(validation.errors);
    return validation.isValid;
  }, []);

  /**
   * Limpia los errores de validación
   */
  const clearValidationErrors = useCallback(() => {
    setValidationErrors({});
  }, []);

  /**
   * Limpia un error específico
   */
  const clearFieldError = useCallback((fieldName) => {
    setValidationErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  /**
   * Establece un error personalizado
   */
  const setFieldError = useCallback((fieldName, errorMessage) => {
    setValidationErrors((prev) => ({
      ...prev,
      [fieldName]: errorMessage,
    }));
  }, []);

  return {
    validationErrors,
    isValidating,
    validateEnrollmentData,
    validateBasicFields,
    clearValidationErrors,
    clearFieldError,
    setFieldError,
  };
}

/**
 * Valida las fechas del enrollment
 */
function validateDates(enrollmentData) {
  const errors = {};

  // Validar que la fecha de matrícula no sea futura
  if (enrollmentData.enrollmentDate) {
    const enrollmentDate = new Date(enrollmentData.enrollmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (enrollmentDate > today) {
      errors.enrollmentDate = "La fecha de matrícula no puede ser futura";
    }
  }

  // Validar año académico
  if (enrollmentData.academicYear) {
    const year = parseInt(enrollmentData.academicYear, 10);
    const currentYear = new Date().getFullYear();

    if (year < currentYear - 5 || year > currentYear + 2) {
      errors.academicYear = "El año académico debe estar entre los últimos 5 años y los próximos 2 años";
    }
  }

  return errors;
}
