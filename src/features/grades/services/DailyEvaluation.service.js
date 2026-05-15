import apiClient from '@/core/api/apiClient'

export const dailyEvaluationService = {

  async getCompetenciesByCourse(courseId) {
    const { data } = await apiClient.get(
      `/api/v1/competencies/course/${courseId}/active`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  async list() {
    const { data } = await apiClient.get('/api/v1/evaluations')
    return Array.isArray(data) ? data : (data?.data || [])
  },

  async getById(evaluationId) {
    const { data } = await apiClient.get(`/api/v1/evaluations/${evaluationId}`)
    return data
  },

  async delete(evaluationId) {
    const { data } = await apiClient.delete(`/api/v1/evaluations/${evaluationId}`)
    return data
  },

  async create(payload) {
    const { data } = await apiClient.post('/api/v1/evaluations', payload)
    return data?.id || data
  },

  async getDetails(evaluationId) {
    const { data } = await apiClient.get(`/api/v1/evaluations/${evaluationId}/details`)
    return Array.isArray(data) ? data : (data?.data || [])
  },

  async updateDetail({ evaluationId, detailId, achievementLevel, observation }) {
    const { data } = await apiClient.put(
      `/api/v1/evaluations/${evaluationId}/details/${detailId}`,
      { achievementLevel, observation }
    )
    return data
  },

  async finalize(evaluationId) {
    const { data } = await apiClient.patch(`/api/v1/evaluations/${evaluationId}/finalize`)
    return data
  },

  async update(evaluationId, payload) {
    const { data } = await apiClient.put(`/api/v1/evaluations/${evaluationId}`, payload)
    return data
  },

  async getByTeacherAndClassroom(teacherId, classroomId) {
    const { data } = await apiClient.get(
      `/api/v1/evaluations/teacher/${teacherId}/classroom/${classroomId}`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },

  async checkExists(classroomId, courseId, competencyId, evaluationDate) {
    const { data } = await apiClient.get('/api/v1/evaluations/exists', {
      params: { classroomId, courseId, competencyId, evaluationDate }
    })
    return data
  },

  async getCoursesByTeacherAndClassroom(teacherId, classroomId) {
    const { data } = await apiClient.get(
      `/api/v1/evaluations/teacher/${teacherId}/classroom/${classroomId}/courses`
    )
    return Array.isArray(data) ? data : (data?.data || [])
  },
}
