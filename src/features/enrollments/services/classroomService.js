import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const classroomService = {
  /**
   * Obtiene todas las aulas
   * @returns {Promise} Respuesta de la API
   */
  getAll: async () => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BASE);
    return data;
  },

  /**
   * Obtiene aulas por institución
   * @param {string} institutionId - ID de la institución
   * @returns {Promise} Respuesta de la API
   */
  getByInstitution: async (institutionId) => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BY_INSTITUTION(institutionId));
    return data;
  },

  /**
   * Obtiene un aula por ID
   * @param {string} id - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  getById: async (id) => {
    const { data } = await apiClient.get(ENDPOINTS.CLASSROOMS.BY_ID(id));
    return data;
  },

  /**
   * Crea una nueva aula
   * @param {Object} payload - Datos del aula
   * @returns {Promise} Respuesta de la API
   */
  create: async (payload) => {
    const { data } = await apiClient.post(ENDPOINTS.CLASSROOMS.BASE, payload);
    return data;
  },

  /**
   * Actualiza un aula existente
   * @param {string} id - ID del aula
   * @param {Object} payload - Datos actualizados
   * @returns {Promise} Respuesta de la API
   */
  update: async (id, payload) => {
    const { data } = await apiClient.put(ENDPOINTS.CLASSROOMS.BY_ID(id), payload);
    return data;
  },

  /**
   * Elimina un aula (soft delete)
   * @param {string} id - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  delete: async (id) => {
    const { data } = await apiClient.delete(ENDPOINTS.CLASSROOMS.BY_ID(id));
    return data;
  },

  /**
   * Restaura un aula eliminada
   * @param {string} id - ID del aula
   * @returns {Promise} Respuesta de la API
   */
  restore: async (id) => {
    const { data } = await apiClient.patch(ENDPOINTS.CLASSROOMS.RESTORE(id));
    return data;
  },
};