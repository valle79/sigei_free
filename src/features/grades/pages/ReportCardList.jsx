import { useEffect } from 'react'
import { useAuth } from '@/core/auth/AuthContext'
import { getCurrentPeriodNumber, getPeriodLabel } from '@/core/utils/periodUtils'
import { useReportCardData } from '../hooks/useReportCardData'
import { useReportCardGenerator } from '../hooks/useReportCardGenerator'
import { ReportCardTable } from '../components/report-cards/ReportCardTable'
import { ProgressBar } from '../components/report-cards/ProgressBar'
import { Pagination } from '../components/daily-evaluations/Pagination'
import { IconGenerar } from '../components/report-cards/ReportCardIcons'

export function ReportCardList() {
  const { user } = useAuth()
  const periodNumber = getCurrentPeriodNumber('BIMESTRE')
  const academicYear = new Date().getFullYear()

  const {
    loading,
    error,
    searchQuery,
    currentPage,
    classroom,
    students,
    allStudents,
    institution,
    cursosConCompetencias,
    boletasPorEstudiante,
    totalPages,
    totalItems,
    pageSize,
    loadAll,
    getCursos,
    handleSearchChange,
    setCurrentPage
  } = useReportCardData(user)

  const {
    generando,
    generandoId,
    progreso,
    handleGenerarIndividual,
    handleGenerarMasivo
  } = useReportCardGenerator({
    classroom,
    user,
    institution,
    periodNumber,
    academicYear,
    getCursos,
    onComplete: loadAll
  })

  useEffect(() => {
    if (user && user.institutionId) loadAll()
  }, [user])

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex justify-between items-start flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Libretas de Notas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Aula: <strong>{classroom ? classroom.classroomName : '—'}</strong>
            {' · '}
            {getPeriodLabel('BIMESTRE', periodNumber)} {academicYear}
            {' · '}
            {allStudents.length} estudiantes
          </p>
        </div>
        <button
          onClick={() => handleGenerarMasivo(allStudents)}
          disabled={generando || !allStudents.length}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow disabled:opacity-50 transition-colors"
        >
          <IconGenerar />
          {generando && progreso.total > 0 
            ? `Generando ${progreso.current}/${progreso.total}...` 
            : 'Generar Boletas Masivas'}
        </button>
      </div>

      <ProgressBar current={progreso.current} total={progreso.total} />

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex justify-between">
          <span>{error}</span>
          <button onClick={loadAll} className="underline">Reintentar</button>
        </div>
      )}

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Buscar estudiante por nombre o codigo..."
          value={searchQuery}
          onChange={e => handleSearchChange(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button 
          onClick={loadAll} 
          className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          Actualizar
        </button>
      </div>

      <ReportCardTable
        students={students}
        boletasPorEstudiante={boletasPorEstudiante}
        periodNumber={periodNumber}
        academicYear={academicYear}
        generando={generando}
        generandoId={generandoId}
        onGenerarIndividual={handleGenerarIndividual}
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
