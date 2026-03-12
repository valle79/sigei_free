const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:9086/api/v1'

export const reportCardsService = {

  async getAll() {
    const response = await fetch(`${API_URL}/reportcards`)
    if (!response.ok) throw new Error('Error al obtener libretas de notas')
    return await response.json()
  },

  async getById(id) {
    const response = await fetch(`${API_URL}/reportcards/${id}`)
    if (!response.ok) throw new Error('Error al obtener la libreta de notas')
    return await response.json()
  },

  async getByStudentId(studentId) {
    const response = await fetch(`${API_URL}/reportcards/student/${studentId}`)
    if (!response.ok) throw new Error('Error al obtener libretas del estudiante')
    return await response.json()
  },

  async getByClassroomId(classroomId) {
    const response = await fetch(`${API_URL}/reportcards/classroom/${classroomId}`)
    if (!response.ok) throw new Error('Error al obtener libretas del aula')
    return await response.json()
  },

  async getByInstitutionId(institutionId) {
    const response = await fetch(`${API_URL}/reportcards/institution/${institutionId}`)
    if (!response.ok) throw new Error('Error al obtener libretas de la institución')
    return await response.json()
  },

  async getByStatus(status) {
    const response = await fetch(`${API_URL}/reportcards/status/${status}`)
    if (!response.ok) throw new Error('Error al obtener libretas por estado')
    return await response.json()
  },

  async create(data) {
    const response = await fetch(`${API_URL}/reportcards`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Error al crear la libreta de notas')
    return await response.json()
  },

  async update(id, data) {
    const response = await fetch(`${API_URL}/reportcards/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (!response.ok) throw new Error('Error al actualizar la libreta de notas')
    return await response.json()
  },

  async delete(id) {
    const response = await fetch(`${API_URL}/reportcards/${id}`, {
      method: 'DELETE'
    })
    if (!response.ok) throw new Error('Error al eliminar la libreta de notas')
    return await response.json()
  },

  async restore(id) {
    const response = await fetch(`${API_URL}/reportcards/${id}/restore`, {
      method: 'PATCH'
    })
    if (!response.ok) throw new Error('Error al restaurar la libreta de notas')
    return await response.json()
  }
}