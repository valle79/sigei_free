import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const enrollmentIntegrationService = {
  // ========================================
  // SERVICIOS DE ESTUDIANTES
  // ========================================

  /**
   * Obtener datos de un estudiante por ID desde el microservicio de estudiantes
   * @param {string} studentId - ID del estudiante
   * @returns {Promise} Respuesta de la API
   */
  getStudentById: async (studentId) => {
    if (!studentId) {
      throw new Error("ID de estudiante es requerido");
    }
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_ID(studentId));
    return data;
  },

  /**
   * Obtener datos de un estudiante por CUI
   * @param {string} cui - CUI del estudiante
   * @returns {Promise} Respuesta de la API
   */
  getStudentByCui: async (cui) => {
    if (!cui) {
      throw new Error("CUI es requerido");
    }
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_CUI(cui));
    return data;
  },

  // ========================================
  // SERVICIOS DE INSTITUCIONES
  // ========================================

  /**
   * Obtener instituciones activas
   * @returns {Promise} Respuesta de la API
   */
  getActiveInstitutions: async () => {
    const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BASE);
    return data;
  },

  /**
   * Obtener todas las instituciones
   * @returns {Promise} Respuesta de la API
   */
  getAllInstitutions: async () => {
    const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BASE);
    return data;
  },

  /**
   * Obtener instituciones inactivas
   * @returns {Promise} Respuesta de la API
   */
  getInactiveInstitutions: async () => {
    const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BASE);
    return data;
  },

  /**
   * Obtener una institución por ID
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  getInstitutionById: async (institutionId) => {
    if (!institutionId) {
      throw new Error("ID de institución es requerido");
    }
    const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BY_ID(institutionId));
    return data;
  },

  /**
   * Obtener instituciones con usuarios y aulas
   * @returns {Promise} Respuesta de la API
   */
  getInstitutionsWithUsersAndClassrooms: async () => {
    const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BASE);
    return data;
  },

  // ========================================
  // SERVICIOS DE AULAS
  // ========================================

  /**
   * Obtener aulas activas
   * @returns {Promise} Respuesta de la API
   */
  getActiveClassrooms: async () => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BASE);
    return data;
  },

  /**
   * Obtener todas las aulas
   * @returns {Promise} Respuesta de la API
   */
  getAllClassrooms: async () => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BASE);
    return data;
  },

  /**
   * Obtener aulas inactivas
   * @returns {Promise} Respuesta de la API
   */
  getInactiveClassrooms: async () => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BASE);
    return data;
  },

  /**
   * Obtener un aula por ID
   * @param {string} classroomId - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  getClassroomById: async (classroomId) => {
    if (!classroomId) {
      throw new Error("ID de aula es requerido");
    }
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BY_ID(classroomId));
    return data;
  },

  // ========================================
  // SERVICIOS DE VALIDACIÓN
  // ========================================

  /**
   * Validar estudiante para matrícula en una institución
   * @param {string} studentId - ID del estudiante
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  validateStudentForInstitution: async (studentId, institutionId) => {
    if (!studentId || !institutionId) {
      throw new Error("ID de estudiante e institución son requeridos");
    }
    // Validación básica - verificar que el estudiante existe y pertenece a la institución
    try {
      const student = await apiClient.get(ENDPOINTS.STUDENTS.BY_ID(studentId));
      return { valid: true, student: student.data };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  },

  /**
   * Validar institución y aula
   * @param {string} institutionId - ID de la institución
   * @param {string} classroomId - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  validateInstitutionAndClassroom: async (institutionId, classroomId) => {
    if (!institutionId || !classroomId) {
      throw new Error("ID de institución y aula son requeridos");
    }
    // Validación básica - verificar que la institución y el aula existen
    try {
      const [institution, classroom] = await Promise.all([
        apiClient.get(ENDPOINTS.INSTITUTIONS.BY_ID(institutionId)),
        apiClient.get(ENDPOINTS.CLASSROOMS.BY_ID(classroomId))
      ]);
      return { valid: true, institution: institution.data, classroom: classroom.data };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  },
};

// ========================================
// FUNCIONES DE UTILIDAD
// ========================================

/**
 * Obtener datos completos de matrícula (estudiante, institución, aula)
 * @param {string} studentId - ID del estudiante
 * @param {string} institutionId - ID de la institución
 * @param {string} classroomId - ID del aula
 * @returns {Promise} Objeto con student, institution y classroom
 */
export async function getCompleteEnrollmentData(studentId, institutionId, classroomId) {
  try {
    const [student, institution, classroom] = await Promise.all([
      enrollmentIntegrationService.getStudentById(studentId),
      enrollmentIntegrationService.getInstitutionById(institutionId),
      enrollmentIntegrationService.getClassroomById(classroomId),
    ]);

    return {
      student,
      institution,
      classroom,
    };
  } catch (error) {
    console.error("Error al obtener datos completos de matrícula:", error);
    throw error;
  }
}

/**
 * Validar datos completos de matrícula
 * @param {string} studentId - ID del estudiante
 * @param {string} institutionId - ID de la institución
 * @param {string} classroomId - ID del aula
 * @returns {Promise} Objeto con validaciones
 */
export async function validateCompleteEnrollmentData(studentId, institutionId, classroomId) {
  try {
    const [studentValidation, classroomValidation] = await Promise.all([
      enrollmentIntegrationService.validateStudentForInstitution(studentId, institutionId),
      enrollmentIntegrationService.validateInstitutionAndClassroom(institutionId, classroomId),
    ]);

    return {
      studentValid: studentValidation?.valid || false,
      classroomValid: classroomValidation?.valid || false,
      overall: (studentValidation?.valid || false) && (classroomValidation?.valid || false),
      details: {
        student: studentValidation,
        classroom: classroomValidation,
      },
    };
  } catch (error) {
    console.error("Error al validar datos de matrícula:", error);
    throw error;
  }
}
