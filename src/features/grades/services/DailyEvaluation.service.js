import apiClient from '@/core/api/apiClient'

export const dailyEvaluationService = {

  async getCompetenciesByCourse(courseId) {
    const { data } = await apiClient.get(
      `/api/v1/competencies/course/${courseId}/active`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ GET /api/evaluations
  async list() {
    const { data } = await apiClient.get('/api/evaluations')
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ GET /api/evaluations/{id}
  async getById(evaluationId) {
    const { data } = await apiClient.get(`/api/evaluations/${evaluationId}`)
    return data
  },

  // ✅ DELETE /api/evaluations/{id}
  async delete(evaluationId) {
    const { data } = await apiClient.delete(`/api/evaluations/${evaluationId}`)
    return data
  },

  // ✅ POST /api/evaluations
  async create(payload) {
    const { data } = await apiClient.post('/api/evaluations', payload)
    // Devuelve UUID directo
    return data
  },

  // ✅ GET /api/evaluations/{id}/details
  async getDetails(evaluationId) {
    const { data } = await apiClient.get(
      `/api/evaluations/${evaluationId}/details`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  // ✅ PUT /api/evaluations/detail
  async updateDetail({ detailId, achievementLevel, observation }) {
    const { data } = await apiClient.put('/api/evaluations/detail', {
      detailId,
      achievementLevel,
      observation
    })
    return data
  },

  // ✅ PUT /api/evaluations/{id}/finalize
  async finalize(evaluationId) {
    const { data } = await apiClient.put(
      `/api/evaluations/${evaluationId}/finalize`
    )
    return data
  },

  // ✅ PUT /api/evaluations/{id}
  async update(evaluationId, payload) {
    const { data } = await apiClient.put(`/api/evaluations/${evaluationId}`, payload)
    return data
  },

  // ✅ GET /api/evaluations/teacher/{teacherId}/classroom/{classroomId}/courses
  async getCoursesByTeacherAndClassroom(teacherId, classroomId) {
    const { data } = await apiClient.get(
      `/api/evaluations/teacher/${teacherId}/classroom/${classroomId}/courses`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  }
}