import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useEvaluationList } from '../hooks/useEvaluationList'
import { EvaluationTable } from '../components/daily-evaluations/EvaluationTable'
import { EvaluationFilters } from '../components/daily-evaluations/EvaluationFilters'
import { Pagination } from '../components/daily-evaluations/Pagination'

export default function DailyEvaluationList() {
  const navigate = useNavigate()
  const {
    evaluations,
    courses,
    competencies,
    loading,
    error,
    searchQuery,
    statusFilter,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    loadEvaluations,
    handleDelete,
    handleFinalize,
    handleSearchChange,
    handleStatusChange,
    setCurrentPage
  } = useEvaluationList()

  useEffect(() => { loadEvaluations() }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Evaluaciones Diarias</h1>
          <p className="mt-2 text-sm text-gray-600">Gestiona las evaluaciones diarias de tus estudiantes</p>
        </div>
        <button
          onClick={() => navigate('/docente/evaluaciones-diarias/nueva')}
          className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm"
        >
          Nueva Evaluación Diaria
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
          <button onClick={loadEvaluations} className="ml-3 underline hover:text-red-900">
            Reintentar
          </button>
        </div>
      )}

      <EvaluationFilters
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        onRefresh={loadEvaluations}
      />

      <EvaluationTable
        evaluations={evaluations}
        courses={courses}
        competencies={competencies}
        onDelete={handleDelete}
        onFinalize={handleFinalize}
      />

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
      />
    </div>
  )
}
