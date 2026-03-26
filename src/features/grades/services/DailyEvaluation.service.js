import apiClient from '@/core/api/apiClient'

export const dailyEvaluationService = {

  async getCompetenciesByCourse(courseId) {
    const { data } = await apiClient.get(
      `/api/v1/competencies/course/${courseId}/active`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ GET /api/v1/evaluations (arquitectura hexagonal)
  async list() {
    const { data } = await apiClient.get('/api/v1/evaluations')
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ GET /api/v1/evaluations/{id}
  async getById(evaluationId) {
    const { data } = await apiClient.get(`/api/v1/evaluations/${evaluationId}`)
    return data
  },

  // ✅ DELETE /api/v1/evaluations/{id}
  async delete(evaluationId) {
    const { data } = await apiClient.delete(`/api/v1/evaluations/${evaluationId}`)
    return data
  },

  // ✅ POST /api/v1/evaluations
  async create(payload) {
    const { data } = await apiClient.post('/api/v1/evaluations', payload)
    // El backend hexagonal devuelve un objeto EvaluationResponse, extraemos el id
    return data?.id || data
  },

  // ✅ GET /api/v1/evaluations/{id}/details
  async getDetails(evaluationId) {
    const { data } = await apiClient.get(
      `/api/v1/evaluations/${evaluationId}/details`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ PUT /api/v1/evaluations/{id}/details/{detailId}
  async updateDetail({ evaluationId, detailId, achievementLevel, observation }) {
    const { data } = await apiClient.put(
      `/api/v1/evaluations/${evaluationId}/details/${detailId}`,
      { achievementLevel, observation }
    )
    return data
  },

  // ✅ PATCH /api/v1/evaluations/{id}/finalize
  async finalize(evaluationId) {
    const { data } = await apiClient.patch(
      `/api/v1/evaluations/${evaluationId}/finalize`
    )
    return data
  },

  // ✅ PUT /api/v1/evaluations/{id}
  async update(evaluationId, payload) {
    const { data } = await apiClient.put(`/api/v1/evaluations/${evaluationId}`, payload)
    return data
  },

  // ✅ GET /api/v1/evaluations/teacher/{teacherId}/classroom/{classroomId}
  async getByTeacherAndClassroom(teacherId, classroomId) {
    const { data } = await apiClient.get(
      `/api/v1/evaluations/teacher/${teacherId}/classroom/${classroomId}`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ GET /api/v1/evaluations/exists - Verificar si existe evaluación
  async checkExists(classroomId, courseId, competencyId, evaluationDate) {
    const { data } = await apiClient.get('/api/v1/evaluations/exists', {
      params: { classroomId, courseId, competencyId, evaluationDate }
    })
    return data
  }
}