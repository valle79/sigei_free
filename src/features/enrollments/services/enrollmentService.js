import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";
import { authTokenManager } from "../utils/authTokenManager";

export const enrollmentService = {
  /**
   * Obtiene todos los enrollments
   * ✓ Valida que el token exista antes de hacer la request
   * @returns {Promise} Respuesta de la API
   */
  getAll: async () => {
    // VALIDACIÓN: Asegurar que hay token disponible
    authTokenManager.validateTokenAvailable();
    console.debug("[ENROLLMENTS-SERVICE] Making request to GET /api/v1/enrollments");
    
    const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BASE);
    return data;
  },

  /**
   * Obtiene un enrollment por ID
   * @param {string} id - ID del enrollment
   * @returns {Promise} Respuesta de la API
   */
  getById: async (id) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BY_ID(id));
    return data;
  },

  /**
   * Obtiene enrollments por estudiante
   * @param {string} studentId - ID del estudiante
   * @returns {Promise} Respuesta de la API
   */
  getByStudent: async (studentId) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BY_STUDENT(studentId));
    return data;
  },

  /**
   * Obtiene enrollments por período académico
   * @param {string} periodId - ID del período académico
   * @returns {Promise} Respuesta de la API
   */
  getByAcademicPeriod: async (periodId) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BY_PERIOD(periodId));
    return data;
  },

  /**
   * Obtiene enrollments por institución
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  getByInstitution: async (institutionId) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BY_INSTITUTION(institutionId));
    return data;
  },

  /**
   * Crea un nuevo enrollment
   * @param {Object} payload - Datos del enrollment
   * @returns {Promise} Respuesta de la API
   */
  create: async (payload) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.post(ENDPOINTS.ENROLLMENTS.BASE, payload);
    return data;
  },

  /**
   * Actualiza un enrollment existente
   * @param {string} id - ID del enrollment
   * @param {Object} payload - Datos actualizados
   * @returns {Promise} Respuesta de la API
   */
  update: async (id, payload) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.put(ENDPOINTS.ENROLLMENTS.BY_ID(id), payload);
    return data;
  },

  /**
   * Elimina un enrollment (soft delete)
   * @param {string} id - ID del enrollment
   * @returns {Promise} Respuesta de la API
   */
  delete: async (id) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.delete(ENDPOINTS.ENROLLMENTS.BY_ID(id));
    return data;
  },

  /**
   * Restaura un enrollment eliminado
   * @param {string} id - ID del enrollment
   * @returns {Promise} Respuesta de la API
   */
  restore: async (id) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.patch(ENDPOINTS.ENROLLMENTS.RESTORE(id));
    return data;
  },

  /**
   * Activa un enrollment (cambia estado de PENDING a ACTIVE)
   * @param {string} id - ID del enrollment
   * @returns {Promise} Respuesta de la API
   */
  activate: async (id) => {
    const { data } = await apiClient.patch(ENDPOINTS.ENROLLMENTS.ACTIVATE(id));
    return data;
  },

  /**
   * Cambia un enrollment a estado PENDING (desde INACTIVE)
   * @param {string} id - ID del enrollment
   * @returns {Promise} Respuesta de la API
   */
  setPending: async (id) => {
    const { data } = await apiClient.patch(ENDPOINTS.ENROLLMENTS.SET_PENDING(id));
    return data;
  },
};
