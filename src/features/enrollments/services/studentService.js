import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const studentService = {
  /**
   * Obtiene todos los estudiantes
   * @returns {Promise} Respuesta de la API
   */
  getAll: async () => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BASE);
    return data;
  },

  /**
   * Obtiene estudiantes por institución
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  getByInstitution: async (institutionId) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_INSTITUTION(institutionId));
    return data;
  },

  /**
   * Obtiene estudiantes por aula
   * @param {string} classroomId - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  getByClassroom: async (classroomId) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_CLASSROOM(classroomId));
    return data;
  },

  /**
   * Obtiene un estudiante por ID
   * @param {string} id - ID del estudiante
   * @returns {Promise} Respuesta de la API
   */
  getById: async (id) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_ID(id));
    return data;
  },

  /**
   * Obtiene un estudiante por CUI
   * @param {string} cui - CUI del estudiante
   * @returns {Promise} Respuesta de la API
   */
  getByCui: async (cui) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.BY_CUI(cui));
    return data;
  },

  /**
   * Crea un nuevo estudiante
   * @param {Object} payload - Datos del estudiante
   * @returns {Promise} Respuesta de la API
   */
  create: async (payload) => {
    const { data } = await apiClient.post(ENDPOINTS.STUDENTS.BASE, payload);
    return data;
  },

  /**
   * Actualiza un estudiante existente
   * @param {string} id - ID del estudiante
   * @param {Object} payload - Datos actualizados
   * @returns {Promise} Respuesta de la API
   */
  update: async (id, payload) => {
    const { data } = await apiClient.put(ENDPOINTS.STUDENTS.BY_ID(id), payload);
    return data;
  },

  /**
   * Elimina un estudiante (soft delete)
   * @param {string} id - ID del estudiante
   * @returns {Promise} Respuesta de la API
   */
  delete: async (id) => {
    const { data } = await apiClient.delete(ENDPOINTS.STUDENTS.BY_ID(id));
    return data;
  },

  /**
   * Restaura un estudiante eliminado
   * @param {string} id - ID del estudiante
   * @returns {Promise} Respuesta de la API
   */
  restore: async (id) => {
    const { data } = await apiClient.patch(ENDPOINTS.STUDENTS.RESTORE(id));
    return data;
  },

  /**
   * Verifica si existe un CUI
   * @param {string} cui - CUI a verificar
   * @returns {Promise} Respuesta de la API
   */
  existsCui: async (cui) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.EXISTS_CUI(cui));
    return data;
  },

  /**
   * Verifica si existe un documento
   * @param {string} document - Documento a verificar
   * @returns {Promise} Respuesta de la API
   */
  existsDocument: async (document) => {
    const { data } = await apiClient.get(ENDPOINTS.STUDENTS.EXISTS_DOCUMENT(document));
    return data;
  },
};