import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";
import { authTokenManager } from "../utils/authTokenManager";

export const academicPeriodService = {
  /**
   * Obtiene todos los períodos académicos
   * ✓ Valida que el token exista antes de hacer la request
   * @returns {Promise} Respuesta de la API
   */
  getAll: async () => {
    // VALIDACIÓN: Asegurar que hay token disponible
    authTokenManager.validateTokenAvailable();
    console.debug("[ACADEMIC-PERIOD-SERVICE] Making request to GET /api/v1/academic-periods");
    
    const { data } = await apiClient.get(ENDPOINTS.ACADEMIC_PERIODS.BASE);
    return data;
  },

  /**
   * Obtiene períodos académicos activos
   * @returns {Promise} Respuesta de la API
   */
  getActive: async () => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ACADEMIC_PERIODS.BY_STATUS("ACTIVE"));
    return data;
  },

  /**
   * Obtiene períodos académicos por estado
   * @param {string} status - Estado del período académico
   * @returns {Promise} Respuesta de la API
   */
  getByStatus: async (status) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ACADEMIC_PERIODS.BY_STATUS(status));
    return data;
  },

  /**
   * Obtiene períodos académicos por institución
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  getByInstitution: async (institutionId) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ACADEMIC_PERIODS.BY_INSTITUTION(institutionId));
    return data;
  },

  /**
   * Obtiene un período académico por ID
   * @param {string} id - ID del período académico
   * @returns {Promise} Respuesta de la API
   */
  getById: async (id) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.get(ENDPOINTS.ACADEMIC_PERIODS.BY_ID(id));
    return data;
  },

  /**
   * Crea un nuevo período académico
   * @param {Object} payload - Datos del período académico
   * @returns {Promise} Respuesta de la API
   */
  create: async (payload) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.post(ENDPOINTS.ACADEMIC_PERIODS.BASE, payload);
    return data;
  },

  /**
   * Actualiza un período académico existente
   * @param {string} id - ID del período académico
   * @param {Object} payload - Datos actualizados
   * @returns {Promise} Respuesta de la API
   */
  update: async (id, payload) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.put(ENDPOINTS.ACADEMIC_PERIODS.BY_ID(id), payload);
    return data;
  },

  /**
   * Activa un período académico
   * @param {string} id - ID del período académico
   * @returns {Promise} Respuesta de la API
   */
  activate: async (id) => {
    authTokenManager.validateTokenAvailable();
    const { data } = await apiClient.patch(ENDPOINTS.ACADEMIC_PERIODS.ACTIVATE(id));
    return data;
  },

  /**
   * Cierra un período académico
   * @param {string} id - ID del período académico
   * @returns {Promise} Respuesta de la API
   */
  close: async (id) => {
    const { data } = await apiClient.patch(ENDPOINTS.ACADEMIC_PERIODS.CLOSE(id));
    return data;
  },

  /**
   * Elimina un período académico
   * @param {string} id - ID del período académico
   * @returns {Promise} Respuesta de la API
   */
  delete: async (id) => {
    const { data } = await apiClient.delete(ENDPOINTS.ACADEMIC_PERIODS.BY_ID(id));
    return data;
  },
};